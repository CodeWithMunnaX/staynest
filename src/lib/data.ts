import "server-only";
import { db } from "./db";
import type { Prisma } from "@prisma/client";
import { PRICE_MAX, PRICE_MIN, parseFilters, type Filters } from "./filters";
import { CATEGORIES } from "./categories";
import { parseISODate } from "./format";

const cardInclude = {
  images: { orderBy: { position: "asc" }, take: 5 },
  host: { select: { isSuperhost: true } },
  _count: { select: { reviews: true } },
} satisfies Prisma.ListingInclude;

export type ListingCardData = Prisma.ListingGetPayload<{ include: typeof cardInclude }> & {
  rating: number;
};

async function withRatings<T extends { id: string }>(rows: T[]) {
  const agg = await db.review.groupBy({
    by: ["listingId"],
    where: { listingId: { in: rows.map((r) => r.id) } },
    _avg: { rating: true },
  });
  const map = new Map(agg.map((a) => [a.listingId, a._avg.rating ?? 0]));
  return rows.map((r) => ({ ...r, rating: Math.round((map.get(r.id) ?? 0) * 100) / 100 }));
}

export type ListingQuery = {
  category?: string;
  where?: string;
  guests?: number;
  checkIn?: Date | null;
  checkOut?: Date | null;
  filters?: Filters;
};

function buildWhere(filter: ListingQuery): Prisma.ListingWhereInput {
  const and: Prisma.ListingWhereInput[] = [];
  if (filter.category) and.push({ category: filter.category });
  if (filter.where) {
    const q = filter.where;
    and.push({ OR: [{ city: { contains: q } }, { country: { contains: q } }, { title: { contains: q } }] });
  }
  if (filter.guests && filter.guests > 1) and.push({ maxGuests: { gte: filter.guests } });
  if (filter.checkIn && filter.checkOut) {
    and.push({
      reservations: {
        none: {
          status: "CONFIRMED",
          checkIn: { lt: filter.checkOut },
          checkOut: { gt: filter.checkIn },
        },
      },
    });
  }
  const f = filter.filters;
  if (f) {
    if (f.place === "entire") and.push({ placeType: { startsWith: "Entire" } });
    if (f.place === "room") and.push({ NOT: { placeType: { startsWith: "Entire" } } });
    if (f.minPrice > PRICE_MIN) and.push({ pricePerNight: { gte: f.minPrice } });
    if (f.maxPrice < PRICE_MAX) and.push({ pricePerNight: { lte: f.maxPrice } });
    if (f.bedrooms) and.push({ bedrooms: { gte: f.bedrooms } });
    if (f.beds) and.push({ beds: { gte: f.beds } });
    if (f.baths) and.push({ baths: { gte: f.baths } });
    if (f.types.length) and.push({ propertyType: { in: f.types } });
    // amenities are stored comma separated
    for (const a of f.amenities) and.push({ amenities: { contains: a } });
    if (f.instant) and.push({ instantBook: true });
  }
  return { AND: and };
}

export async function getListings(filter: ListingQuery) {
  const rows = await db.listing.findMany({
    where: buildWhere(filter),
    include: cardInclude,
    orderBy: { createdAt: "asc" },
  });
  return withRatings(rows);
}

export function countListings(filter: ListingQuery) {
  return db.listing.count({ where: buildWhere(filter) });
}

/** URL search params (home, /search, Filters modal) → a validated listing query */
export function listingQueryFromParams(sp: Record<string, string | string[] | undefined>): ListingQuery {
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string).trim() : "");
  const category = one("category");
  const checkIn = parseISODate(one("checkin"));
  const checkOut = parseISODate(one("checkout"));
  return {
    category: CATEGORIES.some((c) => c.label === category) ? category : undefined,
    where: one("where") || undefined,
    guests: Math.max(1, Number(one("guests")) || 1),
    checkIn: checkIn && checkOut && checkOut > checkIn ? checkIn : null,
    checkOut: checkIn && checkOut && checkOut > checkIn ? checkOut : null,
    filters: parseFilters(sp),
  };
}

export async function getListing(id: string) {
  const listing = await db.listing.findUnique({
    where: { id },
    include: {
      images: { orderBy: { position: "asc" } },
      sleepAreas: { orderBy: { position: "asc" } },
      host: { select: { id: true, name: true, avatarUrl: true, isSuperhost: true, createdAt: true } },
      reviews: {
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true, avatarUrl: true } } },
      },
      reservations: {
        where: { status: "CONFIRMED", checkOut: { gte: new Date() } },
        select: { checkIn: true, checkOut: true },
      },
    },
  });
  if (!listing) return null;
  const n = listing.reviews.length;
  const rating = n ? Math.round((listing.reviews.reduce((s, r) => s + r.rating, 0) / n) * 100) / 100 : 0;
  return { ...listing, rating };
}

export async function getFavoriteIds(userId: string | undefined) {
  if (!userId) return new Set<string>();
  const favs = await db.favorite.findMany({ where: { userId }, select: { listingId: true } });
  return new Set(favs.map((f) => f.listingId));
}

export async function getWishlist(userId: string) {
  const favs = await db.favorite.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { listing: { include: cardInclude } },
  });
  return withRatings(favs.map((f) => f.listing));
}

export function getTrips(userId: string) {
  return db.reservation.findMany({
    where: { userId },
    orderBy: { checkIn: "desc" },
    include: {
      listing: {
        select: {
          id: true,
          title: true,
          city: true,
          country: true,
          images: { orderBy: { position: "asc" }, take: 1 },
          host: { select: { name: true } },
        },
      },
    },
  });
}

export async function getHostListings(userId: string) {
  const rows = await db.listing.findMany({
    where: { hostId: userId },
    orderBy: { createdAt: "desc" },
    include: { ...cardInclude, _count: { select: { reviews: true, reservations: true } } },
  });
  return withRatings(rows);
}
