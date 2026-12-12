import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { maplibregl } from "@/shared/geo/maplibre";
import type { StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

interface GlobeViewProps {
  /** The poster's own map style, shown on a globe. */
  style: StyleSpecification;
  center: [lon: number, lat: number];
  /** Zoom the fly-in ends at, matched to the poster map. */
  targetZoom: number;
  spaceColor: string;
  accentColor: string;
  placeName: string;
  /** A place was clicked on the globe. */
  onPick: (lon: number, lat: number) => void;
  onClose: () => void;
}

const SPIN_DEG_PER_SEC = 5;
const FLY_MS = 3200;
const FADE_MS = 450;

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The poster style on a globe, with accent-coloured coastlines and country
 * borders that fade out as the camera reaches street level.
 */
function globeStyle(
  style: StyleSpecification,
  space: string,
  accent: string,
): StyleSpecification {
  const source = Object.keys(style.sources)[0];
  const fadeOut = (from: number) =>
    ["interpolate", ["linear"], ["zoom"], 0, from, 6, from, 9, 0] as never;
  return {
    ...style,
    projection: { type: "globe" },
    sky: {
      "sky-color": space,
      "horizon-color": space,
      "fog-color": space,
      "atmosphere-blend": 0,
    },
    layers: [
      ...style.layers,
      {
        id: "globe-coastline",
        source,
        "source-layer": "water",
        type: "line",
        filter: ["==", ["get", "class"], "ocean"],
        paint: { "line-color": accent, "line-width": 1, "line-opacity": fadeOut(0.9) },
      },
      {
        id: "globe-borders",
        source,
        "source-layer": "boundary",
        type: "line",
        filter: ["all", ["==", ["get", "admin_level"], 2], ["!=", ["get", "maritime"], 1]],
        paint: { "line-color": accent, "line-width": 0.6, "line-opacity": fadeOut(0.35) },
      },
    ],
  };
}

/** Zoom at which the whole globe fills most of the box. */
function overviewZoom(box: HTMLElement): number {
  const side = Math.max(120, Math.min(box.clientWidth, box.clientHeight));
  return Math.log2((0.82 * side * Math.PI) / 512);
}

/**
 * A spinning globe drawn in the poster's theme. Click a place, or press
 * Fly in, and it flies down to the poster's view, then fades away.
 */
export default function GlobeView({
  style,
  center,
  targetZoom,
  spaceColor,
  accentColor,
  placeName,
  onPick,
  onClose,
}: GlobeViewProps) {
  const { t } = useTranslation();
  const boxRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const flyingRef = useRef(false);
  const spinRef = useRef(!prefersReducedMotion());
  const latest = useRef({ center, targetZoom, onPick, onClose, style, spaceColor, accentColor });
  latest.current = { center, targetZoom, onPick, onClose, style, spaceColor, accentColor };
  const [leaving, setLeaving] = useState(false);

  const flyIn = useCallback((target: [number, number]) => {
    const map = mapRef.current;
    if (!map || flyingRef.current) return;
    const reduce = prefersReducedMotion();
    flyingRef.current = true;
    spinRef.current = false;
    markerRef.current?.setLngLat(target);
    map.once("moveend", () => {
      setLeaving(true);
      window.setTimeout(() => latest.current.onClose(), reduce ? 0 : FADE_MS);
    });
    map.flyTo({
      center: target,
      zoom: latest.current.targetZoom,
      duration: reduce ? 0 : FLY_MS,
      curve: 1.5,
      essential: true,
    });
  }, []);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const map = new maplibregl.Map({
      container: box,
      style: globeStyle(
        latest.current.style,
        latest.current.spaceColor,
        latest.current.accentColor,
      ),
      center: latest.current.center,
      zoom: overviewZoom(box),
      attributionControl: false,
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
      maxPitch: 0,
    });
    mapRef.current = map;

    const pin = document.createElement("div");
    pin.className = "globe-pin";
    markerRef.current = new maplibregl.Marker({ element: pin })
      .setLngLat(latest.current.center)
      .addTo(map);

    const stopSpin = () => {
      spinRef.current = false;
    };
    map.on("mousedown", stopSpin);
    map.on("touchstart", stopSpin);
    map.on("wheel", stopSpin);
    map.on("click", (e) => {
      const { lng, lat } = e.lngLat.wrap();
      latest.current.onPick(lng, lat);
      flyIn([lng, lat]);
    });

    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (spinRef.current && !flyingRef.current && !map.isMoving()) {
        const c = map.getCenter();
        map.setCenter([c.lng + SPIN_DEG_PER_SEC * dt, c.lat]);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const resizeObserver = new ResizeObserver(() => map.resize());
    resizeObserver.observe(box);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      markerRef.current = null;
      mapRef.current = null;
      map.remove();
    };
  }, [flyIn]);

  // A new place was searched while the globe is open: turn to it.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || flyingRef.current) return;
    markerRef.current?.setLngLat(center);
    map.easeTo({ center, duration: prefersReducedMotion() ? 0 : 1500 });
    // Only the coordinates matter, not the array identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center[0], center[1]]);

  // Theme changes repaint the globe too.
  const styleMountedRef = useRef(false);
  useEffect(() => {
    if (!styleMountedRef.current) {
      styleMountedRef.current = true;
      return;
    }
    mapRef.current?.setStyle(globeStyle(style, spaceColor, accentColor));
  }, [style, spaceColor, accentColor]);

  return (
    <div
      className={`globe-view${leaving ? " is-leaving" : ""}`}
      style={
        {
          "--globe-space": spaceColor,
          "--globe-accent": accentColor,
        } as CSSProperties
      }
    >
      <div ref={boxRef} className="globe-map" />
      <div className="globe-ui">
        <p className="globe-hint">{t("poster.controls.globeHint")}</p>
        <div className="globe-actions">
          <button
            type="button"
            className="map-control-btn map-control-btn--primary"
            onClick={() => flyIn(latest.current.center)}
          >
            <span>{t("poster.controls.globeFlyIn", { place: placeName })}</span>
          </button>
          <button type="button" className="map-control-btn" onClick={onClose}>
            <span>{t("poster.controls.globeClose")}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
