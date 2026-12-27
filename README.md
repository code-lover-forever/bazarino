# بازارینو · Persian RTL storefront

A standalone, multi-page HTML5 shop with Persian copy, local imagery, Bootstrap RTL and vanilla JavaScript modules. Includes 51 navigable documents, 12 extraction references, 16 sample products and eight categories. The site has no server application, build step, runtime package manager or external asset dependency.

## Run locally

From the repository root run

```sh
python3 -m http.server 8040 --bind 127.0.0.1
```

Open [the storefront](http://127.0.0.1:8040/). Use HTTP because modules and the demo catalog require a served origin. Any static HTTP server supporting JavaScript modules works. Use only fictitious input. Stop the Python server with Ctrl+C.

Try searching for سونی, selecting a color and adding two units. Use BAZ10 in the cart for a sample 10% coupon. At checkout the failure checkbox keeps the cart available for retry. A simulated success clears it. The account order and payment-result screens illustrate layouts and have no financial or authentication authority.

## Directory and page inventory

```text
./
  index.html  shop.html  category.html  search-results.html
  product-detail.html  cart.html  checkout.html  payment-result.html
  wishlist.html  compare.html
  login.html  register.html  forgot-password.html  reset-password.html
  products/  0.html, 1.html, 3.html through 15.html
  account/   dashboard.html  profile.html  orders.html  order-detail.html
             addresses.html  wishlist.html  reviews.html  change-password.html
  blog/      index.html  category.html  detail.html  1.html  2.html
  pages/     about.html  contact.html  faq.html  privacy.html  terms.html
             shipping.html  returns.html  404.html  500.html
  components/  header, navbar, mobile-navigation, footer, notification,
               breadcrumb, category-card, product-card, pagination,
               filters, cart-drawer, sidebar (HTML fragments)
  static/shop/
    catalog.json
    css/  variables.css  base.css  store.css  responsive.css
    js/   store.js  main.js  listing.js  cart.js  forms.js
    images/  logo.svg, hero.webp, run.webp, product and alternate views
    fonts/   Vazir.woff2
    vendor/  local styles, scripts, icon fonts and licenses
  tests/  pages.cjs  shopping.cjs
  docs/   components.md  django-integration.md  screenshots/
```

Product 2 uses product-detail.html. The remaining items have their own documents for direct links and HTML-first rendering. The 404 and 500 documents require web server error-page configuration to return the appropriate HTTP status.

## Design and customization

- variables.css registers variable Vazirmatn and defines the design tokens. Start with deep teal #08766D, dark teal #075951, orange #FF7028, ink #172731 and pale teal #E2F6F1. Adjust --primary, --accent, --ink, --line, --gap, --radius and --width there. Check contrast after theme changes.
- To change type, replace the local WOFF2, update the font face, --font and the matching preload in the shared head. Check Persian digits and mixed Latin model codes.
- base.css controls typography, shell, forms and dialogs. store.css covers home, cards, product, comparison, cart and content layouts. responsive.css adapts them at 1199, 991, 767, 575 and 390 CSS pixels. Mobile navigation and filters use offcanvas. Product rails and the comparison table scroll within their containers. Reduced motion is respected.
- See [component contracts](docs/components.md) for duplication boundaries and data attributes. HTML pages are ready-made snapshots. Keep repeated markup and catalog data synchronized during standalone edits.
- store.js handles catalog access, number formatting, persistence and notifications. main.js manages menus, suggestions, carousel, quick view, gallery, history and delegated actions. listing.js enhances GET results using existing cards. cart.js handles variant quantities, summaries, comparison and wishlist rendering. forms.js validates input and handles demonstration checkout and account edits.
- Local storage holds cart, coupon flag, recent product IDs, comparison and wishlist. Session storage holds recent searches and sample profile/address edits. Passwords are never persisted. Clear this origin's browser data to reset the demo. Enable JavaScript for filters, search suggestions, gallery controls, saved state and checkout.

## Local assets

| Resource | Version | License file in static/shop/vendor |
| --- | --- | --- |
| Bootstrap RTL and JS bundle including Popper | 5.3.8 | bootstrap-LICENSE (MIT) |
| Bootstrap Icons | 1.13.1 | bootstrap-icons-LICENSE (MIT) |
| Swiper bundle | 11.2.10 | swiper-LICENSE (MIT) |
| Vazirmatn | 33.0.3 | vazirmatn-LICENSE (SIL OFL) |

Logo artwork was authored for this template. Campaign and catalog WebP images were generated for this demo and optimized locally. They are illustrative, not manufacturer product photos. Check brand usage, replace sample imagery and verify all commercial specifications before launch. Social links point to platform homepages until merchant profiles are supplied. Support contacts, legal policies, ratings, discounts, countdown and service claims are examples. No official trust badges are asserted.

## Verification

Target modern Chromium, Firefox and Safari with modules, top-level await, native dialog, CSS logical properties and :has(). Actual checks used headless Chromium on Linux. No physical device or cross-engine certification is implied.

- 51 pages × 14 widths (320, 360, 375, 390, 414, 480, 576, 768, 992, 1024, 1200, 1366, 1440 and 1920 px). No document overflow, duplicate IDs, broken local file paths, HTTP failures or JavaScript console errors in the browser run.
- HTML Validate checked all 51 documents. CSS Tree parsed all four authored stylesheets. [Desktop and mobile captures](docs/screenshots/) cover home, listing, product, registration, dashboard, cart, checkout and blog.
- Chromium navigation timing for one local home load was 36 ms to loadEventEnd with 1,214,441 decoded resource bytes observed at the measurement point. This was an unthrottled loopback measurement, not a Lighthouse score or production latency estimate.
- Optional repeatable tests require Node with Playwright and Chromium only for QA. With the local server running, use the commands below. Set CHROME to an existing Chromium executable to use that binary instead. Tests overwrite screenshots and use an isolated browser context.

```sh
npm install --no-save --package-lock=false playwright@1.66.1
npx playwright install chromium
node tests/pages.cjs
node tests/shopping.cjs
```

## Production handoff

Follow [Django integration](docs/django-integration.md) for template inheritance, includes, media, named routes, forms, CSRF, account ownership, pagination and payment handling. Replace every simulated operation, including password reset, contact, newsletter, comments, persisted accounts and order history. The server must determine inventory, totals, discounts, shipping and verified payment status. Audit accessibility with assistive technology and test supported devices before release.
