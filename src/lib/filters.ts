// Shared by the Filters modal (client) and listing queries (server).

export const PRICE_MIN = 10;
export const PRICE_MAX = 1000; // slider max — "1000+" means no upper limit

export type PlaceKind = "any" | "room" | "entire";

export type Filters = {
  place: PlaceKind;
  minPrice: number;
  maxPrice: number;
  bedrooms: number;
  beds: number;
  baths: number;
  types: string[];
  amenities: string[];
  instant: boolean;
};

export const EMPTY_FILTERS: Filters = {
  place: "any",
  minPrice: PRICE_MIN,
  maxPrice: PRICE_MAX,
  bedrooms: 0,
  beds: 0,
  baths: 0,
  types: [],
  amenities: [],
  instant: false,
};

type Params = Record<string, string | string[] | undefined>;

const int = (v: unknown, fallback: number, min: number, max: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
};
const list = (v: unknown) =>
  typeof v === "string" && v ? v.split(",").map((s) => s.trim()).filter(Boolean) : [];

export function parseFilters(sp: Params): Filters {
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const place = one("place");
  const minPrice = int(one("minPrice"), PRICE_MIN, PRICE_MIN, PRICE_MAX);
  return {
    place: place === "room" || place === "entire" ? place : "any",
    minPrice,
    maxPrice: Math.max(minPrice, int(one("maxPrice"), PRICE_MAX, PRICE_MIN, PRICE_MAX)),
    bedrooms: int(one("bedrooms"), 0, 0, 8),
    beds: int(one("beds"), 0, 0, 8),
    baths: int(one("baths"), 0, 0, 8),
    types: list(one("types")),
    amenities: list(one("amenities")),
    instant: one("instant") === "1",
  };
}

/** Writes non-default filters into `params` (removing defaults) and returns it. */
export function writeFilters(f: Filters, params = new URLSearchParams()) {
  const set = (k: string, v: string | null) => (v ? params.set(k, v) : params.delete(k));
  set("place", f.place !== "any" ? f.place : null);
  set("minPrice", f.minPrice > PRICE_MIN ? String(f.minPrice) : null);
  set("maxPrice", f.maxPrice < PRICE_MAX ? String(f.maxPrice) : null);
  set("bedrooms", f.bedrooms ? String(f.bedrooms) : null);
  set("beds", f.beds ? String(f.beds) : null);
  set("baths", f.baths ? String(f.baths) : null);
  set("types", f.types.length ? f.types.join(",") : null);
  set("amenities", f.amenities.length ? f.amenities.join(",") : null);
  set("instant", f.instant ? "1" : null);
  return params;
}

export function countActive(f: Filters) {
  return (
    (f.place !== "any" ? 1 : 0) +
    (f.minPrice > PRICE_MIN || f.maxPrice < PRICE_MAX ? 1 : 0) +
    (f.bedrooms ? 1 : 0) +
    (f.beds ? 1 : 0) +
    (f.baths ? 1 : 0) +
    f.types.length +
    f.amenities.length +
    (f.instant ? 1 : 0)
  );
}
