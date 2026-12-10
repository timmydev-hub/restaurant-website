# Project memory

## Product intent & audience

- Karl Experience Lounge: food ordering/reservation web app (Next.js + Prisma/PostgreSQL) for a lounge in Enugu, Nigeria.
- Customers can order via Paystack or bank transfer, and book reservations (general reservation modal on home page, and per-room booking via room details page).
- Supports both standard checkout and custom meal checkout flows.

## Brand personality & voice

- Warm, appetizing, local-Nigerian fast-food feel; customer-facing copy should be clear and instructional (e.g., payment proof steps).

## Visual design & UX direction

- Brand palette: brown-and-gold tones; applied across all pages.
- Logo asset: `public/image.png` (Karl Experience logo) used for nav, favicon/page icon, and email images; old Foodix logo files deleted everywhere including email templates.
- Brand name is "Karl Experience Lounge" everywhere: site pages, admin nav, page titles/metadata, checkout payment details, WhatsApp transfer messages, mail sender name, docs, and email templates. Old "Foodix Fast Food"/"secondhouse" wording removed.
- Bank-transfer payment UX pattern (established, keep consistent): after submitting bank details, show a modal with payment-proof instruction, the WhatsApp number `09163526165`, a 5-second countdown, then auto-redirect to WhatsApp chat with that number. Applied in both reservation/booking modals and checkout flows.

## Decisions, constraints & rationale

- Contact details (canonical): Address 110 Ogui Road, Enugu State; Email foodix.karlexperience@gmail.com; Phone/WhatsApp 09163526165 — used across app and email templates. Email and site URL intentionally unchanged since no replacements were provided (email still contains "foodix").
- Prisma runs via a non-native PostgreSQL adapter path because the Bolt preview sandbox blocks native Node addons; keep this configuration.
- Scope discipline: user expects isolated changes ("don't touch anything else") — modify only what the request requires.
- Avoid extra UI/icon/theme packages beyond the standard stack (see `.bolt/prompt`).

## Open questions & assumptions

- Assumed the single phone number serves both calls and WhatsApp; no separate WhatsApp Business number provided.
- Whether bank-transfer confirmation should also trigger a backend status update after WhatsApp redirect is unverified.
- Contact email still contains "foodix" — user may want a new email/domain later.