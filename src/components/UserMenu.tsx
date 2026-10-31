"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Menu } from "lucide-react";
import { logout } from "@/app/actions";
import { Avatar } from "./ui/Display";

type MenuUser = { name: string; avatarUrl: string | null } | null;

const item = "block w-full px-4 py-3 text-left text-sm hover:bg-neutral-01";

/** Drop Down › Menu / Open — Figma */
export function UserMenu({ user }: { user: MenuUser }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-11 items-center gap-3 rounded-full border border-neutral-03 py-1 pl-3.5 pr-1.5 transition-shadow hover:shadow-elevation-03"
      >
        <Menu className="size-4" strokeWidth={2.5} />
        {user ? (
          <Avatar src={user.avatarUrl} name={user.name} size={30} />
        ) : (
          <span className="grid size-[30px] place-items-center rounded-full bg-neutral-07 text-shade-01">
            <svg viewBox="0 0 32 32" className="size-[30px]" fill="currentColor" aria-hidden>
              <path d="M16 .7C7.56.7.7 7.56.7 16S7.56 31.3 16 31.3 31.3 24.44 31.3 16 24.44.7 16 .7zm0 28c-4.02 0-7.6-1.88-9.93-4.81a12.43 12.43 0 0 1 6.45-4.4A6.5 6.5 0 0 1 9.5 14a6.5 6.5 0 0 1 13 0 6.51 6.51 0 0 1-3.02 5.5 12.42 12.42 0 0 1 6.45 4.4A12.67 12.67 0 0 1 16 28.7z" />
            </svg>
          </span>
        )}
        {user && <span className="absolute right-0.5 top-0.5 size-2.5 rounded-full border-2 border-shade-01 bg-primary-02" />}
      </button>

      {open && (
        <div
          role="menu"
          onClick={() => setOpen(false)}
          className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-xl bg-shade-01 py-2 shadow-elevation-01"
        >
          {user ? (
            <>
              <Link href="/trips" className={`${item} font-semibold`}>Trips</Link>
              <Link href="/wishlists" className={`${item} font-semibold`}>Wishlists</Link>
              <hr className="my-2 border-neutral-03" />
              <Link href="/host" className={item}>Manage listings</Link>
              <Link href="/host/new" className={item}>Host your home</Link>
              <Link href="/ui" className={item}>Design system</Link>
              <hr className="my-2 border-neutral-03" />
              <form action={logout}>
                <button className={item}>Log out</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/signup" className={`${item} font-semibold`}>Sign up</Link>
              <Link href="/login" className={item}>Log in</Link>
              <hr className="my-2 border-neutral-03" />
              <Link href="/host/new" className={item}>Host your home</Link>
              <Link href="/ui" className={item}>Design system</Link>
              <Link href="/help" className={item}>Help</Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
