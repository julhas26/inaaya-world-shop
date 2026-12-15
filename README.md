# INAAYA WORLD — Online Shop (Node.js MVC)

Style for Every Generation — luxury modest fashion shop.

## Run
```bash
pnpm install
pnpm start        # http://localhost:3000
pnpm dev          # watch mode
```

## Admin
- URL: `/admin`
- Login: phone `01729860253` or `admin@inaaya.world`, password = the `ADMIN_PASSWORD` you set in hosting environment variables (never commit it)
- Dashboard: main balance, total sell, pending taka, today / last 7 / 30 days / custom date sell,
  order status flow (Pending → Confirmed → Delivery te gese → Taka peyechi), product add/delete, customers.

## Features
- Customer account (phone/Gmail + password), login required to order
- Cart, delivery charge (Inside Dhaka ৳80 / Outside ৳130), discount codes
  (`INAAYA10` = 10% off, `FIRST50` = ৳50 off), auto cash memo with PDF download
- Order tracking by Bill No. / phone; account shows only undelivered orders with tracking bar
- Social links + WhatsApp (01729-860253) in header/footer

## Structure (MVC)
```
src/
  config/db.js        JSON database (data/db.json, auto-seeded)
  models/             User, Product, Order
  controllers/        shop, auth, order, admin
  routes/web.js
  middleware/auth.js
  views/              EJS templates (+ partials)
  app.js  server.js
public/               css, js, images
```

## Packages (latest)
express 5, ejs, express-session, bcryptjs, helmet, compression.
UI: Playfair Display + Poppins + Hind Siliguri fonts, AOS scroll animation, GSAP hero animation.

## Notes
- Data is stored in `data/db.json` — back it up. For production, move to a real
  database (PostgreSQL/MongoDB) and set `SESSION_SECRET` + `PORT` env vars.
- Set `ADMIN_PASSWORD` in hosting environment variables before first run; change it later from Admin > Shop Settings.
- Google login button is a placeholder until Google OAuth is set up on hosting.

## Database
SQLite (`data/inaaya.db`, built into Node.js) — users/products/orders tables.
Customer onek bere gele PostgreSQL e neya jabe (models/controllers bodlabe na).

## Google Login
1. Google Cloud Console → OAuth Client ID banao (Web application)
2. Redirect URI: `<BASE_URL>/auth/google/callback`
3. Hosting env e `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `BASE_URL` set koro

## Payment (bKash / Nagad)
Checkout e Cash on Delivery / bKash / Nagad select kora jay. bKash/Nagad hole
customer 01729-860253 number e Send Money kore TrxID dey, admin dashboard theke
"Payment Verify" click kore confirm kore. Merchant gateway API chaile bKash/Nagad
merchant account lagbe.

## Hosting (live kora)
- **Render.com:** repo connect kore `render.yaml` diyei deploy hobe (free tier ache)
- **Railway / VPS:** `Dockerfile` ready ache — `docker build -t inaaya . && docker run -p 3000:3000 inaaya`
- Domain kinle hosting e connect kore `BASE_URL` env e domain ta boshao
