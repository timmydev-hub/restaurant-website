# Project memory

## Product intent & audience

- Karl Experience Lounge: food ordering/reservation web app (Next.js + Prisma/PostgreSQL on Supabase) for a lounge in Enugu, Nigeria.
- Customers order via Paystack or bank transfer and book reservations (general modal on home page, per-room booking via room details page).
- Standard and custom meal checkout flows supported.
- Data-fetching pages (menu, orders, checkout, admin) depend on the database; empty tables are expected until admin adds categories/products.

## Brand personality & voice

- Warm, appetizing, local-Nigerian fast-food feel; customer-facing copy clear and instructional (e.g., payment proof steps).

## Visual design & UX direction

- Brown-and-gold brand palette applied across all pages.
- Logo asset: `public/image.png` used for nav, favicon/page icon, and email images.
- Brand name "Karl Experience Lounge" everywhere (site, admin nav, metadata, payment details, WhatsApp messages, mail sender, email templates).
- Bank-transfer UX pattern (keep consistent): after submitting bank details, modal with payment-proof instruction, WhatsApp number `09163526165`, 5-second countdown, then auto-redirect to WhatsApp chat. Applied in reservation/booking modals and checkout flows.

## Decisions, constraints & rationale

- Contact details (canonical): Address 110 Ogui Road, Enugu State; Email foodix.karlexperience@gmail.com; Phone/WhatsApp 09163526165. Email/site URL intentionally unchanged (email still contains "foodix").
- Admin creation is gated by a setup secret (`ADMIN_SETUP_SECRET` in `.env`); the "Create First Admin" form requires it, and the value must never be exposed or printed. Only the first admin can be created when no admins exist.
- New admins receive a branded welcome email (name, email, password, role, sign-in link) via Brevo; email failure logs the error but does not block account creation.
- `.env` now contains all app settings: app URL, database connection, admin setup secret, auth token secret, Brevo key + sender name/address, Cloudinary keys, Paystack keys (test placeholders; live keys pending).
- Database connectivity: `.env` originally lacked `DATABASE_URL`, causing server-side exceptions on all data pages; fixed with a dedicated database user connection string.
- Supabase networking: sandbox only reaches the database via a direct IPv6 connection (poolers fail, tenant not found); keep this route. If the error reappears later, the DB address likely changed and the fix must be reapplied. Supabase Data API over HTTPS works as a fallback route.
- Prisma runs via a non-native PostgreSQL adapter path (sandbox blocks native Node addons); keep this configuration.
- Scope discipline: modify only what the request requires.
- Standard stack only (JSX, Tailwind, shadcn/ui, React hooks, lucide-react) per `.bolt/prompt`; no extra UI/icon/theme packages.
- All secrets in `.env` (DB URL, setup secret, Brevo/Cloudinary/Paystack keys) are sensitive — never expose or print them.

## Open questions & assumptions

- Single phone number serves both calls and WhatsApp; no separate WhatsApp Business number provided.
- Whether bank-transfer confirmation should trigger a backend status update after WhatsApp redirect is unverified.
- Contact email still contains "foodix" — user may want a new email/domain later.
- Paystack keys are test placeholders; live keys must be swapped in before real payments.
- Welcome email sends the admin password in plaintext — user has not requested a more secure invite/reset flow.