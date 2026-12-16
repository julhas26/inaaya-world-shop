import { Product, isDemo } from '../models/Product.js';
import { DEPARTMENTS } from '../config/catalog.js';

const base = () => (process.env.BASE_URL || 'https://web-production-ea8ef363.up.railway.app').replace(/\/$/, '');

export const deptProducts = (key) => {
  const dept = DEPARTMENTS.find(d => d.key === key);
  if (!dept) return { dept: null, products: [] };
  const cats = new Set(dept.cats.map(c => c[0]));
  const products = Product.visible().filter(p => cats.has(p.cat) && !isDemo(p));
  return { dept, products };
};

export const apiProducts = (req, res) => {
  const key = String(req.query.dept || '').toLowerCase();
  const { dept, products } = deptProducts(key);
  if (!dept) return res.json({ departments: DEPARTMENTS.map(d => ({ key: d.key, title: d.title, url: base() + d.path })) });
  res.json({
    department: dept.title, url: base() + dept.path,
    delivery: 'Flat ৳150 all over Bangladesh (advance)',
    discountCode: 'INAAYAWORLD26 (5% off website orders)',
    whatsapp: '01729860253',
    products: products.slice(0, 20).map(p => ({
      name: p.name, price: p.price, oldPrice: p.old || null, category: p.cat,
      stock: p.stock, url: base() + '/product/' + p.id
    }))
  });
};

const INTENTS = [
  ['baby', /baby|বেবি|নবজাতক|newborn/i],
  ['kids', /kids|kid|বাচ্চা|শিশু|children|baccha/i],
  ['women', /women|woman|মহিলা|মেয়ে|শাড়ি|saree|abaya|hijab|হিজাব|kurti/i],
  ['men', /men|man|পুরুষ|ছেলে|পাঞ্জাবি|panjabi|shirt/i]
];
export const detectDept = (text) => (INTENTS.find(([, re]) => re.test(text || '')) || [])[0] || null;

export const replyText = (text) => {
  const key = detectDept(text);
  if (!key) {
    if (/sell|product|কি কি|ki ki|collection|কিনতে/i.test(text || '')) {
      return ['আসসালামু আলাইকুম! INAAYA WORLD-এ পাবেন Women, Men, Kids ও Baby collection।',
        'Women: ' + base() + '/women\nMen: ' + base() + '/men\nKids: ' + base() + '/kids\nBaby: ' + base() + '/baby',
        'ওয়েবসাইটে অর্ডারে INAAYAWORLD26 কোডে 5% discount। Delivery flat ৳150 (advance)। WhatsApp: 01729860253'].join('\n\n');
    }
    return null;
  }
  const { dept, products } = deptProducts(key);
  const lines = products.slice(0, 5).map(p => `• ${p.name} — ৳${p.price}\n  ${base()}/product/${p.id}`);
  return [
    `আসসালামু আলাইকুম! আমাদের ${dept.title} collection:`,
    lines.length ? lines.join('\n') : 'নতুন collection শীঘ্রই আসছে!',
    `সব দেখুন: ${base()}${dept.path}`,
    'ওয়েবসাইটে অর্ডারে INAAYAWORLD26 কোডে 5% discount। Delivery flat ৳150 (advance)। WhatsApp: 01729860253'
  ].join('\n\n');
};

// Meta Messenger/Instagram webhook. Needs env: META_VERIFY_TOKEN, META_PAGE_ACCESS_TOKEN.
export const webhookVerify = (req, res) => {
  if (req.query['hub.mode'] === 'subscribe' &&
      req.query['hub.verify_token'] === process.env.META_VERIFY_TOKEN) {
    return res.send(req.query['hub.challenge']);
  }
  res.sendStatus(403);
};

export const webhookReceive = async (req, res) => {
  res.sendStatus(200);
  const token = process.env.META_PAGE_ACCESS_TOKEN;
  if (!token) return;
  for (const entry of req.body.entry || []) {
    for (const ev of entry.messaging || []) {
      const text = ev.message?.text;
      const sender = ev.sender?.id;
      if (!text || !sender || ev.message?.is_echo) continue;
      const reply = replyText(text);
      if (!reply) continue;
      try {
        await fetch('https://graph.facebook.com/v21.0/me/messages?access_token=' + token, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ recipient: { id: sender }, message: { text: reply } })
        });
      } catch {}
    }
  }
};
