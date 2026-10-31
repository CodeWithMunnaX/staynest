import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Map as MapIcon } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getFavoriteIds, getListings, listingQueryFromParams } from "@/lib/data";
import { EMPTY_FILTERS } from "@/lib/filters";
import { CategoryTabs } from "@/components/Tabs";
import { FiltersButton } from "@/components/FiltersButton";
import { ListingCard, ListingGridSkeleton } from "@/components/ListingCard";

const grid =
  "grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5";

type SP = PageProps<"/">["searchParams"];

/** current URL params as a query string, optionally without some keys */
async function queryString(searchParams: SP, drop: string[] = []) {
  const sp = await searchParams;
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) if (typeof v === "string" && !drop.includes(k)) p.set(k, v);
  return p.toString();
}

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <div className="mx-auto max-w-[1760px] px-4 sm:px-10 xl:px-20">
      <div className="sticky top-20 z-30 flex items-center gap-6 bg-shade-01 pb-2 pt-4">
        <div className="min-w-0 flex-1">
          <Suspense fallback={<CategoryTabs />}>
            <Tabs searchParams={searchParams} />
          </Suspense>
        </div>
        <div className="shrink-0">
          <Suspense fallback={<FiltersButton path="/" baseQuery="" initial={EMPTY_FILTERS} />}>
            <Filters searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
      <div className="pt-6">
        <Suspense fallback={<ListingGridSkeleton count={10} />}>
          <Listings searchParams={searchParams} />
        </Suspense>
      </div>
      <Suspense>
        <ShowMap searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Tabs({ searchParams }: { searchParams: SP }) {
  const { category } = listingQueryFromParams(await searchParams);
  return <CategoryTabs active={category} baseQuery={await queryString(searchParams, ["category"])} />;
}

async function Filters({ searchParams }: { searchParams: SP }) {
  const { filters } = listingQueryFromParams(await searchParams);
  const base = new URLSearchParams();
  const { category } = await searchParams;
  if (typeof category === "string") base.set("category", category);
  return <FiltersButton path="/" baseQuery={base.toString()} initial={filters ?? EMPTY_FILTERS} />;
}

async function ShowMap({ searchParams }: { searchParams: SP }) {
  const qs = await queryString(searchParams);
  return (
    <Link
      href={`/search${qs ? `?${qs}` : ""}`}
      className="fixed bottom-10 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-shade-02 px-5 py-3.5 text-sm font-semibold text-shade-01 shadow-elevation-01 transition-transform hover:scale-105"
    >
      Show map <MapIcon className="size-4" />
    </Link>
  );
}

async function Listings({ searchParams }: { searchParams: SP }) {
  await connection();
  const query = listingQueryFromParams(await searchParams);
  const [listings, user] = await Promise.all([
    getListings({ category: query.category, filters: query.filters }),
    getCurrentUser(),
  ]);
  const saved = await getFavoriteIds(user?.id);

  if (!listings.length)
    return (
      <div className="py-24 text-center">
        <h2 className="text-xl font-semibold">No exact matches</h2>
        <p className="mt-2 text-neutral-07">Try changing or removing some of your filters.</p>
      </div>
    );

  return (
    <div className={grid}>
      {listings.map((l) => (
        <ListingCard key={l.id} listing={l} saved={saved.has(l.id)} />
      ))}
    </div>
  );
}
