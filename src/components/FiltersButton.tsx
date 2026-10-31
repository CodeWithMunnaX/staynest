"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { SlidersHorizontal } from "lucide-react";
import { countPlaces } from "@/app/actions";
import { AMENITIES, PROPERTY_TYPES } from "@/lib/categories";
import {
  EMPTY_FILTERS,
  PRICE_MAX,
  PRICE_MIN,
  countActive,
  writeFilters,
  type Filters,
  type PlaceKind,
} from "@/lib/filters";
import { Button } from "./ui/Button";
import { Checkbox, Counter, Toggle } from "./ui/Controls";
import { Divider, Tile } from "./ui/Display";
import { Modal } from "./ui/Modal";

const PLACES: { value: PlaceKind; label: string }[] = [
  { value: "any", label: "Any type" },
  { value: "room", label: "Room" },
  { value: "entire", label: "Entire home" },
];

/**
 * Filters button + modal. `path` is the page to apply on (/ or /search),
 * `baseQuery` the current non-filter params (category, where, dates…) to keep.
 */
export function FiltersButton({
  path,
  baseQuery,
  initial,
}: {
  path: string;
  baseQuery: string;
  initial: Filters;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState(initial);
  const [count, setCount] = useState<number | null>(null);
  const [counting, startCount] = useTransition();
  const active = countActive(initial);

  const qs = writeFilters(f, new URLSearchParams(baseQuery)).toString();

  // live "Show N places" count, debounced
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => startCount(async () => setCount(await countPlaces(qs))), 250);
    return () => clearTimeout(t);
  }, [open, qs]);

  const patch = (p: Partial<Filters>) => setF((cur) => ({ ...cur, ...p }));
  const toggleIn = (key: "types" | "amenities", v: string) =>
    setF((cur) => ({
      ...cur,
      [key]: cur[key].includes(v) ? cur[key].filter((x) => x !== v) : [...cur[key], v],
    }));

  const apply = () => {
    setOpen(false);
    router.push(qs ? `${path}?${qs}` : path, { scroll: false });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setF(initial);
          setOpen(true);
        }}
        className={`relative flex h-12 shrink-0 items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors hover:border-shade-02 ${
          active ? "border-2 border-shade-02 bg-neutral-01" : "border-neutral-03"
        }`}
      >
        <SlidersHorizontal className="size-4" /> Filters
        {active > 0 && (
          <span className="absolute -right-2 -top-2 grid size-5 place-items-center rounded-full bg-shade-02 text-micro text-shade-01">
            {active}
          </span>
        )}
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Filters"
        footer={
          <>
            <button
              type="button"
              onClick={() => setF(EMPTY_FILTERS)}
              className="whitespace-nowrap rounded-lg px-2 py-2 text-base font-semibold underline hover:bg-neutral-01"
            >
              Clear all
            </button>
            <Button variant="secondary" className="w-auto! min-w-44" onClick={apply} loading={counting && count === null}>
              {count === null ? "Show places" : count === 0 ? "No exact matches" : `Show ${count} ${count === 1 ? "place" : "places"}`}
            </Button>
          </>
        }
      >
        <Section title="Type of place" hint="Search rooms, entire homes, or any type of place.">
          <div className="grid grid-cols-3 overflow-hidden rounded-xl border border-neutral-03">
            {PLACES.map((p) => (
              <button
                key={p.value}
                type="button"
                aria-pressed={f.place === p.value}
                onClick={() => patch({ place: p.value })}
                className={`h-14 border-r border-neutral-03 text-sm font-semibold last:border-0 ${
                  f.place === p.value ? "bg-shade-02 text-shade-01" : "hover:bg-neutral-01"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </Section>
        <Divider />

        <Section title="Price range" hint="Nightly prices before fees and taxes">
          <PriceRange
            min={f.minPrice}
            max={f.maxPrice}
            onChange={(minPrice, maxPrice) => patch({ minPrice, maxPrice })}
          />
        </Section>
        <Divider />

        <Section title="Rooms and beds">
          <div className="divide-y divide-neutral-03">
            {(["bedrooms", "beds", "baths"] as const).map((k) => (
              <Counter
                key={k}
                label={k === "baths" ? "Bathrooms" : k[0].toUpperCase() + k.slice(1)}
                min={0}
                max={8}
                value={f[k]}
                onChange={(v) => patch({ [k]: v })}
                display={(v) => (v === 0 ? "Any" : `${v}+`)}
              />
            ))}
          </div>
        </Section>
        <Divider />

        <Section title="Property type">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {PROPERTY_TYPES.map((p) => (
              <Tile
                key={p.label}
                icon={p.icon}
                label={p.label}
                selected={f.types.includes(p.label)}
                onClick={() => toggleIn("types", p.label)}
              />
            ))}
          </div>
        </Section>
        <Divider />

        <Section title="Amenities">
          <div className="grid gap-4 sm:grid-cols-2">
            {AMENITIES.map((a) => (
              <Checkbox
                key={a}
                label={a}
                checked={f.amenities.includes(a)}
                onChange={() => toggleIn("amenities", a)}
              />
            ))}
          </div>
        </Section>
        <Divider />

        <Section title="Booking options">
          <Toggle
            label="Instant Book"
            description="Listings you can book without waiting for Host approval"
            checked={f.instant}
            onChange={(instant) => patch({ instant })}
          />
        </Section>
      </Modal>
    </>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="py-8">
      <h3 className="text-xl font-semibold">{title}</h3>
      {hint && <p className="mt-1 text-sm text-neutral-07">{hint}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** Dual-thumb price slider + min/max boxes */
function PriceRange({ min, max, onChange }: { min: number; max: number; onChange: (min: number, max: number) => void }) {
  const pct = (v: number) => ((v - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100;
  const box = "flex-1 rounded-lg border border-neutral-06 px-3 py-2 focus-within:border-2 focus-within:border-shade-02";
  return (
    <div>
      <div className="relative h-8">
        <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-neutral-03" />
        <div
          className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-shade-02"
          style={{ left: `${pct(min)}%`, right: `${100 - pct(max)}%` }}
        />
        <input
          type="range"
          aria-label="Minimum price"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={10}
          value={min}
          onChange={(e) => onChange(Math.min(Number(e.target.value), max - 10), max)}
          className="price-thumb"
        />
        <input
          type="range"
          aria-label="Maximum price"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={10}
          value={max}
          onChange={(e) => onChange(min, Math.max(Number(e.target.value), min + 10))}
          className="price-thumb"
        />
      </div>
      <div className="mt-6 flex items-center gap-4">
        <label className={box}>
          <span className="block text-xs text-neutral-07">Minimum</span>
          <span className="flex text-base">
            $
            <input
              type="number"
              min={PRICE_MIN}
              max={max}
              value={min}
              onChange={(e) => onChange(Math.max(PRICE_MIN, Math.min(Number(e.target.value) || PRICE_MIN, max)), max)}
              className="w-full bg-transparent outline-none"
            />
          </span>
        </label>
        <span className="text-neutral-07">–</span>
        <label className={box}>
          <span className="block text-xs text-neutral-07">Maximum</span>
          <span className="flex text-base">
            $
            <input
              type="number"
              min={min}
              max={PRICE_MAX}
              value={max}
              onChange={(e) => onChange(min, Math.min(PRICE_MAX, Math.max(Number(e.target.value) || PRICE_MAX, min)))}
              className="w-full bg-transparent outline-none"
            />
            {max >= PRICE_MAX && "+"}
          </span>
        </label>
      </div>
    </div>
  );
}
