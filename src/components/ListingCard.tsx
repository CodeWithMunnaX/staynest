"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { money } from "@/lib/format";
import { FavoriteButton } from "./FavoriteButton";
import { Photo } from "./Photo";

export type CardListing = {
  id: string;
  title: string;
  city: string;
  country: string;
  placeType: string;
  beds: number;
  pricePerNight: number;
  oldPrice: number | null;
  rating: number;
  images: { url: string }[];
  host: { isSuperhost: boolean };
};

const arrow =
  "absolute top-1/2 z-10 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-shade-01/90 opacity-0 shadow-elevation-02 transition-opacity hover:bg-shade-01 group-hover:opacity-100";

/** Card — Figma › Cards (photo carousel · Superhost badge · heart · title/rating · price) */
export function ListingCard({
  listing,
  saved,
  query = "",
  onHover,
}: {
  listing: CardListing;
  saved: boolean;
  query?: string;
  onHover?: (id: string | null) => void;
}) {
  const [i, setI] = useState(0);
  const n = listing.images.length;
  const go = (e: React.MouseEvent, d: number) => {
    e.preventDefault();
    setI((v) => (v + d + n) % n);
  };

  return (
    <Link
      href={`/rooms/${listing.id}${query}`}
      className="group block outline-none"
      onMouseEnter={() => onHover?.(listing.id)}
      onMouseLeave={() => onHover?.(null)}
    >
      <div className="relative aspect-[20/19] overflow-hidden rounded-xl group-focus-visible:ring-2 group-focus-visible:ring-shade-02">
        {listing.images.map((img, k) => (
          <Photo
            key={img.url + k}
            src={img.url}
            alt={k === 0 ? listing.title : ""}
            className={`absolute inset-0 size-full transition-opacity duration-300 ${k === i ? "opacity-100" : "opacity-0"}`}
          />
        ))}
        {listing.host.isSuperhost && (
          <span className="absolute left-3 top-3 z-10 rounded-md bg-shade-01 px-2 py-1 text-xs font-semibold shadow-elevation-02">
            Superhost
          </span>
        )}
        <FavoriteButton listingId={listing.id} saved={saved} />
        {n > 1 && (
          <>
            {i > 0 && (
              <button type="button" aria-label="Previous photo" onClick={(e) => go(e, -1)} className={`${arrow} left-3`}>
                <ChevronLeft className="size-4" />
              </button>
            )}
            {i < n - 1 && (
              <button type="button" aria-label="Next photo" onClick={(e) => go(e, 1)} className={`${arrow} right-3`}>
                <ChevronRight className="size-4" />
              </button>
            )}
            <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1">
              {listing.images.map((_, k) => (
                <span
                  key={k}
                  className={`size-1.5 rounded-full ${k === i ? "bg-shade-01" : "bg-shade-01/60"}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
      <div className="mt-3 text-sm">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate font-semibold">
            {listing.city}, {listing.country}
          </h3>
          {listing.rating > 0 && (
            <span className="flex shrink-0 items-center gap-1">
              <Star className="size-3 fill-shade-02" />
              {listing.rating.toFixed(2)}
            </span>
          )}
        </div>
        <p className="truncate text-neutral-07">{listing.title}</p>
        <p className="text-neutral-07">
          {listing.placeType} · {listing.beds} {listing.beds === 1 ? "bed" : "beds"}
        </p>
        <p className="mt-1.5">
          {listing.oldPrice && (
            <span className="mr-1 text-neutral-07 line-through">{money(listing.oldPrice)}</span>
          )}
          <span className="font-semibold">{money(listing.pricePerNight)}</span> night
        </p>
      </div>
    </Link>
  );
}

export function ListingCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[20/19] rounded-xl bg-neutral-02" />
      <div className="mt-3 h-4 w-3/4 rounded bg-neutral-02" />
      <div className="mt-2 h-4 w-1/2 rounded bg-neutral-02" />
      <div className="mt-2 h-4 w-1/3 rounded bg-neutral-02" />
    </div>
  );
}

export function ListingGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
      {Array.from({ length: count }, (_, k) => (
        <ListingCardSkeleton key={k} />
      ))}
    </div>
  );
}
