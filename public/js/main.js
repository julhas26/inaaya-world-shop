// INAAYA WORLD storefront JS — cart, wishlist, product options.
// Settled rule: Add to Cart while logged out goes STRAIGHT to the Sign Up page
// (no popup); the chosen product is added automatically after login.
document.addEventListener('DOMContentLoaded', () => {
  if (window.AOS) AOS.init({ duration: 750, once: true, easing: 'ease-out-cubic' });
  if (window.gsap) {
    gsap.from('.gs-reveal', { y: 44, opacity: 0, duration: 1, stagger: 0.16, ease: 'power3.out' });
    gsap.to('.gs-float', { y: -12, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  }
  initCart(); initWishlist();
});

// Cart lines: [{id, qty, size, colour, age}] (migrates the old {id:qty} format)
let cart = [];
try {
  const raw = JSON.parse(localStorage.getItem('inaaya_cart') || '[]');
  cart = Array.isArray(raw) ? raw
    : Object.keys(raw).map(id => ({ id: Number(id), qty: raw[id], size: '', colour: '', age: '' }));
} catch { cart = []; }
const saveCart = () => localStorage.setItem('inaaya_cart', JSON.stringify(cart));
const productById = (id) => (window.PRODUCTS || []).find(p => p.id == id);
const escHtml = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stockOf = (p) => (!p || p.stock === null || p.stock === undefined || p.stock === '') ? Infinity : Number(p.stock);
const qtyInCart = (id) => cart.filter(l => l.id == id).reduce((s, l) => s + l.qty, 0);
function toggleCart() { document.getElementById('drawer')?.classList.toggle('open'); }

function requireLoginFor(id, opts) {
  localStorage.setItem('inaaya_pending_product', JSON.stringify({ id, ...opts }));
  var m=document.createElement('div');m.style.cssText='position:fixed;inset:0;background:rgba(42,10,30,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px';
  m.innerHTML='<div style="background:#fff;border-radius:24px;padding:28px;max-width:380px;width:100%;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.3)"><h3 style="margin:0 0 8px">Create your account</h3><p style="color:#666">Sign up to add this product to your cart and order easily.</p><a href="/auth?tab=reg&next='+encodeURIComponent('/?cart=open')+'" style="display:block;background:linear-gradient(135deg,#6d144f,#a34a7d);color:#fff;padding:14px;border-radius:16px;font-weight:800;text-decoration:none;margin:14px 0">Sign Up</a><a href="/auth?tab=login&next='+encodeURIComponent('/?cart=open')+'" style="display:block;border:1px solid #e8d5df;padding:13px;border-radius:16px;font-weight:700;text-decoration:none;color:#3d0a2e">Login</a><button onclick="this.closest(\'div\').parentElement.remove()" style="margin-top:14px;background:none;border:0;color:#888;cursor:pointer">Close</button></div>';
  document.body.appendChild(m);
}
function addLine(id, opts = {}) {
  let qty = Math.max(1, Number(opts.qty) || 1);
  const stock = stockOf(productById(id));
  if (qtyInCart(id) + qty > stock) {
    qty = stock - qtyInCart(id);
    if (qty < 1) { showToast('Out of stock'); return; }
    showToast('Only ' + stock + ' in stock');
  }
  const key = l => [l.id, l.size || '', l.colour || '', l.age || ''].join('|');
  const line = { id: Number(id), qty, size: opts.size || '', colour: opts.colour || '', age: opts.age || '' };
  const existing = cart.find(l => key(l) === key(line));
  if (existing) existing.qty += qty; else cart.push(line);
  saveCart(); renderCart();
}
function addToCart(id, opts = {}) {
  if (!window.LOGGED_IN) return requireLoginFor(id, opts);
  addLine(id, opts);
  document.getElementById('drawer')?.classList.add('open');
}
function buyNow(id) {
  const opts = pickedOptions();
  if (!window.LOGGED_IN) return requireLoginFor(id, opts);
  addLine(id, opts);
  location.href = '/checkout';
}
// Product page option pickers
function pickOpt(btn) {
  btn.parentElement.querySelectorAll('.opt').forEach(b => b.classList.remove('on'));
  btn.classList.add('on');
}
function pickedOptions() {
  const val = (rowId) => document.querySelector('#' + rowId + ' .opt.on')?.dataset.value || '';
  return { size: val('sizeRow'), colour: val('colourRow'), age: val('ageRow'),
           qty: Math.max(1, Number(document.getElementById('pickQty')?.value) || 1) };
}
function chgPickQty(d) {
  const input = document.getElementById('pickQty'); if (!input) return;
  input.value = Math.max(1, (Number(input.value) || 1) + d);
}
function addPicked(id) { addToCart(id, pickedOptions()); }

function removeFromCart(i){
  if (!confirm('Remove this product from your bag?')) return;
  cart.splice(i,1); saveCart(); renderCart(); showToast('Removed from Cart');
}
function chgQty(index, d) {
  const line = cart[index]; if (!line) return;
  if (d > 0) {
    const stock = stockOf(productById(line.id));
    if (qtyInCart(line.id) + d > stock) { showToast('Only ' + stock + ' in stock'); return; }
  }
  line.qty += d;
  if (line.qty < 1) line.qty = 1;
  saveCart(); renderCart();
}
function renderCart() {
  const count = cart.reduce((s, l) => s + l.qty, 0);
  const badge = document.getElementById('cartCount');
  if (badge) { badge.textContent = count; }
  const box = document.getElementById('cartItems'); if (!box) { renderCartPage(); renderCheckoutPage(); return; }
  let sub = 0, html = '';
  cart.forEach((l, i) => {
    const p = productById(l.id); if (!p) return;
    sub += p.price * l.qty;
    const variant = [l.size, l.colour, l.age].filter(Boolean).join(' / ');
    html += `<div class="item">${p.images&&p.images.length?`<img src="${p.images[0]}" style="width:56px;height:56px;object-fit:cover;border-radius:12px">`:`<div style="width:56px;height:56px;border-radius:12px;background:linear-gradient(135deg,${p.c1},${p.c2})"></div>`}<div><b>${escHtml(p.name)}</b>${variant ? `<br><small>${escHtml(variant)}</small>` : ''}<br>৳${p.price} × ${l.qty} = <b>৳${p.price * l.qty}</b></div>
      <div class="qty"><button type="button" onclick="chgQty(${i},-1)">−</button> ${l.qty}
      <button type="button" onclick="chgQty(${i},1)">+</button></div><button type="button" class="remove-item" onclick="removeFromCart(${i})">×</button></div>`;
  });
  box.innerHTML = html || '<p>Cart is empty.</p>';
  const zone = document.getElementById('zone');
  const st = window.SETTINGS || {};
  const delivery = zone ? Number(zone.value) : (Number(st.deliveryInside) || 150);
  const promoEl = document.getElementById('promo');
  if (promoEl && document.activeElement === promoEl)
    localStorage.setItem('inaaya_promo', promoEl.value.trim().toUpperCase());
  const code = (localStorage.getItem('inaaya_promo') || '').trim().toUpperCase();
  if (promoEl && document.activeElement !== promoEl && promoEl.value !== code) promoEl.value = code;
  const discount = calcDiscount(sub, code);
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('subTotal', '৳' + sub); set('delCharge', '৳' + delivery);
  set('disAmt', '−৳' + discount); var total=sub+delivery-discount; set('grandTotal', '৳' + total);
  var pm=document.getElementById('paymentMethod')?.value||''; var full=pm.startsWith('Online Payment');
  set('payNow','৳'+(full?total:delivery)); set('payLater','৳'+(full?0:total-delivery));
  renderCartPage({ sub, discount, delivery, count });
  renderCheckoutPage({ sub, discount, delivery, count });
}

function calcDiscount(sub, code) {
  const st = window.SETTINGS || {};
  code = String(code || '').trim().toUpperCase();
  if (!code || sub <= 0) return 0;
  if (code === st.promo1Code) return Math.round(sub * (st.promo1Percent || 0) / 100);
  if (code === st.promo2Code) return Math.min(st.promo2Amount || 0, sub);
  if (code === (st.promo3Code || 'INAAYAWORLD26')) return Math.round(sub * (st.promo3Percent || 5) / 100);
  return 0;
}
function isValidCoupon(code) {
  const st = window.SETTINGS || {};
  code = String(code || '').trim().toUpperCase();
  return !!code && [st.promo1Code, st.promo2Code, st.promo3Code || 'INAAYAWORLD26'].includes(code);
}
let couponMsg = null; // {ok:boolean} — text is rebuilt with live amounts
function applyCoupon() {
  const input = document.getElementById('couponInput'); if (!input) return;
  const code = input.value.trim().toUpperCase();
  if (!code) { couponMsg = { ok: false, text: 'Please enter a coupon code.' }; renderCart(); return; }
  if (isValidCoupon(code)) {
    localStorage.setItem('inaaya_promo', code);
    couponMsg = { ok: true };
  } else {
    localStorage.removeItem('inaaya_promo');
    couponMsg = { ok: false, text: 'This coupon code is not valid.' };
  }
  renderCart();
}
function proceedToCheckout() {
  if (!cart.length) return;
  const oos = cart.some(l => { const p = productById(l.id); return p && stockOf(p) <= 0; });
  if (oos) { showToast('An item in your bag is out of stock'); return; }
  if (!window.LOGGED_IN) { location.href = '/auth?tab=login&next=' + encodeURIComponent('/checkout'); return; }
  location.href = '/checkout';
}
function renderCartPage(totals) {
  const main = document.getElementById('bagMain'); if (!main) return;
  const st = window.SETTINGS || {};
  const lines = cart.map((l, i) => ({ l, i, p: productById(l.id) })).filter(x => x.p);
  const count = lines.reduce((s, x) => s + x.l.qty, 0);
  const sub = totals ? totals.sub : lines.reduce((s, x) => s + x.p.price * x.l.qty, 0);
  const delivery = totals ? totals.delivery : (Number(st.deliveryInside) || 150);
  const code = (localStorage.getItem('inaaya_promo') || '').trim().toUpperCase();
  const discount = totals ? totals.discount : calcDiscount(sub, code);
  const msg = document.getElementById('bagCountMsg');
  if (msg) msg.textContent = 'You have ' + count + ' beautiful item' + (count === 1 ? '' : 's') + ' in your bag.';
  const empty = document.getElementById('bagEmpty');
  if (!lines.length) { main.hidden = true; if (empty) empty.hidden = false; return; }
  main.hidden = false; if (empty) empty.hidden = true;
  document.getElementById('bagItems').innerHTML = lines.map(({ l, i, p }) => {
    const stock = stockOf(p);
    const badge = stock <= 0 ? '<span class="bag-stock out">✕ Out of Stock</span>'
      : (l.qty > stock ? '<span class="bag-stock low">Only ' + stock + ' left</span>'
      : '<span class="bag-stock">✓ In Stock</span>');
    const sku = p.sku || ('IW-' + String(p.id).padStart(4, '0'));
    const colour = l.colour || (Array.isArray(p.colours) && p.colours[0]) || 'As shown';
    const size = l.size || l.age || ((Array.isArray(p.sizes) && p.sizes.length) ? '—' : 'Free Size');
    const img = (p.images && p.images.length)
      ? '<img class="bag-card-img" src="' + escHtml(p.images[0]) + '" alt="' + escHtml(p.name) + '">'
      : '<div class="bag-card-img bag-card-img-fallback" style="background:linear-gradient(135deg,' + escHtml(p.c1 || '#6d144f') + ',' + escHtml(p.c2 || '#3d0a2e') + ')">' + escHtml(p.cat || '') + '</div>';
    return '<article class="bag-card">' + img + badge +
      '<div class="bag-card-info"><h3>' + escHtml(p.name) + '</h3>' +
      '<p class="bag-meta">SKU: ' + escHtml(sku) + '<br>Color: ' + escHtml(colour) + '<br>Size: ' + escHtml(size) + '</p>' +
      '<p class="bag-price">৳' + Number(p.price).toLocaleString('en-IN') +
        (p.old > p.price ? '<s>৳' + Number(p.old).toLocaleString('en-IN') + '</s>' : '') + '</p>' +
      '<div class="bag-card-actions">' +
        '<span class="bag-qty"><button type="button" aria-label="Decrease quantity" onclick="chgQty(' + i + ',-1)">−</button><b>' + l.qty + '</b>' +
        '<button type="button" aria-label="Increase quantity" onclick="chgQty(' + i + ',1)">+</button></span>' +
        '<button type="button" class="bag-remove" onclick="removeFromCart(' + i + ')">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13M10 11v6M14 11v6"/></svg>Remove</button>' +
      '</div></div></article>';
  }).join('');
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  const fmt = (n) => '৳' + Number(n).toLocaleString('en-IN');
  set('sumSubtotalLabel', 'Subtotal (' + count + ' item' + (count === 1 ? '' : 's') + ')');
  set('sumSubtotal', fmt(sub));
  set('sumDelivery', fmt(delivery));
  set('sumDiscount', '−' + fmt(discount));
  set('sumTotal', fmt(sub + delivery - discount));
  const proceed = document.getElementById('proceedBtn');
  if (proceed) proceed.disabled = lines.some(x => stockOf(x.p) <= 0);
  const input = document.getElementById('couponInput');
  if (input && document.activeElement !== input) input.value = code;
  const cmsg = document.getElementById('couponMsg');
  if (cmsg) {
    if (couponMsg && couponMsg.ok) { cmsg.className = 'bag-coupon-msg ok'; cmsg.textContent = '✓ Coupon applied — you saved ' + fmt(discount) + '.'; }
    else if (couponMsg) { cmsg.className = 'bag-coupon-msg err'; cmsg.textContent = couponMsg.text; }
    else if (code && isValidCoupon(code) && discount > 0) { cmsg.className = 'bag-coupon-msg ok'; cmsg.textContent = '✓ Coupon ' + code + ' applied — you saved ' + fmt(discount) + '.'; }
    else { cmsg.className = 'bag-coupon-msg'; cmsg.textContent = ''; }
  }
}


let payOption = 'cod';   // 'cod' | 'online'
let payMethod = 'bKash'; // bKash | Nagad | Rocket (Send Money)
function selectPayOption(opt) {
  payOption = opt;
  document.getElementById('codCard')?.classList.toggle('selected', opt === 'cod');
  document.getElementById('onlineCard')?.classList.toggle('selected', opt === 'online');
  document.getElementById('payOptions')?.classList.toggle('online-first', opt === 'online');
  const details = document.getElementById('payDetails');
  const slot = document.getElementById(opt === 'cod' ? 'codPaySlot' : 'onlinePaySlot');
  if (details && slot && details.parentElement !== slot) slot.appendChild(details);
  const submit = document.getElementById('coSubmitBtn');
  if (submit) submit.textContent = opt === 'cod' ? '🔒 Submit Delivery Payment' : '🔒 Submit Full Payment';
  const pm = document.getElementById('coPaymentMethod');
  if (pm) pm.value = opt === 'cod' ? 'Cash on Delivery' : 'Online Payment — ' + payMethod;
}
function selectPayMethod(method) {
  payMethod = method;
  document.querySelectorAll('.co-chip,.co-method[data-method]').forEach(el =>
    el.classList.toggle('on', el.dataset.method === method));
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('sendMethodName', method); set('numberMethodName', method);
  set('senderLabel', 'Sender ' + method + ' Number');
  selectPayOption(payOption);
}
function copyPayNumber(btn) {
  const num = document.getElementById('payNumber')?.textContent.trim() || '';
  const done = () => { const old = btn.textContent; btn.textContent = '✓ Copied'; setTimeout(() => btn.textContent = old, 1600); };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(num).then(done).catch(() => showToast(num));
  else showToast(num);
}
function renderCheckoutPage(totals) {
  const main = document.getElementById('coMain'); if (!main) return;
  const st = window.SETTINGS || {};
  const lines = cart.map((l, i) => ({ l, i, p: productById(l.id) })).filter(x => x.p);
  const count = lines.reduce((s, x) => s + x.l.qty, 0);
  const sub = totals ? totals.sub : lines.reduce((s, x) => s + x.p.price * x.l.qty, 0);
  const delivery = totals ? totals.delivery : (Number(st.deliveryInside) || 150);
  const code = (localStorage.getItem('inaaya_promo') || '').trim().toUpperCase();
  const discount = totals ? totals.discount : calcDiscount(sub, code);
  const total = sub + delivery - discount;
  const empty = document.getElementById('coEmpty');
  if (!lines.length) { main.hidden = true; if (empty) empty.hidden = false; return; }
  main.hidden = false; if (empty) empty.hidden = true;
  selectPayOption(payOption);
  document.getElementById('coItems').innerHTML = lines.map(({ l, i, p }) => {
    const colour = l.colour || (Array.isArray(p.colours) && p.colours[0]) || 'As shown';
    const size = l.size || l.age || ((Array.isArray(p.sizes) && p.sizes.length) ? '—' : 'Free Size');
    const img = (p.images && p.images.length)
      ? '<img src="' + escHtml(p.images[0]) + '" alt="' + escHtml(p.name) + '">'
      : '<div class="co-item-fallback" style="background:linear-gradient(135deg,' + escHtml(p.c1 || '#6d144f') + ',' + escHtml(p.c2 || '#3d0a2e') + ')">' + escHtml(p.cat || '') + '</div>';
    return '<div class="co-item">' + img +
      '<div><h4>' + escHtml(p.name) + '</h4>' +
      '<small>Color: ' + escHtml(colour) + '<br>Size: ' + escHtml(size) + '</small>' +
      '<p class="co-item-price">৳' + Number(p.price).toLocaleString('en-IN') + '</p>' +
      '<small>Qty: ' + l.qty + '</small></div>' +
      '<button type="button" class="co-item-remove" aria-label="Remove item" onclick="removeFromCart(' + i + ')">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13M10 11v6M14 11v6"/></svg></button></div>';
  }).join('');
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  const fmt = (n) => '৳' + Number(n).toLocaleString('en-IN');
  const label = 'Subtotal (' + count + ' item' + (count === 1 ? '' : 's') + ')';
  set('coSubtotalLabel', label); set('coOnlineSubtotalLabel', 'Product ' + label);
  set('coSubtotal', fmt(sub)); set('coOnlineSubtotal', fmt(sub));
  set('coDiscount', '−' + fmt(discount)); set('coOnlineDiscount', '−' + fmt(discount));
  set('coTotal', fmt(total)); set('coOnlineTotal', fmt(total));
  set('coRemaining', fmt(sub - discount));
  set('coCouponNote', discount > 0 && code ? '✓ Coupon ' + code + ' applied' : '');
  const payBtn = document.getElementById('coPayOnlineBtn');
  if (payBtn) payBtn.textContent = '💳 Pay Online – ' + fmt(total);
  const promoField = document.getElementById('coPromo');
  if (promoField) promoField.value = code;
}

function prepareCheckout() {
  if (!cart.length) { alert('Cart is empty'); return false; }
  if (cart.some(l => { const p = productById(l.id); return p && stockOf(p) <= 0; })) {
    alert('An item in your bag is out of stock'); return false;
  }
  document.querySelectorAll('input[name="items"]').forEach(el => el.value = JSON.stringify(cart));
  const code = (localStorage.getItem('inaaya_promo') || '').trim().toUpperCase();
  document.querySelectorAll('input[name="promo"]').forEach(el => { if (el.type === 'hidden') el.value = code; });
  return true;
}
function initCart() {
  const pending = localStorage.getItem('inaaya_pending_product');
  if (window.LOGGED_IN && pending) {
    localStorage.removeItem('inaaya_pending_product');
    try {
      const p = JSON.parse(pending);
      if (typeof p === 'object' && p.id) addLine(p.id, p); else addLine(Number(pending), {});
    } catch { addLine(Number(pending), {}); }
  }
  renderCart();
  if (new URLSearchParams(location.search).get('cart') === 'open' && cart.length)
    document.getElementById('drawer')?.classList.add('open');
}

// Wishlist: account-based when logged in (stored on the user record, shown on
// the profile page and any device). Guests keep a local list; tapping ♡ while
// logged out goes straight to Sign Up (no popup) and the product is saved to
// the account after login. Any guest list is merged into the account on login.
let serverWish = Array.isArray(window.WISHLIST) ? [...window.WISHLIST] : [];
const getLocalWish = () => { try { return JSON.parse(localStorage.getItem('inaaya_wishlist') || '[]'); } catch { return []; } };
const getWish = () => window.LOGGED_IN ? serverWish : getLocalWish();
async function postWish(body) {
  const r = await fetch('/wishlist/toggle', { method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(body) });
  if (!r.ok) throw new Error('wishlist failed');
  return (await r.json()).wishlist || [];
}
function showToast(msg){var d=document.createElement('div');d.textContent=msg;d.style.cssText='position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#2a0a1e;color:#f6e7c8;padding:12px 22px;border-radius:999px;font-weight:700;z-index:999;box-shadow:0 10px 30px rgba(0,0,0,.3)';document.body.appendChild(d);setTimeout(function(){d.remove()},2200)}
async function toggleWish(id, btn) {
  id = Number(id);
  if (!window.LOGGED_IN) {
    localStorage.setItem('inaaya_pending_wish', String(id));
    location.href = '/auth?tab=reg&next=' + encodeURIComponent(location.pathname + location.search);
    return;
  }
  try {
    serverWish = await postWish({ id });
    renderWishState(); renderWishlist();
    showToast(serverWish.includes(id) ? '♥ Added to Wishlist' : 'Removed from Wishlist');
  } catch { showToast('Please try again'); }
}
async function initWishlist() {
  if (window.LOGGED_IN) {
    const pending = localStorage.getItem('inaaya_pending_wish');
    const local = getLocalWish();
    const merge = [...local, ...(pending ? [Number(pending)] : [])];
    if (merge.length) {
      localStorage.removeItem('inaaya_pending_wish');
      localStorage.removeItem('inaaya_wishlist');
      try { serverWish = await postWish({ merge }); } catch {}
    }
  }
  renderWishState(); renderWishlist();
}
function renderWishState() {
  const wish = getWish();
  const badge = document.getElementById('wishCount');
  if (badge) { badge.textContent = wish.length; }
  document.querySelectorAll('.wish-btn').forEach(b => {
    const m = /toggleWish\((\d+)/.exec(b.getAttribute('onclick') || '');
    if (m) { var on = wish.includes(Number(m[1])); b.classList.toggle('on', on); if (b.textContent.includes('♡') || b.textContent.includes('♥')) b.textContent = b.textContent.replace(/[♡♥]/, on ? '♥' : '♡'); }
  });
}
function renderWishlist() {
  const grid = document.getElementById('wishlistGrid'); if (!grid) return;
  const wish = getWish().map(productById).filter(Boolean);
  document.getElementById('wishlistEmpty').hidden = wish.length > 0;
  grid.innerHTML = wish.map(p => `
    <div class="card">
      <a href="/product/${p.id}">${p.images && p.images.length
        ? `<img class="thumb-img" src="${p.images[0]}" alt="${p.name}" loading="lazy">`
        : `<div class="thumb" style="background:linear-gradient(135deg,${p.c1},${p.c2})"><span>${p.cat}</span></div>`}</a>
      <div class="body"><h3><a href="/product/${p.id}">${p.name}</a></h3>
      <div class="catname">${p.cat}</div>
      <div class="price">৳${p.price}${p.old > p.price ? `<s>৳${p.old}</s>` : ''}</div>
      <button class="add" onclick="addToCart(${p.id})">Add to Cart</button>
      <button class="add ghost-add" onclick="toggleWish(${p.id},this)">Remove from Wishlist</button></div>
    </div>`).join('');
}

// PWA service worker (no install-app button, per owner's instruction)
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
document.querySelectorAll('input[type=password]').forEach(i=>{const b=document.createElement('button');b.type='button';b.textContent='👁';b.style.cssText='margin-left:-44px;position:relative;background:none;border:none;cursor:pointer;font-size:18px;vertical-align:middle';b.onclick=()=>{i.type=i.type==='password'?'text':'password';b.textContent=i.type==='password'?'👁':'🙈'};i.after(b)});

/* Hero slideshow auto-change */
(function(){
  var slides=document.querySelectorAll('#heroSlides .hero-slide');
  var dotsBox=document.getElementById('heroDots');
  if(!slides.length||!dotsBox) return;
  var i=0, timer;
  slides.forEach(function(_,n){
    var b=document.createElement('button');
    b.setAttribute('aria-label','Hero image '+(n+1));
    if(n===0) b.className='on';
    b.onclick=function(){show(n);restart();};
    dotsBox.appendChild(b);
  });
  var dots=dotsBox.children;
  function show(n){
    slides[i].classList.remove('on'); dots[i].classList.remove('on');
    i=n; slides[i].classList.add('on'); dots[i].classList.add('on');
  }
  function restart(){clearInterval(timer);timer=setInterval(function(){show((i+1)%slides.length);},4500);}
  var prev=document.querySelector('.hero-arrow.prev'), next=document.querySelector('.hero-arrow.next');
  if(prev) prev.onclick=function(){show((i-1+slides.length)%slides.length);restart();};
  if(next) next.onclick=function(){show((i+1)%slides.length);restart();};
  restart();
})();
