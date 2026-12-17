// Run with Node 20+ using node --test tests/cart.test.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {webcrypto} = require('node:crypto');

const base = path.join(__dirname, '..');
const code = ['menu.js','store.js'].map(file => fs.readFileSync(path.join(base,file),'utf8')).join('\n');
function load(storage = new Map(), clock = Date) {
  return vm.runInNewContext(code + '\n;({restaurants,dishes,state,changeQuantity,priceCart,placeDemoOrder,stage,modes,setMode,persist,firstOrder,pickupMinutes})', {
    crypto: webcrypto,
    Date: clock,
    localStorage: {getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)},
    notify: () => {}
  });
}

test('Each dish has a unique ID, a positive price and a photo', () => {
  const {restaurants, dishes} = load();
  assert.equal(restaurants.flatMap(r=>r.menu).length,dishes.size);
  for (const r of restaurants) {
    assert.ok(fs.existsSync(path.join(base,'assets',r.image+'.webp')));
    for (const d of r.menu) {
      assert.ok(Number.isInteger(d.price) && d.price>0);
      assert.ok(fs.existsSync(path.join(base,'assets',d.image+'.webp')), d.id);
    }
  }
});

test('First-order cap, tax, delivery threshold, quantity changes and storage', () => {
  const storage = new Map();
  const {state,changeQuantity,priceCart} = load(storage);
  changeQuantity('chickendum',1);
  assert.equal(priceCart(state.cart).total,180);
  changeQuantity('chickendum',1);
  const bill = priceCart(state.cart);
  assert.equal(bill.subtotal,578);
  assert.equal(bill.discount,150);
  assert.equal(bill.delivery,0);
  assert.equal(bill.tax,21);
  assert.equal(bill.total,449);
  assert.equal(load(storage).state.cart.items.chickendum,2);
  changeQuantity('margherita',1);
  assert.equal(state.cart.items.margherita,undefined);
  changeQuantity('chickendum',-1);
  changeQuantity('chickendum',-1);
  assert.equal(state.cart.restaurant,null);
  assert.equal(priceCart(state.cart).total,0);
});

test('A receipt survives a reload, cannot be submitted twice and retains its prices', () => {
  const storage = new Map();
  const store = load(storage);
  store.changeQuantity('crunch',1);
  store.changeQuantity('tikki',1);
  const order = store.placeDemoOrder();
  assert.equal(store.placeDemoOrder(),undefined);
  const {state,changeQuantity,priceCart,stage} = load(storage);
  assert.equal(state.orders[0].id,order.id);
  assert.equal(state.orders[0].total,226);
  assert.equal(state.cart.restaurant,null);
  assert.equal(stage(order),0);
  assert.equal(stage({...order,time:Date.now()-41000}),2);
  assert.equal(stage({...order,time:Date.now()-61000}),3);
  changeQuantity('crunch',1);
  assert.equal(priceCart(state.cart).discount,44);
  state.orders[0].cancelled=true;
  assert.equal(priceCart(state.cart).discount,110);
});

test('Corrupted storage and invalid dish quantities are ignored', () => {
  const storage = new Map([['foodjunction.store.v1','{unfinished']]);
  assert.equal(load(storage).state.orders.length,0);
  storage.set('foodjunction.store.v1', JSON.stringify({
    cart:{restaurant:'bun',items:{crunch:21,tikki:-1,margherita:1,unknown:5}},
    orders:[null,{}], city:'<script>', saved:['fake']
  }));
  const {state} = load(storage);
  assert.equal(state.cart.restaurant,null);
  assert.equal(state.orders.length,0);
  assert.equal(state.saved.length,0);
  assert.equal(state.city,'Bengaluru');
});

test('Every restaurant supports all three modes without losing items or charging extra fees', () => {
  const storage = new Map();
  const {restaurants, modes, state, setMode, priceCart, changeQuantity, pickupMinutes} = load(storage);
  assert.equal(state.mode, 'delivery');
  assert.deepEqual(Object.values(modes), ['Delivery', 'Dine-in', 'Takeaway']);
  assert.equal(restaurants.length, 12);
  for (const r of restaurants) {
    assert.ok(Number.isInteger(pickupMinutes(r)) && pickupMinutes(r) >= 10 && pickupMinutes(r) <= 25);
    const id = r.menu[0].id;
    changeQuantity(id, 1);
    const delivery = priceCart(state.cart);
    assert.equal(delivery.delivery, 29);
    for (const mode of ['dinein', 'takeaway']) {
      assert.equal(setMode(mode), true);
      const other = priceCart(state.cart);
      assert.equal(other.delivery, 0);
      assert.equal(other.total, delivery.total - 29);
      assert.equal(state.cart.items[id], 1);
    }
    assert.equal(setMode('constructor'), false);
    assert.equal(setMode('unrecognised'), false);
    const saved = load(storage).state;
    assert.equal(saved.mode, 'takeaway');
    assert.equal(saved.cart.items[id], 1);
    setMode('delivery');
    changeQuantity(id, -1);
  }
});

test('Old receipts stay deliveries and corrupted modes cannot be selected', () => {
  const storage = new Map();
  const shop = load(storage);
  shop.changeQuantity('margherita', 1);
  const original = shop.placeDemoOrder();
  const old = {...original};
  delete old.mode;
  storage.set('foodjunction.store.v1', JSON.stringify({
    mode: 'toString', orders: [old, {...old, mode: 'unknown'}, {...old, mode: 'dinein'}]
  }));
  const {state} = load(storage);
  assert.equal(state.mode, 'delivery');
  assert.equal(state.orders.length, 1);
  assert.equal(state.orders[0].mode, 'delivery');
  assert.equal(state.orders[0].total, original.total);
});

test('ASAP pickup uses 20-second stages and waits for collection even after reload', () => {
  const storage = new Map();
  let now = Date.now();
  const clock = {now: () => now};
  const shop = load(storage, clock);
  shop.setMode('takeaway');
  shop.changeQuantity('chickendum', 1);
  const order = shop.placeDemoOrder({scheduledAt: null});
  assert.equal(order.mode, 'takeaway');
  assert.equal(order.asap, true);
  assert.equal(order.scheduledAt, now + shop.pickupMinutes(shop.restaurants[0]) * 60000);
  assert.equal(shop.stage(order), 0);
  now += 20000;
  assert.equal(shop.stage(order), 1);
  now += 20000;
  const restored = load(storage, clock);
  const receipt = restored.state.orders[0];
  assert.equal(restored.stage(receipt), 2);
  now = order.scheduledAt + 60000;
  assert.equal(restored.stage(receipt), 2);
  receipt.collected = true;
  restored.persist();
  assert.equal(restored.stage(load(storage).state.orders[0]), 3);
  restored.changeQuantity('tikki', 1);
  assert.equal(restored.placeDemoOrder().asap, true);
});

test('Scheduled pickup uses the actual prep window and is ready at the chosen time', () => {
  const storage = new Map();
  let now = Date.now();
  const clock = {now: () => now};
  const shop = load(storage, clock);
  shop.setMode('takeaway');
  shop.changeQuantity('chickendum', 1);
  for (const scheduledAt of [now - 1, now, now + 0.5, Infinity, 'tomorrow', Number.MAX_SAFE_INTEGER]) {
    assert.equal(shop.placeDemoOrder({scheduledAt}), undefined);
  }
  const scheduledAt = now + 3600000;
  const order = shop.placeDemoOrder({scheduledAt});
  assert.ok(!order.asap);
  assert.equal(shop.stage(order), 0);
  const restored = load(storage, clock);
  const receipt = restored.state.orders[0];
  now = scheduledAt - shop.pickupMinutes(shop.restaurants[0]) * 60000 - 1;
  assert.equal(restored.stage(receipt), 0);
  now++;
  assert.equal(restored.stage(receipt), 1);
  now = scheduledAt;
  assert.equal(restored.stage(receipt), 2);
  now += 3600000;
  assert.equal(restored.stage(receipt), 2);
  receipt.collected = true;
  assert.equal(restored.stage(receipt), 3);
});

test('Table-only bookings keep an unrelated cart and first-order offer, including across reloads', () => {
  const storage = new Map();
  let now = Date.now();
  const clock = {now: () => now};
  const shop = load(storage, clock);
  shop.changeQuantity('crunch', 2);
  const reservation = {scheduledAt: now + 3600000, guests: 12, tableRestaurant: 'handi'};
  assert.equal(shop.placeDemoOrder(reservation), undefined);
  shop.setMode('dinein');
  assert.equal(shop.placeDemoOrder({...reservation, tableRestaurant: 'unknown'}), undefined);
  const order = shop.placeDemoOrder({...reservation, customer: 'test-name', mobile: 'test-number'});
  assert.equal(order.tableOnly, true);
  assert.equal(order.restaurant, 'handi');
  assert.equal(order.count, 0);
  assert.equal(order.total, 0);
  assert.equal(shop.stage(order), 0);
  assert.doesNotMatch(storage.get('foodjunction.store.v1'), /test-name|test-number/);
  now = reservation.scheduledAt;
  const restored = load(storage, clock);
  const receipt = restored.state.orders[0];
  assert.equal(restored.stage(receipt), 3);
  assert.equal(receipt.guests, 12);
  assert.equal(receipt.tableOnly, true);
  assert.equal(Object.keys(receipt.items).length, 0);
  assert.equal(restored.state.cart.items.crunch, 2);
  assert.equal(restored.firstOrder(), true);
  assert.equal(restored.priceCart(restored.state.cart).discount, 150);
  restored.changeQuantity('crunch', -2);
  assert.ok(restored.placeDemoOrder({...reservation, scheduledAt: now + 600000}).tableOnly);
});

test('Dine-in preorders require a future time and 1–12 guests before consuming the cart', () => {
  const storage = new Map();
  const now = Date.now();
  const shop = load(storage, {now: () => now});
  shop.setMode('dinein');
  shop.changeQuantity('chickendum', 1);
  const scheduledAt = now + 3600000;
  for (const guests of [undefined, 0, 13, '2', 1.5]) {
    assert.equal(shop.placeDemoOrder({guests, scheduledAt}), undefined);
  }
  for (const date of [undefined, null, now - 1, now, now + 0.5, NaN]) {
    assert.equal(shop.placeDemoOrder({guests: 1, scheduledAt: date}), undefined);
  }
  assert.equal(shop.state.orders.length, 0);
  const order = shop.placeDemoOrder({guests: 1, scheduledAt});
  assert.equal(order.mode, 'dinein');
  assert.equal(order.delivery, 0);
  assert.equal(order.total, 151);
  assert.equal(shop.state.cart.restaurant, null);
  const restored = load(storage);
  assert.equal(restored.state.orders[0].items.chickendum, 1);
  assert.equal(restored.firstOrder(), false);
});
