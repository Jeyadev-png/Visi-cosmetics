# Visi Cosmetics

Next.js 16, React 19, Tailwind CSS 4, PostgreSQL, Razorpay.

## Run locally
1. Node 22+ and PostgreSQL 14+
2. `cp .env.example .env` and edit
3. `npm install`
4. `npm run db:setup`
5. `npm run admin:create -- you@example.com "a-long-password"`
6. `npm run build && npm start`
7. Shop: http://localhost:3000  Admin: http://admin.localhost:3000

## Deploy
1. Create a managed PostgreSQL database (Neon, Supabase or Railway) with daily backups. Use its pooled connection string.
2. Deploy to Railway, Render, a VPS or Vercel. Pick the region closest to India and keep app and database in the same region.
3. Set DATABASE_URL, ADMIN_HOST (for example admin.visicosmetics.com) and the Razorpay keys. Do not set INSECURE_COOKIES.
4. Point both the shop domain and the admin domain at the same app.
5. Run `db:setup` and `admin:create` once against the production database.
6. In Razorpay, add webhook `https://SHOP_DOMAIN/api/payment/webhook` for `order.paid` and `payment.captured`, and put its secret in RAZORPAY_WEBHOOK_SECRET. Enable automatic payment capture.
7. Monitor `/api/health` with an uptime service.

On a VPS, the reverse proxy must set `X-Real-IP` and pass the original `Host` header, or rate limits can be bypassed.

## Before launch
- Replace every [placeholder] in `app/(shop)/info/[page]/page.js` and have the client approve the text
- Set real flavour names, prices, stock and photos in admin
- Set delivery fee and free delivery limit in `lib/money.js`
- Make one real online payment and refund it

## Not included
SMS, COD OTP verification, GST invoices, coupons, courier integration, password reset (rerun `admin:create`), automatic refunds.

Unpaid online orders release their stock after 30 minutes, when the next order is placed or the admin dashboard is opened.

## Media
- Hero video: add `public/hero.mp4` (16:9, muted loop) and optionally `public/hero.jpg` as the poster, then rebuild.
- Product photos: upload per flavour in admin, under Products. Placeholders show until then.

## Payments
Cash on delivery is on by default. Set `ENABLE_COD=0` in `.env` to turn it off.

Razorpay: put the keys in `.env`.
```
RAZORPAY_KEY_ID=rzp_test_xxxx
RAZORPAY_KEY_SECRET=xxxx
RAZORPAY_WEBHOOK_SECRET=any-long-random-string
```
Use `rzp_test_` keys first, `rzp_live_` for launch. In the Razorpay dashboard, under Webhooks, add `https://YOUR-DOMAIN/api/payment/webhook`, tick `payment.captured` and `order.paid`, and use the same secret as `RAZORPAY_WEBHOOK_SECRET`. Restart after editing `.env`.

## Customer login
Customers must log in before they can place an order. Two ways: email and password, or Google. Sessions are httpOnly cookies, 30 days.

Add to `.env`:
```
AUTH_SECRET=64-random-characters
SITE_URL=http://localhost:3000
```
In production `SITE_URL` is your real `https://` address, and `INSECURE_COOKIES` must be removed.

Google (optional): create an OAuth client (Web application) in Google Cloud Console, add the redirect URI `SITE_URL/api/auth/google/callback`, then set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. The button appears only when both are set.

Email accounts are not email-verified, because there is no mail service connected. If someone later logs in with Google using the same email, the account becomes Google-only and the old password stops working.

## Pictures and videos
Drop files into `public/media/` (see the README.txt there). Refresh and they appear.
- `hero.mp4` or `hero.jpg`: full screen hero on the home page
- `ig-1.jpg`, `ig-2.jpg`, `ig-3.mp4` ...: Instagram pictures and videos used on the home page, shop banner and footer

Until files are added, those spots show pastel placeholders.

## Where the keys go
Everything secret lives in one file: `.env` in the project root, next to `package.json`. Never commit it. On a host (Vercel, Railway, a VPS) add the same names as environment variables instead.
```
DATABASE_URL=postgresql://...        (Neon pooled connection string)
RAZORPAY_KEY_ID=rzp_test_xxxx
RAZORPAY_KEY_SECRET=xxxx
RAZORPAY_WEBHOOK_SECRET=any-long-random-string
```
Restart `npm run dev` after editing `.env`.

## Reviews
Edit `REVIEWS` in `lib/content.js`. Put photos in `public/images/reviews/` and set `photo: "/images/reviews/1.jpg"`.

## Updating from the previous version
1. Keep your `.env` and `node_modules`. Delete the old `app`, `components`, `lib`, `scripts` and `db` folders and copy the new ones in, plus the new `package.json`, `postcss.config.mjs` and `proxy.js`.
2. `npm install`
3. `npm run db:setup` (adds the new columns and converts the starter flavours to the five VISI shades)
4. Add `AUTH_SECRET` and `SITE_URL` to `.env` (see Customer login).
5. `npm run dev`

## Messages
Contact form messages are saved in the database and listed in admin under Messages.

## Not wired yet
Order emails, GST invoices.

## Opening the admin panel

1. Run `npm run admin:create -- you@example.com "a-long-password"` once.
2. Run `npm run dev`.
3. Open http://admin.localhost:3000 in Chrome or Edge. It is not linked from the shop on purpose.
4. Sign in. Tabs: Orders, Products, People, Messages.

In production, set ADMIN_HOST to your admin domain, for example admin.visicosmetics.com, and point that domain at the same app.

## Emails (invoice and tracking)

Orders send an invoice from visicosmetics@gmail.com to the customer, with a copy to the same address. Shipped, delivered and cancelled emails go out when you change the status in admin. Contact form messages are also emailed to you.

1. Sign in to the Gmail account, turn on 2-Step Verification.
2. Open https://myaccount.google.com/apppasswords and create an app password.
3. In `.env` set `SMTP_USER=visicosmetics@gmail.com` and `SMTP_PASS=` the 16 letter app password (no spaces).
4. Set `SITE_URL` to the real site address so links in emails work.
5. Run `npm run db:setup`, then restart.

Gmail allows about 500 emails a day. For more, use Resend or Brevo SMTP and set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS.

Customers track at /track with order number and mobile number, or from the link in their email. When you mark an order shipped in admin, type the courier name, tracking number and link. They show on the customer's order page and in the email.

## Cancelling and refunds

Customers can cancel from their order page until it ships. Admin can cancel any order that is not delivered. Stock goes back, and the customer gets a cancellation email. Paid online orders are refunded through Razorpay automatically. If Razorpay refuses, the order is flagged REFUND REQUIRED on the dashboard so you can refund it by hand in the Razorpay dashboard. The automatic refund has not been tested against live Razorpay, so check the first one.

In admin you can edit courier and tracking after shipping (with an optional email to the customer), undo a shipped mark, and resend the invoice email.

## Before real money

- Razorpay: in the dashboard turn on automatic capture (Settings, Payment Capture). Without it, payments stay "authorized" and refunds and settlement fail.
- Razorpay webhook: https://YOURDOMAIN/api/payment/webhook with events payment.captured and order.paid, secret = RAZORPAY_WEBHOOK_SECRET.
- Set SITE_URL to the real address, with https. Emails and password reset links use it.
- ADMIN_HOST must be exactly the admin address, with no https:// and no path. If your site is on both www and non-www, make the admin a third separate address.
- Run `npm run db:setup` after every update. It is safe to run again.
- Test one real order of Rs 1 end to end: pay, email arrives, mark shipped, cancel, refund.

## Password reset

Customers press Forgot Password on the sign-in page and get an email link that works for 1 hour, once. This needs the Gmail app password from the Emails section. For admin passwords, rerun `npm run admin:create`.
