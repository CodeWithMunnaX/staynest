import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Plus, Star } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getHostListings } from "@/lib/data";
import { money } from "@/lib/format";
import { ButtonLink } from "@/components/ui/Button";
import { DeleteListingButton } from "@/components/CancelButton";
import { Photo } from "@/components/Photo";

export const metadata: Metadata = { title: "Your listings" };

export default function HostPage() {
  return (
    <div className="mx-auto max-w-[1120px] px-4 py-10 sm:px-10">
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="text-[32px] font-semibold">Your listings</h1>
        <ButtonLink href="/host/new" variant="tertiary" size="small" className="gap-1.5">
          <Plus className="size-4" /> Create listing
        </ButtonLink>
      </div>
      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-neutral-01" />}>
        <Listings />
      </Suspense>
    </div>
  );
}

async function Listings() {
  await connection();
  const user = await requireUser("/host");
  const listings = await getHostListings(user.id);

  if (!listings.length)
    return (
      <div className="rounded-xl border border-neutral-03 p-10 text-center">
        <h2 className="text-xl font-semibold">You don&apos;t have any listings yet</h2>
        <p className="mb-6 mt-2 text-neutral-07">Earn money by sharing your extra space with travelers.</p>
        <ButtonLink href="/host/new" size="small">
          List your home
        </ButtonLink>
      </div>
    );

  return (
    <div className="overflow-x-auto rounded-xl border border-neutral-03">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-neutral-03 bg-neutral-01 text-xs font-semibold text-neutral-07">
          <tr>
            <th className="px-6 py-3">Listing</th>
            <th className="px-6 py-3">Location</th>
            <th className="px-6 py-3">Price</th>
            <th className="px-6 py-3">Rating</th>
            <th className="px-6 py-3">Bookings</th>
            <th className="px-6 py-3" />
          </tr>
        </thead>
        <tbody>
          {listings.map((l) => (
            <tr key={l.id} className="border-b border-neutral-03 last:border-0">
              <td className="px-6 py-4">
                <Link href={`/rooms/${l.id}`} className="flex items-center gap-4 font-semibold hover:underline">
                  {l.images[0] && <Photo src={l.images[0].url} alt="" className="h-12 w-16 shrink-0 rounded-lg" />}
                  <span className="line-clamp-2">{l.title}</span>
                </Link>
              </td>
              <td className="px-6 py-4">
                {l.city}, {l.country}
              </td>
              <td className="px-6 py-4">{money(l.pricePerNight)}</td>
              <td className="px-6 py-4">
                {l.rating > 0 ? (
                  <span className="flex items-center gap-1">
                    <Star className="size-3 fill-shade-02" /> {l.rating.toFixed(2)}
                  </span>
                ) : (
                  <span className="text-neutral-07">New</span>
                )}
              </td>
              <td className="px-6 py-4">{l._count.reservations}</td>
              <td className="px-6 py-4 text-right">
                <DeleteListingButton id={l.id} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
