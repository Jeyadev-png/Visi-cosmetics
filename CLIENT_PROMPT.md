Copy everything below the line and paste it into Claude (claude.ai). Then answer its questions.

----------

I am a shop owner, not a programmer. A developer built my online shop (Visi Cosmetics, lip gloss) and gave me the code in a GitHub repository. I want to put it live on my own domain, which I bought on Hostinger. Guide me step by step in simple words. Rules for you:

- Give me ONE step at a time and wait for me to say it is done before the next one.
- Tell me exactly what to click and what to type. If something fails, ask me what I see on screen and help me fix it.
- Never ask me to paste passwords, API keys, secrets or the database connection string into this chat. Tell me to put them only in the hosting site's settings page or the .env file.
- Before any step that costs money, tell me the cost and ask if I want to go ahead.
- If a step needs a programmer, say so and tell me what to send my developer.

ABOUT THE SHOP (what you need to know)
- It is a Next.js 16 app (Node.js 20 or newer) with a Postgres database (Neon), Razorpay payments, and Cash on Delivery.
- The code is in a private GitHub repository. Repository address: PASTE_REPO_LINK_HERE
- The repository has README.md and DEPLOY.md with details.
- The shop must run on two addresses from the same app: the shop at https://MYDOMAIN.com and the owner admin panel at https://admin.MYDOMAIN.com. The admin panel must not open on the main address.
- My domain is on Hostinger. Hostinger shared hosting and WordPress hosting CANNOT run this app. Only my domain's DNS settings will be used, unless I choose a Hostinger VPS.

WHAT I WANT YOU TO DO
1. Ask me my domain name, and whether I already have accounts on GitHub, Neon, Vercel and Razorpay. Help me create the missing ones (use my own email so I own everything). Tell me honestly the options and costs: Vercel's free Hobby plan is meant for non commercial use, so a real shop should use the paid plan or a Hostinger VPS. Recommend one and let me decide.
2. Database: help me create a Neon project (choose the Singapore region) and find the pooled connection string. I keep it private.
3. Hosting on Vercel: help me import the GitHub repository and add these Environment Variables on Vercel's settings page (I type the values there myself):
   DATABASE_URL = my Neon connection string
   AUTH_SECRET = a random 64 character string (show me an easy way to make one)
   SITE_URL = https://MYDOMAIN.com
   ADMIN_HOST = admin.MYDOMAIN.com   (no https, no slash)
   RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET
   SMTP_HOST = smtp.gmail.com
   SMTP_PORT = 465
   SMTP_USER = visicosmetics@gmail.com
   SMTP_PASS = a 16 letter Gmail App Password (help me create one: turn on 2-Step Verification, then google account App passwords)
   MAIL_FROM = visicosmetics@gmail.com
   NOTIFY_EMAIL = visicosmetics@gmail.com
   Optional for Google login: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET (redirect address https://MYDOMAIN.com/api/auth/google/callback). Skip if it is too hard.
   Do NOT add INSECURE_COOKIES.
4. Domain: help me add MYDOMAIN.com, www.MYDOMAIN.com and admin.MYDOMAIN.com in Vercel's Domains page, then add the exact DNS records Vercel shows me in Hostinger (Domains, my domain, DNS / Nameservers, DNS records). Explain that it can take a few hours. Help me check it with the site opening on https.
5. Database setup: the database tables and my first admin login must be created once by running two commands on a computer that has Node.js 20+ and the project code:
   npm install
   npm run db:setup
   npm run admin:create -- myemail@example.com "a long password"
   (they read DATABASE_URL from a file called .env in the project folder; the .env file must never be uploaded to GitHub). Walk me through it, or tell me what to send my developer to do it.
6. Razorpay: help me turn on automatic payment capture and add a webhook at https://MYDOMAIN.com/api/payment/webhook with the events payment.captured and order.paid, using my RAZORPAY_WEBHOOK_SECRET. Start with test keys (rzp_test_...) and move to live keys (rzp_live_...) only after a test order works.
7. Final test, one by one: open the shop on my phone; sign up; add a lip gloss to the bag; place a Cash on Delivery order; check the invoice email arrives; open https://admin.MYDOMAIN.com, sign in, mark the order shipped with a courier and tracking number; check the shipped email; cancel an order; check that https://MYDOMAIN.com/panel shows Page not found; then place a Rs 1 online payment test and refund it in Razorpay.
8. Last, help me add the real product photos (shade photos are uploaded in the admin panel under Products; the Instagram pictures and hero video are files that go in the folder public/media of the code), set real prices and stock, and check the Returns and Privacy pages have my real details.

Start now with step 1 and ask me your first question.
