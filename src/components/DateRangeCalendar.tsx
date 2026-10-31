"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const WEEK = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const todayIso = () => new Date().toISOString().slice(0, 10);

/** Two-month range picker. Dates are "YYYY-MM-DD" strings; `blocked` ranges are [checkIn, checkOut). */
export function DateRangeCalendar({
  start,
  end,
  onChange,
  blocked = [],
  months = 2,
}: {
  start: string;
  end: string;
  onChange: (start: string, end: string) => void;
  blocked?: { checkIn: string; checkOut: string }[];
  months?: 1 | 2;
}) {
  const today = todayIso();
  const first = start || today;
  const [view, setView] = useState({ y: Number(first.slice(0, 4)), m: Number(first.slice(5, 7)) - 1 });
  const [hover, setHover] = useState("");

  const isBlocked = (d: string) => blocked.some((b) => d >= b.checkIn && d < b.checkOut);
  const crossesBlocked = (a: string, b: string) => blocked.some((r) => a < r.checkOut && b > r.checkIn);

  const pick = (d: string) => {
    if (!start || end || d <= start || crossesBlocked(start, d)) onChange(d, "");
    else onChange(start, d);
  };

  const shift = (n: number) =>
    setView(({ y, m }) => {
      const t = m + n;
      return { y: y + Math.floor(t / 12), m: ((t % 12) + 12) % 12 };
    });
  const atFirstMonth = view.y === Number(today.slice(0, 4)) && view.m === Number(today.slice(5, 7)) - 1;
  const rangeEnd = end || (start && hover > start && !crossesBlocked(start, hover) ? hover : "");

  return (
    <div className="relative" onMouseLeave={() => setHover("")}>
      <button
        type="button"
        aria-label="Previous month"
        disabled={atFirstMonth}
        onClick={() => shift(-1)}
        className="absolute left-0 top-0 grid size-8 place-items-center rounded-full hover:bg-neutral-01 disabled:opacity-30"
      >
        <ChevronLeft className="size-4" />
      </button>
      <button
        type="button"
        aria-label="Next month"
        onClick={() => shift(1)}
        className="absolute right-0 top-0 grid size-8 place-items-center rounded-full hover:bg-neutral-01"
      >
        <ChevronRight className="size-4" />
      </button>

      <div className={`grid gap-12 ${months === 2 ? "md:grid-cols-2" : ""}`}>
        {Array.from({ length: months }, (_, k) => {
          const t = view.m + k;
          const y = view.y + Math.floor(t / 12);
          const m = t % 12;
          const lead = new Date(Date.UTC(y, m, 1)).getUTCDay();
          const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
          const label = new Date(Date.UTC(y, m, 1)).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
          return (
            <div key={label} className={k === 1 ? "hidden md:block" : ""}>
              <h3 className="mb-4 text-center text-base font-semibold leading-8">{label}</h3>
              <div className="grid grid-cols-7 text-center text-xs font-semibold text-neutral-07">
                {WEEK.map((w) => (
                  <span key={w} className="pb-2">
                    {w}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {Array.from({ length: lead }, (_, i) => (
                  <span key={`b${i}`} />
                ))}
                {Array.from({ length: days }, (_, i) => {
                  const d = iso(y, m, i + 1);
                  const disabled = d < today || isBlocked(d);
                  const edge = d === start || d === rangeEnd;
                  const inRange = start && rangeEnd && d > start && d < rangeEnd;
                  return (
                    <div
                      key={d}
                      className={`py-0.5 ${inRange ? "bg-neutral-02" : ""} ${
                        d === start && rangeEnd ? "rounded-l-full bg-neutral-02" : ""
                      } ${d === rangeEnd && start ? "rounded-r-full bg-neutral-02" : ""}`}
                    >
                      <button
                        type="button"
                        disabled={disabled}
                        aria-pressed={edge}
                        aria-label={d}
                        onClick={() => pick(d)}
                        onMouseEnter={() => setHover(d)}
                        className={`mx-auto grid size-11 place-items-center rounded-full text-sm font-semibold transition-colors ${
                          edge
                            ? "bg-shade-02 text-shade-01"
                            : disabled
                              ? "cursor-not-allowed text-neutral-04 line-through"
                              : "hover:border hover:border-shade-02"
                        }`}
                      >
                        {i + 1}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
