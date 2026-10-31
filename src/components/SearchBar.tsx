"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { MapPin, Search, X } from "lucide-react";
import { shortDate, parseISODate } from "@/lib/format";
import { Counter } from "./ui/Controls";
import { DateRangeCalendar } from "./DateRangeCalendar";

type Field = "where" | "checkin" | "checkout" | "who" | null;

const SUGGESTIONS = [
  { label: "I'm flexible", where: "" },
  { label: "California", where: "California" },
  { label: "India", where: "India" },
  { label: "Italy", where: "Italy" },
  { label: "Goa, India", where: "Goa" },
  { label: "Manali, India", where: "Manali" },
];

const divider = "h-8 w-px bg-neutral-03";

/** Navigation › compact pill that opens the full search bar centred over a blurred page */
export function SearchBar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-12 items-center rounded-full border border-neutral-03 pl-6 pr-2 text-sm shadow-elevation-02 transition-shadow hover:shadow-elevation-03"
      >
        <span className="pr-4 font-semibold">Anywhere</span>
        <span className={divider} />
        <span className="hidden px-4 font-semibold sm:block">Any week</span>
        <span className={`${divider} hidden sm:block`} />
        <span className="hidden px-4 text-neutral-07 sm:block">Add guests</span>
        <span className="grid size-8 place-items-center rounded-full bg-primary-02 text-shade-01">
          <Search className="size-3.5" strokeWidth={3} />
        </span>
      </button>
      {open && createPortal(<SearchOverlay onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

function SearchOverlay({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [active, setActive] = useState<Field>("where");
  const [where, setWhere] = useState("");
  const [checkin, setCheckin] = useState("");
  const [checkout, setCheckout] = useState("");
  const [g, setG] = useState({ adults: 0, children: 0, infants: 0, pets: 0 });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const guests = g.adults + g.children;
  const setGuest = (k: keyof typeof g, v: number) =>
    setG((cur) => {
      const next = { ...cur, [k]: v };
      // children/infants/pets need an adult
      if (k !== "adults" && v > 0 && next.adults === 0) next.adults = 1;
      return next;
    });
  const guestLabel = guests
    ? `${guests} guest${guests > 1 ? "s" : ""}${g.infants ? `, ${g.infants} infant${g.infants > 1 ? "s" : ""}` : ""}`
    : "";

  const submit = () => {
    const p = new URLSearchParams();
    if (where.trim()) p.set("where", where.trim());
    if (checkin && checkout) {
      p.set("checkin", checkin);
      p.set("checkout", checkout);
    }
    if (guests > 1) p.set("guests", String(guests));
    onClose();
    router.push(`/search${p.size ? `?${p}` : ""}`);
  };

  const fmt = (v: string) => {
    const d = parseISODate(v);
    return d ? shortDate(d) : "";
  };

  const cell = (f: Field) =>
    `relative flex h-16 flex-col justify-center rounded-full px-6 text-left transition-colors ${
      active === f ? "bg-shade-01 shadow-elevation-01" : "hover:bg-neutral-03/60"
    }`;
  const label = "text-xs font-semibold";
  const value = (v: string) => `truncate text-sm ${v ? "text-shade-02 font-semibold" : "text-neutral-07"}`;

  return (
    <div className="fixed inset-0 z-[90] flex justify-center px-4 pt-[14vh]">
      <div
        aria-hidden
        onClick={onClose}
        className="absolute inset-0 animate-[fade_150ms_ease-out] bg-shade-02/40 backdrop-blur-md"
      />
      <div role="dialog" aria-modal="true" aria-label="Search" className="relative w-full max-w-[850px] animate-[rise_200ms_ease-out]">
        <div className="mb-4 flex items-center justify-between text-shade-01">
          <h2 className="text-xl font-semibold drop-shadow">Where to?</h2>
          <button type="button" onClick={onClose} aria-label="Close search" className="rounded-full bg-shade-01/90 p-2 text-shade-02 hover:bg-shade-01">
            <X className="size-4" strokeWidth={2.5} />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className={`flex flex-col gap-1 rounded-3xl border border-neutral-03 p-1 shadow-elevation-01 md:flex-row md:items-center md:rounded-full ${
            active ? "bg-neutral-02" : "bg-shade-01"
          }`}
        >
          <label className={`${cell("where")} md:flex-[1.5]`} onClick={() => setActive("where")}>
            <span className={label}>Where</span>
            <input
              autoFocus
              value={where}
              onChange={(e) => setWhere(e.target.value)}
              onFocus={() => setActive("where")}
              placeholder="Search destinations"
              className="w-full bg-transparent text-sm font-semibold text-shade-02 outline-none placeholder:font-normal placeholder:text-neutral-07"
            />
          </label>
          <span className={`${divider} hidden md:block`} />
          <button type="button" className={`${cell("checkin")} md:flex-1`} onClick={() => setActive("checkin")}>
            <span className={label}>Check-in</span>
            <span className={value(checkin)}>{fmt(checkin) || "Add dates"}</span>
          </button>
          <span className={`${divider} hidden md:block`} />
          <button type="button" className={`${cell("checkout")} md:flex-1`} onClick={() => setActive("checkout")}>
            <span className={label}>Check-out</span>
            <span className={value(checkout)}>{fmt(checkout) || "Add dates"}</span>
          </button>
          <span className={`${divider} hidden md:block`} />
          <div className={`${cell("who")} flex-row items-center justify-between gap-2 pr-2 md:flex-[1.4]`}>
            <button type="button" onClick={() => setActive("who")} className="min-w-0 flex-1 text-left">
              <span className={`${label} block`}>Who</span>
              <span className={`block ${value(guestLabel)}`}>{guestLabel || "Add guests"}</span>
            </button>
            <button
              type="submit"
              className="flex h-12 shrink-0 items-center gap-2 rounded-full bg-primary-02 px-4 font-semibold text-shade-01 hover:bg-primary-01"
            >
              <Search className="size-4" strokeWidth={3} />
              {active && <span className="text-base">Search</span>}
            </button>
          </div>
        </form>

        {/* panels */}
        {active === "where" && (
          <div className="mt-3 w-full max-w-[420px] rounded-3xl bg-shade-01 py-4 shadow-elevation-01">
            <p className="px-8 pb-2 text-xs font-semibold">Search by region</p>
            {SUGGESTIONS.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => {
                  setWhere(s.where);
                  setActive("checkin");
                }}
                className="flex w-full items-center gap-4 px-8 py-2.5 text-left text-base hover:bg-neutral-01"
              >
                <span className="grid size-12 place-items-center rounded-xl bg-neutral-02">
                  <MapPin className="size-5" strokeWidth={1.5} />
                </span>
                {s.label}
              </button>
            ))}
          </div>
        )}
        {(active === "checkin" || active === "checkout") && (
          <div className="mt-3 rounded-3xl bg-shade-01 p-8 shadow-elevation-01">
            <DateRangeCalendar
              start={checkin}
              end={checkout}
              onChange={(s, e) => {
                setCheckin(s);
                setCheckout(e);
                setActive(e ? "who" : "checkout");
              }}
            />
            {(checkin || checkout) && (
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setCheckin("");
                    setCheckout("");
                    setActive("checkin");
                  }}
                  className="rounded-lg px-2 py-1 text-sm font-semibold underline hover:bg-neutral-01"
                >
                  Clear dates
                </button>
              </div>
            )}
          </div>
        )}
        {active === "who" && (
          <div className="ml-auto mt-3 w-full max-w-[400px] divide-y divide-neutral-03 rounded-3xl bg-shade-01 px-8 py-2 shadow-elevation-01">
            <Counter
              label="Adults"
              description="Ages 13 or above"
              min={g.children + g.infants + g.pets > 0 ? 1 : 0}
              max={16}
              value={g.adults}
              onChange={(v) => setGuest("adults", v)}
            />
            <Counter label="Children" description="Ages 2–12" max={15} value={g.children} onChange={(v) => setGuest("children", v)} />
            <Counter label="Infants" description="Under 2" max={5} value={g.infants} onChange={(v) => setGuest("infants", v)} />
            <Counter label="Pets" description="Bringing a service animal?" max={5} value={g.pets} onChange={(v) => setGuest("pets", v)} />
          </div>
        )}
      </div>
    </div>
  );
}
