import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { requireUser } from "@/lib/auth";
import { getTrips } from "@/lib/data";
import { money, plural, shortDate } from "@/lib/format";
import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/Photo";
import { CancelButton } from "@/components/CancelButton";

export const metadata: Metadata = { title: "Trips" };

export default function TripsPage({ searchParams }: PageProps<"/trips">) {
  return (
    <div className="mx-auto max-w-[1120px] px-4 py-10 sm:px-10">
      <h1 className="mb-8 text-[32px] font-semibold">Trips</h1>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-neutral-01" />}>
        <Trips searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Trips({ searchParams }: { searchParams: PageProps<"/trips">["searchParams"] }) {
  await connection();
  const user = await requireUser("/trips");
  const [trips, sp] = await Promise.all([getTrips(user.id), searchParams]);
  const booked = typeof sp.booked === "string" ? sp.booked : null;
  const now = new Date();

  if (!trips.length)
    return (
      <div className="border-y border-neutral-03 py-10">
        <h2 className="text-xl font-semibold">No trips booked...yet!</h2>
        <p className="mb-6 mt-2 text-base text-neutral-07">
          Time to dust off your bags and start planning your next adventure.
        </p>
        <ButtonLink href="/" variant="tertiary" size="small">
          Start searching
        </ButtonLink>
      </div>
    );

  const upcoming = trips.filter((t) => t.status === "CONFIRMED" && t.checkOut >= now);
  const past = trips.filter((t) => !upcoming.includes(t));

  return (
    <>
      {booked && (
        <div role="status" className="mb-8 rounded-xl border border-discount/40 bg-discount/5 p-6 text-base">
          <span className="font-semibold">You&apos;re all set!</span> Your reservation{" "}
          <span className="font-semibold">{booked}</span> is confirmed.
        </div>
      )}
      <Section title="Upcoming reservations" trips={upcoming} canCancel />
      <Section title="Where you've been" trips={past} />
    </>
  );
}

type Trip = Awaited<ReturnType<typeof getTrips>>[number];

function Section({ title, trips, canCancel }: { title: string; trips: Trip[]; canCancel?: boolean }) {
  if (!trips.length) return null;
  return (
    <section className="mb-12">
      <h2 className="mb-6 text-xl font-semibold">{title}</h2>
      <div className="grid gap-6 md:grid-cols-2">
        {trips.map((t) => (
          // Callouts › "Your reservation" — Figma
          <article key={t.id} className="rounded-xl border border-neutral-03 p-6">
            <h3 className="mb-4 text-lg font-medium">Your reservation</h3>
            <Link href={`/rooms/${t.listing.id}`} className="flex gap-4">
              {t.listing.images[0] && (
                <Photo src={t.listing.images[0].url} alt="" className="h-20 w-28 shrink-0 rounded-xl" />
              )}
              <div className="min-w-0">
                {t.status === "CANCELED" && (
                  <p className="text-xs font-semibold uppercase text-error-02">Canceled</p>
                )}
                <p className="truncate text-base font-semibold">{t.listing.title}</p>
                <p className="text-xs">Reservation code: {t.code}</p>
                <p className="mt-1 text-sm text-neutral-07">
                  {shortDate(t.checkIn)} – {shortDate(t.checkOut)} · {plural(t.guests, "guest")} · {money(t.total)}
                </p>
              </div>
            </Link>
            {canCancel && (
              <div className="mt-4 flex items-center justify-between border-t border-neutral-03 pt-4 text-sm">
                <span className="text-neutral-07">
                  {t.listing.city}, {t.listing.country} · Host {t.listing.host.name}
                </span>
                <CancelButton id={t.id} />
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
