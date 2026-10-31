import type { Metadata } from "next";
import { Accordion } from "@/components/ui/Controls";
import { TextLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Help Center" };

const FAQ = [
  {
    q: "What is NestCover?",
    a: "NestCover is comprehensive protection included for free with every booking. It includes protection from Host cancellations, listing inaccuracies, and other issues like trouble checking in, as well as a 24-hour safety line.",
  },
  { q: "How do I book a stay?", a: "Search for a destination, pick your dates and guests, open a listing and press Reserve. You'll confirm and pay on the next screen." },
  { q: "How do I cancel a reservation?", a: "Go to Trips, find your upcoming reservation and select Cancel. The reservation will be marked as canceled." },
  { q: "How do wishlists work?", a: "Tap the heart on any listing to save it. You'll find everything you've saved under Wishlists in the menu." },
  { q: "How do I become a Host?", a: "Select Become a Host in the top bar, describe your place, set a price and publish. Your listing appears on the home page right away." },
];

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-[720px] px-4 py-12 sm:px-10">
      <h1 className="text-[32px] font-semibold">Hi, how can we help?</h1>
      <p className="mb-6 mt-2 text-base text-neutral-07">
        Answers to common questions. Still stuck? <TextLink href="/" tone="blue">Contact us</TextLink>
      </p>
      <Accordion items={FAQ} />
    </div>
  );
}
