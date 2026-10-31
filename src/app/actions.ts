"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { db } from "@/lib/db";
import { countListings, listingQueryFromParams } from "@/lib/data";
import { createSession, deleteSession, getSessionUserId } from "@/lib/session";
import { nightsBetween, parseISODate, priceBreakdown } from "@/lib/format";
import { AMENITIES, PROPERTY_TYPES } from "@/lib/categories";

export type FormState = { error?: string; fields?: Record<string, string> } | undefined;

// Only allow same-site relative redirects after login
const safeNext = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "");
  return s.startsWith("/") && !s.startsWith("//") ? s : "/";
};

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

async function requireUserId(next: string) {
  const userId = await getSessionUserId();
  if (!userId) redirect(`/login?next=${encodeURIComponent(next)}`);
  return userId;
}

/* ───────── Auth ───────── */

export async function signup(_: FormState, fd: FormData): Promise<FormState> {
  const name = str(fd, "name");
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const fields = { name, email };

  if (name.length < 2) return { error: "Please enter your name.", fields };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter a valid email address.", fields };
  if (password.length < 8) return { error: "Password must be at least 8 characters.", fields };
  if (await db.user.findUnique({ where: { email } }))
    return { error: "An account with this email already exists.", fields };

  const user = await db.user.create({
    data: { name, email, passwordHash: await bcrypt.hash(password, 10) },
  });
  await createSession(user.id);
  redirect(safeNext(fd.get("next")));
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash)))
    return { error: "Email or password is incorrect.", fields: { email } };
  await createSession(user.id);
  redirect(safeNext(fd.get("next")));
}

export async function logout() {
  await deleteSession();
  redirect("/");
}

/* ───────── Filters ───────── */

/** Live "Show N places" count for the Filters modal; `qs` is the would-be query string. */
export async function countPlaces(qs: string): Promise<number> {
  return countListings(listingQueryFromParams(Object.fromEntries(new URLSearchParams(qs))));
}

/* ───────── Wishlist ───────── */

export async function toggleFavorite(listingId: string): Promise<boolean> {
  const userId = await requireUserId(`/rooms/${listingId}`);
  const key = { userId_listingId: { userId, listingId } };
  const existing = await db.favorite.findUnique({ where: key });
  if (existing) await db.favorite.delete({ where: key });
  else await db.favorite.create({ data: { userId, listingId } });
  refresh();
  return !existing;
}

/* ───────── Reservations ───────── */

export async function reserve(_: FormState, fd: FormData): Promise<FormState> {
  const listingId = str(fd, "listingId");
  const userId = await requireUserId(`/rooms/${listingId}`);
  const checkIn = parseISODate(str(fd, "checkin"));
  const checkOut = parseISODate(str(fd, "checkout"));
  const guests = Number(fd.get("guests") ?? 1);

  const listing = await db.listing.findUnique({ where: { id: listingId } });
  if (!listing) return { error: "This listing no longer exists." };
  if (!checkIn || !checkOut) return { error: "Please choose your check-in and checkout dates." };
  const today = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z");
  if (checkIn < today) return { error: "Check-in can't be in the past." };
  const nights = nightsBetween(checkIn, checkOut);
  if (nights < 1) return { error: "Checkout must be after check-in." };
  if (!Number.isInteger(guests) || guests < 1 || guests > listing.maxGuests)
    return { error: `This place allows up to ${listing.maxGuests} guests.` };
  if (str(fd, "agree") !== "on") return { error: "Please agree to the house rules to continue." };

  const clash = await db.reservation.findFirst({
    where: {
      listingId,
      status: "CONFIRMED",
      checkIn: { lt: checkOut },
      checkOut: { gt: checkIn },
    },
  });
  if (clash) return { error: "Those dates are already booked. Try different dates." };

  const code = Array.from({ length: 10 }, () =>
    "ABCDEFGHJKLMNPQRSTUVWXYZ23456789".charAt(Math.floor(Math.random() * 32)),
  ).join("");
  await db.reservation.create({
    data: {
      code,
      listingId,
      userId,
      checkIn,
      checkOut,
      guests,
      nights,
      total: priceBreakdown(listing, nights).total,
      message: str(fd, "message") || null,
    },
  });
  redirect(`/trips?booked=${code}`);
}

export async function cancelReservation(id: string) {
  const userId = await requireUserId("/trips");
  await db.reservation.updateMany({
    where: { id, userId, status: "CONFIRMED" },
    data: { status: "CANCELED" },
  });
  refresh();
}

/* ───────── Hosting ───────── */

export async function createListing(_: FormState, fd: FormData): Promise<FormState> {
  const userId = await requireUserId("/host/new");
  const fields = Object.fromEntries(
    ["title", "description", "city", "country", "price", "images"].map((k) => [k, str(fd, k)]),
  );
  const propertyType = str(fd, "propertyType");
  const placeType = str(fd, "placeType");
  const price = Number(fields.price);
  const bedrooms = Number(fd.get("bedrooms") ?? 1);
  const beds = Number(fd.get("beds") ?? 1);
  const baths = Number(fd.get("baths") ?? 1);
  const maxGuests = Number(fd.get("guests") ?? 2);

  if (!PROPERTY_TYPES.some((p) => p.label === propertyType))
    return { error: "Choose which of these best describes your place.", fields };
  if (!placeType) return { error: "Choose what type of place guests will have.", fields };
  if (fields.title.length < 5) return { error: "Give your place a title (5+ characters).", fields };
  if (!fields.city || !fields.country) return { error: "Add the city and country.", fields };
  if (!Number.isInteger(price) || price < 10 || price > 10000)
    return { error: "Set a nightly price between $10 and $10,000.", fields };

  const urls = fields.images
    .split(/\s+/)
    .filter((s) => /^https:\/\/\S+$/.test(s))
    .slice(0, 10);
  const amenities = fd.getAll("amenities").map(String).filter((a) => AMENITIES.includes(a));

  const listing = await db.listing.create({
    data: {
      title: fields.title,
      description: fields.description || `A lovely ${propertyType.toLowerCase()} in ${fields.city}.`,
      placeType,
      propertyType,
      category: str(fd, "category") || "Trending",
      city: fields.city,
      country: fields.country,
      lat: 20 + Math.random() * 20,
      lng: 70 + Math.random() * 20,
      pricePerNight: price,
      cleaningFee: Math.round(price * 0.15),
      serviceFee: Math.round(price * 0.12),
      maxGuests,
      bedrooms,
      beds,
      baths,
      amenities: amenities.join(","),
      instantBook: str(fd, "instantBook") === "on",
      hostId: userId,
      images: {
        create: (urls.length
          ? urls
          : ["https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1200&q=70"]
        ).map((url, position) => ({ url, position })),
      },
      sleepAreas: {
        create: Array.from({ length: bedrooms }, (_, k) => ({
          name: `Bedroom ${k + 1}`,
          beds: k === 0 ? "1 queen bed" : "1 double bed",
          position: k,
        })),
      },
    },
  });
  redirect(`/rooms/${listing.id}`);
}

export async function deleteListing(id: string) {
  const userId = await requireUserId("/host");
  await db.listing.deleteMany({ where: { id, hostId: userId } });
  refresh();
}
