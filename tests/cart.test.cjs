// Run with Node 20+ using node --test tests/cart.test.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {webcrypto} = require('node:crypto');

const base = path.join(__dirname, '..');
const code = ['menu.js','store.js'].map(file => fs.readFileSync(path.join(base,file),'utf8')).join('\n');
function load(storage = new Map()) {
  return vm.runInNewContext(code + '\n;({restaurants,dishes,state,changeQuantity,priceCart,placeDemoOrder,stage})', {
    crypto: webcrypto,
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
