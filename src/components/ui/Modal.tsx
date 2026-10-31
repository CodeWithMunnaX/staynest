"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

/** Centered dialog over a blurred page — Esc / backdrop click closes */
export function Modal({
  open,
  onClose,
  title,
  footer,
  children,
  className = "max-w-[780px]",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6">
      <div
        aria-hidden
        onClick={onClose}
        className="absolute inset-0 animate-[fade_150ms_ease-out] bg-shade-02/40 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative flex max-h-[92vh] w-full animate-[rise_200ms_ease-out] flex-col overflow-hidden rounded-t-3xl bg-shade-01 shadow-elevation-01 sm:rounded-xl ${className}`}
      >
        <header className="relative flex h-16 shrink-0 items-center justify-center border-b border-neutral-03">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute left-6 rounded-full p-2 hover:bg-neutral-01"
          >
            <X className="size-4" strokeWidth={2.5} />
          </button>
          <h2 className="text-base font-semibold">{title}</h2>
        </header>
        <div className="flex-1 overflow-y-auto px-6">{children}</div>
        {footer && (
          <footer className="flex shrink-0 items-center justify-between border-t border-neutral-03 px-6 py-4">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}
