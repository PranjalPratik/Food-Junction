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
const modes = {delivery: 'Delivery', dinein: 'Dine-in', takeaway: 'Takeaway'};
const isMode = mode => typeof mode === 'string' && Object.hasOwn(modes, mode);
const steps = ['Order confirmed', 'Preparing your food', 'Out for delivery', 'Delivered'];
const stepMs = 20000;

function stage(order) {
  const now = Date.now();
  if (order.mode === 'dinein') return now >= order.scheduledAt ? 3 : 0;
  if (order.mode === 'takeaway') {
    if (order.collected) return 3;
    if (!order.asap) {
      const remaining = order.scheduledAt - now;
      if (remaining <= 0) return 2;
      return remaining <= pickupMinutes(restaurantById.get(order.restaurant)) * 60000 ? 1 : 0;
    }
  }
  // Delivery and ASAP pickup use the accelerated demo clock.
  const elapsed = Math.max(0, Math.floor((now - order.time) / stepMs));
  return Math.min(order.mode === 'takeaway' ? 2 : 3, elapsed);
}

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

const validTime = (time, after = 0) =>
  Number.isSafeInteger(time) && time > after && time <= 8640000000000000;
const validGuests = n => Number.isInteger(n) && n >= 1 && n <= 12;

function readOrder(o) {
  if (!o || typeof o.id !== 'string' || !/^FJ[A-F0-9]{8}$/.test(o.id) ||
      !validTime(o.time) || !cities.includes(o.city) || !restaurantById.has(o.restaurant)) return;

  // Receipts created before service selection was introduced were deliveries.
  const {id, time, city, restaurant, mode = 'delivery'} = o;
  if (!isMode(mode)) return;
  const order = {id, time, city, restaurant, mode};
  if (mode !== 'delivery') {
    // Past reservations stay in history. Only the original booking time matters.
    if (!validTime(o.scheduledAt, time)) return;
    order.scheduledAt = o.scheduledAt;
  }
  if (mode === 'dinein') {
    if (!validGuests(o.guests)) return;
    order.guests = o.guests;
  }
  if (o.cancelled === true) order.cancelled = true;
  if (mode === 'takeaway') {
    if (o.collected === true) order.collected = true;
    if (o.asap === true) order.asap = true;
  }

  const cart = readCart(o);
  if (o.tableOnly === true) {
    if (mode !== 'dinein' || cart.restaurant) return;
    order.tableOnly = true;
  } else if (!cart.restaurant) return;
  order.items = cart.items;
  order.count = Object.values(cart.items).reduce((sum, qty) => sum + qty, 0);
  for (const key of ['total', 'subtotal', 'discount', 'delivery', 'tax']) {
    if (!Number.isSafeInteger(o[key]) || o[key] < 0 || (order.tableOnly && o[key] !== 0)) return;
    order[key] = o[key];
  }
  return order;
}

function readState() {
  let data;
  try { data = JSON.parse(localStorage.getItem(stateKey)); } catch { /* private browsing */ }
  const receipts = Array.isArray(data?.orders) ? data.orders : [];
  return {
    cart: readCart(data?.cart),
    city: cities.includes(data?.city) ? data.city : cities[0],
    mode: isMode(data?.mode) ? data.mode : 'delivery',
    saved: restaurants.filter(r => Array.isArray(data?.saved) && data.saved.includes(r.id)).map(r => r.id),
    orders: receipts.map(readOrder).filter(Boolean)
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

function setMode(mode) {
  if (!isMode(mode)) return false;
  state.mode = mode;
  persist();
  return true;
}

function firstOrder() {
  return !state.orders.some(o => !o.cancelled && !o.tableOnly);
}

// Location offsets give the local demo a consistent delivery estimate per city.
function estimate(r) {
  return r.minutes + (cities.indexOf(state.city) * 3 % 8);
}

function pickupMinutes(r) {
  return Math.max(10, Math.min(25, Math.round(r.minutes * 2 / 3)));
}

function priceCart(cart) {
  const pairs = Object.entries(cart.items);
  const count = pairs.reduce((sum, [,q]) => sum + q, 0);
  const subtotal = pairs.reduce((sum, [id,q]) => sum + dishes.get(id).price * q, 0);
  if (!count) return {count, subtotal, discount: 0, delivery: 0, tax: 0, total: 0};
  const [percent, cap] = firstOrder() ? [50, 150] : specialOffers[cart.restaurant];
  const discount = Math.min(cap, Math.round(subtotal * percent / 100));
  const delivery = state.mode === 'delivery' && subtotal < 499 ? 29 : 0;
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

function placeDemoOrder(options = {}) {
  const {mode, city} = state;
  const tableOnly = options.tableRestaurant != null;
  if (tableOnly && (mode !== 'dinein' || !restaurantById.has(options.tableRestaurant))) return;
  const cart = tableOnly ? {restaurant: options.tableRestaurant, items: {}} : state.cart;
  if (!cart.restaurant) return;

  const time = Date.now();
  const order = {time, city, mode, ...cart, ...priceCart(cart)};
  if (mode !== 'delivery') {
    let scheduledAt = options.scheduledAt;
    if (mode === 'takeaway' && scheduledAt == null) {
      order.asap = true;
      scheduledAt = time + pickupMinutes(restaurantById.get(cart.restaurant)) * 60000;
    }
    if (!validTime(scheduledAt, time)) return;
    order.scheduledAt = scheduledAt;
  }
  if (mode === 'dinein') {
    if (!validGuests(options.guests)) return;
    order.guests = options.guests;
    if (tableOnly) order.tableOnly = true;
  }
  const code = crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8,'0');
  order.id = 'FJ' + code.toUpperCase();
  state.orders.unshift(order);
  if (!tableOnly) state.cart = emptyCart();
  persist();
  return order;
}
