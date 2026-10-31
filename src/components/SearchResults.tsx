"use client";

import { useMemo, useState } from "react";
import { Map as MapIcon, List } from "lucide-react";
import { ListingCard, type CardListing } from "./ListingCard";
import { ListingsMap } from "./ListingsMap";

type Result = CardListing & { lat: number; lng: number };

/** Results list + live map with price pins (Figma › Map Chips) */
export function SearchResults({
  listings,
  savedIds,
  query,
}: {
  listings: Result[];
  savedIds: string[];
  query: string;
}) {
  const [hover, setHover] = useState<string | null>(null);
  const [showMap, setShowMap] = useState(false);
  const saved = useMemo(() => new Set(savedIds), [savedIds]);

  return (
    <div className="flex gap-6">
      <section className={`${showMap ? "hidden" : "block"} min-w-0 flex-1 lg:block lg:max-w-[58%]`}>
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} saved={saved.has(l.id)} query={query} onHover={setHover} />
          ))}
        </div>
      </section>

      <section
        aria-label="Map"
        className={`${showMap ? "block" : "hidden"} sticky top-[168px] h-[calc(100vh-200px)] flex-1 overflow-hidden rounded-xl border border-neutral-03 lg:block`}
      >
        <ListingsMap listings={listings} savedIds={saved} hoverId={hover} query={query} />
      </section>

      <button
        type="button"
        onClick={() => setShowMap((v) => !v)}
        className="fixed bottom-8 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-shade-02 px-5 py-3.5 text-sm font-semibold text-shade-01 shadow-elevation-01 hover:scale-105 lg:hidden"
      >
        {showMap ? (
          <>
            Show list <List className="size-4" />
          </>
        ) : (
          <>
            Show map <MapIcon className="size-4" />
          </>
        )}
      </button>
    </div>
  );
}
