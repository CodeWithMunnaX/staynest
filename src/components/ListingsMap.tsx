"use client";

import "leaflet/dist/leaflet.css";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type * as Leaflet from "leaflet";
import { Star, X } from "lucide-react";
import { money } from "@/lib/format";
import { Photo } from "./Photo";

export type MapListing = {
  id: string;
  lat: number;
  lng: number;
  title: string;
  city: string;
  country: string;
  pricePerNight: number;
  rating: number;
  images: { url: string }[];
};

type LeafletNS = typeof Leaflet;
type PinState = "default" | "active" | "visited";

const loadLeaflet = async (): Promise<LeafletNS> => (await import("leaflet")).default;

/** Shared base map: OSM tiles, no world-wrap, sensible zoom limits */
export function createBaseMap(L: LeafletNS, el: HTMLElement, opts: Leaflet.MapOptions = {}) {
  const map = L.map(el, {
    zoomControl: false,
    minZoom: 2,
    maxBounds: [
      [-85, -200],
      [85, 200],
    ],
    maxBoundsViscosity: 1,
    worldCopyJump: false,
    ...opts,
  }).setView([20, 0], 2);
  L.control.zoom({ position: "topright" }).addTo(map);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19,
    noWrap: true,
    className: "map-tiles",
  }).addTo(map);
  return map;
}

const HEART = `<svg viewBox="0 0 24 24" class="size-3.5 fill-primary-02 text-primary-02"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`;

// Price pin — Figma › Map Chips, with a tail whose tip sits on the exact location
function pinHtml(label: string, state: PinState, saved: boolean) {
  const tone =
    state === "active"
      ? "bg-shade-02 text-shade-01"
      : state === "visited"
        ? "bg-neutral-02 text-shade-02"
        : "bg-shade-01 text-shade-02";
  return `<div class="pin group absolute left-0 top-0 -translate-x-1/2 -translate-y-full pb-1.5 ${state === "active" ? "scale-110" : ""} origin-bottom cursor-pointer transition-transform hover:scale-110">
    <span class="relative z-10 inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 font-sans text-sm font-semibold shadow-elevation-02 ${tone}">${label}${saved ? HEART : ""}</span>
    <span class="absolute bottom-0.5 left-1/2 size-2.5 -translate-x-1/2 rotate-45 shadow-elevation-02 ${tone}"></span>
  </div>`;
}

// Group pins that would overlap on screen at the current zoom
function cluster(map: Leaflet.Map, listings: MapListing[]) {
  const pts = listings.map((l) => ({ l, p: map.latLngToLayerPoint([l.lat, l.lng]) }));
  const used = new Set<string>();
  const groups: MapListing[][] = [];
  for (const a of pts) {
    if (used.has(a.l.id)) continue;
    used.add(a.l.id);
    const g = [a.l];
    for (const b of pts) {
      if (used.has(b.l.id)) continue;
      if (Math.abs(a.p.x - b.p.x) < 64 && Math.abs(a.p.y - b.p.y) < 34) {
        used.add(b.l.id);
        g.push(b.l);
      }
    }
    groups.push(g);
  }
  return groups;
}

export function ListingsMap({
  listings,
  savedIds,
  hoverId,
  query = "",
}: {
  listings: MapListing[];
  savedIds: Set<string>;
  hoverId: string | null;
  query?: string;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<Leaflet.Map | null>(null);
  const layer = useRef<Leaflet.LayerGroup | null>(null);
  const userMoved = useRef(false);
  const fitting = useRef(false);
  const listingsRef = useRef(listings);
  const [L, setL] = useState<LeafletNS | null>(null);
  const [view, setView] = useState(0); // bumps on zoom/move so clusters recompute
  const [selected, setSelected] = useState<string | null>(null);
  const [visited, setVisited] = useState<Set<string>>(new Set());

  useEffect(() => {
    listingsRef.current = listings;
  }, [listings]);

  const Lref = useRef<LeafletNS | null>(null);
  const fit = () => {
    const m = map.current;
    const L = Lref.current;
    const ls = listingsRef.current;
    if (!m || !L || !ls.length || !m.getSize().x) return;
    fitting.current = true;
    if (ls.length === 1) m.setView([ls[0].lat, ls[0].lng], 11);
    else m.fitBounds(L.latLngBounds(ls.map((l) => [l.lat, l.lng])), { padding: [70, 70], maxZoom: 12 });
    fitting.current = false;
  };

  // create the map once
  useEffect(() => {
    let cancelled = false;
    let ro: ResizeObserver | undefined;
    loadLeaflet().then((Lf) => {
      if (cancelled || !el.current || map.current) return;
      const m = createBaseMap(Lf, el.current);
      map.current = m;
      layer.current = Lf.layerGroup().addTo(m);
      m.on("zoomend moveend", () => setView((v) => v + 1));
      m.on("dragstart", () => (userMoved.current = true));
      m.on("zoomstart", () => {
        if (!fitting.current) userMoved.current = true;
      });
      m.on("click", () => setSelected(null));
      // the panel may start hidden or still sizing — refit once it has real dimensions
      ro = new ResizeObserver(() => {
        m.invalidateSize();
        if (!userMoved.current) fit();
        setView((v) => v + 1);
      });
      ro.observe(el.current);
      Lref.current = Lf;
      setL(Lf);
    });
    return () => {
      cancelled = true;
      ro?.disconnect();
      map.current?.remove();
      map.current = null;
      layer.current = null;
    };
  }, []);

  // fit to results when they change
  useEffect(() => {
    userMoved.current = false;
    fit();
     
  }, [L, listings]);

  // draw pins / clusters
  useEffect(() => {
    const m = map.current;
    const lg = layer.current;
    if (!L || !m || !lg || !m.getSize().x) return;
    lg.clearLayers();
    for (const g of cluster(m, listings)) {
      if (g.length === 1) {
        const l = g[0];
        const state: PinState =
          hoverId === l.id || selected === l.id ? "active" : visited.has(l.id) ? "visited" : "default";
        L.marker([l.lat, l.lng], {
          icon: L.divIcon({ className: "", html: pinHtml(money(l.pricePerNight), state, savedIds.has(l.id)), iconSize: [0, 0] }),
          title: l.title,
          zIndexOffset: state === "active" ? 1000 : 0,
        })
          .on("click", (e) => {
            e.originalEvent.stopPropagation();
            setSelected(l.id);
            setVisited((v) => new Set(v).add(l.id));
          })
          .addTo(lg);
      } else {
        const lat = g.reduce((s, l) => s + l.lat, 0) / g.length;
        const lng = g.reduce((s, l) => s + l.lng, 0) / g.length;
        const hot = g.some((l) => l.id === hoverId || l.id === selected);
        const from = Math.min(...g.map((l) => l.pricePerNight));
        L.marker([lat, lng], {
          icon: L.divIcon({ className: "", html: pinHtml(`${g.length} stays · from ${money(from)}`, hot ? "active" : "default", false), iconSize: [0, 0] }),
          title: `${g.length} stays`,
          zIndexOffset: hot ? 1000 : 500,
        })
          .on("click", () => {
            userMoved.current = true;
            m.fitBounds(L.latLngBounds(g.map((l) => [l.lat, l.lng])), { padding: [90, 90], maxZoom: m.getZoom() + 3 });
          })
          .addTo(lg);
      }
    }
  }, [L, view, listings, savedIds, hoverId, selected, visited]);

  const card = listings.find((l) => l.id === selected);

  return (
    <div className="relative isolate size-full">
      <div ref={el} className="size-full bg-[#aad3df]" />
      {card && (
        <div className="absolute bottom-6 left-1/2 z-[1000] w-[327px] -translate-x-1/2 overflow-hidden rounded-xl bg-shade-01 shadow-elevation-01">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setSelected(null)}
            className="absolute right-3 top-3 z-10 grid size-7 place-items-center rounded-full bg-shade-01/90 shadow-elevation-02 hover:scale-105"
          >
            <X className="size-3.5" strokeWidth={2.5} />
          </button>
          <Link href={`/rooms/${card.id}${query}`} className="block">
            {card.images[0] && <Photo src={card.images[0].url} alt={card.title} className="aspect-[2/1] w-full" />}
            <div className="p-4 text-sm">
              <div className="flex justify-between gap-2">
                <span className="truncate font-semibold">
                  {card.city}, {card.country}
                </span>
                {card.rating > 0 && (
                  <span className="flex shrink-0 items-center gap-1">
                    <Star className="size-3 fill-shade-02" /> {card.rating.toFixed(2)}
                  </span>
                )}
              </div>
              <p className="truncate text-neutral-07">{card.title}</p>
              <p className="mt-1">
                <span className="font-semibold">{money(card.pricePerNight)}</span> night
              </p>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}

/** "Where you'll be" — single home pin (listing page) */
export function LocationMap({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let m: Leaflet.Map | undefined;
    let ro: ResizeObserver | undefined;
    let cancelled = false;
    loadLeaflet().then((L) => {
      if (cancelled || !el.current) return;
      m = createBaseMap(L, el.current, { scrollWheelZoom: false });
      m.setView([lat, lng], 12);
      L.circle([lat, lng], { radius: 1400, color: "#FF385C", weight: 0, fillColor: "#FF385C", fillOpacity: 0.12 }).addTo(m);
      L.marker([lat, lng], {
        title: label,
        icon: L.divIcon({
          className: "",
          iconSize: [0, 0],
          html: `<div class="absolute left-0 top-0 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-primary-02 text-shade-01 shadow-elevation-01 ring-4 ring-shade-01">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="size-5"><path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/></svg></div>`,
        }),
      }).addTo(m);
      const map = m;
      ro = new ResizeObserver(() => {
        map.invalidateSize();
        map.setView([lat, lng], map.getZoom());
      });
      ro.observe(el.current);
    });
    return () => {
      cancelled = true;
      ro?.disconnect();
      m?.remove();
    };
  }, [lat, lng, label]);

  return <div ref={el} className="isolate h-[420px] w-full overflow-hidden rounded-xl bg-[#aad3df]" />;
}
