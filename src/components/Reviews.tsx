import { Star } from "lucide-react";
import { longDate } from "@/lib/format";
import { Avatar } from "./ui/Display";

/** Reviews — Figma › Reviews (category bars + review items) */
export function Reviews({
  rating,
  breakdown,
  reviews,
}: {
  rating: number;
  breakdown: Record<string, number>;
  reviews: { id: string; comment: string; createdAt: Date; user: { name: string; avatarUrl: string | null } }[];
}) {
  if (!reviews.length)
    return (
      <section className="py-12">
        <h2 className="text-xl font-semibold">No reviews (yet)</h2>
      </section>
    );

  return (
    <section className="py-12" id="reviews">
      <h2 className="mb-8 flex items-center gap-2 text-xl font-semibold">
        <Star className="size-4 fill-shade-02" />
        {rating.toFixed(2)} · {reviews.length} reviews
      </h2>
      <div className="mb-10 grid gap-x-24 gap-y-4 md:grid-cols-2">
        {Object.entries(breakdown).map(([label, v]) => (
          <div key={label} className="flex items-center justify-between gap-4 text-base">
            <span>{label}</span>
            <span className="flex items-center gap-3">
              <span className="h-1 w-32 overflow-hidden rounded-full bg-neutral-03">
                <span className="block h-full rounded-full bg-shade-02" style={{ width: `${(v / 5) * 100}%` }} />
              </span>
              <span className="w-6 text-xs font-semibold">{v.toFixed(1)}</span>
            </span>
          </div>
        ))}
      </div>
      <div className="grid gap-x-24 gap-y-10 md:grid-cols-2">
        {reviews.slice(0, 6).map((r) => (
          <article key={r.id}>
            <div className="mb-3 flex items-center gap-3">
              <Avatar src={r.user.avatarUrl} name={r.user.name} size={40} />
              <div>
                <div className="text-base font-semibold">{r.user.name}</div>
                <div className="text-sm text-neutral-07">{longDate(r.createdAt)}</div>
              </div>
            </div>
            <p className="text-base leading-6">{r.comment}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
