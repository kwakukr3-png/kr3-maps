/**
 * Lets an app that embeds Kr3 Maps (My Akosua, KR3 Library) open the poster
 * maker on a place, for example the spot where a photo was taken.
 *
 *   - On load:  https://…/kr3-maps/?lat=5.6037&lon=-0.1870&name=Accra
 *   - Later:    iframe.contentWindow.postMessage({ type: "kr3:place", lat, lon, name }, "*")
 *
 * Only a map location comes in this way. Nothing is sent back out, so an
 * embedding page never learns what a visitor does in Kr3 Maps.
 */
export interface ExternalPlace {
  lat: number;
  lon: number;
  name?: string;
}

function toPlace(lat: unknown, lon: unknown, name: unknown): ExternalPlace | null {
  if (lat === null || lat === undefined || lat === "") return null;
  if (lon === null || lon === undefined || lon === "") return null;
  const la = Number(lat);
  const lo = Number(lon);
  if (!Number.isFinite(la) || !Number.isFinite(lo)) return null;
  if (la < -90 || la > 90 || lo < -180 || lo > 180) return null;
  const label = typeof name === "string" ? name.trim().slice(0, 120) : "";
  return label ? { lat: la, lon: lo, name: label } : { lat: la, lon: lo };
}

export function readPlaceFromUrl(search: string): ExternalPlace | null {
  const params = new URLSearchParams(search);
  return toPlace(params.get("lat"), params.get("lon"), params.get("name"));
}

export function parsePlaceMessage(data: unknown): ExternalPlace | null {
  if (!data || typeof data !== "object") return null;
  const msg = data as Record<string, unknown>;
  if (msg.type !== "kr3:place") return null;
  return toPlace(msg.lat, msg.lon, msg.name);
}
