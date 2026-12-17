# Food Junction

**[Open the live Food Junction demo](https://pranjalpratik.github.io/Food-Junction/)**

A responsive restaurant demo by Pranjal Pratik, built with HTML, CSS and vanilla JavaScript. All 12 sample restaurants support delivery, dine-in and takeaway. The original static website and archive are preserved in the repository.

## Try it

Open `index.html` in the project root in a modern browser. The site includes its own fonts and images and does not require a build, account or API key.

Choose an order type next to the city selector in the header. You can also switch between modes in the restaurant menu or in the cart without losing your items. Search for a dish, browse by cuisine or filter restaurants by price, rating, vegetarian food and the selected service.

- **Delivery** — Add dishes and check out with a sample address. The simulated delivery advances every 20 seconds.
- **Dine-in** — Use **Book a table** for a reservation without food, or add dishes and choose **Book & pre-order** in the cart. Select a date, time and 1–12 guests. A table-only reservation preserves your cart and first-order discount.
- **Takeaway** — Choose ASAP or a later pickup time. The ASAP demo advances every 20 seconds. Scheduled orders start preparation shortly before your selected time. When the order is ready, use **Mark as collected**.

Use **Fill sample details** at checkout. Visit **Orders** to review receipts, cancel upcoming bookings or eligible orders, and reorder. Times are in India Standard Time. Pickup and dine-in require no home address and carry no delivery charge.

For local HTTP testing, run `python -m http.server 8000 --bind 127.0.0.1` from this directory and open [localhost](http://127.0.0.1:8000/).

## Demo limits

Restaurants, ratings, availability, tax and delivery estimates are illustrative. The first order receives 50% off up to ₹150. Later orders use the displayed restaurant discount. Offers do not stack. Delivery is free on subtotals of ₹499 or more.

The app saves the selected city, order type, favourites, cart and receipts in this browser. Checkout name, address and phone number stay in the form. Use the sample data. Outlets, distances and table availability are fictional. No restaurant is contacted, payment collected, table reserved or delivery dispatched. The demo has no account sync. Browser storage for local files can vary by browser.

## Project files

- `index.html` and `styles.css` define the responsive layout.
- `menu.js` contains editable restaurant and dish data. Each dish ID matches an image in `assets/plates/`.
- `store.js` handles persistence, pricing, order receipts and delivery progress.
- `app.js` handles the search, menu, cart and checkout screens.
- Run `node --test tests/cart.test.cjs` with Node.js 20 or newer to check photos, cart totals, order handling and storage recovery.

The site uses photos from the original project and AI-generated food imagery. Photos illustrate the dishes and portions may vary. DM Sans and Poppins are bundled with their SIL Open Font Licenses in `assets/`.
