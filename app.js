'use strict';
const $ = s => document.querySelector(s);
const panel = $('#panel');
const body = $('#panel-body');
const foot = $('#panel-foot');
const rail = $('#rail');
const query = $('#query');
const fullHint = query.placeholder;
new ResizeObserver(() => {
  query.placeholder = query.clientWidth < 150 ? 'Search food' :
    query.clientWidth < 260 ? 'Search dishes or restaurants' : fullHint;
}).observe(query);
const paths = {
  pin: '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M12 23C9 20 3 13.2 3 9.5a9 9 0 1 1 18 0C21 13.2 15 20 12 23ZM12 13a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7"/>',
  down: '<path d="m6 9 6 6 6-6"/>', up: '<path d="m6 15 6-6 6 6"/>',
  right: '<path d="m9 5 7 7-7 7"/>', left: '<path d="m15 5-7 7 7 7"/>',
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  heart: '<path d="M20.7 5.8a5.4 5.4 0 0 0-7.7 0l-1 1-1-1a5.4 5.4 0 0 0-7.7 7.7L12 22l8.7-8.5a5.4 5.4 0 0 0 0-7.7Z"/>',
  receipt: '<path d="M4 3 6.7 5 9.4 3 12 5 14.7 3 17.4 5 20 3v18l-2.6-2-2.7 2-2.7-2-2.6 2-2.7-2L4 21zM8 10h8m-8 4h5"/>',
  bag: '<path d="M5.6 7h12.8a1.5 1.5 0 0 1 1.5 1.4l1 11a2 2 0 0 1-2 2.1H5.1a2 2 0 0 1-2-2.1l1-11A1.5 1.5 0 0 1 5.6 7ZM8 9V6a4 4 0 1 1 8 0v3"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  star: '<path fill="currentColor" stroke="none" d="M12 1.5 15.2 8.2 22.7 9.3 17.3 14.6 18.6 22 12 18.5 5.4 22 6.7 14.6 1.3 9.3 8.8 8.2Z"/>',
  clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.5 2.5"/>',
  sliders: '<path d="M3 6h6m4 0h8M3 12h11m4 0h3M3 18h3m4 0h11"/><circle cx="11" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
  tag: '<path d="m13 3 8 8a2 2 0 0 1 0 3l-7 7a2 2 0 0 1-3 0l-8-8V3Z"/><circle cx="8" cy="8" r="1"/>',
  minus: '<path d="M5 12h14"/>', plus: '<path d="M5 12h14M12 5v14"/>',
  cash: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.1M18 12h.1"/>'
};
const icon = key => `<svg aria-hidden="true" class="icon ${key}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${paths[key]}</svg>`;
document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));

let toastTimer;
function notify(text) {
  const toast = $('#toast');
  // A modal dialog lives in the top layer, so the toast must follow it.
  (panel.open ? panel : document.body).append(toast);
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2500);
}

const sorts = ['Recommended', 'Rating: high to low', 'Delivery time', 'Cost: low to high', 'Cost: high to low'];
const comparisons = [null, (a,b) => b.rating - a.rating, (a,b) => a.minutes - b.minutes,
  (a,b) => a.cost - b.cost, (a,b) => b.cost - a.cost];
const choices = {fast:'Fast Delivery', rating:'Rating 4.0+', veg:'Pure Veg', budget:'Under ₹250'};
const defaults = () => ({fast:false, rating:false, veg:false, budget:false, sort:0, category:''});
let filters = defaults();
let draft;
let menuVeg = false;
let pages = [];
const current = () => pages.at(-1);
const isVeg = r => r.menu.every(d => d.veg);
const match = (s,q) => s.toLowerCase().includes(q);
const term = () => query.value.trim().toLowerCase();
const dishMatch = (d,q) => match(d.name,q) || match(categories[d.category],q);
const diet = veg => `<span class="diet ${veg ? 'veg' : ''}" role="img" aria-label="${veg ? 'Vegetarian' : 'Non-vegetarian'}"></span>`;
const rating = r => `<span class="rating">${r.rating.toFixed(1)} ${icon('star')}</span>`;
const imageOf = key => `assets/${key}.webp`;
const deal = r => {
  const [percent, cap] = specialOffers[r.id];
  return `${percent}% OFF up to ${rupees(cap)}`;
};
const mark = (r, cls='') => `<button class="save ${cls}" data-action="save" data-id="${r.id}" aria-label="Save ${r.name}" aria-pressed="${state.saved.includes(r.id)}">${icon('heart')}</button>`;

function findRestaurants(f) {
  const q = term();
  const matches = restaurants.filter(r =>
    (!q || match(r.name,q) || r.cuisines.some(c => match(c,q)) || r.menu.some(d => dishMatch(d,q))) &&
    (!f.category || r.menu.some(d => d.category === f.category)) &&
    (!f.fast || estimate(r) <= 30) && (!f.rating || r.rating >= 4) &&
    (!f.veg || isVeg(r)) && (!f.budget || r.cost < 250)
  );
  return f.sort ? matches.sort(comparisons[f.sort]) : matches;
}

function renderPromo() {
  const first = firstOrder();
  $('#promo-title').innerHTML = (first ? 'Flat ' : 'Up to ') + `<strong>${first ? 50 : 40}% OFF</strong><svg aria-hidden="true" viewBox="0 0 42 42" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"><path d="m5 19 4-14m6 20L31 9M20 35l16-4"/></svg>`;
  $('#promo-description').textContent = first ? 'On your first order, up to ₹150' : 'On your favourite restaurants';
}

function updateArrows() {
  $('[data-action="prev"]').disabled = rail.scrollLeft <= 2;
  $('[data-action="next"]').disabled = rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 2;
}
rail.innerHTML = Object.entries(categories).map(([id,label],i) => `
  <button class="category" data-action="category" data-id="${id}" aria-pressed="false">
    <span class="dish-art" style="background-position:${100*(i%4)/3}% ${Math.floor(i/4)*50}%"></span>
    <span>${label}</span>
  </button>`).join('');
rail.addEventListener('scroll',updateArrows);
new ResizeObserver(updateArrows).observe(rail);

function restaurantCard(r,i) {
  const matched = term() && r.menu.find(d => match(d.name,term()));
  return `<article class="card">
    <button class="open-card" data-action="menu" data-id="${r.id}">
      <span class="photo">
        <img src="${imageOf(r.image)}" loading="${i < 3 ? 'eager' : 'lazy'}" alt="">
        <span class="offer">${deal(r)}</span>
      </span>
      <span class="card-title"><b>${r.name}</b>${rating(r)}</span>
      <span class="card-meta"><span>${matched ? matched.name : r.cuisines.join(', ')}</span> <span>${rupees(r.cost)} for one</span></span>
      <span class="eta">${icon('clock')} ${estimate(r)} min${isVeg(r) ? ' · Pure veg' : ''}</span>
    </button>
    ${mark(r)}
  </article>`;
}
const blank = (symbol,title,description,action,label) => `<div class="empty">
  <span>${icon(symbol)}</span><h3>${title}</h3><p>${description}</p>
  <button class="primary" data-action="${action}">${label}</button></div>`;

function renderList() {
  const f = filters;
  const q = term();
  const active = Object.keys(choices).filter(k => f[k]).length;
  $('#discover').hidden = !!q;
  $('#city').textContent = state.city;
  $('#location').ariaLabel = 'Delivery city: ' + state.city;
  rail.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === f.category));
  $('#reset').hidden = !(active || f.category || q || f.sort);
  $('#list-title').textContent = q ? `Results for “${query.value.trim()}”` :
    f.category ? categories[f.category] + ' near you' : 'Restaurants near you';
  $('#filters').innerHTML = `
    <button data-action="filters" aria-pressed="${!!active}">${icon('sliders')} Filters${active ? ' ('+active+')' : ''}</button>
    <button data-action="sort" aria-pressed="${!!f.sort}">${f.sort ? sorts[f.sort] : 'Sort by'} ${icon('down')}</button>
    ${Object.entries(choices).map(([id,label]) => `<button data-action="toggle" data-id="${id}" aria-pressed="${f[id]}">${id==='veg' ? diet(true) : id==='fast' ? icon('clock') : ''}${label}${f[id] ? icon('x') : ''}</button>`).join('')}`;
  const result = findRestaurants(f);
  $('#results').innerHTML = result.length ? result.map(restaurantCard).join('') :
    blank('search','No restaurants found','Try another dish or clear your filters.','reset','Clear all');
  $('#result-count').textContent = result.length + ' restaurants found';
}
function clearSearch() {
  filters = defaults();
  query.value = '';
  renderList();
}
query.addEventListener('input', () => {
  filters.category = '';
  renderList();
  window.scrollTo({top:0, behavior:'instant'});
});
query.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    query.blur();
    $('#results button')?.focus();
  }
});
function browse() {
  closePanel();
  clearSearch();
  $('#list').scrollIntoView({block:'start'});
}

function syncCart() {
  const {count,total} = priceCart(state.cart);
  $('#nav-cart').ariaLabel = `Cart, ${count} items`;
  $('#count').hidden = !count;
  $('#count').textContent = count;
  $('#mini-cart').hidden = !count;
  document.body.classList.toggle('has-cart',!!count);
  $('#mini-cart').innerHTML = `${icon('bag')} ${count} ${count===1?'item':'items'} · ${rupees(total)} <b>View cart ${icon('right')}</b>`;
}

function page(key, id, reset = false) {
  if (reset) pages = [];
  if (current()) current().scroll = body.scrollTop;
  pages.push({key, id, scroll:0});
  renderPanel();
}

function closePanel() {
  if (panel.open) {
    panel.close();
    $('#toast').hidden = true;
    body.replaceChildren();
    foot.replaceChildren();
  }
  pages = [];
}
function back() {
  pages.pop();
  if (!pages.length) return closePanel();
  renderPanel();
}
panel.addEventListener('cancel', e => { e.preventDefault(); closePanel(); });
panel.addEventListener('click', e => {
  const rect = panel.getBoundingClientRect();
  if (e.target === panel && (e.clientX < rect.left || e.clientX > rect.right ||
      e.clientY < rect.top || e.clientY > rect.bottom)) closePanel();
});

function paint(title, html, bottom='', compact=false) {
  $('#panel-title').textContent = title;
  panel.className = compact ? 'compact' : '';
  $('[data-action="back"]').hidden = pages.length < 2;
  body.innerHTML = html;
  foot.innerHTML = bottom;
  foot.hidden = !bottom;
  if (!panel.open) panel.showModal();
  $('#panel-title').focus({preventScroll:true});
  body.scrollTop = current().scroll || 0;
}

const primary = (action, label, id='') => `<button data-action="${action}" data-id="${id}" class="primary">${label}</button>`;
function restaurantRow(r, showTime=true) {
  return `<div class="row">
    <button class="restaurant-row" data-id="${r.id}" data-action="menu">
      <img alt="" src="${imageOf(r.image)}"><span><b>${r.name}</b>
      <small>${showTime ? estimate(r)+' min · '+state.city : r.cuisines.join(', ')}</small></span>
    </button>${showTime ? icon('right') : mark(r,'static')}</div>`;
}

function filtersPage(sortOnly) {
  paint(sortOnly ? 'Sort by' : 'Filters',
    `<div class="options">${!sortOnly ? `
      ${Object.entries(choices).map(([key,label]) => `<label>${label}${key === 'fast' ? ' (30 min or less)' : ''}
      <input type="checkbox" name="${key}" ${draft[key] ? 'checked' : ''}></label>`).join('')}
      <h3>Sort by</h3>` : ''}
      ${sorts.map((label,i) => `<label>${label}<input type="radio" value="${i}" name="sort" ${draft.sort===i?'checked':''}></label>`).join('')}
    </div>`, `<div class="pair"><button class="link" data-action="clear-draft">Reset</button>
      ${primary('apply','Show '+findRestaurants(draft).length+' restaurants')}</div>`, true);
}
panel.addEventListener('change', e => {
  if (!e.target.closest('.options')) return;
  const input = e.target;
  draft[input.name] = input.name === 'sort' ? Number(input.value) : input.checked;
  $('[data-action="apply"]').textContent = 'Show ' + findRestaurants(draft).length + ' restaurants';
});

function quantity(d) {
  const n = state.cart.items[d.id] || 0;
  return n ? `<span class="counter">
    <button data-action="minus" data-id="${d.id}" aria-label="Remove one ${d.name}">${icon('minus')}</button>
    <b>${n}</b><button data-action="add" data-id="${d.id}" aria-label="Add one ${d.name}">${icon('plus')}</button>
  </span>` : `<button class="add" data-action="add" data-id="${d.id}" aria-label="Add ${d.name}">ADD ${icon('plus')}</button>`;
}

function dishRow(d) {
  return `<div class="dish">
    <div>${diet(d.veg)}<h3>${d.name}</h3><b>${rupees(d.price)}</b><p>${d.description}</p></div>
    <div class="dish-button"><img alt="" loading="lazy" src="${imageOf(d.image)}">${quantity(d)}</div>
  </div>`;
}
function menuPage(r) {
  const {count, total} = priceCart(state.cart);
  const priority = d => Boolean((term() && dishMatch(d,term())) || d.category === filters.category);
  const items = r.menu.filter(d => !menuVeg || d.veg).sort((a,b) => priority(b)-priority(a));
  paint(r.name, `<div class="cover">
      <img src="${imageOf(r.image)}" alt="">${mark(r)}</div>
    <div class="menu-meta heading">${r.cuisines.join(' · ')} ${rating(r)}</div>
    <p class="muted line">${icon('clock')} ${estimate(r)} min · ${state.city} · ${rupees(r.cost)} for one</p>
    <div class="deal">${icon('tag')}${firstOrder() ? 'First order · 50% OFF up to ₹150' : deal(r) + ' · Auto-applied'}</div>
    <div class="heading menu-head"><h3>Menu (${items.length})</h3>
      ${isVeg(r) ? `<span class="line">${diet(true)} Pure veg</span>` : `<button class="veg-filter" data-action="menu-veg" aria-pressed="${menuVeg}">${diet(true)} Veg only</button>`}
    </div>${items.map(dishRow).join('')}`,
    count ? primary('cart',`${count} ${count === 1 ? 'item':'items'} · ${rupees(total)} <span>View cart ${icon('right')}</span>`) : '');
}

function bill(b) {
  return `<div class="bill">
    <div>Item total <span>${rupees(b.subtotal)}</span></div>
    <div class="green">Offer applied <span>− ${rupees(b.discount)}</span></div>
    <div>Delivery fee <span>${b.delivery ? rupees(b.delivery) : 'FREE'}</span></div>
    <div>Estimated tax (5%) <span>${rupees(b.tax)}</span></div>
    <div class="total">Total <span>${rupees(b.total)}</span></div>
  </div>`;
}
function lines(cart, editable=false) {
  return Object.entries(cart.items).map(([id,qty]) => {
    const d = dishes.get(id);
    return `<div class="cart-item">${diet(d.veg)}<span>${editable?'':qty+' × '}${d.name}</span>
      ${editable ? quantity(d) : ''}<b>${rupees(qty*d.price)}</b></div>`;
  }).join('');
}

function cartPage() {
  const cart = state.cart;
  if (!cart.restaurant) return paint('Your cart', blank('bag','Your cart is empty','Find something delicious to add.','browse','Browse restaurants'));
  const r = restaurantById.get(cart.restaurant);
  const b = priceCart(cart);
  paint('Your cart', `${restaurantRow(r)}
    ${lines(cart,true)}
    <div class="heading cart-links">
      <button class="link" data-action="menu" data-id="${r.id}">${icon('plus')} Add more items</button>
      <button data-action="clear">Clear cart</button>
    </div>
    <div class="deal">${icon('tag')}${firstOrder() ? 'First order · 50% OFF up to ₹150' : deal(r)}</div>
    <h3>Bill details</h3>${bill(b)}
    <small>Free delivery on item totals of ₹499 or more.</small>`,
    primary('checkout', `${rupees(b.total)} <span>Checkout ${icon('arrow')}</span>`));
}

function checkoutPage() {
  const b = priceCart(state.cart);
  const r = restaurantById.get(state.cart.restaurant);
  if (!r) return page('cart',null,true);
  paint('Checkout', `
    <div class="notice">Demo only. No real payment or delivery. Use sample details below.</div>
    <div class="heading"><h3>Delivery details</h3><button class="link" data-action="example">Fill sample details</button></div>
    <form id="checkout" autocomplete="off">
      <label>Full name <input name="customer" required maxlength="60" pattern=".*\\S.*" placeholder="Your name"></label>
      <label>Mobile number <input name="mobile" type="tel" inputmode="numeric" required pattern="[6-9][0-9]{9}" maxlength="10" placeholder="10-digit mobile number" title="Enter 10 digits starting with 6, 7, 8 or 9"></label>
      <label>Delivery address <textarea name="address" rows="2" required minlength="8" maxlength="200" placeholder="Flat, building, street and area"></textarea></label>
      <div class="heading">${icon('pin')} <b>${state.city}</b><button class="link" type="button" data-action="location">Change</button></div>
    </form>
    <h3>Payment</h3><div class="payment">${icon('cash')} Cash on delivery (demo) ${icon('check')}</div>
    <h3>${r.name}</h3>${lines(state.cart)}${bill(b)}`,
    `<button type="submit" form="checkout" class="primary">Place demo order · ${rupees(b.total)} ${icon('arrow')}</button>`);
  if (current().values) {
    for (const [key,value] of current().values) $('#checkout').elements[key].value = value;
  }
}
panel.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id !== 'checkout' || current()?.key !== 'checkout') return;
  const {customer, mobile, address} = e.target.elements;
  for (const [input, valid, message] of [
    [customer,customer.value.trim().length >= 2,'Enter a name with at least two characters.'],
    [mobile,/^[6-9]\d{9}$/.test(mobile.value),'Enter a 10-digit Indian mobile number.'],
    [address,address.value.trim().length >= 8,'Enter a house number, street and area.']
  ]) {
    if (!valid) {
      input.setCustomValidity(message);
      input.reportValidity();
      return;
    }
  }
  const order = placeDemoOrder();
  if (!order) return;
  syncCart();
  renderPromo();
  page('track',order.id,true);
});
panel.addEventListener('input',e => e.target.setCustomValidity(''));

function ordersPage() {
  paint('My orders', state.orders.length ? state.orders.map(o => `
    <button class="order" data-action="track" data-id="${o.id}">
      <span class="heading"><b>${restaurantById.get(o.restaurant).name}</b>${icon('right')}</span>
      <small>${o.id} · ${new Date(o.time).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})}</small>
      <span class="heading"><span class="status" data-order="${o.id}">${o.cancelled ? 'Cancelled' : steps[stage(o)]}</span>${rupees(o.total)}</span>
    </button>`).join('') : blank('receipt','No orders yet','Your demo orders will appear here.','browse','Find a restaurant'));
}

function trackPage(o) {
  const step = stage(o);
  paint('Order details', `
    <div class="track ${o.cancelled?'cancelled':''}">
      ${icon(o.cancelled ? 'x' : 'check')}
      <h2>${o.cancelled?'Order cancelled':steps[step]}</h2>
      <p>Demo order ${o.id} · ${o.city}</p>
    </div>
    ${o.cancelled ? '' : `<ol class="steps">${steps.map((s,i)=>`<li class="${i<=step?'done':''}">${icon('check')}${s}</li>`).join('')}</ol>`}
    <div class="notice">Simulated delivery${o.cancelled || step === 3 ? '' : ' · Updates every 20 seconds'}. No money is collected.</div>
    <h3>${restaurantById.get(o.restaurant).name}</h3>
    ${lines(o)}${bill(o)}
    <small>Cash on delivery · Demo</small>`,
    !o.cancelled && step < 2 ?
      `<div class="pair"><button class="link" data-action="cancel-order" data-id="${o.id}">Cancel order</button>${primary('close','Done')}</div>` :
      primary('reorder','Order again',o.id));
  current().stage = step;
}
function refreshTracking() {
  if (!panel.open) return;
  if (current()?.key === 'orders') {
    panel.querySelectorAll('[data-order]').forEach(el => {
      const o = state.orders.find(s => s.id === el.dataset.order);
      el.textContent = o.cancelled ? 'Cancelled' : steps[stage(o)];
    });
  } else if (current()?.key === 'track') {
    const o = state.orders.find(s => s.id === current().id);
    if (!o.cancelled && current().stage !== stage(o)) refresh();
  }
}
setInterval(refreshTracking,1000);

function confirmPage(title,message,action,label) {
  paint(title, `<p class="confirm">${message}</p>`, `<div class="pair"><button class="link" data-action="back">Go back</button>${primary(action,label)}</div>`, true);
}
function renderPanel() {
  const {key,id} = current();
  switch (key) {
    case 'location':
      return paint('Delivery location',`<p class="muted">Choose a city for the demo menu.</p>
        <div class="cities">${cities.map(city => `<button data-action="city" data-id="${city}" aria-pressed="${state.city===city}">${city} ${state.city===city?icon('check'):''}</button>`).join('')}</div>`,'',true);
    case 'filters': case 'sort': return filtersPage(key==='sort');
    case 'saved': {
      const saved = restaurants.filter(r => state.saved.includes(r.id));
      return paint('Saved restaurants',saved.length ? saved.map(r => restaurantRow(r,false)).join('') :
        blank('heart','No saved restaurants','Tap the heart on a restaurant to save it here.','browse','Find a restaurant'));
    }
    case 'menu': return menuPage(restaurantById.get(id));
    case 'cart': return cartPage();
    case 'checkout': return checkoutPage();
    case 'orders': return ordersPage();
    case 'track': return trackPage(state.orders.find(o => o.id===id));
    case 'replace': return confirmPage('Replace your cart?',
      `Your cart has items from ${restaurantById.get(state.cart.restaurant).name}. Replace them with your selection from ${restaurantById.get(id.restaurant).name}?`,
      'replace-yes','Replace cart');
    case 'clear': return confirmPage('Clear cart?','This removes all items from your cart.','clear-yes','Clear cart');
    case 'cancel-order': return confirmPage('Cancel order?','This will stop the simulated delivery.','cancel-yes','Cancel order');
  }
}

function refresh() {
  const active = document.activeElement;
  const action = active.dataset.action;
  const id = active.dataset.id;
  current().scroll = body.scrollTop;
  renderPanel();
  if (action) {
    const elements = [...panel.querySelectorAll('button')];
    const target = elements.find(b => b.dataset.action === action && b.dataset.id === id)
      || elements.find(b => id && b.dataset.id === id);
    target?.focus({preventScroll:true});
  }
}
function replace(cart, showCart) {
  if (Object.keys(state.cart.items).length) return page('replace',{...cart,showCart});
  state.cart = readCart(cart);
  persist();
  syncCart();
  if (showCart) page('cart',null,true);
  else refresh();
}
function openMenu(id) {
  menuVeg = false;
  const last = pages.at(-2);
  if (last?.key==='menu' && last.id===id) return back();
  page('menu',id);
}

document.addEventListener('click', e => {
  const button = e.target.closest('[data-action]');
  if (!button) return;
  const {action,id} = button.dataset;
  switch (action) {
    case 'close': return closePanel();
    case 'back': return back();
    case 'top': return window.scrollTo(0,0);
    case 'browse': return browse();
    case 'prev': case 'next':
      rail.scrollBy({left:(action==='next'?1:-1) * rail.clientWidth*0.88});
      break;
    case 'category':
      filters.category = filters.category===id ? '' : id;
      renderList();
      $('#list').scrollIntoView({block:'start'});
      break;
    case 'toggle':
      filters[id] = !filters[id]; renderList();
      document.querySelector(`#filters [data-id="${id}"]`).focus({preventScroll:true});
      break;
    case 'reset': clearSearch(); break;
    case 'filters': case 'sort':
      draft = {...filters}; page(action); break;
    case 'clear-draft':
      draft = current().key==='sort' ? {...draft,sort:0} : {...defaults(),category:draft.category};
      renderPanel(); break;
    case 'apply':
      filters = {...draft}; closePanel(); renderList(); break;
    case 'location':
      if (current()?.key==='checkout') current().values = [...new FormData($('#checkout'))];
      page('location'); break;
    case 'city':
      state.city = id; persist(); renderList(); back(); break;
    case 'save':
      state.saved = state.saved.includes(id) ? state.saved.filter(x => x!==id) : state.saved.concat(id);
      persist();
      document.querySelectorAll(`.save[data-id="${id}"]`).forEach(el => el.setAttribute('aria-pressed',state.saved.includes(id)));
      if (current()?.key==='saved') refresh();
      notify(state.saved.includes(id) ? 'Saved to favourites' : 'Removed from favourites');
      break;
    case 'menu': return openMenu(id);
    case 'menu-veg': menuVeg = !menuVeg; refresh(); break;
    case 'add': case 'minus': {
      const restaurant = dishes.get(id).restaurant;
      if (state.cart.restaurant && state.cart.restaurant !== restaurant)
        return replace({restaurant, items:{[id]:1}},false);
      changeQuantity(id,action==='add' ? 1 : -1); syncCart(); refresh();
      break;
    }
    case 'replace-yes': {
      const next = current().id;
      state.cart = emptyCart(); pages.pop(); replace(next,next.showCart); break;
    }
    case 'cart':
      if (pages.at(-2)?.key==='cart') return back();
      page('cart'); break;
    case 'clear-yes': state.cart = emptyCart(); persist(); syncCart(); back(); break;
    case 'example': {
      const form = $('#checkout').elements;
      form.customer.value = 'Demo Guest';
      form.mobile.value = '9000000000';
      form.address.value = 'Flat 12, Sample Apartments, Demo Road';
      [form.customer, form.mobile, form.address].forEach(el => el.setCustomValidity(''));
      break;
    }
    case 'cancel-yes': {
      const order = state.orders.find(o => o.id === current().id);
      if (stage(order) < 2) order.cancelled = true;
      else notify('This order is already out for delivery.');
      persist(); renderPromo(); back(); break;
    }
    case 'reorder': return replace(readCart(state.orders.find(o => o.id===id)),true);
    case 'checkout': case 'saved': case 'clear': case 'orders': case 'track': case 'cancel-order':
      return page(action,id);
  }
});
renderPromo();
renderList();
syncCart();
