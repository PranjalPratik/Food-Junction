// All money is represented in whole rupees. The demo keeps only dish IDs,
// quantities and receipts on this device. Checkout contact details stay in the form.
const categories = {
  biryani: 'Biryani', pizza: 'Pizza', burger: 'Burger', dosa: 'Dosa',
  momos: 'Momos', rolls: 'Rolls', north: 'North Indian', chinese: 'Chinese',
  cake: 'Cake', icecream: 'Ice Cream', sandwich: 'Sandwich', pasta: 'Pasta'
};
const cities = ['Bengaluru', 'Delhi NCR', 'Mumbai', 'Hyderabad', 'Pune', 'Patna',
  'Kolkata', 'Lucknow', 'Chennai', 'Ahmedabad', 'Jaipur', 'Bhubaneswar'];
const restaurantById = new Map(restaurants.map(r => [r.id, r]));
const dishes = new Map(restaurants.flatMap(r => r.menu.map(d => [d.id, {...d, restaurant: r.id}])));
const rupees = n => '₹' + n.toLocaleString('en-IN');
const specialOffers = {
  handi: [40, 120], crust: [30, 100], bun: [20, 80], tiffin: [10, 50],
  steam: [20, 70], kathi: [15, 50], rasoi: [30, 100], wok: [25, 100],
  crumb: [15, 80], scoop: [20, 60], toast: [10, 40], fork: [25, 110]
};
const stateKey = 'foodjunction.store.v1';
const emptyCart = () => ({restaurant: null, items: {}});
const steps = ['Order confirmed', 'Preparing your food', 'Out for delivery', 'Delivered'];
const stepMs = 20000;
const stage = order => Math.min(3, Math.max(0, Math.floor((Date.now() - order.time) / stepMs)));

function readCart(source) {
  const restaurant = restaurantById.get(source?.restaurant);
  if (!restaurant) return emptyCart();
  const items = {};
  for (const {id} of restaurant.menu) {
    const qty = source.items?.[id];
    if (Number.isInteger(qty) && qty > 0 && qty <= 20) items[id] = qty;
  }
  return Object.keys(items).length ? {restaurant: restaurant.id, items} : emptyCart();
}

function readState() {
  let data;
  try { data = JSON.parse(localStorage.getItem(stateKey)); } catch { /* private browsing */ }
  const receipts = Array.isArray(data?.orders) ? data.orders : [];
  const orders = receipts.filter(o =>
    o && typeof o.id === 'string' && /^FJ[A-F0-9]{8}$/.test(o.id) &&
    Number.isSafeInteger(o.time) && o.time > 0 && o.time <= 8640000000000000 &&
    cities.includes(o.city) && readCart(o).restaurant &&
    ['total', 'subtotal', 'discount', 'delivery', 'tax'].every(k => Number.isSafeInteger(o[k]))
  ).map(o => ({...o, ...readCart(o)}));
  return {
    cart: readCart(data?.cart),
    city: cities.includes(data?.city) ? data.city : cities[0],
    saved: restaurants.filter(r => Array.isArray(data?.saved) && data.saved.includes(r.id)).map(r => r.id),
    orders
  };
}

const state = readState();
function persist() {
  try {
    localStorage.setItem(stateKey, JSON.stringify(state));
  } catch {
    notify('Storage is unavailable. Changes will last until you reload.');
  }
}

function firstOrder() {
  return !state.orders.some(o => !o.cancelled);
}

// Location offsets give the local demo a consistent delivery estimate per city.
function estimate(r) {
  return r.minutes + (cities.indexOf(state.city) * 3 % 8);
}

function priceCart(cart) {
  const pairs = Object.entries(cart.items);
  const count = pairs.reduce((sum, [,q]) => sum + q, 0);
  const subtotal = pairs.reduce((sum, [id,q]) => sum + dishes.get(id).price * q, 0);
  if (!count) return {count, subtotal, discount: 0, delivery: 0, tax: 0, total: 0};
  const [percent, cap] = firstOrder() ? [50, 150] : specialOffers[cart.restaurant];
  const discount = Math.min(cap, Math.round(subtotal * percent / 100));
  const delivery = subtotal >= 499 ? 0 : 29;
  const tax = Math.round((subtotal - discount) * 0.05);
  return {count, subtotal, discount, delivery, tax, total: subtotal - discount + delivery + tax};
}

function changeQuantity(id, delta) {
  const item = dishes.get(id);
  const cart = state.cart;
  if (!item || (cart.restaurant && item.restaurant !== cart.restaurant)) return;
  const qty = (cart.items[id] || 0) + delta;
  if (qty > 20) return notify('Maximum 20 portions per dish.');
  if (qty <= 0) delete cart.items[id];
  else cart.items[id] = qty;
  cart.restaurant = Object.keys(cart.items).length ? item.restaurant : null;
  persist();
}

function placeDemoOrder() {
  const cart = state.cart;
  if (!cart.restaurant) return;
  const code = crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8,'0');
  const order = { id: 'FJ' + code.toUpperCase(), time: Date.now(),
    city: state.city, ...cart, ...priceCart(cart) };
  state.orders.unshift(order);
  state.cart = emptyCart();
  persist();
  return order;
}
