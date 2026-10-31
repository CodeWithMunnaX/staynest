export const money = (n: number) =>
  `${n < 0 ? "-" : ""}$${Math.abs(n).toLocaleString("en-US")}`;

export const shortDate = (d: Date) =>
  d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export const longDate = (d: Date) =>
  d.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

export const slashDate = (d: Date) =>
  d.toLocaleDateString("en-US", { month: "numeric", day: "numeric", year: "numeric", timeZone: "UTC" });

/** "2026-11-02" → Date at UTC midnight, or null */
export function parseISODate(v: string | null | undefined): Date | null {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const d = new Date(`${v}T00:00:00Z`);
  return isNaN(d.getTime()) ? null : d;
}

export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

export const nightsBetween = (a: Date, b: Date) =>
  Math.max(0, Math.round((b.getTime() - a.getTime()) / 86_400_000));

export function priceBreakdown(
  l: { pricePerNight: number; cleaningFee: number; serviceFee: number },
  nights: number,
) {
  const base = l.pricePerNight * nights;
  // "Long stay discount" from the kit: 10% off for 5+ nights
  const discount = nights >= 5 ? -Math.round(base * 0.1) : 0;
  const total = base + discount + l.cleaningFee + l.serviceFee;
  return { base, discount, cleaningFee: l.cleaningFee, serviceFee: l.serviceFee, total };
}

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
