# ABID STORE — Website

Monochrome, Notion-inspired e-commerce storefront for **ABID STORE** (`7/3/C/5 Rajarbagh, Dhaka 1214, Bangladesh`).

## Structure

- `index.html` — Storefront, company summary block, interactive product catalog (Grid & Table views), ordering steps, and FAQ
- `about.html` — Company overview and RJSC Certificate of Incorporation details (`C-169387/2018`)
- `shipping.html` — Delivery coverage, flat rates, Cash on Delivery inspection, and 7-day return policy
- `privacy.html` — Storefront Privacy Policy
- `terms.html` — Storefront Terms & Conditions of Sale
- `Policy/policy.html` — AbidLedger mobile app Privacy Policy (`info@abidstore.site`, effective `2026-12-04`)
- `Policy/term_condition.html` — AbidLedger mobile app Terms & Conditions (`info@abidstore.site`, effective `2026-12-04`)
- `contact.html` — Office details and inquiry form
- `assets/css/styles.css` — Monochrome Light & Dark Notion-style design tokens and layout styles
- `assets/js/config.js` — Store configuration, product catalog, and page search index
- `assets/js/cart.js` — `localStorage` shopping bag, delivery zone totals, and order summary receipt generator
- `assets/js/catalog.js` — Category filters, search, sorting, Grid/Table switcher, and product specification modal
- `assets/js/app.js` — Shared shell overlays, theme toggle, `⌘K` quick search, and contact form validation
- `assets/img/` — Favicon and monochrome SVG product illustrations

## Pre-Launch Configuration Checklist

1. Verify `email` (`info@abidstore.site`) and optionally set `phone` in `assets/js/config.js`.
2. Replace or expand `AbidStore.PRODUCTS` in `assets/js/config.js` with your real live inventory, BDT prices, and product images.
3. Verify the domain URLs in `sitemap.xml` (`https://abidstore.site/`) match your production deployment.
4. Connect `abid-checkout-form` (`assets/js/cart.js`) and `abid-contact-form` (`assets/js/app.js`) to your backend API, email relay, or payment gateway (e.g., SSLCommerz / bKash Merchant) when moving from static order requests to automated online payments.
