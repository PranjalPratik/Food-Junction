# Food Junction

A responsive food delivery demo by Pranjal Pratik, built with HTML, CSS and vanilla JavaScript. It has 12 sample restaurants and 67 dishes. The original static website and archive are preserved in the repository.

## Try it

Open `index.html` in the project root in a modern browser. The site includes its own fonts and images and does not require a build, account or API key.

1. Choose a city, search for a dish, or browse the cuisine carousel.
2. Filter by delivery time, vegetarian restaurants, price or rating. Tap a heart to save a restaurant.
3. Open a menu, choose dishes, then open the cart. Switching restaurants requires confirmation.
4. Select **Checkout**, then **Fill sample details** and **Place demo order**.
5. Open **Orders** to check the receipt and delivery progress. A demo order advances every 20 seconds. Cancel before dispatch, or reorder once the order is complete or cancelled.

For local HTTP testing, run `python -m http.server 8000 --bind 127.0.0.1` from this directory and open [localhost](http://127.0.0.1:8000/).

## Demo limits

Restaurants, ratings, availability, tax and delivery estimates are illustrative. The first order receives 50% off up to ₹150. Later orders use the displayed restaurant discount. Offers do not stack. Delivery is free on subtotals of ₹499 or more.

The app saves the selected city, favourites, cart and receipts in this browser. Checkout name, address and phone number stay in the form. Use the sample data. No restaurant is contacted, no payment is collected and no real delivery is dispatched. The demo has no server or account sync. Browser storage for local files can vary by browser.

## Project files

- `index.html` and `styles.css` define the responsive layout.
- `menu.js` contains editable restaurant and dish data. Each dish ID matches an image in `assets/plates/`.
- `store.js` handles persistence, pricing, order receipts and delivery progress.
- `app.js` handles the search, menu, cart and checkout screens.
- Run `node --test tests/cart.test.cjs` with Node.js 20 or newer to check photos, cart totals, order handling and storage recovery.

The site uses photos from the original project and AI-generated food imagery. Photos illustrate the dishes and portions may vary. DM Sans and Poppins are bundled with their SIL Open Font Licenses in `assets/`.
