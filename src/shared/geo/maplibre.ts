import * as maplibregl from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";

// MapLibre 6 loads its map worker from a separate file. Ship MapLibre's own
// ready-made worker unchanged (re-bundling it breaks it in production builds)
// and tell MapLibre where it is, before any map is created.
maplibregl.setWorkerUrl(workerUrl);

export { maplibregl };
