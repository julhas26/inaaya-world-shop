import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';

import { getDB } from '../config/db.js';

export const checkout = (req, res) => {
  const { items, zone, promo, name, phone, address, paymentMethod, trxId } = req.body;
  const cart = JSON.parse(items || '[]');
  if (!cart.length) return res.redirect('/');
  const lines = cart.map(({ id, qty }) => {
    const p = Product.findById(id);
    return p ? { name: p.name, qty: Number(qty), rate: p.price } : null;
  }).filter(Boolean);
  const subtotal = lines.reduce((s, i) => s + i.qty * i.rate, 0);
  const st = getDB().settings;
  const delivery = Number(zone) === st.deliveryOutside ? st.deliveryOutside : st.deliveryInside;
  const code = String(promo || '').trim().toUpperCase();
  const discount = code === st.promo1Code ? Math.round(subtotal * st.promo1Percent / 100)
                 : code === st.promo2Code ? Math.min(st.promo2Amount, subtotal) : 0;
  const order = Order.create({
    billNo: 'IW-' + Date.now().toString().slice(-6),
    date: new Date().toLocaleDateString('en-GB'), ts: Date.now(),
    customer: name, phone, address,
    items: lines, subtotal, delivery, discount,
    total: subtotal + delivery - discount,
    status: 'Pending',
    paymentMethod: paymentMethod || 'Cash on Delivery',
    trxId: (trxId || '').trim(),
    paymentStatus: (paymentMethod && paymentMethod !== 'Cash on Delivery')
      ? 'Payment Pending Verification' : 'Cash on Delivery'
  });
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
  res.render('track', { order, error: order ? null : 'Order not found. Bill No. / Phone check koro, ba call koro 01729-860253' });
};
