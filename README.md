# Maison Ora

Online store for clothing, jewelry and toys: the customer-facing store, the admin panel and the API, in one repository. Everything is free and open source.

| App | Folder | Address in development | Built with |
|---|---|---|---|
| Store | `apps/store` | http://localhost:5173 | React 19, Vite, Tailwind CSS 4, React Router 7 |
| Admin panel | `apps/admin` | http://localhost:5174 | React 19, TypeScript, shadcn/ui, TanStack Query, React Hook Form |
| API | `apps/api` | http://localhost:4000/api | Node.js 22, TypeScript, Express 5, Prisma, SQLite (PostgreSQL in production) |
| Shared rules | `packages/shared` | – | Zod schemas, roles, order statuses, money helpers used by all three |

## First-time setup

```bash
npm install                                  # installs every app (npm workspaces)
cp apps/api/.env.example apps/api/.env       # then fill in JWT_SECRET and SEED_ADMIN_PASSWORD
npm run db:migrate -w @maison-ora/api        # creates the database tables
npm run db:seed -w @maison-ora/api           # owner account + the store's sample products
```

Sign in to the admin panel with `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` from `apps/api/.env`.

## Everyday scripts (run from the repo root)

```bash
npm run dev            # API, admin and store together
npm run dev:api        # just the API     (http://localhost:4000)
npm run dev:admin      # just the admin   (http://localhost:5174, /api is proxied to the API)
npm run dev:store      # just the store   (http://localhost:5173)

npm test               # all automated tests
npm run lint           # ESLint for store and admin
npm run typecheck      # TypeScript checks for api, admin and shared
npm run build          # production builds

npm run db:studio -w @maison-ora/api   # browse and edit the database in the browser
npm run db:reset -w @maison-ora/api    # wipe the dev database and re-seed it
```

## How the pieces fit

```
apps/
  api/
    prisma/schema.prisma    Database tables (one readable file); migrations/ holds every change
    prisma/seed.ts          Dev data: owner account + the store's sample catalogue
    src/app.ts              Express app: security headers, CORS, logging, routes, error handler
    src/config/env.ts       Every setting checked at startup
    src/lib/                Database client, errors, logger, passwords (Argon2), login tokens, activity log
    src/middleware/         requireAdmin, requirePermission (roles), originCheck (CSRF)
    src/modules/<area>/     One folder per area: routes + service (auth, stats, health; products and orders next)
    tests/                  Vitest + Supertest; runs against a separate, freshly migrated test database
  admin/
    src/components/ui/      shadcn/ui components (generated with the shadcn CLI, ours to edit)
    src/features/<area>/    Data hooks and logic per area (auth so far)
    src/pages/              One component per screen
    src/layouts/            Sidebar layout and page titles
    src/lib/api.ts          The one place the admin talks to the API
  store/
    src/…                   See "Store" below
packages/
  shared/src/               Rules used by every app: money (paise), roles and permissions, order status steps, schemas
docs/design/                Design reference (PDF and slices)
```

### Rules the code follows

- **Money is whole paise** (₹4,299 = `429900`) everywhere in the API and database. Convert only for display (`formatPaise`).
- **The server calculates totals.** Prices from a browser are never trusted.
- **Rules live once in `packages/shared`** (validation, roles, order steps) and are imported by the API and the admin panel.
- **Every admin request is checked on the server**: the login cookie is verified and the admin is reloaded from the database, so a deactivated account or changed role takes effect at once.
- **Errors have one shape**: `{ error: { code, message, fields? } }`, with field errors ready for forms.

### Admin security

- Passwords hashed with Argon2id; never stored or logged in plain text.
- Login cookie is `httpOnly` (page scripts can't read it), `SameSite=Lax`, and `Secure` in production; sessions last 8 hours.
- 5 wrong passwords lock the account for 15 minutes; sign-in is also rate-limited per IP.
- A wrong password and an unknown email get the same answer in the same time.
- Requests that change data must come from our own sites (CSRF check), and CORS allows only the store and admin.
- Roles: **Owner** (everything), **Manager** (products, orders, customers), **Staff** (orders and messages). See `packages/shared/src/roles.ts`.
- Sign-ins, lockouts and every change to products, orders and staff are written to the activity log.
- Saving a product never undoes a sale: if orders came in while it was open, an edited stock number is refused with the current figure.

### Going live: API settings

The API checks its settings when it starts and refuses to run with unsafe ones.

- `NODE_ENV=production`, plus a new long random `JWT_SECRET` (never the development one).
- `PUBLIC_URL`: the API's own `https://` address. `CORS_ORIGINS`: the store's and admin's `https://` addresses. Localhost addresses are refused.
- `TRUST_PROXY`: how many proxies sit in front of the API, usually `1` behind a host's load balancer and `0` when it is reached directly. Too high a number lets anyone fake their address and get round the sign-in, order and form limits.
- Run the API over HTTPS only. The admin sign-in cookie is marked secure in production and won't be sent over plain HTTP.

### Moving to PostgreSQL

Change `provider = "sqlite"` to `"postgresql"` in `apps/api/prisma/schema.prisma`, swap `@prisma/adapter-better-sqlite3` for `@prisma/adapter-pg` in `apps/api/src/lib/prisma.ts`, set `DATABASE_URL` to the PostgreSQL address and run the migrations.

## Store

Products, categories, orders and the contact and newsletter forms all go through the API:

- **Catalogue:** department pages, product pages (`/product/:slug`), search and the bag page's suggestions read live products. Shoppers only ever see products marked live, with stock shown as "only N left" up to 10.
- **Bag and wishlist:** kept in the browser (`localStorage`). Each bag line is one product option (colour and size). When the bag or checkout opens, prices and stock are checked against the API, and the shopper is told what changed.
- **Checkout:** places a cash-on-delivery order with `POST /api/orders`. The API reads prices itself and reserves the stock; totals use the same `calculateTotals` from `packages/shared` as the store, so they always agree. Online payment is added in `services/orders.js` once a payment gateway is chosen.
- **Forms:** `POST /api/forms/contact` and `/api/forms/newsletter`, with a hidden bot trap.

`apps/store/src/data` still holds page content (hero slides, guides, filter options, promos) and the sample catalogue that `npm run db:seed` loads into the database. The home page's product sections are live too (newest in-stock pieces per department, picked in `utils/homeProducts.js`).

In development Vite forwards `/api` to the API on port 4000. For production, set `VITE_API_URL` to the API's address when building the store.

```
apps/store/src/
  pages/          One component per route (Home, Women, Men, Toys, Jewelry, Collections, Product, About, Contact, Cart, Checkout, 404)
  routes/         AppRoutes: the route table and scroll reset
  components/     common, layout, home, catalog, cart, checkout, contact, wishlist, motion
  context/        Cart and wishlist state (Provider components + useCart / useWishlist hooks)
  hooks/          useApiData (loading from the API), useBagRefresh, useUrlFilter, useNewsletterSignup
  services/       The only code that calls the API: api.js (requests and errors), catalog, orders, forms
  utils/          Price formatting, cart totals, checkout validation, saved-in-browser storage
  data/           Sample catalogue and page content
```

All department pages (`/women`, `/men`, `/toys`, `/jewelry`, `/collections`) render `pages/CatalogPage.jsx` with a config from `src/data`.

**Where the API plugs in:** catalogue imports in `src/data/*Data.js`; cart and wishlist in `context/`; orders and payment in `services/orders.js` (`placeOrder`); forms in `services/forms.js`. Footer entries in `footerLinks` with `href: null` stay hidden until a page exists.

**Links into filtered pages:** `/women?category=sarees`, `/toys?age=3-5`, `/collections?occasion=wedding`, and `/contact?topic=returns` (topics: `order`, `custom`, `sizing`, `returns`, `general`).
