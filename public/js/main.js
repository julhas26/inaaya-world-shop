// Animations: AOS scroll reveal + GSAP hero
if (window.AOS) AOS.init({ duration: 750, once: true, easing: 'ease-out-cubic' });
if (window.gsap) {
  gsap.from('.gs-reveal', { y: 44, opacity: 0, duration: 1, stagger: 0.16, ease: 'power3.out' });
  gsap.to('.gs-float', { y: -12, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
}

// Cart
let cart = JSON.parse(localStorage.getItem('inaaya_cart') || '{}');
function saveCart(){ localStorage.setItem('inaaya_cart', JSON.stringify(cart)); }
function toggleCart(){ document.getElementById('drawer')?.classList.toggle('open'); }
function addToCart(id){
  if (!window.LOGGED_IN) {
    localStorage.setItem('inaaya_pending_product', id);
    location.href = '/auth?tab=reg&next=' + encodeURIComponent('/?cart=open');
    return;
  }
  cart[id] = (cart[id] || 0) + 1; saveCart(); renderCart();
  document.getElementById('drawer').classList.add('open');
}
function chgQty(id, d){ cart[id] += d; if (cart[id] <= 0) delete cart[id]; saveCart(); renderCart(); }
function renderCart(){
  const box = document.getElementById('cartItems'); if (!box) return;
  let count = 0, sub = 0, html = '';
  for (const id in cart) {
    const p = window.PRODUCTS.find(x => x.id == id), q = cart[id];
    count += q; sub += p.price * q;
    html += `<div class="item"><div><b>${p.name}</b><br>৳${p.price} × ${q} = <b>৳${p.price*q}</b></div>
      <div class="qty"><button type="button" onclick="chgQty(${id},-1)">−</button> ${q}
      <button type="button" onclick="chgQty(${id},1)">+</button></div></div>`;
  }
  box.innerHTML = html || '<p>Cart is empty.</p>';
  const delivery = +document.getElementById('zone').value;
  const code = document.getElementById('promo').value.trim().toUpperCase();
  let discount = 0;
  const st = window.SETTINGS || {};
  if (code && code === st.promo1Code) discount = Math.round(sub * (st.promo1Percent || 0) / 100);
  else if (code && code === st.promo2Code) discount = Math.min(st.promo2Amount || 0, sub);
  document.getElementById('cartCount').textContent = count;
  document.getElementById('subTotal').textContent = '৳' + sub;
  document.getElementById('delCharge').textContent = '৳' + delivery;
  document.getElementById('disAmt').textContent = '−৳' + discount;
  document.getElementById('grandTotal').textContent = '৳' + (sub + delivery - discount);
}
function prepareCheckout(){
  const items = Object.keys(cart).map(id => ({ id: Number(id), qty: cart[id] }));
  if (!items.length) { alert('Cart is empty'); return false; }
  document.getElementById('itemsField').value = JSON.stringify(items);
  return true;
}
if (document.getElementById('cartItems')) {
  const pending = localStorage.getItem('inaaya_pending_product');
  if (window.LOGGED_IN && pending) {
    localStorage.removeItem('inaaya_pending_product');
    cart[pending] = (cart[pending] || 0) + 1; saveCart();
  }
  renderCart();
  if (new URLSearchParams(location.search).get('cart') === 'open' && Object.keys(cart).length)
    document.getElementById('drawer').classList.add('open');
}

// PWA: service worker + install button
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(()=>{});
let deferredInstall = null;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); deferredInstall = e;
  const b = document.createElement('button');
  b.textContent = '📱 Install INAAYA WORLD App';
  b.style.cssText = 'position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:999;background:#2a0a1e;color:#e6c87a;border:1px solid #c9a24b;padding:12px 22px;border-radius:30px;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,.3)';
  b.onclick = async () => { b.remove(); deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; };
  document.body.appendChild(b);
});
