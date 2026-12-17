import { Order } from '../models/Order.js';
import { isDemo } from '../models/Product.js';
import { ALL_CATS } from '../config/catalog.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import * as dbTools from '../config/db.js';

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

export const adminLoginPage = (req, res) => res.render('admin-login', { error: null });
export const adminLogin = (req, res) => {
  const pw = String(req.body.password || '');
  const admin = User.findByLogin('01729860253') || User.findByLogin('admin@inaaya.world');
  const envOk = process.env.ADMIN_PASSWORD && pw === process.env.ADMIN_PASSWORD;
  const dbOk = admin && User.checkPassword(admin, pw);
  if (!envOk && !dbOk) return res.render('admin-login', { error: 'Wrong admin password — please try again.' });
  req.session.user = { id: admin?.id || 1, name: 'Admin', phone: '01729860253', email: 'admin@inaaya.world', address: '', role: 'admin' };
  res.redirect('/admin');
};
export const dashboard = (req, res) => {
  const { range = 'all', from = '', to = '' } = req.query;
  const all = Order.all();
  const paid = all.filter(o => o.status === 'Delivered & Paid');
  const sel = all.filter(o => inRange(o, range, from, to));
  res.render('admin', {
    range, from, to, analytics: (()=>{const dv=getDB().settings.dailyVisits||{};const agg={};Object.entries(dv).forEach(([d,r])=>{const dt=new Date(d);const wk=d.slice(0,4)+'-W'+String(Math.ceil(((dt-new Date(dt.getFullYear(),0,1))/86400000+1)/7)).padStart(2,'0');const mo=d.slice(0,7);[['Weekly',wk],['Monthly',mo],['Yearly',d.slice(0,4)]].forEach(([k,key])=>{agg[k]=agg[k]||{};agg[k][key]=agg[k][key]||{visitors:0,views:0};agg[k][key].visitors+=Object.keys(r.visitors||{}).length;agg[k][key].views+=r.views||0;});});const prod={};all.forEach(o=>(o.items||[]).forEach(i=>{prod[i.name]=prod[i.name]||{name:i.name,qty:0,sales:0};prod[i.name].qty+=i.qty;prod[i.name].sales+=i.price*i.qty;}));const months=Object.entries(agg.Monthly||{}).sort();return{weekly:Object.entries(agg.Weekly||{}).sort().reverse(),yearly:Object.entries(agg.Yearly||{}).sort().reverse(),monthly:months.slice().reverse(),bestMonth:months.slice().sort((x,y)=>y[1].visitors-x[1].visitors)[0],lowMonth:months.slice().sort((x,y)=>x[1].visitors-y[1].visitors)[0],topProducts:Object.values(prod).sort((x,y)=>y.qty-x.qty).slice(0,10)};})(), daily: Object.entries(getDB().settings.dailyVisits||{}).sort().reverse().slice(0,31).map(([date,r])=>({date,visitors:Object.keys(r.visitors||{}).length,customers:Object.values(r.visitors||{}).filter(Boolean).length,views:r.views||0,orders:all.filter(o=>o.date===new Date(date+'T00:00:00').toLocaleDateString('en-GB')).length,sales:all.filter(o=>o.date===new Date(date+'T00:00:00').toLocaleDateString('en-GB')).reduce((x,o)=>x+o.total,0)})),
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
    products: Product.all().map(p => ({ ...p, demo: isDemo(p) })),
    allCats: ALL_CATS,
    reviews: (getDB().reviews || []).slice().reverse()
      .map(r => ({ ...r, productName: (Product.findById(r.productId) || {}).name || '(deleted product)' })),
    newsletter: (getDB().newsletter || []).slice().reverse(),
    customers: User.all().filter(u => u.role !== 'admin').map(c => ({ ...c, wishlistNames: (c.wishlist || []).map(id => Product.findById(id)?.name).filter(Boolean) }))
  });
};

export const setStatus = (req, res) => { Order.setStatus(req.params.billNo, req.body.status); res.redirect('/admin'); };
export const deleteOrder = (req, res) => { Order.remove(req.params.billNo); res.redirect('/admin'); };
const listField = (v) => String(v || '').split(/[\n,]/).map(x => x.trim()).filter(Boolean);
// Admin product fields: gallery image URLs (one per line), description, sizes,
// colours, kids ages, fabric, stock, SKU, regular (old) + sale (price) price, flags.
export const productInput = (b) => ({
  name: String(b.name || '').trim(), cat: String(b.cat || 'Fashion').trim(),
  price: Number(b.price) || 0, old: Number(b.old) || Number(b.price) || 0,
  images: listField(b.images), description: String(b.description || '').trim(),
  sizes: listField(b.sizes), colours: listField(b.colours), ages: listField(b.ages),
  fabric: String(b.fabric || '').trim(),
  stock: b.stock === '' || b.stock === undefined ? null : Number(b.stock),
  sku: String(b.sku || '').trim(),
  isNew: b.isNew === 'on', trending: b.trending === 'on', bestSeller: b.bestSeller === 'on'
});
export const addProduct = (req, res) => {
  const data = productInput(req.body);
  if (data.name && data.price) Product.create(data);
  res.redirect('/admin#products');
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
  const p = Product.rawById(req.params.id);
  if (p) {
    const data = productInput(req.body);
    Object.assign(p, data);
    if (req.body.demo !== undefined) p.demo = req.body.demo === 'on';
    saveDB();
  }
  res.redirect('/admin#products');
};
export const deleteReview = (req, res) => {
  const db = getDB();
  db.reviews = (db.reviews || []).filter(r => r.id !== Number(req.params.id));
  saveDB(); res.redirect('/admin#reviews');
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
    notifications: db.notifications, reviews: db.reviews || [],
    newsletter: db.newsletter || [], settings: db.settings });
};

export const deleteCustomer = (req, res) => {
  const { getDB, saveDB } = dbTools;
  const id = Number(req.params.id);
  const db = getDB();
  const c = db.users.find(u => u.id === id);
  if (c && c.role !== 'admin') { db.users = db.users.filter(u => u.id !== id); saveDB(); }
  res.redirect('/admin');
};

export const dailyExcel = (req,res)=>{
  const all=Order.all(); const rows=[['Date','Unique Visitors','Logged-in Customers','Page Views','Orders','Sales BDT']];
  Object.entries(getDB().settings.dailyVisits||{}).sort().forEach(([date,r])=>{const gb=new Date(date+'T00:00:00').toLocaleDateString('en-GB');rows.push([date,Object.keys(r.visitors||{}).length,Object.values(r.visitors||{}).filter(Boolean).length,r.views||0,all.filter(o=>o.date===gb).length,all.filter(o=>o.date===gb).reduce((x,o)=>x+o.total,0)]);});
  res.setHeader('Content-Type','application/vnd.ms-excel');res.setHeader('Content-Disposition','attachment; filename="inaaya-daily-report.xls"');
  res.send('\ufeff'+rows.map(r=>r.join('\t')).join('\n'));
};
export const salesExcel=(req,res)=>{const rows=[['Order ID','Date','Customer','Phone','District','Upazila','Items','Subtotal','Delivery','Discount','Total','Status','Payment']];Order.all().forEach(o=>rows.push([o.billNo,o.date,o.customer,o.phone,o.district||'',o.upazila||'',(o.items||[]).map(i=>i.name+' x'+i.qty).join('; '),o.subtotal,o.delivery,o.discount,o.total,o.status,o.paymentStatus||'']));res.setHeader('Content-Type','application/vnd.ms-excel');res.setHeader('Content-Disposition','attachment; filename="inaaya-sales.xls"');res.send('\ufeff'+rows.map(r=>r.map(c=>String(c??'').replace(/\t/g,' ')).join('\t')).join('\n'));};
