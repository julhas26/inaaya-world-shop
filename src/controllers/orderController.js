import { Product, isDemo } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { getDB, saveDB } from '../config/db.js';

export const checkout = (req, res) => {
  const { items, zone, promo, name, phone, address, paymentMethod, trxId, note, senderNumber } = req.body;
  let cart = [];
  try { cart = JSON.parse(items || '[]'); } catch { cart = []; }
  if (!cart.length) return res.redirect('/shop');
  // Delivery charge is paid in advance by bKash/Nagad Send Money (01729860253):
  // TrxID is required; product price is paid on delivery or in full advance.
  if (!req.body.agree) return res.redirect('/?cart=open&error=terms');
  if (!String(trxId || '').trim()) return res.redirect('/?cart=open&error=trxid');
  const lines = [];
  for (const line of cart) {
    const p = Product.findById(line.id);
    if (!p || isDemo(p)) continue;
    const qty = Math.max(1, Number(line.qty) || 1);
    if (p.stock !== null && p.stock < qty) continue; // out of stock lines never ordered
    const variant = [line.size, line.colour, line.age].filter(Boolean).join(' / ');
    lines.push({ productId: p.id, sku: p.sku, name: p.name, variant,
      size: line.size || '', colour: line.colour || '', age: line.age || '',
      qty, rate: p.price });
    if (p.stock !== null) { const raw = Product.rawById(p.id); raw.stock = p.stock - qty; }
  }
  if (!lines.length) return res.redirect('/shop');
  const subtotal = lines.reduce((s, i) => s + i.qty * i.rate, 0);
  const st = getDB().settings;
  const delivery = Number(zone) === st.deliveryOutside ? st.deliveryOutside : st.deliveryInside;
  const code = String(promo || '').trim().toUpperCase();
  const discount = code === st.promo1Code ? Math.round(subtotal * st.promo1Percent / 100)
                 : code === st.promo2Code ? Math.min(st.promo2Amount, subtotal)
                 : code === (st.promo3Code||'INAAYAWORLD26') ? Math.round(subtotal * (st.promo3Percent||5) / 100) : 0;
  const order = Order.create({
    billNo: 'IW-' + Date.now().toString().slice(-6), // shown to customers as Order ID
    date: new Date().toLocaleDateString('en-GB'), ts: Date.now(),
    customer: name, phone, address, note: String(note||'').trim().slice(0,500),
    items: lines, subtotal, delivery, discount,
    total: subtotal + delivery - discount,
    status: 'Pending',
    paymentMethod: paymentMethod || 'Delivery Charge Advance + Cash on Delivery',
    trxId: String(trxId).trim(), senderNumber: String(senderNumber||'').trim(),
    paymentStatus: 'Payment Pending Verification'
  });
  saveDB();
  res.redirect('/memo/' + order.billNo);
};

export const memo = (req, res) => {
  const order = Order.findByBill(req.params.billNo);
  if (!order) return res.status(404).send('Memo not found');
  res.render('memo', { order });
};

export const trackPage = (req, res) => res.render('track', { order: null, error: null });
export const track = (req, res) => {
  const order = Order.findForTrack(req.body.q || '');
  res.render('track', { order, error: order ? null : 'Order not found. Please check your Order ID / phone number, or call 01729-860253' });
};
