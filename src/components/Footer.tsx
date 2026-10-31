"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Globe } from "lucide-react";
import { TextTabs } from "./Tabs";

// "Inspiration for future getaways" — each item links to a search
const INSPIRATION: Record<string, [string, string][]> = {
  Popular: [
    ["Goa", "Villa rentals"], ["Manali", "Cottage rentals"], ["Udaipur", "Heritage stays"], ["Jaipur", "Home rentals"],
    ["Rishikesh", "Riverside stays"], ["Lake Tahoe", "Lakefront rentals"], ["Malibu", "Beach house rentals"], ["Santorini", "Cave houses"],
    ["Bali", "Pool villas"], ["Kyoto", "Townhouse rentals"], ["Amalfi", "Apartment rentals"], ["Banff", "Chalet rentals"],
  ],
  "Arts & culture": [
    ["Kyoto", "Machiya stays"], ["Udaipur", "Lakeside havelis"], ["Jaipur", "Courtyard homes"], ["Sintra", "Castle rooms"],
    ["Amsterdam", "Canal houseboats"], ["Chianti", "Tuscan villas"],
  ],
  Outdoors: [
    ["Yosemite", "Safari tents"], ["Big Sur", "Treehouses"], ["Joshua Tree", "Desert domes"], ["Kasol", "Glamping"],
    ["Queenstown", "Tiny cabins"], ["Lofoten", "Fjord cabins"],
  ],
  Mountains: [
    ["Manali", "Wooden cottages"], ["Gulmarg", "Ski chalets"], ["Zermatt", "Alpine lodges"], ["Banff", "Log chalets"],
    ["Truckee", "Cabins"], ["Ladakh", "Cliff houses"],
  ],
  Beach: [
    ["Goa", "Beach villas"], ["Malibu", "Ocean view villas"], ["Havelock Island", "Island bungalows"], ["Maldives", "Overwater villas"],
    ["Cape Town", "Sunset apartments"], ["Tulum", "Jungle casitas"],
  ],
};

const COLS = [
  { title: "Support", links: ["Help Center", "NestCover", "Anti-discrimination", "Disability support", "Cancellation options", "Report neighborhood concern"] },
  { title: "Hosting", links: ["List your home", "NestCover for Hosts", "Hosting resources", "Community forum", "Hosting responsibly", "Find a co-host"] },
  { title: "StayNest", links: ["Newsroom", "New features", "Careers", "Investors", "Gift cards", "Emergency stays"] },
];

const hostLinks = new Set(["List your home", "NestCover for Hosts", "Hosting resources", "Find a co-host"]);

const SOCIAL = [
  { label: "Facebook", d: "M14 8h3V4h-3c-2.8 0-4 1.7-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.6c0-.4.3-.6.7-.6z" },
  { label: "X", d: "M4 4l7.2 9.6L4.3 20H6l6-5.5L16.2 20H20l-7.5-10L19 4h-1.7l-5.5 5L8 4z" },
  { label: "Instagram", d: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.5-1.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2z" },
];

export function Footer() {
  const [tab, setTab] = useState("Popular");
  const [more, setMore] = useState(false);
  const items = INSPIRATION[tab];
  const shown = more ? items : items.slice(0, 11);

  return (
    <footer className="mt-16 bg-neutral-01">
      <div className="mx-auto max-w-[1760px] px-4 sm:px-10 xl:px-20">
        {/* Inspiration */}
        <section className="border-b border-neutral-03 pb-10 pt-12">
          <h2 className="mb-2 text-xl font-semibold">Inspiration for future getaways</h2>
          <div className="no-scrollbar overflow-x-auto border-b border-neutral-03">
            <TextTabs tabs={Object.keys(INSPIRATION)} value={tab} onChange={(t) => { setTab(t); setMore(false); }} />
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
            {shown.map(([city, kind]) => (
              <li key={city + kind}>
                <Link href={`/search?where=${encodeURIComponent(city)}`} className="group block text-sm">
                  <span className="block font-semibold group-hover:underline">{city}</span>
                  <span className="block text-neutral-07">{kind}</span>
                </Link>
              </li>
            ))}
            {items.length > 11 && !more && (
              <li>
                <button type="button" onClick={() => setMore(true)} className="flex items-center gap-1 text-sm font-semibold hover:underline">
                  Show more <ChevronDown className="size-4" />
                </button>
              </li>
            )}
          </ul>
        </section>

        {/* Link columns */}
        <div className="grid gap-8 border-b border-neutral-03 py-12 md:grid-cols-3">
          {COLS.map((c) => (
            <div key={c.title}>
              <h3 className="mb-4 text-sm font-semibold">{c.title}</h3>
              <ul className="space-y-3 text-sm">
                {c.links.map((l) => (
                  <li key={l}>
                    <Link href={hostLinks.has(l) ? "/host/new" : "/help"} className="hover:underline">
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col-reverse gap-4 py-6 text-sm lg:flex-row lg:items-center lg:justify-between">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>© 2026 StayNest</span>
            {["Privacy", "Terms", "Sitemap", "Company details"].map((l) => (
              <span key={l} className="flex items-center gap-2">
                <span aria-hidden>·</span>
                <Link href="/help" className="hover:underline">
                  {l}
                </Link>
              </span>
            ))}
          </p>
          <div className="flex items-center gap-6 font-semibold">
            <button type="button" className="flex items-center gap-2 hover:underline">
              <Globe className="size-4" /> English (IN)
            </button>
            <button type="button" className="hover:underline">₹ INR</button>
            <div className="flex items-center gap-4">
              {SOCIAL.map((s) => (
                <a key={s.label} href="#" aria-label={s.label} className="hover:opacity-70">
                  <svg viewBox="0 0 24 24" className="size-[18px] fill-shade-02" fillRule="evenodd" aria-hidden>
                    <path d={s.d} />
                  </svg>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
