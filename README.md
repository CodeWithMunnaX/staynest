# StayNest

**Find a place that feels like home — anywhere.** StayNest is a full-stack vacation-rental marketplace: browse cabins, beach villas and city apartments by category, search by place, dates and guests on a live price map, book a stay with real availability checks, save favourites to wishlists, and list your own home as a host.

Built with Next.js 16 (App Router, React 19, Server Actions), Prisma and Tailwind CSS v4. The UI follows a community Figma UI kit for rental apps, so colours, type, shadows and components all come from one design system.

## Features

- **Explore by category** — 22 category tabs (Cabins, Beach, Countryside, …), a filters modal with a dual-thumb price range, and photo-carousel listing cards.
- **Search with a live map** — filter by place, check-in/check-out and guests; results sit next to an OpenStreetMap map with price pins that highlight as you hover a card.
- **Listing pages** — photo gallery, sleep areas, amenities, host info, reviews and FAQ, with a sticky reservation card and a date-range calendar.
- **Real bookings** — confirm-and-pay creates a reservation and rejects dates that overlap an existing one; see upcoming and past trips and cancel them.
- **Wishlists** — heart any listing to save it.
- **Hosting** — create a listing and manage the ones you host.
- **Auth** — email and password sign-up and login, with a signed JWT session cookie.
- **Living design system** — `/ui` renders every component from the kit, live.

## Tech stack

| Layer | Tools |
|---|---|
| Framework | Next.js 16 (App Router, Server Components, Server Actions), React 19, TypeScript |
| Styling | Tailwind CSS v4 with design tokens in `globals.css` |
| Data | Prisma ORM — SQLite locally, PostgreSQL-ready |
| Auth | bcrypt password hashing, `jose` signed JWT cookies |
| Maps | Leaflet + OpenStreetMap |
| Icons | lucide-react |

## Run locally

```bash
npm install
cp .env.example .env     # then set SESSION_SECRET to a long random string
npx prisma migrate dev   # creates prisma/dev.db (SQLite)
npm run db:seed          # 48 listings, hosts and reviews
npm run dev -- -p 3100   # http://localhost:3100
```

Demo login: `demo@staynest.test` / `password123`

## Pages

| Route | What it does |
|---|---|
| `/` | Home: category tabs, filters modal, listing cards, "Show map" |
| `/search?where=&checkin=&checkout=&guests=` | Search results with filters and a live price-pin map |
| `/rooms/[id]` | Listing detail: gallery, reservation card, sleep areas, amenities, reviews, FAQ |
| `/rooms/[id]/book` | Confirm and pay: creates a reservation and rejects overlapping dates |
| `/trips` | Upcoming and past reservations, with cancel |
| `/wishlists` | Saved listings |
| `/host`, `/host/new` | Manage your listings, or create a new one |
| `/login`, `/signup` | Email and password auth |
| `/help` | FAQ |
| `/ui` | Design system: every component, live |

## Project structure

- Design tokens: `src/app/globals.css`
- UI components: `src/components/ui/*`
- Database queries: `src/lib/data.ts`
- Mutations (server actions): `src/app/actions.ts`
- Schema and seed data: `prisma/`

## Switching to PostgreSQL

1. In `prisma/schema.prisma`, set `provider = "postgresql"`.
2. In `.env`, set `DATABASE_URL="postgresql://user:pass@localhost:5432/staynest"`.
3. Delete `prisma/migrations`, then run `npx prisma migrate dev --name init && npm run db:seed`.
4. In `src/lib/data.ts`, add `mode: "insensitive"` to the search `contains` filters. Postgres compares case-sensitively; SQLite doesn't.

## Disclaimer

StayNest is a portfolio project. Listings, hosts and reviews are seed data, and no real payments are taken.
