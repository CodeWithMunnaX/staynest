import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getFavoriteIds, getListings, listingQueryFromParams } from "@/lib/data";
import { EMPTY_FILTERS, writeFilters } from "@/lib/filters";
import { isoDate, plural, shortDate } from "@/lib/format";
import { SearchResults } from "@/components/SearchResults";
import { FiltersButton } from "@/components/FiltersButton";
import { ListingGridSkeleton } from "@/components/ListingCard";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <div className="mx-auto max-w-[1760px] px-4 py-6 sm:px-10 xl:px-20">
      <Suspense fallback={<ListingGridSkeleton count={6} />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Results({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  await connection();
  const q = listingQueryFromParams(await searchParams);
  const [listings, user] = await Promise.all([getListings(q), getCurrentUser()]);
  const saved = await getFavoriteIds(user?.id);

  // non-filter params, kept when filters change
  const base = new URLSearchParams();
  if (q.where) base.set("where", q.where);
  if (q.category) base.set("category", q.category);
  if (q.checkIn && q.checkOut) {
    base.set("checkin", isoDate(q.checkIn));
    base.set("checkout", isoDate(q.checkOut));
  }
  if (q.guests && q.guests > 1) base.set("guests", String(q.guests));

  // carry dates/guests to the listing page so the reservation card is pre-filled
  const carry = new URLSearchParams(base);
  carry.delete("where");
  carry.delete("category");
  const query = carry.size ? `?${carry}` : "";

  const place = q.where || q.category || "Anywhere";
  const summary = [
    place,
    q.checkIn && q.checkOut ? `${shortDate(q.checkIn)} – ${shortDate(q.checkOut)}` : "Any week",
    plural(q.guests ?? 1, "guest"),
  ].join(" · ");

  return (
    <>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-sm text-neutral-07">{summary}</p>
          <h1 className="text-xl font-semibold">
            {listings.length
              ? `${plural(listings.length, "stay")}${q.where ? ` in ${q.where}` : ""}`
              : "No exact matches"}
          </h1>
        </div>
        <FiltersButton
          path="/search"
          baseQuery={base.toString()}
          initial={q.filters ?? EMPTY_FILTERS}
          key={writeFilters(q.filters ?? EMPTY_FILTERS).toString()}
        />
      </div>
      {listings.length ? (
        <SearchResults listings={listings} savedIds={[...saved]} query={query} />
      ) : (
        <p className="py-16 text-neutral-07">
          Try changing or removing some of your filters or adjusting your search area.
        </p>
      )}
    </>
  );
}
