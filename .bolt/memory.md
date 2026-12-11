# Project memory

## Product intent & audience

- Karl Experience Lounge: food ordering/reservation web app (Next.js + Prisma/PostgreSQL on Supabase) for a lounge in Enugu, Nigeria.
- Customers can order via Paystack or bank transfer, and book reservations (general reservation modal on home page, and per-room booking via room details page).
- Supports both standard checkout and custom meal checkout flows.
- All data-fetching pages (menu, orders, checkout, admin) depend on the database; empty tables are expected until admin adds categories/products.

## Brand personality & voice

- Warm, appetizing, local-Nigerian fast-food feel; customer-facing copy should be clear and instructional (e.g., payment proof steps).

## Visual design & UX direction

- Brand palette: brown-and-gold tones; applied across all pages.
- Logo asset: `public/image.png` (Karl Experience logo) used for nav, favicon/page icon, and email images.
- Brand name is "Karl Experience Lounge" everywhere (site, admin nav, metadata, payment details, WhatsApp messages, mail sender, email templates); old "Foodix"/"secondhouse" wording removed.
- Bank-transfer payment UX pattern (established, keep consistent): after submitting bank details, show a modal with payment-proof instruction, the WhatsApp number `09163526165`, a 5-second countdown, then auto-redirect to WhatsApp chat with that number. Applied in reservation/booking modals and checkout flows.

## Decisions, constraints & rationale

- Contact details (canonical): Address 110 Ogui Road, Enugu State; Email foodix.karlexperience@gmail.com; Phone/WhatsApp 09163526165. Email and site URL intentionally unchanged (email still contains "foodix").
- Database connectivity: the app's `.env` had no `DATABASE_URL`, which caused server-side exceptions on all data pages (root cause of "server-side exception" error, digest 1018259925). Fixed by adding a connection string to `.env` using a dedicated database user with full access to the app's tables.
- Supabase networking constraint: the Bolt sandbox cannot reach the Supabase direct endpoint via proxy or any pooler region (tenant not found on poolers); only a direct IPv6 connection to the database host works. Keep this connection route; if the error reappears after a long time, the database address likely changed and the same fix needs reapplying.
- Supabase Data API over HTTPS also works from the sandbox (the Supabase client library is installed), as a fallback data route.
- Prisma runs via a non-native PostgreSQL adapter path because the sandbox blocks native Node addons; keep this configuration.
- Scope discipline: user expects isolated changes — modify only what the request requires.
- Avoid extra UI/icon/theme packages beyond the standard stack (see `.bolt/prompt`).

## Open questions & assumptions

- Assumed the single phone number serves both calls and WhatsApp; no separate WhatsApp Business number provided.
- Whether bank-transfer confirmation should trigger a backend status update after WhatsApp redirect is unverified.
- Contact email still contains "foodix" — user may want a new email/domain later.
- The `DATABASE_URL` in `.env` contains an embedded credential; treat it as sensitive and never expose or print it.