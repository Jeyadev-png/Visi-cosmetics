# Put the site live

## Pictures

1. public/media/hero.mp4 and hero.jpg: top video and fallback picture.
2. public/media/ig-1.jpg, ig-2.jpg, ig-3.mp4 and so on: Instagram pictures and videos. Any mix of jpg, png, webp, mp4, webm. Number them from 1.
3. Shade photos: admin panel, Products, pick the shade, Photo, Save.
4. Review photos: put the file in public/images/reviews/ and edit lib/content.js. Change the photo value to "/images/reviews/name.jpg" and replace the name and text. Add or remove lines for more or fewer reviews.
5. Keep photos under 400 KB each (squoosh.app) and videos under 10 MB.

## Git

    git init
    git add .
    git commit -m "Visi Cosmetics site"
    git branch -M main
    git remote add origin https://github.com/YOURNAME/visi-cosmetics.git
    git push -u origin main

Make the GitHub repo private. .env is ignored and never goes to Git.

## Hosting

Hostinger shared and WordPress plans cannot run this site. Pick one:

A. Vercel for the site, Hostinger only for the domain (easiest)
1. Client makes a Vercel account and a Neon account. Add yourself as a member. Vercel Hobby is for non commercial use, so a store needs the paid plan.
2. Vercel, Add New Project, import the GitHub repo.
3. Settings, Environment Variables: add everything from .env.example with real values (DATABASE_URL, AUTH_SECRET, SITE_URL, ADMIN_HOST, RAZORPAY_*, SMTP_*, GOOGLE_*). Do not set INSECURE_COOKIES.
   SITE_URL = https://clientdomain.com
   ADMIN_HOST = admin.clientdomain.com
   AUTH_SECRET = 64 random characters (node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
4. Deploy.
5. Vercel, Settings, Domains: add clientdomain.com, www.clientdomain.com and admin.clientdomain.com.
6. Hostinger, Domains, DNS Zone: add the records Vercel shows (A record for the root, CNAME for www and admin). Wait up to a few hours.
7. From your computer, once: put the Neon DATABASE_URL in .env and run npm run db:setup, then npm run admin:create -- owner@email.com "long-password".

B. Hostinger VPS
1. Ubuntu VPS, install Node 20+, nginx, pm2, certbot.
2. git clone, npm ci, put .env on the server, npm run db:setup, npm run build, pm2 start npm --name visi -- start.
3. nginx proxies clientdomain.com and admin.clientdomain.com to port 3000. certbot for https.
4. Hostinger DNS: A records for the root, www and admin pointing at the VPS IP.

## Accounts the client must own

Neon (database), Razorpay (payments), Gmail visicosmetics@gmail.com (app password), Google Cloud (login, optional), Vercel or VPS, GitHub, the domain.

## Final checklist

- Razorpay live keys set, automatic capture on, webhook https://clientdomain.com/api/payment/webhook with payment.captured and order.paid.
- Google login: redirect URI https://clientdomain.com/api/auth/google/callback. Skip it and the Google button hides.
- SITE_URL, ADMIN_HOST, AUTH_SECRET set. INSECURE_COOKIES not set.
- npm run db:setup run against the live Neon database.
- Admin user created. Open https://admin.clientdomain.com and sign in. https://clientdomain.com/panel must show Page not found.
- Real photos: hero, Instagram, shade photos, review photos.
- Real prices and stock in admin, shade names, ingredients on the product page.
- Test order of Rs 1: pay, invoice email arrives, track page works, mark shipped, shipped email arrives, cancel, refund shows in Razorpay.
- Test COD order, contact form, password reset email, newsletter signup.
- Check the site on a real phone.
- Returns, privacy and contact details match the client's real policy and address.
- Client knows the admin address and password. Change the temporary password.
