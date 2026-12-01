# CLASSICCC

Online store for the CLASSICCC clothing brand — a black-and-white, members-only luxury store whose home page tells the brand story as you scroll. The design combines the editorial GAZU template (giant wordmark behind the model, side captions, marquee, "New Vibes") with the 11-18 Lounge template (condensed capitals, spaced typewriter text, quick-buy panel with square swatches and size boxes, social rail).

**Stack:** Next.js 15 (App Router, server actions) · TypeScript · Tailwind CSS 4 · Prisma + PostgreSQL · Vercel Blob (image uploads) · Paystack · Nodemailer.

## Features

**Entrance**
- **Members only** (`/welcome`): visitors sign up or log in before browsing, behind a short wordmark animation. Policies, contact and the sign-in pages stay open. The owner can switch this off in Admin → Settings.

**Storefront**
- **Home — the scroll story** in 8 chapters: preloader, Arrival (wordmark rises behind the model, quick-buy panel), The Silence (brand story lights up word by word), The Pieces (collection scrolls sideways; photos turn from black-and-white to colour on hover), The Detail (frame opens from a keyhole, tappable points on the shirt), Ghost, The Wardrobe (huge Women/Men/Footwear/Accessories rows with a photo that follows the cursor), Lookbook (scroll-speed marquee, parallax photos) and the Finale. A chapter rail on the right jumps between them.
- **Everywhere**: custom cursor, header that hides while scrolling down, magnetic buttons, reveal-on-scroll, and a **Shop / Admire** switch — Admire hides prices, bags and buy panels for people who only want to look. Honours "reduce motion" settings.
- **Menus**: Women, Men, a Collection mega menu (Clothing / Footwear / Accessories with 27 categories), Lookbook and Story.
- **Shop** (`/shop`): search, department, group, category, sale and trending chips, size/colour/price/in-stock filters, sorting, pagination.
- **Product**: colour gallery, square size boxes with stock, size guide link, wishlist, delivery details, WhatsApp question link.
- **Checkout**: searchable list of **all 36 states + FCT** (Lagos split into Mainland and Island), each with its own fee, delivery time and free-delivery rule; "add ₦X more for free delivery" progress; **discount codes**; saved addresses; payment through **Paystack**.
- **Pages**: Lookbook, FAQ, Size guide, Garment care, Track an order (order number + email), Contact (saved to the admin inbox), Our story, and policies — Privacy (we never sell or share information; NDPA 2023), Cookies, Terms, Delivery, Returns & exchanges.
- **My Account**: profile, password, addresses, order history with live status. **Newsletter** sign-up in the footer and at sign-up.

**Admin** (`/admin`, admin accounts only)
- Dashboard, Orders, **Products** (add/edit/delete, upload photos, prices, sale prices, sizes, colours, stock, featured, show/hide), Categories (with menu group), Inventory.
- **Delivery**: fee, delivery time and free-delivery amount for every state.
- **Discounts**: percent or amount off, minimum order, usage limit, start/end dates.
- **Customers**: everyone who signed up, their orders and spend; make or remove admins.
- **Messages** from the contact form, **Newsletter** subscribers (CSV download), and **Settings** (members-only switch, announcement bar, home page headline and the product sold from the hero).

**Giving the brand owner admin access:** add their email to the `ADMIN_EMAILS` environment variable (comma-separated) and redeploy. They become an admin as soon as they sign up or log in with that email. An existing admin can also do it from Admin → Customers.

**Emails**: order confirmation (to the customer, plus an alert to the store), order status updates, password reset, welcome email, and contact-form messages.

## Deploy on Vercel

1. **Import the repo.** On [vercel.com/new](https://vercel.com/new), import `Pieda6/Classicc`. The framework (Next.js) and build command are detected from `package.json`; leave the defaults. The first build will fail until the database exists. That's expected.
2. **Add a database.** In the project, open **Storage → Create Database → Neon (Postgres)** and connect it to the project. Only `DATABASE_URL` is required. The build also recognises the usual alternatives (`POSTGRES_PRISMA_URL`, `POSTGRES_URL`, and `DATABASE_URL_UNPOOLED` / `POSTGRES_URL_NON_POOLING` for the direct connection) and falls back to `DATABASE_URL` when there's no separate direct URL.
3. **Add image storage.** **Storage → Create → Blob**, connect it to the project. This sets `BLOB_READ_WRITE_TOKEN`, so product photos uploaded in the admin are stored in Blob. Vercel's own filesystem is read-only.
4. **Add environment variables** (**Settings → Environment Variables**). At minimum:
   - `AUTH_SECRET`: a long random string (`openssl rand -base64 32`). **Required**; the app refuses to start without it.
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD`: the first admin account, created on the first successful deploy.
   - `ADMIN_EMAILS` (optional): comma-separated emails that get admin rights when they sign up or log in — e.g. the brand owner.
   - `PAYSTACK_SECRET_KEY` and `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY`
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`, `STORE_NOTIFY_EMAIL`
   - `NEXT_PUBLIC_STORE_EMAIL`, `NEXT_PUBLIC_STORE_PHONE`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_STORE_ADDRESS` and the social links

   See `.env.example` for the full list.
5. **Redeploy** (**Deployments → ⋯ → Redeploy**). Each build runs `prisma migrate deploy`, then the seed script, then `next build`. The seed only fills an empty database, so it never overwrites changes made in the admin.
6. **Point Paystack at the site.** Set the webhook URL to `https://YOUR-DOMAIN/api/webhooks/paystack`.
7. **Custom domain (optional).** Add it under **Settings → Domains**, then set `NEXT_PUBLIC_SITE_URL=https://yourdomain.com` and redeploy. Without it, the site uses the project's `*.vercel.app` production URL for payment callbacks and email links.

Then log in at `/account/login` with your admin email and change the password.

## Local development

You need Node 20+ and a Postgres database: a free Neon database or a local one, for example `docker run -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:16`.

```bash
npm install
cp .env.example .env        # set DATABASE_URL / DATABASE_URL_UNPOOLED
npm run setup               # runs migrations, seeds products, categories, delivery zones and the admin
npm run dev                 # http://localhost:3000
```

The default admin login is `admin@classicc.com` / `ChangeMe123!` unless you change `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

Other scripts: `npm test` (unit tests) · `npm run lint` (type check) · `npm run db:migrate` · `npm run db:seed` · `node scripts/garment-art.mjs` (regenerate placeholder artwork).

Changing the schema: edit `prisma/schema.prisma`, run `npx prisma migrate dev --name what-changed`, commit the new folder in `prisma/migrations`, and deploy.

## Paystack

1. In your Paystack dashboard, go to **Settings → API Keys & Webhooks** and copy the secret key into `PAYSTACK_SECRET_KEY` (and the public key into `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY`).
2. Set the **Webhook URL** to `https://YOUR-DOMAIN/api/webhooks/paystack`.
3. Set `NEXT_PUBLIC_SITE_URL` to your live domain. Paystack sends customers back to `/checkout/verify` after they pay.

How a payment works: the server recalculates prices, stock and delivery from the database, creates the order, and starts a Paystack transaction. When the customer comes back, the server verifies the payment with Paystack. The webhook confirms it as well, so the order is marked paid even if the customer closes the tab. Marking an order paid only happens once: stock is reduced and the confirmation email is sent a single time, and the amount paid must match the order total.

**Test mode:** when `PAYSTACK_SECRET_KEY` is empty and the app is not running in production, checkout simulates a successful payment so you can try the whole flow locally. This never happens in production. Without a key there, checkout shows "payment unavailable".

## Email

Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` and `EMAIL_FROM` (any SMTP provider works: Resend, Postmark, Mailgun, Zoho, Gmail app password…). Without SMTP settings, emails are printed to the server console, which is handy in development for password-reset links.

## Production notes

- **Image uploads** go to Vercel Blob when `BLOB_READ_WRITE_TOKEN` is set, and to `UPLOAD_DIR` on disk otherwise (local development or a server with a persistent disk). Pasting an `https://` image URL into the product form also works.
- The rate limiter for login, sign-up and checkout keeps its counts in memory, per server instance. On Vercel that's a best-effort limit. For stricter limits, swap `src/lib/rate-limit.ts` for Upstash Redis.

## Product images

The seeded products use generated SVG placeholder artwork (`public/products`, made by `scripts/garment-art.mjs`) so the store looks finished out of the box. Replace them with real photography from **Admin → Products → Images**: upload photos, use the arrows to put the main photo first, and link each photo to a colour.

## Project layout

```
prisma/              schema + seed data
public/products      placeholder product artwork
src/app/(store)      storefront pages (home, shop, product, cart, checkout, account, policies…)
src/app/admin        admin dashboard + server actions
src/app/api/webhooks Paystack webhook
src/components       store + admin UI components
src/lib              auth, Paystack, email, orders, pricing, settings, uploads
src/middleware.ts    protects /admin and /account
tests/               unit tests (node:test)
```
