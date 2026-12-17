'use strict';
const $ = s => document.querySelector(s);
const panel = $('#panel');
const body = $('#panel-body');
const foot = $('#panel-foot');
const rail = $('#rail');
const query = $('#query');
const fullHint = query.placeholder;
new ResizeObserver(() => {
  query.placeholder = query.clientWidth < 104 ? 'Search' : query.clientWidth < 215 ? 'Search food' :
    query.clientWidth < 300 ? 'Search dishes or restaurants' : fullHint;
}).observe(query);
const paths = {
  delivery: '<circle cx="5" cy="17.5" r="2.7"/><circle cx="19" cy="17.5" r="2.7"/><path d="M2 14.5q1-4 5.5-4h3l1 5h4L18 10l-1.5-5H14m4.2 3.5H21M5 5h5v5.5H5zM11 15.5H8"/>',
  dinein: '<path d="M4.5 3v4.5M8 3v4.5M11.5 3v4.5a3.5 3.5 0 0 1-7 0M8 11v10M19 21V3q-4 2.5-4 10h4"/>',
  takeaway: '<path d="m4 8 1.5 13h13L20 8zM8 8V6a4 4 0 0 1 8 0v2M9 13q3 4 6 0"/>',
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

// Illustrative outlets for this demo. Distances are from the selected city centre.
const outlets = {
  handi: ['12 Market Walk',1.4], crust: ['6 Orchard Plaza',2.3], bun: ['4 Park Street',3.1],
  tiffin: ['17 Garden Road',1.1], steam: ['8 Hill Lane',2.8], kathi: ['26 Central Arcade',3.5],
  rasoi: ['14 Temple Road',2.1], wok: ['2 Lake View',4.2], crumb: ['7 Castle Lane',1.3],
  scoop: ['5 Station Square',0.9], toast: ['19 School Road',3.2], fork: ['23 River Walk',4.7]
};
const outlet = (r,city=state.city) => outlets[r.id][0]+', '+city;
const dining = () => state.mode==='dinein';
const taking = () => state.mode==='takeaway';
const metric = r => dining() ? outlets[r.id][1] : taking() ? pickupMinutes(r) : estimate(r);
const quickLimit = () => dining() ? 3 : taking() ? 15 : 30;
const quickLabel = () => dining() ? 'Within 3 km' : taking() ? 'Quick pickup' : 'Fast Delivery';
const timing = r => dining() ? `${metric(r)} km from centre` :
  taking() ? `Ready in ${metric(r)} min` : `${metric(r)} min`;
const priceFor = r => dining() ? rupees(2*r.cost)+' for two' : rupees(r.cost)+' for one';
const sorts = ['Recommended', 'Rating: high to low', 'Delivery time', 'Cost: low to high', 'Cost: high to low'];
const comparisons = [null, (a,b) => b.rating - a.rating, (a,b) => metric(a) - metric(b),
  (a,b) => a.cost - b.cost, (a,b) => b.cost - a.cost];
const choices = {fast:'Fast Delivery', rating:'Rating 4.0+', veg:'Pure Veg', budget:'Under ₹250'};
const defaults = () => ({fast:false, rating:false, veg:false, budget:false, sort:0, category:''});
let filters = defaults();
let draft;
let menuVeg = false;
let pages = [];
const current = () => pages.at(-1);
function modeButtons() {
  return Object.entries(modes).map(([id,label]) => `<button type="button" data-action="mode" data-id="${id}"
    aria-pressed="${state.mode===id}"><span>${icon(id)}</span>${label}</button>`).join('');
}
function modeBar() {
  return `<div class="mode-bar" role="group" aria-label="Order type">${modeButtons()}</div>`;
}
function switchMode(mode) {
  if (mode===state.mode || !setMode(mode)) return;
  // A delivery time filter has no meaning for a table booking.
  filters.fast = false;
  if (filters.sort===2) filters.sort=0;
  renderPromo();
  renderList();
  syncCart();
  if (panel.open) refresh();
  else $(`#modes [data-id="${mode}"]`).focus({preventScroll:true});
}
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
    (!f.fast || metric(r) <= quickLimit()) && (!f.rating || r.rating >= 4) &&
    (!f.veg || isVeg(r)) && (!f.budget || r.cost < 250)
  );
  return f.sort ? matches.sort(comparisons[f.sort]) : matches;
}

function renderPromo() {
  $('.promo').classList.toggle('alternate',state.mode!=='delivery');
  $('#modes').innerHTML = modeButtons();
  $('#promo-action').textContent = dining() ? 'Find a table' : taking() ? 'Order pickup' : 'Order now';
  if (dining() || taking()) {
    $('#promo-title').innerHTML = dining() ? 'Dine <strong>together</strong>' : 'Skip the <strong>queue</strong>';
    $('#promo-description').textContent = dining() ? 'Tables for up to 12 guests' : 'Choose your pickup time';
    return;
  }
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
      <span class="card-meta"><span>${matched ? matched.name : r.cuisines.join(', ')}</span> <span>${priceFor(r)}</span></span>
      <span class="eta">${icon(dining()?'pin':'clock')} ${timing(r)}${isVeg(r) ? ' · Pure veg' : ''}</span>
    </button>
    ${mark(r)}
    ${dining() ? `<button class="book-row" data-action="book" data-id="${r.id}">${icon('dinein')} Book a table ${icon('right')}</button>` : ''}
  </article>`;
}
const blank = (symbol,title,description,action,label) => `<div class="empty">
  <span>${icon(symbol)}</span><h3>${title}</h3><p>${description}</p>
  <button class="primary" data-action="${action}">${label}</button></div>`;

function renderList() {
  choices.fast = quickLabel();
  choices.budget = dining() ? 'Under ₹500 for two' : 'Under ₹250';
  sorts[2] = dining() ? 'Distance from centre' : taking() ? 'Pickup time' : 'Delivery time';
  const f = filters;
  const q = term();
  const active = Object.keys(choices).filter(k => f[k]).length;
  $('#discover').hidden = !!q;
  $('#city').textContent = state.city;
  $('#location').ariaLabel = 'City: ' + state.city;
  rail.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === f.category));
  $('#reset').hidden = !(active || f.category || q || f.sort);
  $('#list-title').textContent = q ? `Results for “${query.value.trim()}”` :
    f.category ? categories[f.category] + ' near you' : dining() ? 'Dine-in restaurants near you' :
    taking() ? 'Takeaway near you' : 'Restaurants near you';
  $('#filters').innerHTML = `
    <button data-action="filters" aria-pressed="${!!active}">${icon('sliders')} Filters${active ? ' ('+active+')' : ''}</button>
    <button data-action="sort" aria-pressed="${!!f.sort}">${f.sort ? sorts[f.sort] : 'Sort by'} ${icon('down')}</button>
    ${Object.entries(choices).map(([id,label]) => `<button data-action="toggle" data-id="${id}" aria-pressed="${f[id]}">${id==='veg' ? diet(true) : id==='fast' ? icon(dining()?'pin':'clock') : ''}${label}${f[id] ? icon('x') : ''}</button>`).join('')}`;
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
      <small>${showTime ? timing(r)+' · '+state.city : r.cuisines.join(', ')}</small></span>
    </button>${showTime ? icon('right') : mark(r,'static')}</div>`;
}

function filtersPage(sortOnly) {
  paint(sortOnly ? 'Sort by' : 'Filters',
    `<div class="options">${!sortOnly ? `
      ${Object.entries(choices).map(([key,label]) => `<label>${label}${key === 'fast' && !dining() ? ` (${quickLimit()} min or less)` : ''}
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
    <p class="muted line">${icon(dining()?'pin':'clock')} ${timing(r)} · ${state.city} · ${priceFor(r)}</p>
    ${modeBar()}
    ${state.mode!=='delivery' ? `<div class="outlet line">${icon('pin')} ${outlet(r)}</div>` : ''}
    ${dining() ? `<div class="booking-block">${primary('book','Book a table',r.id)}
      <small>Reserve without food, or add dishes below and book at checkout.</small></div>` : ''}
    <div class="deal">${icon('tag')}${firstOrder() ? 'First order · 50% OFF up to ₹150' : deal(r) + ' · Auto-applied'}</div>
    <div class="heading menu-head"><h3>Menu (${items.length})</h3>
      ${isVeg(r) ? `<span class="line">${diet(true)} Pure veg</span>` : `<button class="veg-filter" data-action="menu-veg" aria-pressed="${menuVeg}">${diet(true)} Veg only</button>`}
    </div>${items.map(dishRow).join('')}`,
    count ? primary('cart',`${count} ${count === 1 ? 'item':'items'} · ${rupees(total)} <span>View cart ${icon('right')}</span>`) : '');
}

function bill(b,mode=state.mode) {
  return `<div class="bill">
    <div>Item total <span>${rupees(b.subtotal)}</span></div>
    <div class="green">Offer applied <span>− ${rupees(b.discount)}</span></div>
    ${mode==='delivery' ? `<div>Delivery fee <span>${b.delivery ? rupees(b.delivery) : 'FREE'}</span></div>` : ''}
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
    ${modeBar()}
    ${state.mode!=='delivery' ? `<div class="outlet line">${icon('pin')} ${outlet(r)}</div>` : ''}
    ${lines(cart,true)}
    <div class="heading cart-links">
      <button class="link" data-action="menu" data-id="${r.id}">${icon('plus')} Add more items</button>
      <button data-action="clear">Clear cart</button>
    </div>
    <div class="deal">${icon('tag')}${firstOrder() ? 'First order · 50% OFF up to ₹150' : deal(r)}</div>
    <h3>Bill details</h3>${bill(b)}
    <small>${dining() ? 'Choose a table time and guest count at checkout.' : taking() ? 'Choose a pickup time at checkout.' : 'Free delivery on item totals of ₹499 or more.'}</small>`,
    primary('checkout', `${rupees(b.total)} <span>${dining()?'Book & pre-order':taking()?'Pickup details':'Checkout'} ${icon('arrow')}</span>`));
}

const payments = {delivery:'Cash on delivery',dinein:'Pay at the restaurant',takeaway:'Pay at pickup'};
const dateFormat = new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short'});
const hourFormat = new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit',hour12:true});
const when = time => `${dateFormat.format(time)} · ${hourFormat.format(time)} IST`;
const partySize = n => `${n} ${n===1?'guest':'guests'}`;

// All restaurants in this demo are in India. Generate slots in India time,
// even when the guest's browser uses a different time zone.
function schedule(r) {
  const now = Date.now(), minute = 60000, day = 1440 * minute, offset = 330 * minute;
  const midnight = Math.floor((now+offset)/day)*day-offset;
  const earliest = now + (dining() ? 30 : pickupMinutes(r)) * minute;
  const days = [];
  for (let i=0; i<7; i++) {
    const start = midnight + i*day;
    const slots = [];
    for (let minutes=600; minutes<=1350; minutes+=30) {
      const time = start+minutes*minute;
      if (time >= earliest) slots.push(time);
    }
    if (slots.length || (taking() && i===0)) {
      const label = [ 'Today', 'Tomorrow' ][i] || dateFormat.format(start);
      days.push({start,label,slots,asap:i===0 && taking()});
    }
  }
  return days;
}
function populateTimes(r,preferred) {
  const form = $('#checkout').elements;
  const day = current().days.find(d => d.start === Number(form.day.value));
  const asap = day.asap ? `<option value="asap">ASAP · ${pickupMinutes(r)} min</option>` : '';
  form.slot.innerHTML = asap + day.slots.map(t => `<option value="${t}">${hourFormat.format(t)}</option>`).join('');
  if ([...form.slot.options].some(option => option.value===preferred)) form.slot.value = preferred;
}

function visitFields(r) {
  current().days = schedule(r);
  return `<div class="visit">
    <b>${r.name}</b><div class="line">${icon('pin')} ${outlet(r)}
    <button class="link" type="button" data-action="location">Change</button></div>
  </div>
  ${dining() ? `<label>Guests<select name="guests" required>${Array.from({length:12},(_,i) =>
    `<option value="${i+1}" ${i===1?'selected':''}>${partySize(i+1)}</option>`).join('')}</select></label>` : ''}
  <div class="visit-selects">
    <label>${dining()?'Visit date':'Pickup date'}<select name="day" required>${current().days.map(d =>
      `<option value="${d.start}">${d.label}</option>`).join('')}</select></label>
    <label>${dining()?'Time':'Pickup'} (IST)<select name="slot" required></select></label>
  </div>`;
}
function checkoutPage() {
  const tableRestaurant = current().id || null;
  const b = priceCart(state.cart);
  const r = restaurantById.get(tableRestaurant || state.cart.restaurant);
  if (!r) return page('cart',null,true);
  const delivery = state.mode==='delivery';
  const submitLabel = tableRestaurant ? 'Reserve demo table' :
    `${dining()?'Book & pre-order':taking()?'Confirm pickup':'Place demo order'} · ${rupees(b.total)}`;
  paint(tableRestaurant ? 'Book a table' : modes[state.mode]+' checkout', `
    <div class="notice">Demo only. No real ${dining()?'booking':taking()?'pickup':'delivery'} or payment. Use sample details below.</div>
    <div class="heading"><h3>${dining()?'Table details':taking()?'Pickup details':'Delivery details'}</h3>
      <button class="link" data-action="example">Fill sample details</button></div>
    <form id="checkout" autocomplete="off">
      ${delivery ? '' : visitFields(r)}
      <label>Full name <input name="customer" required maxlength="60" pattern=".*\\S.*" placeholder="Your name"></label>
      <label>Mobile number <input name="mobile" type="tel" inputmode="numeric" required pattern="[6-9][0-9]{9}" maxlength="10" placeholder="10-digit mobile number" title="Enter 10 digits starting with 6, 7, 8 or 9"></label>
      ${delivery ? `<label>Delivery address <textarea name="address" rows="2" required minlength="8" maxlength="200" placeholder="Flat, building, street and area"></textarea></label>
        <div class="heading">${icon('pin')} <b>${state.city}</b><button class="link" type="button" data-action="location">Change</button></div>` : ''}
    </form>
    ${tableRestaurant ? '<small>Table only. Food is ordered separately. Your cart stays unchanged.</small>' :
    `<h3>Payment</h3><div class="payment">${icon('cash')} ${payments[state.mode]} (demo) ${icon('check')}</div>
    <h3>${r.name}</h3>${lines(state.cart)}${bill(b)}`}`,
    `<button type="submit" form="checkout" class="primary">${submitLabel} ${icon('arrow')}</button>`);
  const form = $('#checkout').elements;
  const saved = Object.fromEntries(current().values || []);
  for (const [key,value] of Object.entries(saved)) {
    if (key==='slot' || !form[key]) continue;
    if (key==='day' && !current().days.some(d => String(d.start)===value)) continue;
    form[key].value = value;
  }
  if (!delivery) {
    populateTimes(r,saved.slot);
    form.day.onchange = () => {
      form.slot.setCustomValidity('');
      populateTimes(r);
    };
  }
}
panel.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id !== 'checkout' || current()?.key !== 'checkout') return;
  const {customer, mobile, address, slot, guests} = e.target.elements;
  for (const [input, valid, message] of [
    [customer,customer.value.trim().length >= 2,'Enter a name with at least two characters.'],
    [mobile,/^[6-9]\d{9}$/.test(mobile.value),'Enter a 10-digit Indian mobile number.'],
    [address,!address || address.value.trim().length >= 8,'Enter a house number, street and area.']
  ]) {
    if (!valid) {
      input.setCustomValidity(message);
      input.reportValidity();
      return;
    }
  }
  const options = {tableRestaurant:current().id || null};
  if (guests) options.guests = Number(guests.value);
  if (slot && slot.value!=='asap') options.scheduledAt = Number(slot.value);
  const order = placeDemoOrder(options);
  if (!order) {
    if (slot) {
      slot.setCustomValidity('This time is no longer available. Choose a later time.');
      slot.reportValidity();
    }
    return;
  }
  syncCart();
  renderPromo();
  page('track',order.id,true);
});
panel.addEventListener('input',e => e.target.setCustomValidity(''));

const pickupSteps = ['Order confirmed','Preparing your food','Ready for pickup','Collected'];
function statusText(o) {
  if (o.cancelled) return 'Cancelled';
  if (o.mode==='dinein') return stage(o)===0 ? 'Table confirmed' : 'Booking time passed';
  return (o.mode==='takeaway' ? pickupSteps : steps)[stage(o)];
}
function ordersPage() {
  paint('Orders & bookings', state.orders.length ? state.orders.map(o => `
    <button class="order" data-action="track" data-id="${o.id}">
      <span class="heading"><b>${restaurantById.get(o.restaurant).name}</b>${icon('right')}</span>
      <small>${modes[o.mode]} · ${when(o.scheduledAt || o.time)}</small>
      <span class="heading"><span class="status" data-order="${o.id}">${statusText(o)}</span>
        ${o.tableOnly ? partySize(o.guests) : rupees(o.total)}</span>
    </button>`).join('') : blank('receipt','No orders yet','Your demo orders and bookings will appear here.','browse','Find a restaurant'));
}

function trackPage(o) {
  const step = stage(o);
  const dine = o.mode==='dinein', pickup = o.mode==='takeaway';
  const r = restaurantById.get(o.restaurant);
  const timeline = pickup ? pickupSteps : steps;
  const active = !o.cancelled && step<2;
  let bottom = o.tableOnly ? primary('book-again','Book again',o.restaurant) : primary('reorder','Order again',o.id);
  if (active) bottom = `<div class="pair"><button class="link" data-action="cancel-order" data-id="${o.id}">${dine?'Cancel booking':'Cancel order'}</button>${primary('close','Done')}</div>`;
  if (pickup && step===2 && !o.cancelled) bottom = primary('collect','Mark as collected',o.id);
  const simulation = active && (!pickup || o.asap) && !dine ? ' Updates every 20 seconds.' : '';
  paint(dine ? 'Booking details' : 'Order details', `
    <div class="track ${o.cancelled?'cancelled':''}">
      ${icon(o.cancelled ? 'x' : 'check')}
      <h2>${o.cancelled ? (dine?'Booking cancelled':'Order cancelled') : statusText(o)}</h2>
      <p>${modes[o.mode]} · ${o.id} · ${o.city}</p>
    </div>
    ${dine || pickup ? `<div class="visit receipt-place">
      <b>${r.name}</b>
      <div class="line">${icon('pin')}${outlet(r,o.city)}</div>
      <div class="line">${icon('clock')}${when(o.scheduledAt)}</div>
      <div class="line">${icon(o.mode)}${dine ? partySize(o.guests)+(o.tableOnly?' · Table only':' · With pre-order') :
        (o.asap ? 'ASAP pickup' : 'Scheduled pickup')}</div></div>` : ''}
    ${o.cancelled || dine ? '' : `<ol class="steps">${timeline.map((s,i)=>`<li class="${i<=step?'done':''}">${icon('check')}${s}</li>`).join('')}</ol>`}
    <div class="notice">Demo only. No real ${dine?'reservation':pickup?'pickup':'delivery'} or payment.${simulation}</div>
    ${o.tableOnly ? '' : `<h3>${r.name}</h3>${lines(o)}${bill(o,o.mode)}
    <small>${payments[o.mode]} · Demo</small>`}`,bottom);
  current().stage = step;
}
function refreshTracking() {
  if (!panel.open) return;
  if (current()?.key === 'orders') {
    panel.querySelectorAll('[data-order]').forEach(el => {
      const o = state.orders.find(s => s.id === el.dataset.order);
      el.textContent = statusText(o);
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
      return paint('Choose a city',`<p class="muted">Choose a city for the demo menu.</p>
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
    case 'cancel-order': {
      const order = state.orders.find(o => o.id===id);
      const label = order.mode==='dinein' ? 'Cancel booking' : 'Cancel order';
      const details = order.mode==='dinein' && !order.tableOnly ? 'This cancels your table and food pre-order.' :
        `This cancels your demo ${modes[order.mode].toLowerCase()} ${order.tableOnly?'booking':'order'}.`;
      return confirmPage(label+'?',details,'cancel-yes',label);
    }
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
function replace(cart, showCart, mode=state.mode) {
  if (Object.keys(state.cart.items).length) return page('replace',{...cart,showCart,mode});
  if (mode!==state.mode) {
    setMode(mode); filters.fast=false; filters.sort=0; renderPromo(); renderList();
  }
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
    case 'mode': return switchMode(id);
    case 'book-again': switchMode('dinein'); return page('checkout',id);
    case 'book': return page('checkout',id);
    case 'collect': {
      const order = state.orders.find(o => o.id===id);
      if (order?.mode==='takeaway' && !order.cancelled && stage(order)===2) {
        order.collected = true;
        persist();
        refresh();
      }
      break;
    }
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
      state.cart = emptyCart(); pages.pop(); replace(next,next.showCart,next.mode); break;
    }
    case 'cart':
      if (pages.at(-2)?.key==='cart') return back();
      page('cart'); break;
    case 'clear-yes': state.cart = emptyCart(); persist(); syncCart(); back(); break;
    case 'example': {
      const form = $('#checkout').elements;
      form.customer.value = 'Demo Guest';
      form.mobile.value = '9000000000';
      if (form.address) form.address.value = 'Flat 12, Sample Apartments, Demo Road';
      [form.customer, form.mobile, form.address].forEach(el => el?.setCustomValidity(''));
      break;
    }
    case 'cancel-yes': {
      const order = state.orders.find(o => o.id === current().id);
      if (stage(order) < 2) order.cancelled = true;
      else notify('This order can no longer be cancelled.');
      persist(); renderPromo(); back(); break;
    }
    case 'reorder': {
      const previous = state.orders.find(o => o.id===id);
      return replace(readCart(previous),true,previous.mode);
    }
    case 'checkout': case 'saved': case 'clear': case 'orders': case 'track': case 'cancel-order':
      return page(action,id);
  }
});
renderPromo();
renderList();
syncCart();
