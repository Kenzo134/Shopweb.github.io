# Connect Mr.D The Fashion Hub to Firebase
The project has a storefront (index.html) and private staff dashboard (admin.html).
Orders are saved directly in Cloud Firestore, **not sent through WhatsApp**. Sign-in, customer profiles, and shared orders are connected only when you configure Firebase. The default package intentionally disables ordering until connected.

## 1. Create a Firebase project
1. Go to https://console.firebase.google.com/ and sign in with the shop owner's Google account.
2. Click Create a project, choose a name such as mrd-fashion-hub, and follow the prompts. Analytics is optional.
3. Open Project settings (gear) > General > Your apps and add a Web app (</>).
4. Register the app, copy the JavaScript firebaseConfig object (web API key, authDomain, projectId, storageBucket, messagingSenderId, appId).
5. Open firebase-config.js in this website folder and replace the placeholder object with your own configuration. Keep the prefixed "export const firebaseConfig =".
   This web config is designed to be used in browser clients. **Never upload service account keys, admin credentials, Cashfree secrets or passwords to GitHub.**

## 2. Enable real account sign-in
In the Firebase console, select Authentication > Get started > Sign-in method.
Enable Email/Password and save. Customers will create an account and verify their email before submitting a request. Passwords are handled by Firebase Authentication, not by a plaintext field in Firestore. In Authentication > Settings > Authorized domains, add your website's domain as needed (e.g. kenzo134.github.io for testing; your actual commercial storefront domain for launch). Do not include a URL path.

## 3. Create the database and rules
1. Open Firestore Database > Create database. Choose Standard edition and a suitable location for your business. Start in production/locked mode.
2. Open Firestore > Rules. Replace the entire rules editor with the contents of the included **firestore.rules**, then click Publish.
3. Do not use open test-mode rules. The included rules permit signed-in users to read and edit their own profile, verified customers to create their own pending orders and read their own orders, and verified, explicitly approved staff to read customer and order records and update only operational status fields. No browser user can grant themselves administrator access.
4. The rules treat item data, discounts and totals calculated by a browser as untrusted estimates. Staff must verify inventory, discounts, delivery costs, tax handling and final price before accepting the order or recording payment. A server-side order pricing function is required before automated payments.

## 4. Create YOUR admin account
1. Once the configured files are uploaded and running on your site, go to the storefront and select Account > Create account. Register with your own private staff email and password. Click the email verification link.
2. In Firebase Console > Authentication > Users, find your verified account and copy its **User UID** (not the email).
3. Open Firestore > Data. Click Start collection (or Add collection).
4. Collection ID: **admins**
5. Document ID: paste your exact staff User UID.
6. Add a field named role, type string, value admin, then save. The included rules check the existence of this exact document and the verified email claim; normal users cannot write it.
7. Go to your deployed **admin.html**, sign in with that same verified email/password. The dashboard must reject every other account that has not been granted admin access.
8. To revoke staff access, remove their admins document from the Firebase console. For additional protection use individual staff accounts, unique strong passwords and Google-account MFA for project administrators. Do not share your login.

## 5. Upload / deploy
Upload the contents of this ZIP (index.html, styles.css, app.js, admin.html, admin.css, admin.js, firebase-store.js, firebase-config.js, assets/, README.md, SETUP_FIREBASE.md, firestore.rules) into the same folder as your existing working storefront. Commit changes. Important: the rules file must also be published in the Firestore console (uploading it to GitHub does not activate the rules).
Use GitHub Pages for demonstration, not commercial ecommerce; move to a hosting provider that permits your intended store activity. The actual admin URL is your storefront directory plus /admin.html (for example https://kenzo134.github.io/Shopweb.github.io/admin.html if using the repo root, or .../urban-avenue/admin.html if configured in the nested folder).
Use an HTTPS host. Firebase SDK is imported from Google's CDN; the browser needs network access to Firebase. Do not double-click local files for Firebase testing, because modules and auth require a browser-served origin.

## 6. Run a complete test BEFORE real customers
- Use a separate browser or incognito window for a test customer.
- Register a test customer account, verify email, save profile.
- Add a sample product, choose home delivery, enter a fictional test address and phone, select COD, then submit.
- Verify request is visible in their account, cart is cleared only once the database acknowledges the write.
- Sign in to admin.html from your admin account. Customer profiles and order requests should be listed. Open the request and verify address, PIN code, phone and products.
- Set order status to Confirmed, then Preparing, Out for delivery, Delivered; customer should see the updated status. For store pickup, test Ready for pickup and Collected.
- Confirmed totals and manual paid status are bookkeeping only, not payment gateway verification. Test on fictional sample data; no real payments are processed.
- Confirm the test customer's account is rejected at admin.html and cannot query other customer records. In Firebase Rules Playground or Local Emulator Suite test cross-user reads, writes, self-promotion and list access before production.
- Review your catalog, refund/returns, delivery policy, customer privacy notice, database quotas and commercial hosting. Replace sample inventory and promotional pricing before accepting real requests.

## Official setup references
https://firebase.google.com/docs/web/alt-setup
https://firebase.google.com/docs/auth/web/password-auth
https://firebase.google.com/docs/firestore/quickstart
https://firebase.google.com/docs/firestore/security/rules-conditions
