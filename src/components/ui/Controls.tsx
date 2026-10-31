"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Check, ChevronDown, Minus, Plus } from "lucide-react";

/** Checkboxes — Figma › Checkbox */
export function Checkbox({
  label,
  description,
  className = "",
  ...props
}: { label?: ReactNode; description?: string } & Omit<ComponentProps<"input">, "type">) {
  const id = useId();
  return (
    <label htmlFor={id} className={`flex cursor-pointer items-start gap-3 ${className}`}>
      <span className="relative mt-0.5 grid size-6 shrink-0 place-items-center">
        <input
          id={id}
          type="checkbox"
          className="peer size-6 cursor-pointer appearance-none rounded border border-neutral-06 bg-shade-01 outline-none transition-colors hover:border-shade-02 checked:border-shade-02 checked:bg-shade-02 focus-visible:ring-2 focus-visible:ring-shade-02 focus-visible:ring-offset-2 disabled:border-neutral-04 disabled:bg-neutral-02"
          {...props}
        />
        <Check
          strokeWidth={3}
          className="pointer-events-none absolute size-4 text-shade-01 opacity-0 peer-checked:opacity-100"
        />
      </span>
      {(label || description) && (
        <span>
          <span className="block text-base">{label}</span>
          {description && <span className="block text-sm text-neutral-07">{description}</span>}
        </span>
      )}
    </label>
  );
}

/** Radio Buttons — Figma › Radio Buttons */
export function Radio({
  label,
  description,
  className = "",
  ...props
}: { label?: ReactNode; description?: string } & Omit<ComponentProps<"input">, "type">) {
  const id = useId();
  return (
    <label htmlFor={id} className={`flex cursor-pointer items-start gap-3 ${className}`}>
      <input
        id={id}
        type="radio"
        className="mt-0.5 size-6 shrink-0 cursor-pointer appearance-none rounded-full border border-neutral-06 bg-shade-01 outline-none transition-all hover:border-shade-02 checked:border-[7px] checked:border-shade-02 focus-visible:ring-2 focus-visible:ring-shade-02 focus-visible:ring-offset-2"
        {...props}
      />
      {(label || description) && (
        <span>
          <span className="block text-base">{label}</span>
          {description && <span className="block text-sm text-neutral-07">{description}</span>}
        </span>
      )}
    </label>
  );
}

/** Toggle — Figma › Toggle (black track + check knob when on) */
export function Toggle({
  label,
  description,
  name,
  defaultChecked = false,
  checked: controlled,
  onChange,
}: {
  label?: string;
  description?: string;
  name?: string;
  defaultChecked?: boolean;
  checked?: boolean;
  onChange?: (v: boolean) => void;
}) {
  const [inner, setInner] = useState(defaultChecked);
  const checked = controlled ?? inner;
  const id = useId();
  const toggle = () => {
    setInner(!checked);
    onChange?.(!checked);
  };
  return (
    <div className="flex items-center justify-between gap-6">
      {(label || description) && (
        <label htmlFor={id} className="cursor-pointer">
          <span className="block text-base">{label}</span>
          {description && <span className="block text-sm text-neutral-07">{description}</span>}
        </label>
      )}
      {name && <input type="hidden" name={name} value={checked ? "on" : ""} />}
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={toggle}
        className={`relative h-8 w-12 shrink-0 rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-shade-02 focus-visible:ring-offset-2 ${
          checked ? "bg-shade-02" : "bg-neutral-05 hover:bg-neutral-06"
        }`}
      >
        <span
          className={`absolute top-0.5 grid size-7 place-items-center rounded-full bg-shade-01 shadow-sm transition-all ${
            checked ? "left-[18px]" : "left-0.5"
          }`}
        >
          {checked && <Check strokeWidth={3} className="size-3.5 text-shade-02" />}
        </span>
      </button>
    </div>
  );
}

/** +/- stepper used for guests, beds, bedrooms */
export function Counter({
  label,
  description,
  name,
  min = 0,
  max = 16,
  value: controlled,
  defaultValue = min,
  onChange,
  display = String,
}: {
  label: string;
  description?: string;
  name?: string;
  min?: number;
  max?: number;
  value?: number;
  defaultValue?: number;
  onChange?: (v: number) => void;
  display?: (v: number) => string;
}) {
  const [inner, setInner] = useState(defaultValue);
  const value = controlled ?? inner;
  const set = (v: number) => {
    setInner(v);
    onChange?.(v);
  };
  const btn =
    "grid size-8 place-items-center rounded-full border border-neutral-06 text-neutral-07 transition-colors hover:border-shade-02 hover:text-shade-02 disabled:cursor-not-allowed disabled:border-neutral-02 disabled:text-neutral-03";
  return (
    <div className="flex items-center justify-between py-4">
      <div>
        <div className="text-base font-semibold">{label}</div>
        {description && <div className="text-sm text-neutral-07">{description}</div>}
      </div>
      {name && <input type="hidden" name={name} value={value} />}
      <div className="flex items-center gap-4">
        <button type="button" className={btn} disabled={value <= min} onClick={() => set(value - 1)} aria-label={`Decrease ${label}`}>
          <Minus className="size-4" />
        </button>
        <span className="min-w-6 text-center text-base tabular-nums">{display(value)}</span>
        <button type="button" className={btn} disabled={value >= max} onClick={() => set(value + 1)} aria-label={`Increase ${label}`}>
          <Plus className="size-4" />
        </button>
      </div>
    </div>
  );
}

/** Accordion — Figma › Accordion (FAQ / Desktop) */
export function Accordion({ items }: { items: { q: string; a: ReactNode }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div>
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div key={it.q} className="border-b border-neutral-03">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : i)}
              className="flex w-full items-center justify-between py-6 text-left text-xl outline-none focus-visible:underline"
            >
              {it.q}
              <ChevronDown className={`size-5 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>
            {isOpen && <div className="-mt-2 pb-8 text-lg text-neutral-07">{it.a}</div>}
          </div>
        );
      })}
    </div>
  );
}
