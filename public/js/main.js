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
function toggleCart() { document.getElementById('drawer')?.classList.toggle('open'); }

function requireLoginFor(id, opts) {
  localStorage.setItem('inaaya_pending_product', JSON.stringify({ id, ...opts }));
  var m=document.createElement('div');m.style.cssText='position:fixed;inset:0;background:rgba(42,10,30,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px';
  m.innerHTML='<div style="background:#fff;border-radius:24px;padding:28px;max-width:380px;width:100%;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.3)"><h3 style="margin:0 0 8px">Create your account</h3><p style="color:#666">Sign up to add this product to your cart and order easily.</p><a href="/auth?tab=reg&next='+encodeURIComponent('/?cart=open')+'" style="display:block;background:linear-gradient(135deg,#6d144f,#a34a7d);color:#fff;padding:14px;border-radius:16px;font-weight:800;text-decoration:none;margin:14px 0">Sign Up</a><a href="/auth?tab=login&next='+encodeURIComponent('/?cart=open')+'" style="display:block;border:1px solid #e8d5df;padding:13px;border-radius:16px;font-weight:700;text-decoration:none;color:#3d0a2e">Login</a><button onclick="this.closest(\'div\').parentElement.remove()" style="margin-top:14px;background:none;border:0;color:#888;cursor:pointer">Close</button></div>';
  document.body.appendChild(m);
}
function addLine(id, opts = {}) {
  const qty = Math.max(1, Number(opts.qty) || 1);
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
  document.getElementById('drawer')?.classList.add('open');
  document.querySelector('#drawer input[name="name"]')?.focus();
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

function removeFromCart(i){cart.splice(i,1);saveCart();renderCart();showToast('Removed from Cart')}
function chgQty(index, d) {
  cart[index].qty += d;
  if (cart[index].qty < 1) cart[index].qty = 1;
  saveCart(); renderCart();
}
function renderCart() {
  const count = cart.reduce((s, l) => s + l.qty, 0);
  const badge = document.getElementById('cartCount');
  if (badge) { badge.textContent = count; badge.style.display = count ? "" : "none"; }
  const box = document.getElementById('cartItems'); if (!box) return;
  let sub = 0, html = '';
  cart.forEach((l, i) => {
    const p = productById(l.id); if (!p) return;
    sub += p.price * l.qty;
    const variant = [l.size, l.colour, l.age].filter(Boolean).join(' / ');
    html += `<div class="item">${p.images&&p.images.length?`<img src="${p.images[0]}" style="width:56px;height:56px;object-fit:cover;border-radius:12px">`:`<div style="width:56px;height:56px;border-radius:12px;background:linear-gradient(135deg,${p.c1},${p.c2})"></div>`}<div><b>${p.name}</b>${variant ? `<br><small>${variant}</small>` : ''}<br>৳${p.price} × ${l.qty} = <b>৳${p.price * l.qty}</b></div>
      <div class="qty"><button type="button" onclick="chgQty(${i},-1)">−</button> ${l.qty}
      <button type="button" onclick="chgQty(${i},1)">+</button></div><button type="button" class="remove-item" onclick="removeFromCart(${i})">×</button></div>`;
  });
  box.innerHTML = html || '<p>Cart is empty.</p>';
  const zone = document.getElementById('zone');
  const delivery = zone ? Number(zone.value) : 0;
  const code = (document.getElementById('promo')?.value || '').trim().toUpperCase();
  const st = window.SETTINGS || {};
  let discount = 0;
  if (code && code === st.promo1Code) discount = Math.round(sub * (st.promo1Percent || 0) / 100);
  else if (code && code === st.promo2Code) discount = Math.min(st.promo2Amount || 0, sub);
  else if (code && code === (st.promo3Code || 'INAAYAWORLD26')) discount = Math.round(sub * (st.promo3Percent || 5) / 100);
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('subTotal', '৳' + sub); set('delCharge', '৳' + delivery);
  set('disAmt', '−৳' + discount); var total=sub+delivery-discount; set('grandTotal', '৳' + total);
  var pm=document.getElementById('paymentMethod')?.value||''; var full=pm.startsWith('Online Payment');
  set('payNow','৳'+(full?total:delivery)); set('payLater','৳'+(full?0:total-delivery));
}
function prepareCheckout() {
  if (!cart.length) { alert('Cart is empty'); return false; }
  document.getElementById('itemsField').value = JSON.stringify(cart);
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
  if (badge) { badge.textContent = wish.length; badge.hidden = !wish.length; }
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
