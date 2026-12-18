# Mr.D The Fashion Hub · Version 3
A responsive clothing, watch and shoe storefront with a private Firebase-backed customer/order dashboard. Includes all existing product images, catalog editing, search, variant selection, wishlist, cart, demo discounts and reviews.

## Getting started
Read **SETUP_FIREBASE.md**. Deploy all files in the same directory as the existing storefront. **Orders do not go to WhatsApp.** Firebase is required for actual profile and order submission. Without a configured project, the site permits sample browsing but disables authentication and ordering and displays an explanation. WhatsApp contact and optional review sharing remain separate from checkout.

## Using the admin dashboard
After setup, visit admin.html on the same site. Only verified accounts explicitly added to Firestore's admins collection by the project owner can access it. The dashboard displays up to 100 latest orders and 100 recently updated profiles. It includes delivery and pickup filters, customer search, quantities and variants, shipping address, PIN and customer phone, order status, manual payment status, staff-confirmed price and a note visible to the customer. Customers can see their own order status in Account.

## Setup and safety
The Firebase web app configuration file is firebase-config.js. No secret or service account credentials go into frontend files. Publish firestore.rules through Firebase console. Never use public read/write rules. Customer profiles and addresses are sensitive; limit staff access, test rules with different user accounts, and agree on data-retention/privacy procedures before commercial launch. The built-in Firebase email verification is required for checkout. Order history from the previous browser-only demo is not migrated, and no locally saved profile is automatically converted into a cloud account.

The site requests COD, pickup payment or online-payment arrangements only. No gateway is integrated and no card/UPI details or money are collected. Customer-provided pricing, item data, stock and discounts are untrusted estimates; staff must confirm these manually. Automated payment and verified pricing require a secure backend. Dashboard payment status is manual and must be verified by staff. The storefront demo and development files can be hosted on GitHub Pages, but real commercial orders should use a host that permits operating a shop.

## Catalog edits
Edit the products array near the start of app.js. Each item includes a unique id, name, category, price, optional oldPrice, newArrival flag, images array, variants and description. Upload actual product photos into assets/ and reference their relative paths. All supplied products, prices, discounts, and AI-generated imagery are samples. Replace them with real inventory. Set STORE.previewCatalog to false after verification; remove sample notices in index.html. The demo MRD10 promo will then be disabled. Configure real promotions in CHECKOUT.promos and verify their eligibility manually. Edit styles.css to change colors, and admin.css to change dashboard appearance.

Contact: Mr.D The Fashion Hub, Mundhwa, Pune, Maharashtra 411036. Instagram: @mr.d_the_fashion_hub. WhatsApp: +91 8411033651 (contact only, not order submission).
