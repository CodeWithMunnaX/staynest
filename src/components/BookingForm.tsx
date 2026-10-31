"use client";

import { useActionState, useState } from "react";
import { CreditCard, Star, Trophy } from "lucide-react";
import { reserve } from "@/app/actions";
import { nightsBetween, parseISODate, slashDate } from "@/lib/format";
import { Button, TextLink } from "./ui/Button";
import { Checkbox, Counter } from "./ui/Controls";
import { Input, Select, Textarea } from "./ui/Input";
import { Callout, Divider } from "./ui/Display";
import { PillTabs } from "./Tabs";
import { PriceRows } from "./PriceRows";
import { Photo } from "./Photo";
import { DateRangeCalendar } from "./DateRangeCalendar";

type Listing = {
  id: string;
  title: string;
  placeType: string;
  image: string | null;
  hostName: string;
  isSuperhost: boolean;
  rating: number;
  reviewCount: number;
  pricePerNight: number;
  cleaningFee: number;
  serviceFee: number;
  maxGuests: number;
  rareFind: boolean;
};

export function BookingForm({
  listing,
  initial,
  booked,
}: {
  listing: Listing;
  initial: { checkin: string; checkout: string; guests: number };
  booked: { checkIn: string; checkOut: string }[];
}) {
  const [state, action, pending] = useActionState(reserve, undefined);
  const [checkin, setCheckin] = useState(initial.checkin);
  const [checkout, setCheckout] = useState(initial.checkout);
  const [guests, setGuests] = useState(initial.guests);
  const [editing, setEditing] = useState<"dates" | "guests" | null>(null);

  const a = parseISODate(checkin);
  const b = parseISODate(checkout);
  const nights = a && b ? nightsBetween(a, b) : 0;

  return (
    <form action={action} className="grid gap-16 lg:grid-cols-[1fr_440px]">
      <input type="hidden" name="listingId" value={listing.id} />
      <input type="hidden" name="checkin" value={checkin} />
      <input type="hidden" name="checkout" value={checkout} />
      <input type="hidden" name="guests" value={guests} />

      <div>
        {listing.rareFind && (
          <Callout title="This is a rare find." className="mb-8">
            {listing.hostName}&apos;s place on StayNest is usually fully booked.
          </Callout>
        )}

        <h2 className="mb-6 text-xl font-semibold">Your trip</h2>
        <div className="flex items-start justify-between">
          <div>
            <div className="text-base font-semibold">Dates</div>
            <div className="text-base">
              {a && b ? `${slashDate(a)} – ${slashDate(b)}` : "Add dates"}
            </div>
          </div>
          <button type="button" onClick={() => setEditing(editing === "dates" ? null : "dates")} className="text-base font-semibold underline">
            Edit
          </button>
        </div>
        {editing === "dates" && (
          <div className="mt-4 rounded-xl border border-neutral-03 p-6">
            <DateRangeCalendar
              start={checkin}
              end={checkout}
              months={1}
              blocked={booked}
              onChange={(s, e) => {
                setCheckin(s);
                setCheckout(e);
                if (e) setEditing(null);
              }}
            />
          </div>
        )}
        <div className="mt-6 flex items-start justify-between">
          <div>
            <div className="text-base font-semibold">Guests</div>
            <div className="text-base">
              {guests} {guests === 1 ? "guest" : "guests"}
            </div>
          </div>
          <button type="button" onClick={() => setEditing(editing === "guests" ? null : "guests")} className="text-base font-semibold underline">
            Edit
          </button>
        </div>
        {editing === "guests" && (
          <Counter label="Guests" min={1} max={listing.maxGuests} value={guests} onChange={setGuests} />
        )}

        <Divider className="my-8" />

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-semibold">Pay with</h2>
          <PillTabs tabs={["Pay in full", "Pay part now"]} />
        </div>
        <div className="space-y-3">
          <Select label="Payment method" icon={<CreditCard className="size-5" strokeWidth={1.5} />} defaultValue="card">
            <option value="card">Credit or debit card</option>
            <option value="upi">UPI</option>
            <option value="paypal">PayPal</option>
          </Select>
          <Input placeholder="Card number" inputMode="numeric" autoComplete="cc-number" helper="Demo only — card details are not stored." />
          <div className="grid grid-cols-2 gap-3">
            <Input placeholder="Expiration" autoComplete="cc-exp" />
            <Input placeholder="CVV" inputMode="numeric" autoComplete="cc-csc" />
          </div>
          <Input placeholder="ZIP code" autoComplete="postal-code" />
        </div>

        <Divider className="my-8" />

        <h2 className="mb-2 text-xl font-semibold">Required for your trip</h2>
        <Textarea
          name="message"
          label="Message the host"
          placeholder={`Let ${listing.hostName} know a little about yourself and why you're coming.`}
          maxLength={1000}
        />

        <Divider className="my-8" />

        <Checkbox
          name="agree"
          label={
            <>
              I agree to the <TextLink href="/help">House Rules</TextLink>,{" "}
              <TextLink href="/help" tone="blue">Terms of Service</TextLink> and that I&apos;ll pay the total shown.
            </>
          }
        />

        {state?.error && (
          <p role="alert" className="mt-6 rounded-lg border border-error-02 bg-error-01 px-4 py-3 text-sm text-error-02">
            {state.error}
          </p>
        )}

        <Button type="submit" loading={pending} disabled={!nights} className="mt-8 sm:w-auto sm:px-16">
          Confirm and pay
        </Button>
      </div>

      {/* Price details card — Figma › Cards (booking protection) */}
      <aside>
        <div className="sticky top-28 rounded-xl border border-neutral-03 p-6">
          <div className="flex gap-4">
            {listing.image && <Photo src={listing.image} alt="" className="h-24 w-28 shrink-0 rounded-lg" />}
            <div className="min-w-0">
              <p className="text-xs text-neutral-07">{listing.placeType}</p>
              <p className="text-sm">{listing.title}</p>
              <p className="mt-2 flex flex-wrap items-center gap-1 text-xs">
                <Star className="size-3 fill-shade-02" />
                <span className="font-semibold">{listing.rating.toFixed(2)}</span>
                <span className="text-neutral-07">({listing.reviewCount} reviews)</span>
                {listing.isSuperhost && (
                  <>
                    · <Trophy className="size-3" /> Superhost
                  </>
                )}
              </p>
            </div>
          </div>
          <Divider className="my-6" />
          <p className="text-sm">
            Your booking is protected by{" "}
            <span className="font-extrabold text-primary-02">
              air<span className="text-shade-02">cover</span>
            </span>
          </p>
          <Divider className="my-6" />
          <h2 className="mb-6 text-xl font-semibold">Price details</h2>
          {nights > 0 ? (
            <PriceRows listing={listing} nights={nights} totalLabel="Total (USD)" />
          ) : (
            <p className="text-sm text-neutral-07">Add your travel dates for exact pricing.</p>
          )}
        </div>
      </aside>
    </form>
  );
}
