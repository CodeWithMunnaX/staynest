import { money, priceBreakdown } from "@/lib/format";

/** Price breakdown rows — Figma › Cards (underlined labels, green discount) */
export function PriceRows({
  listing,
  nights,
  totalLabel = "Total before taxes",
}: {
  listing: { pricePerNight: number; cleaningFee: number; serviceFee: number };
  nights: number;
  totalLabel?: string;
}) {
  const p = priceBreakdown(listing, nights);
  const row = "flex justify-between text-base";
  const label = "underline underline-offset-2";
  return (
    <div>
      <div className="space-y-3">
        <div className={row}>
          <span className={label}>
            {money(listing.pricePerNight)} x {nights} {nights === 1 ? "night" : "nights"}
          </span>
          <span>{money(p.base)}</span>
        </div>
        {p.discount !== 0 && (
          <div className={row}>
            <span className={label}>Long stay discount</span>
            <span className="text-discount">{money(p.discount)}</span>
          </div>
        )}
        <div className={row}>
          <span className={label}>Cleaning fee</span>
          <span>{money(p.cleaningFee)}</span>
        </div>
        <div className={row}>
          <span className={label}>Service fee</span>
          <span>{money(p.serviceFee)}</span>
        </div>
      </div>
      <hr className="my-6 border-neutral-03" />
      <div className="flex justify-between text-base font-semibold">
        <span>{totalLabel}</span>
        <span>{money(p.total)}</span>
      </div>
    </div>
  );
}
