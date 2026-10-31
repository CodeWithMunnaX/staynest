"use client";

import { useState, type ComponentProps } from "react";

/** <img> that falls back to a placeholder when a remote photo fails to load */
export function Photo({ src, alt, className = "", ...props }: ComponentProps<"img"> & { src: string }) {
  const [failed, setFailed] = useState(false);
  const fallback = `https://picsum.photos/seed/${encodeURIComponent(src.slice(-24))}/800/600`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={failed ? fallback : src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`bg-neutral-06 object-cover ${className}`}
      {...props}
    />
  );
}
