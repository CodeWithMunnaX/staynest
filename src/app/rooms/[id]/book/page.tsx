import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ChevronLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getListing } from "@/lib/data";
import { isoDate, parseISODate } from "@/lib/format";
import { BookingForm } from "@/components/BookingForm";

export const metadata: Metadata = { title: "Confirm and pay" };

export default function BookPage(props: PageProps<"/rooms/[id]/book">) {
  return (
    <div className="mx-auto max-w-[1120px] px-4 py-10 sm:px-10">
      <Suspense fallback={<div className="h-[600px] animate-pulse rounded-xl bg-neutral-01" />}>
        <Book {...props} />
      </Suspense>
    </div>
  );
}

async function Book({ params, searchParams }: PageProps<"/rooms/[id]/book">) {
  await connection();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const qs = new URLSearchParams(
    Object.entries(sp).filter((e): e is [string, string] => typeof e[1] === "string"),
  );
  await requireUser(`/rooms/${id}/book?${qs}`);
  const listing = await getListing(id);
  if (!listing) notFound();

  const one = (k: string) => qs.get(k) ?? "";
  return (
    <>
      <div className="mb-10 flex items-center gap-4">
        <Link href={`/rooms/${id}?${qs}`} aria-label="Back" className="rounded-full p-2 hover:bg-neutral-01">
          <ChevronLeft className="size-5" />
        </Link>
        <h1 className="text-[32px] font-semibold">Confirm and pay</h1>
      </div>
      <BookingForm
        listing={{
          id: listing.id,
          title: listing.title,
          placeType: listing.placeType,
          image: listing.images[0]?.url ?? null,
          hostName: listing.host.name,
          isSuperhost: listing.host.isSuperhost,
          rating: listing.rating,
          reviewCount: listing.reviews.length,
          pricePerNight: listing.pricePerNight,
          cleaningFee: listing.cleaningFee,
          serviceFee: listing.serviceFee,
          maxGuests: listing.maxGuests,
          rareFind: listing.rareFind,
        }}
        booked={listing.reservations.map((r) => ({ checkIn: isoDate(r.checkIn), checkOut: isoDate(r.checkOut) }))}
        initial={{
          checkin: parseISODate(one("checkin")) ? one("checkin") : "",
          checkout: parseISODate(one("checkout")) ? one("checkout") : "",
          guests: Math.min(listing.maxGuests, Math.max(1, Number(one("guests")) || 1)),
        }}
      />
    </>
  );
}
