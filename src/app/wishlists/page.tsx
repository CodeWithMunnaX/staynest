import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Heart } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getWishlist } from "@/lib/data";
import { ListingCard, ListingGridSkeleton } from "@/components/ListingCard";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Wishlists" };

export default function WishlistsPage() {
  return (
    <div className="mx-auto max-w-[1760px] px-4 py-10 sm:px-10 xl:px-20">
      <h1 className="mb-8 text-[32px] font-semibold">Wishlists</h1>
      <Suspense fallback={<ListingGridSkeleton count={4} />}>
        <Wishlist />
      </Suspense>
    </div>
  );
}

async function Wishlist() {
  await connection();
  const user = await requireUser("/wishlists");
  const listings = await getWishlist(user.id);

  if (!listings.length)
    return (
      <div className="max-w-md py-10">
        <h2 className="text-xl font-semibold">Create your first wishlist</h2>
        <p className="mb-6 mt-2 flex flex-wrap items-center gap-1 text-base text-neutral-07">
          As you search, tap the <Heart className="size-4 fill-primary-02 text-primary-02" /> icon to save your
          favorite places to stay.
        </p>
        <ButtonLink href="/" variant="secondary" size="small">
          Explore homes
        </ButtonLink>
      </div>
    );

  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
      {listings.map((l) => (
        <ListingCard key={l.id} listing={l} saved />
      ))}
    </div>
  );
}
