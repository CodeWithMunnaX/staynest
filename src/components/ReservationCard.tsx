"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronDown, Star } from "lucide-react";
import { money, nightsBetween, parseISODate, slashDate } from "@/lib/format";
import { DateRangeCalendar } from "./DateRangeCalendar";
import { Button } from "./ui/Button";
import { Counter } from "./ui/Controls";
import { PriceRows } from "./PriceRows";

type Props = {
  listing: {
    id: string;
    pricePerNight: number;
    oldPrice: number | null;
    cleaningFee: number;
    serviceFee: number;
    maxGuests: number;
  };
  rating: number;
  reviewCount: number;
  booked: { checkIn: string; checkOut: string }[];
  initial: { checkin: string; checkout: string; guests: number };
};

/** Reservation card — Figma › Cards (price · CHECK-IN/CHECKOUT/GUESTS box · Reserve · breakdown) */
export function ReservationCard({ listing, rating, reviewCount, booked, initial }: Props) {
  const router = useRouter();
  const [checkin, setCheckin] = useState(initial.checkin);
  const [checkout, setCheckout] = useState(initial.checkout);
  const [guests, setGuests] = useState(initial.guests);
  const [guestsOpen, setGuestsOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);

  const a = parseISODate(checkin);
  const b = parseISODate(checkout);
  const nights = a && b ? nightsBetween(a, b) : 0;
  const clash =
    a && b && booked.some((r) => a < parseISODate(r.checkOut)! && b > parseISODate(r.checkIn)!);

  const reserve = () => {
    if (!nights) {
      setCalendarOpen(true);
      return;
    }
    router.push(`/rooms/${listing.id}/book?checkin=${checkin}&checkout=${checkout}&guests=${guests}`);
  };

  const cellLabel = "block text-micro font-bold uppercase";
  const cellValue = "block text-sm";

  return (
    <div className="rounded-xl border border-neutral-03 p-6 shadow-elevation-03">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <p>
          {listing.oldPrice && (
            <span className="mr-1.5 text-xl text-neutral-07 line-through">{money(listing.oldPrice)}</span>
          )}
          <span className="text-xl font-semibold">{money(listing.pricePerNight)}</span>{" "}
          <span className="text-base">night</span>
        </p>
        {reviewCount > 0 && (
          <p className="flex items-center gap-1 text-sm">
            <Star className="size-3 fill-shade-02" />
            {rating.toFixed(2)} · <span className="text-neutral-07">{reviewCount} reviews</span>
          </p>
        )}
      </div>

      <div className="relative rounded-lg border border-neutral-06">
        <button
          type="button"
          onClick={() => {
            setCalendarOpen(true);
            setGuestsOpen(false);
          }}
          className="grid w-full grid-cols-2 text-left"
        >
          <span className="border-r border-neutral-06 px-3 py-2.5">
            <span className={cellLabel}>Check-in</span>
            <span className={cellValue}>{a ? slashDate(a) : "Add date"}</span>
          </span>
          <span className="px-3 py-2.5">
            <span className={cellLabel}>Checkout</span>
            <span className={cellValue}>{b ? slashDate(b) : "Add date"}</span>
          </span>
        </button>
        {calendarOpen && (
          <div className="absolute -right-6 -top-6 z-30 w-[calc(100vw-32px)] max-w-[680px] rounded-xl bg-shade-01 p-8 shadow-elevation-01 max-md:right-auto max-md:-left-6">
            <div className="mb-6">
              <h3 className="text-xl font-semibold">
                {nights ? `${nights} ${nights === 1 ? "night" : "nights"}` : "Select dates"}
              </h3>
              <p className="text-sm text-neutral-07">
                {a && b ? `${slashDate(a)} – ${slashDate(b)}` : "Add your travel dates for exact pricing"}
              </p>
            </div>
            <DateRangeCalendar
              start={checkin}
              end={checkout}
              blocked={booked}
              onChange={(s, e) => {
                setCheckin(s);
                setCheckout(e);
              }}
            />
            <div className="mt-6 flex justify-end gap-4">
              <button
                type="button"
                onClick={() => {
                  setCheckin("");
                  setCheckout("");
                }}
                className="rounded-lg px-2 text-sm font-semibold underline hover:bg-neutral-01"
              >
                Clear dates
              </button>
              <Button variant="secondary" size="small" onClick={() => setCalendarOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => setGuestsOpen((v) => !v)}
          className="flex w-full items-center justify-between border-t border-neutral-06 px-3 py-2.5 text-left"
        >
          <span>
            <span className={cellLabel}>Guests</span>
            <span className="text-sm">
              {guests} {guests === 1 ? "guest" : "guests"}
            </span>
          </span>
          <ChevronDown className={`size-4 transition-transform ${guestsOpen ? "rotate-180" : ""}`} />
        </button>
        {guestsOpen && (
          <div className="absolute inset-x-0 top-full z-20 mt-1 rounded-lg bg-shade-01 px-4 shadow-elevation-01">
            <Counter
              label="Guests"
              description={`This place has a maximum of ${listing.maxGuests} guests`}
              min={1}
              max={listing.maxGuests}
              value={guests}
              onChange={setGuests}
            />
          </div>
        )}
      </div>

      {clash && (
        <p className="mt-3 text-sm text-error-02">Those dates are not available. Please pick other dates.</p>
      )}

      <Button className="mt-4" onClick={reserve} disabled={!!clash}>
        {nights ? "Reserve" : "Check availability"}
      </Button>

      {nights > 0 && !clash && (
        <>
          <p className="my-4 text-center text-sm text-neutral-07">You won&apos;t be charged yet</p>
          <PriceRows listing={listing} nights={nights} />
        </>
      )}
    </div>
  );
}
