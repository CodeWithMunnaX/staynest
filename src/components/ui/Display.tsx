import type { ComponentProps, ReactNode } from "react";
import { Clock, Gem, Heart, Tag, type LucideIcon } from "lucide-react";

/** Chips — Figma › Chips (default / hover / focus / selected) */
export function Chip({
  selected,
  className = "",
  ...props
}: { selected?: boolean } & ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`h-10 min-w-14 rounded-full border px-5 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-shade-02 focus-visible:ring-offset-2 ${
        selected
          ? "border-shade-02 bg-shade-02 text-shade-01"
          : "border-neutral-03 bg-shade-01 text-shade-02 hover:border-shade-02"
      } ${className}`}
      {...props}
    />
  );
}

/** Map Chips — Figma › Map Chips ($99 price pins) */
export function MapChip({
  price,
  active,
  visited,
  saved,
  className = "",
}: { price: string; active?: boolean; visited?: boolean; saved?: boolean; className?: string }) {
  return (
    <span
      className={`inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-sm font-semibold shadow-elevation-02 transition-transform ${
        active
          ? "scale-110 bg-shade-02 text-shade-01"
          : visited
            ? "border border-neutral-04 bg-neutral-02 text-shade-02"
            : "bg-shade-01 text-shade-02 hover:scale-105"
      } ${className}`}
    >
      {price}
      {saved && <Heart className="size-3.5 fill-primary-02 text-primary-02" />}
    </span>
  );
}

/** Tiles — Figma › Tiles (Property Type) */
export function Tile({
  icon: Icon,
  label,
  selected,
  className = "",
  ...props
}: { icon: LucideIcon; label: string; selected?: boolean } & ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`flex h-28 flex-col justify-between rounded-xl border p-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-shade-02 focus-visible:ring-offset-2 ${
        selected
          ? "border-2 border-shade-02 bg-neutral-01"
          : "border-neutral-03 hover:border-shade-02"
      } ${className}`}
      {...props}
    >
      <Icon className="size-8" strokeWidth={1.5} />
      <span className="text-base font-semibold">{label}</span>
    </button>
  );
}

/** Sleep Card — Figma › Tiles › Sleep Areas */
export function SleepTile({ icon: Icon, name, beds }: { icon: LucideIcon; name: string; beds: string }) {
  return (
    <div className="min-w-48 rounded-xl border border-neutral-03 p-6">
      <Icon className="mb-4 size-6" strokeWidth={1.5} />
      <div className="text-base font-semibold">{name}</div>
      <div className="text-sm">{beds}</div>
    </div>
  );
}

const calloutIcons = { gem: Gem, tag: Tag, clock: Clock };

/** Callouts — Figma › Callouts (rare find / reservation) */
export function Callout({
  title,
  children,
  icon = "gem",
  className = "",
}: {
  title: string;
  children: ReactNode;
  icon?: keyof typeof calloutIcons;
  className?: string;
}) {
  const Icon = calloutIcons[icon];
  return (
    <div
      className={`flex items-center justify-between gap-6 rounded-xl border border-neutral-03 p-6 ${className}`}
    >
      <p className="text-base">
        <span className="font-semibold">{title}</span> {children}
      </p>
      <Icon className="size-8 shrink-0 fill-accent-01 text-accent-02" strokeWidth={1.25} />
    </div>
  );
}

/** Tooltip — Figma › Tooltip (dark bubble with caret) */
export function Tooltip({ text, children, className = "" }: { text: string; children: ReactNode; className?: string }) {
  return (
    <span className={`group relative inline-flex ${className}`}>
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-shade-01 px-3 py-2 text-xs font-semibold text-shade-02 opacity-0 shadow-elevation-01 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100"
      >
        {text}
        <span className="absolute left-1/2 top-full -mt-1 size-2 -translate-x-1/2 rotate-45 bg-shade-01" />
      </span>
    </span>
  );
}

export function Avatar({
  src,
  name,
  size = 40,
}: {
  src?: string | null;
  name: string;
  size?: number;
}) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={name}
      width={size}
      height={size}
      className="shrink-0 rounded-full bg-neutral-03 object-cover"
      style={{ width: size, height: size }}
    />
  ) : (
    <span
      className="grid shrink-0 place-items-center rounded-full bg-shade-02 font-semibold text-shade-01"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

export function Divider({ className = "" }: { className?: string }) {
  return <hr className={`border-neutral-03 ${className}`} />;
}
