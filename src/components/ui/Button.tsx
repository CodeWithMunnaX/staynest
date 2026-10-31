import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "tertiary";
type Size = "full" | "small";

const base =
  "relative inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors outline-none " +
  "focus-visible:ring-2 focus-visible:ring-shade-02 focus-visible:ring-offset-2 " +
  "disabled:cursor-not-allowed disabled:bg-none disabled:bg-neutral-02 disabled:text-neutral-05 disabled:border-transparent";

// Default / Hover / Pressed / Focus / Loading / Disabled — Figma › Buttons
const variants: Record<Variant, string> = {
  primary: "bg-gradient-01 text-shade-01 hover:bg-gradient-02 active:bg-gradient-03",
  secondary: "bg-shade-02 text-shade-01 hover:bg-black active:bg-shade-02",
  tertiary:
    "border border-shade-02 bg-shade-01 text-shade-02 hover:bg-neutral-01 active:bg-neutral-02",
};

const sizes: Record<Size, string> = {
  full: "w-full h-12 px-6 text-base",
  small: "h-9 px-4 text-sm",
};

type Common = {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
};

export function buttonClass(variant: Variant = "primary", size: Size = "full", className = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${className}`;
}

function Inner({ loading, icon, children }: Pick<Common, "loading" | "icon" | "children">) {
  if (loading) return <LoadingDots />;
  return (
    <>
      {icon && <span className="absolute left-4 flex items-center">{icon}</span>}
      {children}
    </>
  );
}

export function Button({
  variant = "primary",
  size = "full",
  loading,
  icon,
  className = "",
  children,
  disabled,
  ...props
}: Common & Omit<ComponentProps<"button">, "children">) {
  return (
    <button
      className={buttonClass(variant, size, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      <Inner loading={loading} icon={icon}>
        {children}
      </Inner>
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "full",
  icon,
  className = "",
  children,
  ...props
}: Common & Omit<ComponentProps<typeof Link>, "children">) {
  return (
    <Link className={buttonClass(variant, size, className)} {...props}>
      <Inner icon={icon}>{children}</Inner>
    </Link>
  );
}

export function LoadingDots() {
  return (
    <span className="flex items-center gap-1.5" aria-label="Loading">
      {[0, 150, 300].map((d) => (
        <span
          key={d}
          className="size-1.5 animate-pulse rounded-full bg-current"
          style={{ animationDelay: `${d}ms` }}
        />
      ))}
    </span>
  );
}

/** Links — Figma › Buttons › Links (semibold underline / Show more › / blue Terms) */
export function TextLink({
  className = "",
  tone = "default",
  ...props
}: ComponentProps<typeof Link> & { tone?: "default" | "blue" }) {
  return (
    <Link
      className={`rounded-sm font-semibold underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-shade-02 ${
        tone === "blue" ? "text-link" : "text-shade-02"
      } ${className}`}
      {...props}
    />
  );
}

export function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  );
}
