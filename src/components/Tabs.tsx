"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";

const arrowBtn =
  "absolute top-1/2 z-10 grid size-8 -translate-y-1/2 place-items-center rounded-full border border-neutral-04 bg-shade-01 shadow-elevation-02 transition-transform hover:scale-105";

/** Underline Tabs (icon) — Figma › Tabs. `baseQuery` keeps filters when switching category. */
export function CategoryTabs({ active, baseQuery = "" }: { active?: string; baseQuery?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [edges, setEdges] = useState({ left: false, right: true });

  const update = () => {
    const el = ref.current;
    if (!el) return;
    setEdges({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  };
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  // bring the selected tab into view
  useEffect(() => {
    ref.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [active]);

  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.7, behavior: "smooth" });
  const hrefFor = (label: string | null) => {
    const p = new URLSearchParams(baseQuery);
    if (label) p.set("category", label);
    else p.delete("category");
    return p.size ? `/?${p}` : "/";
  };

  return (
    <div className="relative">
      {edges.left && (
        <>
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-shade-01 from-50% to-transparent" />
          <button type="button" aria-label="Scroll categories left" onClick={() => scroll(-1)} className={`${arrowBtn} left-0`}>
            <ChevronLeft className="size-4" />
          </button>
        </>
      )}
      <nav ref={ref} onScroll={update} aria-label="Categories" className="no-scrollbar flex gap-8 overflow-x-auto scroll-px-10">
        {CATEGORIES.map(({ label, icon: Icon }) => {
          const selected = active === label;
          return (
            <Link
              key={label}
              href={hrefFor(selected ? null : label)}
              scroll={false}
              aria-current={selected ? "page" : undefined}
              className={`group flex shrink-0 flex-col items-center gap-2 rounded-lg px-1 pt-3 outline-none focus-visible:ring-2 focus-visible:ring-shade-02 ${
                selected ? "text-shade-02" : "text-neutral-07 hover:text-shade-02"
              }`}
            >
              <Icon className="size-6" strokeWidth={1.5} />
              <span className="text-xs font-semibold whitespace-nowrap">{label}</span>
              <span
                className={`h-0.5 w-full ${
                  selected ? "bg-shade-02" : "bg-transparent group-hover:bg-neutral-03"
                }`}
              />
            </Link>
          );
        })}
      </nav>
      {edges.right && (
        <>
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-shade-01 from-50% to-transparent" />
          <button type="button" aria-label="Scroll categories right" onClick={() => scroll(1)} className={`${arrowBtn} right-0`}>
            <ChevronRight className="size-4" />
          </button>
        </>
      )}
    </div>
  );
}

/** Underline Tabs (text) — Figma › Tabs ("Stays") */
export function TextTabs({
  tabs,
  value,
  onChange,
}: {
  tabs: string[];
  value: string;
  onChange: (t: string) => void;
}) {
  return (
    <div role="tablist" className="flex gap-6">
      {tabs.map((t) => (
        <button
          key={t}
          role="tab"
          type="button"
          aria-selected={value === t}
          onClick={() => onChange(t)}
          className={`border-b-2 pb-2 text-base outline-none focus-visible:rounded focus-visible:ring-2 focus-visible:ring-shade-02 ${
            value === t
              ? "border-shade-02 text-shade-02"
              : "border-transparent text-neutral-07 hover:border-neutral-04"
          }`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

/** Pill Tabs — Figma › Tabs ("Choose dates" / "I'm flexible") */
export function PillTabs({
  tabs,
  defaultValue,
  onChange,
}: {
  tabs: string[];
  defaultValue?: string;
  onChange?: (t: string) => void;
}) {
  const [value, setValue] = useState(defaultValue ?? tabs[0]);
  return (
    <div role="tablist" className="inline-flex rounded-full bg-neutral-02 p-1">
      {tabs.map((t) => (
        <button
          key={t}
          role="tab"
          type="button"
          aria-selected={value === t}
          onClick={() => {
            setValue(t);
            onChange?.(t);
          }}
          className={`rounded-full px-6 py-2 text-sm font-semibold transition-all outline-none focus-visible:ring-2 focus-visible:ring-shade-02 ${
            value === t ? "bg-shade-01 shadow-elevation-02" : "text-shade-02 hover:bg-neutral-03"
          }`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}
