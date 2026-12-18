# Mr.D The Fashion Hub
Premium static storefront for the shop in Mundhwa, Pune. HTML, CSS and vanilla JS; all internal paths are relative.

## Upload the updated site
1. Extract this ZIP. Its contents are the website files themselves (no enclosing website folder).
2. Open your existing repository (Kenzo134/Shopweb.github.io). Locate the exact folder containing the current working index.html. If the current working URL ends with /urban-avenue/, upload there; if the working page is the main repository URL, upload at the root.
3. Click Add file > Upload files. Drag in index.html, styles.css, app.js, README.md and the entire assets directory. Review the changed files and commit. Do NOT put these files into a second enclosing folder.
4. Under Settings > Pages, keep the existing working branch/folder settings. Wait until the Pages deployment completes. Reload the same working URL (Ctrl+F5 in Chrome).
5. To test locally: double-click index.html, or run python -m http.server 8000 in this folder and visit http://localhost:8000.

GitHub Pages is appropriate for a demonstration, not operating a commercial ecommerce site under GitHub's Pages usage restrictions. Before taking real orders, use a commercially permitted static host connected to the same GitHub repository.

## Edit the catalog
Open app.js. The products array is at the top. Each product has:
- id: unique identifier
- name, category: keep categories Clothing, Watches, Shoes
- price: current INR price as a number
- oldPrice: original price (0 if not discounted); discount automatically calculated
- newArrival: true / false
- images: array of {src:'assets/black-tee.jpg', label:'Front view'}, {src:'assets/black-tee-back.jpg', label:'Back view'}
- variants: available sizes or watch variants
- description: actual product description

Upload real photos to assets and set the image paths in the images array. Image file names are case-sensitive. Example:
    {id:'c4',name:'Black Shirt',category:'Clothing',price:799,oldPrice:999,newArrival:true,
      images:[{src:'assets/black-shirt.jpg',label:'Front view'},{src:'assets/black-shirt-back.jpg',label:'Back view'}],
      variants:['S','M','L','XL'],description:'Your actual description here.'}

The included eight products, prices, discounts and arrival statuses are sample data. The included hero and sample catalog images are AI-generated illustrative assets. Detail views are crops of the sample photos. The gallery supports multiple actual photos per product. Replace them with genuine inventory photos before taking orders. Remove preview notices in index.html and set STORE.previewCatalog to false only after the catalog has been verified. Category card photos are set in renderCategories() and can be replaced there or by replacing the named image files. The footer and header shop details are in index.html.

## Ordering and reviews
- WhatsApp draft is sent to business number +91 8411033651, using the name, order preference, variants, quantities, estimated subtotal and any optional notes or delivery address. Customer must press Send in WhatsApp. The shop must confirm price, stock, shipping, and whether cash on delivery is available. No real payment or automated order processing is performed. The cart remains saved for convenience.
- Wishlist and cart persist in browser localStorage (not shared between devices).
- Reviews start empty, are saved locally in the browser and can be shared with the store via WhatsApp. No invented testimonials, central review database or verified buyer rating. To publish reviews across devices, incorporate a backend or moderated review service later.
- Replace or verify shipping/returns/COD policies with the business before accepting orders.
- Instagram: @mr.d_the_fashion_hub. Address: Mr.D, the fashion hub, Mundhwa, Pune, Maharashtra 411036.

## Design
Edit the CSS variables at the top of styles.css to change the premium cream and brown color theme. Images have local fallbacks. The website does not require frameworks, CDN libraries, hosting credentials or API keys.
