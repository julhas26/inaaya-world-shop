import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';

function inRange(o, range, from, to) {
  const d = new Date(o.ts), now = new Date();
  if (range === 'today') return d.toDateString() === now.toDateString();
  if (range === '7') return now - d <= 7 * 864e5;
  if (range === '30') return now - d <= 30 * 864e5;
  if (range === 'custom') {
    if (from && d < new Date(from)) return false;
    if (to && d > new Date(to + 'T23:59:59')) return false;
  }
  return true;
}

export const dashboard = (req, res) => {
  const { range = 'all', from = '', to = '' } = req.query;
  const all = Order.all();
  const paid = all.filter(o => o.status === 'Delivered & Paid');
  const sel = all.filter(o => inRange(o, range, from, to));
  res.render('admin', {
    range, from, to,
    stats: {
      mainBalance: paid.reduce((s, o) => s + o.total, 0),
      totalSell: all.reduce((s, o) => s + o.total, 0),
      pendingAmt: all.filter(o => o.status !== 'Delivered & Paid').reduce((s, o) => s + o.total, 0),
      totalOrders: all.length,
      rangeSell: sel.reduce((s, o) => s + o.total, 0),
      rangePaid: sel.filter(o => o.status === 'Delivered & Paid').reduce((s, o) => s + o.total, 0),
      rangeCount: sel.length
    },
    orders: sel.slice().reverse(),
    products: Product.all(),
    customers: User.all().filter(u => u.role !== 'admin')
  });
};

export const setStatus = (req, res) => { Order.setStatus(req.params.billNo, req.body.status); res.redirect('/admin'); };
export const deleteOrder = (req, res) => { Order.remove(req.params.billNo); res.redirect('/admin'); };
export const addProduct = (req, res) => {
  const { name, cat, price, old } = req.body;
  if (name && price) Product.create({ name, cat: cat || 'Fashion', price: Number(price), old: Number(old) || Number(price) });
  res.redirect('/admin');
};
export const deleteProduct = (req, res) => { Product.remove(req.params.id); res.redirect('/admin'); };
export const verifyPayment = (req, res) => { Order.verifyPayment(req.params.billNo); res.redirect('/admin'); };

import { getDB, saveDB } from '../config/db.js';
import bcrypt from 'bcryptjs';

export const saveSettings = (req, res) => {
  const st = getDB().settings;
  const fields = ['shopName','tagline','phone','phoneDisplay','address','facebook','youtube',
                  'instagram','tiktok','promo1Code','promo2Code','metaPixelId','gaId'];
  fields.forEach(f => { if (req.body[f] !== undefined) st[f] = req.body[f].trim(); });
  ['deliveryInside','deliveryOutside','promo1Percent','promo2Amount']
    .forEach(f => { if (req.body[f]) st[f] = Number(req.body[f]); });
  saveDB(); res.redirect('/admin#settings');
};

export const editProduct = (req, res) => {
  const p = Product.findById(req.params.id);
  if (p) {
    if (req.body.name) p.name = req.body.name.trim();
    if (req.body.cat) p.cat = req.body.cat.trim();
    if (req.body.price) p.price = Number(req.body.price);
    if (req.body.old) p.old = Number(req.body.old);
    saveDB();
  }
  res.redirect('/admin#products');
};

export const changePassword = (req, res) => {
  const me = User.findById(req.session.user.id);
  if (me && req.body.newPassword && req.body.newPassword.length >= 6) {
    me.passHash = bcrypt.hashSync(req.body.newPassword, 10); saveDB();
  }
  res.redirect('/admin#settings');
};

export const sendNotification = (req, res) => {
  const { phone, title, message, productId } = req.body;
  if (title && message) {
    const db = getDB();
    db.notifications = db.notifications || [];
    db.notifications.push({ id: Date.now(), phone: phone || 'ALL', title: title.trim(),
      message: message.trim(), productId: productId || null, date: new Date().toLocaleDateString('en-GB'), read: false });
    saveDB();
  }
  res.redirect('/admin#notify');
};

export const backup = (req, res) => {
  const db = getDB();
  res.setHeader('Content-Disposition',
    `attachment; filename="inaaya-backup-${new Date().toISOString().slice(0,10)}.json"`);
  res.json({ exportedAt: new Date().toISOString(),
    users: db.users.map(({ passHash, ...u }) => u),
    products: db.products, orders: db.orders,
    notifications: db.notifications, settings: db.settings });
};
