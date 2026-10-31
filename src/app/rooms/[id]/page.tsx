import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  AlarmSmoke,
  Award,
  Bath,
  BedDouble,
  Car,
  Check,
  CookingPot,
  DoorOpen,
  Flame,
  Laptop,
  MapPin,
  Sailboat,
  Share,
  Snowflake,
  Star,
  Trophy,
  Tv,
  Umbrella,
  WashingMachine,
  Waves,
  Wifi,
  Baby,
  Sofa,
  type LucideIcon,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getFavoriteIds, getListing } from "@/lib/data";
import { isoDate, longDate, parseISODate } from "@/lib/format";
import { db } from "@/lib/db";
import { Avatar, Callout, Divider, SleepTile } from "@/components/ui/Display";
import { Accordion } from "@/components/ui/Controls";
import { ReservationCard } from "@/components/ReservationCard";
import { Reviews } from "@/components/Reviews";
import { FavoriteButton } from "@/components/FavoriteButton";
import { Photo } from "@/components/Photo";
import { LocationMap } from "@/components/ListingsMap";

const AMENITY_ICONS: Record<string, LucideIcon> = {
  Wifi,
  Kitchen: CookingPot,
  "Free parking": Car,
  Pool: Waves,
  "Hot tub": Bath,
  "Air conditioning": Snowflake,
  Washer: WashingMachine,
  "Dedicated workspace": Laptop,
  TV: Tv,
  Fireplace: Flame,
  "Lake access": Sailboat,
  "Beach access": Umbrella,
  "BBQ grill": Flame,
  "Smoke alarm": AlarmSmoke,
};

const sleepIcon = (beds: string): LucideIcon =>
  beds.includes("crib") ? Baby : beds.includes("sofa") ? Sofa : BedDouble;

export async function generateMetadata({ params }: PageProps<"/rooms/[id]">): Promise<Metadata> {
  const { id } = await params;
  const l = await db.listing.findUnique({ where: { id }, select: { title: true, city: true } });
  return { title: l ? `${l.title} – ${l.city}` : "Listing" };
}

export default function RoomPage(props: PageProps<"/rooms/[id]">) {
  return (
    <div className="mx-auto max-w-[1120px] px-4 py-6 sm:px-10">
      <Suspense fallback={<RoomSkeleton />}>
        <Room {...props} />
      </Suspense>
    </div>
  );
}

async function Room({ params, searchParams }: PageProps<"/rooms/[id]">) {
  await connection();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [listing, user] = await Promise.all([getListing(id), getCurrentUser()]);
  if (!listing) notFound();
  const saved = (await getFavoriteIds(user?.id)).has(listing.id);

  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const initial = {
    checkin: parseISODate(one("checkin")) ? one("checkin") : "",
    checkout: parseISODate(one("checkout")) ? one("checkout") : "",
    guests: Math.min(listing.maxGuests, Math.max(1, Number(one("guests")) || 1)),
  };

  const amenities = listing.amenities.split(",").filter(Boolean);
  const [hero, ...rest] = listing.images;
  const stats = [
    `${listing.maxGuests} guests`,
    `${listing.bedrooms} ${listing.bedrooms === 1 ? "bedroom" : "bedrooms"}`,
    `${listing.beds} ${listing.beds === 1 ? "bed" : "beds"}`,
    `${listing.baths} ${listing.baths === 1 ? "bath" : "baths"}`,
  ];

  return (
    <>
      {/* Title */}
      <h1 className="text-[26px] font-semibold leading-8">{listing.title}</h1>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="flex flex-wrap items-center gap-1 font-semibold">
          {listing.reviews.length > 0 && (
            <>
              <Star className="size-3.5 fill-shade-02" />
              {listing.rating.toFixed(2)} ·
              <a href="#reviews" className="underline">
                {listing.reviews.length} reviews
              </a>
              ·
            </>
          )}
          {listing.host.isSuperhost && <span className="font-normal text-neutral-07">Superhost ·</span>}
          <span className="underline">
            {listing.city}, {listing.country}
          </span>
        </p>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 rounded-lg px-2 py-1.5 font-semibold underline hover:bg-neutral-01">
            <Share className="size-4" /> Share
          </button>
          <FavoriteButton listingId={listing.id} saved={saved} variant="inline" />
        </div>
      </div>

      {/* Gallery */}
      <div className="mt-6 grid h-[300px] grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-xl sm:h-[420px]">
        {hero && <Photo src={hero.url} alt={listing.title} className="col-span-4 row-span-2 size-full sm:col-span-2" />}
        {rest.slice(0, 4).map((img) => (
          <Photo key={img.id} src={img.url} alt="" className="hidden size-full hover:brightness-90 sm:block" />
        ))}
      </div>

      <div className="mt-10 grid gap-16 lg:grid-cols-[1fr_370px]">
        <div>
          <div className="flex items-center justify-between gap-4 pb-8">
            <div>
              <h2 className="text-xl font-semibold">
                {listing.placeType} hosted by {listing.host.name}
              </h2>
              <p className="mt-1 text-base text-neutral-07">{stats.join(" · ")}</p>
            </div>
            <Avatar src={listing.host.avatarUrl} name={listing.host.name} size={56} />
          </div>
          <Divider />

          <ul className="space-y-6 py-8">
            {listing.host.isSuperhost && (
              <Highlight icon={Award} title={`${listing.host.name} is a Superhost`}>
                Superhosts are experienced, highly rated hosts who are committed to providing great stays.
              </Highlight>
            )}
            <Highlight icon={DoorOpen} title="Self check-in">
              Check yourself in with the smartlock.
            </Highlight>
            <Highlight icon={MapPin} title="Great location">
              95% of recent guests gave the location a 5-star rating.
            </Highlight>
          </ul>
          <Divider />

          <p className="whitespace-pre-line py-8 text-base leading-6">{listing.description}</p>
          <Divider />

          {listing.sleepAreas.length > 0 && (
            <section className="py-12">
              <h2 className="mb-6 text-xl font-semibold">Where you&apos;ll sleep</h2>
              <div className="no-scrollbar flex gap-4 overflow-x-auto">
                {listing.sleepAreas.map((s) => (
                  <SleepTile key={s.id} icon={sleepIcon(s.beds)} name={s.name} beds={s.beds} />
                ))}
              </div>
            </section>
          )}
          <Divider />

          <section className="py-12">
            <h2 className="mb-6 text-xl font-semibold">What this place offers</h2>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {amenities.map((a) => {
                const Icon = AMENITY_ICONS[a] ?? Check;
                return (
                  <li key={a} className="flex items-center gap-4 text-base">
                    <Icon className="size-6" strokeWidth={1.5} /> {a}
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <aside className="space-y-6">
          <div className="sticky top-28 space-y-6">
            {listing.rareFind && (
              <Callout title="This is a rare find.">
                {listing.host.name}&apos;s place on StayNest is usually fully booked.
              </Callout>
            )}
            <ReservationCard
              listing={listing}
              rating={listing.rating}
              reviewCount={listing.reviews.length}
              booked={listing.reservations.map((r) => ({ checkIn: isoDate(r.checkIn), checkOut: isoDate(r.checkOut) }))}
              initial={initial}
            />
          </div>
        </aside>
      </div>

      <Divider />
      <Reviews
        rating={listing.rating}
        reviews={listing.reviews}
        breakdown={{
          Cleanliness: listing.cleanliness,
          Accuracy: listing.accuracy,
          Communication: listing.communication,
          Location: listing.location,
          "Check-in": listing.checkIn,
          Value: listing.value,
        }}
      />
      <Divider />

      <section className="py-12">
        <h2 className="mb-6 text-xl font-semibold">Where you&apos;ll be</h2>
        <LocationMap lat={listing.lat} lng={listing.lng} label={listing.title} />
        <p className="mt-6 text-base font-semibold">
          {listing.city}, {listing.country}
        </p>
        <p className="mt-1 text-sm text-neutral-07">Exact location is provided after booking.</p>
      </section>
      <Divider />

      <section className="py-12">
        <div className="mb-6 flex items-center gap-4">
          <Avatar src={listing.host.avatarUrl} name={listing.host.name} size={56} />
          <div>
            <h2 className="text-xl font-semibold">Hosted by {listing.host.name}</h2>
            <p className="text-sm text-neutral-07">Joined in {longDate(listing.host.createdAt)}</p>
          </div>
        </div>
        <p className="flex items-center gap-2 text-base">
          <Trophy className="size-4" /> {listing.reviews.length} reviews ·{" "}
          {listing.host.isSuperhost ? "Superhost" : "Identity verified"}
        </p>
      </section>
      <Divider />

      <section className="max-w-[640px] py-12">
        <h2 className="mb-2 text-xl font-semibold">Things to know</h2>
        <Accordion
          items={[
            {
              q: "What is NestCover?",
              a: (
                <>
                  NestCover is comprehensive protection included for free with every booking. It includes
                  protection from Host cancellations, listing inaccuracies, and other issues like trouble
                  checking in, as well as a 24-hour safety line.
                  <Link href="/help" className="mt-6 block font-semibold text-shade-02 underline">
                    Learn more about how NestCover protects your booking
                  </Link>
                </>
              ),
            },
            { q: "House rules", a: "Check-in after 3:00 PM · Checkout before 11:00 AM · No parties or events." },
            { q: "Cancellation policy", a: "Free cancellation for 48 hours. Cancel before check-in for a partial refund." },
            { q: "Safety & property", a: "Carbon monoxide alarm · Smoke alarm · Security camera on property exterior." },
          ]}
        />
      </section>
    </>
  );
}

function Highlight({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-6">
      <Icon className="mt-0.5 size-6 shrink-0" strokeWidth={1.5} />
      <div>
        <div className="text-base font-semibold">{title}</div>
        <div className="text-sm text-neutral-07">{children}</div>
      </div>
    </li>
  );
}

function RoomSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-8 w-2/3 rounded bg-neutral-02" />
      <div className="mt-3 h-4 w-1/3 rounded bg-neutral-02" />
      <div className="mt-6 h-[420px] rounded-xl bg-neutral-02" />
      <div className="mt-10 grid gap-16 lg:grid-cols-[1fr_370px]">
        <div className="space-y-4">
          <div className="h-6 w-1/2 rounded bg-neutral-02" />
          <div className="h-4 w-1/3 rounded bg-neutral-02" />
        </div>
        <div className="h-80 rounded-xl bg-neutral-02" />
      </div>
    </div>
  );
}
