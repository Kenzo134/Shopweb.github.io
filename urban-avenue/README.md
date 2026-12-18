# Urban Avenue
Static demo storefront. Open index.html in a browser, or run `python -m http.server 8000` in this folder and visit http://localhost:8000.

## Customize
- Edit the products array at the top of app.js: unique id, name, category, price (INR), image, variants. Put actual product photos in assets/ and use relative paths.
- Replace Urban Avenue in index.html and update contact, social links, shipping and returns with your real details. The existing social links are generic platform links, not store accounts. Add your real contact email using a mailto link.
- Edit CSS colors in :root. Sample illustrations and prices are not real inventory.
- Checkout is simulated, with no payment, order transmission, stock management or backend. Cart is local to the browser. GitHub Pages is intended for project sites, not running an online business or ecommerce site; use a commercial-friendly static host for a real shop.

## Publish a demo on GitHub Pages
1. Create a public GitHub repository, e.g. urban-avenue.
2. Upload index.html, styles.css, app.js, README.md and the entire assets folder at repository root (not inside an extra folder).
3. Commit to main. Open Settings > Pages > Build and deployment > Deploy from a branch. Select main and /(root), then Save.
4. Wait for deployment. Open the URL displayed in Settings > Pages, typically https://USERNAME.github.io/urban-avenue/.
5. Test on desktop and mobile, including filters, variant selection, quantity, reload persistence and demo checkout.
