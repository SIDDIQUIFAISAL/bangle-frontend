# Maison Ora storefront

Front end for Maison Ora, a clothing, jewelry and toys store. React 19, Vite, Tailwind CSS 4 and React Router 7. There is no backend yet: products, cart and wishlist start from sample data in `src/data`.

## Scripts

```bash
npm install
npm run dev      # local dev server (http://localhost:5173)
npm run lint     # ESLint
npm run build    # production build into dist/
npm run preview  # serve the production build
```

## Folder structure

```
src/
  pages/          One component per route (Home, Women, Men, Toys, Jewelry, Collections, About, Contact, Cart, Checkout, 404)
  routes/         AppRoutes: the route table and scroll reset
  components/
    common/       Shared UI: OriginButton (hover-fill pill button), Checkbox
    layout/       TopBar, NavBar, SearchOverlay, Footer
    home/         Home page sections
    catalog/      Department listing page: filters, sort, product card, pagination
    cart/         Cart page sections
    checkout/     Checkout form, order summary and order confirmation
    contact/      Contact page sections and the newsletter banner
    wishlist/     Wishlist drawer
    motion/       Smooth scrolling and reveal-on-scroll
  context/        App state: cart and wishlist (Provider components + useCart / useWishlist hooks)
  hooks/          useUrlFilter (filters from the URL), useNewsletterSignup
  services/       API boundary: form submissions and order placement
  utils/          Pure helpers: price formatting, cart totals, checkout validation
  data/           Sample catalogue and page content
docs/design/      Design reference (PDF and slices), not shipped with the site
```

All department pages (`/women`, `/men`, `/toys`, `/jewelry`, `/collections`) render `pages/CatalogPage.jsx` with a config from `src/data`.

## Connecting a backend

- **Catalogue:** each department's products, categories and filter options are exported from `src/data/*Data.js`. Keep the same object shapes (`id`, `name`, `category`, `price`, `originalPrice`, `image`, `colors`, `size`, `occasion`) and replace the imports with fetched data.
- **Cart and wishlist:** `context/CartProvider.jsx` and `context/WishlistProvider.jsx` start from `initialCartItems` and `initialWishlistItems`. Load and save there. Totals come from `utils/cart.js`.
- **Orders and payment:** `services/orders.js` `placeOrder` receives contact, address, payment method, items and totals. Connect the order API and payment gateway there; checkout validation rules are in `utils/checkout.js`.
- **Forms:** `services/forms.js` holds `submitContactMessage` and `subscribeToNewsletter`. Replace their bodies with real requests; the forms already show sending, success and error states.
- **Footer links:** entries in `footerLinks` (`src/data/landingData.js`) with `href: null` are hidden until a page or URL exists.

## Links into filtered pages

Pages read filters from the URL, so links can open a pre-filtered view:

- `/women?category=sarees`, `/toys?age=3-5`, `/collections?occasion=wedding`
- `/contact?topic=returns` (topics: `order`, `custom`, `sizing`, `returns`, `general`) opens the contact form with that subject chosen
