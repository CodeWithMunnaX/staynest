"use client";

import { useOptimistic, useTransition } from "react";
import { Heart } from "lucide-react";
import { toggleFavorite } from "@/app/actions";

export function FavoriteButton({
  listingId,
  saved,
  variant = "overlay",
}: {
  listingId: string;
  saved: boolean;
  variant?: "overlay" | "inline";
}) {
  const [optimistic, setOptimistic] = useOptimistic(saved);
  const [, start] = useTransition();

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    start(async () => {
      setOptimistic(!optimistic);
      await toggleFavorite(listingId);
    });
  };

  if (variant === "inline")
    return (
      <button
        type="button"
        onClick={onClick}
        className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold underline hover:bg-neutral-01"
      >
        <Heart className={`size-4 ${optimistic ? "fill-primary-02 text-primary-02" : ""}`} />
        {optimistic ? "Saved" : "Save"}
      </button>
    );

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={optimistic ? "Remove from wishlist" : "Save to wishlist"}
      aria-pressed={optimistic}
      className="absolute right-3 top-3 z-10 transition-transform hover:scale-110 active:scale-95"
    >
      <Heart
        className={`size-6 drop-shadow ${
          optimistic ? "fill-primary-02 text-shade-01" : "fill-shade-02/50 text-shade-01"
        }`}
        strokeWidth={2}
      />
    </button>
  );
}
