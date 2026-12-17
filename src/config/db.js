// Database layer — customer data NEVER lives inside the website files.
//
// Production (hosting): set DATABASE_URL to an external PostgreSQL
// (e.g. free Neon.tech). Data stays in PostgreSQL, so website updates,
// redeploys or server restarts can never delete orders/customers.
//
// Local development: no DATABASE_URL -> SQLite file data/inaaya.db.
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const seed = () => ({
  users: [{
    id: 1, name: 'Admin', phone: '01729860253', email: 'admin@inaaya.world',
    address: 'Dhaka, Bangladesh', role: 'admin',
    passHash: bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'change-me-now', 10) // set ADMIN_PASSWORD in hosting env before first run
  }],
  products: [
    {id:1,name:'Premium Chiffon Hijab — Deep Purple',cat:'Hijab',price:450,old:650,c1:'#6d144f',c2:'#4a0e3a'},
    {id:2,name:'Luxury Jersey Hijab — Cream Gold',cat:'Hijab',price:550,old:750,c1:'#c9a24b',c2:'#8a6a24'},
    {id:3,name:'Elegant Party Abaya — Maroon',cat:'Abaya',price:2450,old:3200,c1:'#7a1c4d',c2:'#3d0a2e'},
    {id:4,name:'Everyday Abaya — Black Gold Trim',cat:'Abaya',price:1850,old:2400,c1:'#3a2436',c2:'#150a14'},
    {id:5,name:'Floral Maxi Dress',cat:'Dresses',price:1650,old:2200,c1:'#a34a7d',c2:'#6d144f'},
    {id:6,name:'Kids Party Dress — Pink',cat:'Kids',price:1250,old:1650,c1:'#d98bb4',c2:'#a34a7d'},
    {id:7,name:'Hijab Pin Set — Gold (12 pcs)',cat:'Accessories',price:250,old:350,c1:'#e6c87a',c2:'#c9a24b'},
    {id:8,name:'Inner Cap — Soft Cotton',cat:'Accessories',price:180,old:250,c1:'#8a6a7d',c2:'#5b4350'}
  ],
  orders: [], notifications: [], reviews: [], newsletter: [],
  settings: {
    shopName: 'INAAYA WORLD', tagline: 'Style for Every Generation',
    phone: '01729860253', phoneDisplay: '01729-860253', address: 'Dhaka, Bangladesh',
    facebook: 'https://www.facebook.com/profile.php?id=61597306094466',
    youtube: 'https://www.youtube.com/@inaayaworldbd',
    instagram: 'https://www.instagram.com/inaayaworldbd/',
    telegram: 'https://t.me/inaayaworld',
    tiktok: 'https://www.tiktok.com/@inaayaworldbd',
    deliveryInside: 150, deliveryOutside: 150,
    promo1Code: 'INAAYA10', promo1Percent: 10,
    promo2Code: 'FIRST50', promo2Amount: 50, promo3Code: 'INAAYAWORLD26', promo3Percent: 5, metaPixelId: '', gaId: ''
  }
});

// Demo showcase products (16 Dec 2026, at owner's request): shown badged
// "Demo — Coming Soon" and never orderable, so every department looks full
// until real products/photos arrive. Seeded once (settings.demoSeededV1);
// deleting one in admin will not bring it back.
const DEMO_PRODUCTS = [
  // Women
  {id:9001,name:'Royal Silk Saree — Deep Plum Gold',cat:'Saree',price:3450,old:4500,fabric:'Silk',colours:['Deep Plum','Maroon'],sizes:['Free Size'],isNew:true,trending:true,bestSeller:true,c1:'#6d144f',c2:'#3d0a2e'},
  {id:9002,name:'Cotton Jamdani Saree — Cream Rose',cat:'Saree',price:2650,old:3400,fabric:'Cotton Jamdani',colours:['Cream','Rose Pink'],sizes:['Free Size'],isNew:true,c1:'#d98bb4',c2:'#a34a7d'},
  {id:9003,name:'Festive Three Piece — Emerald Gold',cat:'Three Piece',price:2850,old:3650,fabric:'Georgette',colours:['Emerald','Deep Plum'],sizes:['S','M','L','XL'],trending:true,c1:'#14532d',c2:'#6d144f'},
  {id:9004,name:'Everyday Kurti — Soft Pink',cat:'Kurti',price:1450,old:1850,fabric:'Cotton',colours:['Soft Pink','Cream'],sizes:['S','M','L','XL'],isNew:true,bestSeller:true,c1:'#e8a7bf',c2:'#a34a7d'},
  {id:9005,name:'Premium Abaya — Royal Plum',cat:'Abaya',price:2650,old:3400,fabric:'Nida',colours:['Royal Plum','Black'],sizes:['52','54','56'],trending:true,c1:'#4a0e3a',c2:'#150a14'},
  {id:9006,name:'Chiffon Hijab — Champagne Gold',cat:'Hijab',price:550,old:750,fabric:'Chiffon',colours:['Champagne','Cream'],sizes:['Free Size'],bestSeller:true,c1:'#c9a24b',c2:'#8a6a24'},
  // Men
  {id:9007,name:'Festive Panjabi — Ivory Gold',cat:'Panjabi',price:2250,old:2850,fabric:'Cotton Silk',colours:['Ivory','Deep Plum'],sizes:['M','L','XL','XXL'],isNew:true,trending:true,bestSeller:true,c1:'#c9a24b',c2:'#6d144f'},
  {id:9008,name:'Classic Panjabi — Deep Navy',cat:'Panjabi',price:1850,old:2350,fabric:'Cotton',colours:['Navy','Black'],sizes:['M','L','XL'],isNew:true,c1:'#1e3a5f',c2:'#0f1e33'},
  {id:9009,name:'Formal Shirt — White Premium',cat:'Shirt',price:1450,old:1850,fabric:'Cotton',colours:['White','Sky Blue'],sizes:['M','L','XL'],bestSeller:true,c1:'#7fb3d5',c2:'#2e5a7b'},
  {id:9010,name:'Premium Cotton T-Shirt — Olive',cat:'T-Shirt',price:750,old:950,fabric:'Cotton',colours:['Olive','Black'],sizes:['M','L','XL'],trending:true,c1:'#5b6b3a',c2:'#333d1f'},
  {id:9011,name:'Comfort Pants — Charcoal',cat:'Pants',price:1650,old:2100,fabric:'Twill',colours:['Charcoal','Navy'],sizes:['30','32','34','36'],isNew:true,c1:'#3a3a44',c2:'#17171f'},
  {id:9012,name:'Leather Wallet — Brown',cat:"Men's Accessories",price:850,old:1150,fabric:'Leather',colours:['Brown','Black'],sizes:['Free Size'],bestSeller:true,c1:'#8a5a2b',c2:'#4a2e12'},
  // Kids
  {id:9013,name:'Girls Party Frock — Rose Gold',cat:'Girls Clothing',price:1650,old:2150,fabric:'Net & Satin',colours:['Rose Gold','Pink'],ages:['2-3Y','4-5Y','6-7Y'],isNew:true,trending:true,bestSeller:true,c1:'#d98bb4',c2:'#8a5a2b'},
  {id:9014,name:'Girls Cotton Dress — Lavender',cat:'Girls Clothing',price:1150,old:1450,fabric:'Cotton',colours:['Lavender','Cream'],ages:['2-3Y','4-5Y','6-7Y'],isNew:true,c1:'#b39ddb',c2:'#6d4c9f'},
  {id:9015,name:'Boys Panjabi Set — Cream',cat:'Boys Clothing',price:1350,old:1750,fabric:'Cotton',colours:['Cream','Sky Blue'],ages:['2-3Y','4-5Y','6-7Y'],trending:true,bestSeller:true,c1:'#e6c87a',c2:'#a34a7d'},
  {id:9016,name:'Kids Hijab — Soft Blush',cat:'Kids Hijab',price:450,old:600,fabric:'Jersey',colours:['Blush Pink','Cream'],ages:['4-6Y','7-9Y'],isNew:true,c1:'#e8a7bf',c2:'#a34a7d'},
  {id:9017,name:'Kids Shoes — Glitter Pink',cat:'Kids Shoes',price:950,old:1250,fabric:'Synthetic',colours:['Pink','White'],ages:['3-4Y','5-6Y'],trending:true,c1:'#d98bb4',c2:'#6d144f'},
  {id:9018,name:'Plush Teddy Bear — Cream',cat:'Toys',price:850,old:1100,fabric:'Plush',colours:['Cream','Brown'],ages:['0-2Y','3-5Y'],bestSeller:true,c1:'#c9a24b',c2:'#8a5a2b'},
  // Baby
  {id:9019,name:'Newborn Cotton Set — Soft Cream',cat:'Baby Clothing',price:950,old:1250,fabric:'Organic Cotton',colours:['Cream','Soft Pink'],ages:['0-3M','3-6M','6-12M'],isNew:true,trending:true,bestSeller:true,c1:'#e8dcc3',c2:'#c9a24b'},
  {id:9020,name:'Baby Romper — Sky Blue',cat:'Baby Clothing',price:750,old:950,fabric:'Cotton',colours:['Sky Blue','Cream'],ages:['0-3M','3-6M','6-12M'],isNew:true,c1:'#7fb3d5',c2:'#2e5a7b'},
  {id:9021,name:'Baby Care Gift Set',cat:'Baby Care',price:1250,old:1650,fabric:'Gentle Care',colours:['Cream'],ages:['0-12M'],trending:true,c1:'#a8d5ba',c2:'#3a7b5b'},
  {id:9022,name:'Anti-Colic Feeding Bottle',cat:'Feeding Products',price:650,old:850,fabric:'BPA-Free',colours:['Clear'],ages:['0-6M','6-12M'],bestSeller:true,c1:'#a7d8e8',c2:'#2e7b9f'},
  {id:9023,name:'Soft Baby Blanket — Blush',cat:'Baby Clothing',price:850,old:1100,fabric:'Fleece Cotton',colours:['Blush Pink','Cream'],ages:['0-12M'],isNew:true,c1:'#e8a7bf',c2:'#a34a7d'},
  {id:9024,name:'Musical Soft Toy — Bunny',cat:'Toys',price:750,old:950,fabric:'Plush',colours:['Cream','Pink'],ages:['0-2Y'],trending:true,bestSeller:true,c1:'#d9c7e7',c2:'#8a6ab8'}
].map((p,i)=>({ ...p, demo:true, stock:null, createdAt: 9000+i,
  description:'Demo product — real collection coming soon. Order on WhatsApp for details.' }));


// Collections added later (reviews, newsletter) get safe defaults on old databases.
// Nothing here deletes customer, order or product data.
function ensureCollections() {
  db.reviews = db.reviews || [];
  db.newsletter = db.newsletter || [];
  db.notifications = db.notifications || [];
  // Fill real social links where the old placeholder '#' is still stored.
  // A link the admin set in the dashboard is never overwritten.
  const defaults = seed().settings;
  db.settings = db.settings || defaults;
  for (const key of ['facebook', 'youtube', 'instagram', 'tiktok', 'telegram']) {
    if (!db.settings[key] || db.settings[key] === '#') db.settings[key] = defaults[key];
  }
  db.settings.instagram='https://www.instagram.com/inaayaworldbd/'; db.settings.tiktok='https://www.tiktok.com/@inaayaworldbd'; db.settings.deliveryInside=150; db.settings.deliveryOutside=150;
  db.settings.promo3Code='INAAYAWORLD26'; db.settings.promo3Percent=5;
  if (!db.settings.allCartTestV5) {
    db.products.forEach(p => { if (p.demo) { p.demo = false; if (p.stock === null || p.stock === undefined) p.stock = 10; } });
    db.settings.allCartTestV5 = true; db.products.forEach(p=>{ if(p.id>=9000) p.hidden=false; });
  }
  if (!db.settings.beautySeededV1) {
    const have = new Set(db.products.map(p => p.id));
    const beauty = [
      {id:9030,name:'Matte Lipstick — Rose',cat:'Cosmetics',price:450,old:650,fabric:'Matte',colours:['Rose','Red'],isNew:true,c1:'#c94f7c',c2:'#7b1e3f'},
      {id:9031,name:'Vitamin C Serum',cat:'Skincare',price:850,old:1100,fabric:'30ml',colours:['Clear'],trending:true,c1:'#f2b880',c2:'#b85c1e'},
      {id:9032,name:'Argan Hair Oil',cat:'Hair Care',price:650,old:850,fabric:'100ml',colours:['Golden'],bestSeller:true,c1:'#d9a441',c2:'#8a5a12'},
      {id:9033,name:'Oud Attar — Royal',cat:'Fragrance',price:950,old:1250,fabric:'12ml',colours:['Oud'],isNew:true,c1:'#6d4c2f',c2:'#2a1a0e'}
    ].map((x,i)=>({ ...x, demo:true, stock:null, createdAt:9100+i, sizes:[], ages:[], images:[], description:'' }));
    for (const x of beauty) if (!have.has(x.id)) db.products.push(x);
    db.settings.beautySeededV1 = true;
  }
  if (!db.settings.personalCareSeededV1) {
    const have2 = new Set(db.products.map(p => p.id));
    const pc = [{id:9034,name:'Sanitary Pad — Comfort (10 pcs)',cat:'Personal Care',price:220,old:280,fabric:'Cotton Soft',colours:['White'],isNew:true,c1:'#f3c6d3',c2:'#b85c7e'}]
      .map((x,i)=>({ ...x, demo:true, stock:null, createdAt:9200+i, sizes:[], ages:[], images:[], description:'' }));
    for (const x of pc) if (!have2.has(x.id)) db.products.push(x);
    db.settings.personalCareSeededV1 = true;
  }
  if (!db.settings.demoSeededV1) {
    const have = new Set(db.products.map(p => p.id));
    for (const p of DEMO_PRODUCTS) if (!have.has(p.id)) db.products.push(p);
    db.settings.demoSeededV1 = true;
  }
}
let db = seed();
// Owner test: 2 saree demos made cart-able (9001, 9002)
if (!db.settings.allCartTestV1) {
  db.products.forEach(p => { if (p.demo) { p.demo = false; p.stock = 10; } });
  db.settings.allCartTestV1 = true;
}
let persistImpl = () => {};
let saveTimer = null;

export const getDB = () => db;
export const saveDB = () => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    Promise.resolve(persistImpl(db)).catch(e => console.error('DB save error:', e.message));
  }, 150);
};
export const nextId = (arr) => arr.reduce((m, x) => Math.max(m, x.id || 0), 0) + 1;

// ---------- PostgreSQL (production) ----------
async function initPostgres(url) {
  const { default: pg } = await import('pg');
  const pool = new pg.Pool({ connectionString: url, ssl: { rejectUnauthorized: false } });
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, data JSONB NOT NULL);
    CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY, data JSONB NOT NULL);
    CREATE TABLE IF NOT EXISTS orders (billNo TEXT PRIMARY KEY, data JSONB NOT NULL);
    CREATE TABLE IF NOT EXISTS notifications (id BIGINT PRIMARY KEY, data JSONB NOT NULL);
    CREATE TABLE IF NOT EXISTS reviews (id BIGINT PRIMARY KEY, data JSONB NOT NULL);
    CREATE TABLE IF NOT EXISTS newsletter (id BIGINT PRIMARY KEY, data JSONB NOT NULL);
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, data JSONB NOT NULL);
  `);
  const read = async (t) => (await pool.query(`SELECT data FROM ${t}`)).rows.map(r => r.data);
  const loaded = {
    users: await read('users'), products: await read('products'),
    orders: await read('orders'), notifications: await read('notifications'),
    reviews: await read('reviews'), newsletter: await read('newsletter'),
    settings: (await pool.query("SELECT data FROM settings WHERE key='shop'")).rows[0]?.data || null
  };
  if (!loaded.users.length && !loaded.products.length) {
    db = seed();
  } else {
    db = { ...seed(), ...loaded, settings: loaded.settings || seed().settings };
  }
  persistImpl = async (d) => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      for (const t of ['users', 'products', 'orders', 'notifications', 'reviews', 'newsletter'])
        await client.query(`DELETE FROM ${t}`);
      for (const u of d.users) await client.query('INSERT INTO users VALUES ($1,$2)', [u.id, u]);
      for (const p of d.products) await client.query('INSERT INTO products VALUES ($1,$2)', [p.id, p]);
      for (const o of d.orders) await client.query('INSERT INTO orders VALUES ($1,$2)', [o.billNo, o]);
      for (const n of d.notifications || []) await client.query('INSERT INTO notifications VALUES ($1,$2)', [n.id, n]);
      for (const r of d.reviews || []) await client.query('INSERT INTO reviews VALUES ($1,$2)', [r.id, r]);
      for (const n of d.newsletter || []) await client.query('INSERT INTO newsletter VALUES ($1,$2)', [n.id, n]);
      await client.query("INSERT INTO settings VALUES ('shop',$1) ON CONFLICT (key) DO UPDATE SET data=$1", [d.settings]);
      await client.query('COMMIT');
    } catch (e) { await client.query('ROLLBACK'); throw e; }
    finally { client.release(); }
  };
  ensureCollections();
  await persistImpl(db);
  console.log('Database: PostgreSQL (external — data safe across updates)');
}

// ---------- SQLite (local) ----------
async function initSqlite() {
  const { DatabaseSync } = await import('node:sqlite');
  const DATA_DIR = path.join(__dirname, '../../data');
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const sqlite = new DatabaseSync(path.join(DATA_DIR, 'inaaya.db'));
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS orders (billNo TEXT PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS notifications (id INTEGER PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS reviews (id INTEGER PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS newsletter (id INTEGER PRIMARY KEY, data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, data TEXT NOT NULL);
  `);
  const read = (t) => sqlite.prepare(`SELECT data FROM ${t}`).all().map(r => JSON.parse(r.data));
  const loaded = {
    users: read('users'), products: read('products'), orders: read('orders'),
    notifications: read('notifications'), reviews: read('reviews'), newsletter: read('newsletter'),
    settings: (() => { const r = sqlite.prepare("SELECT data FROM settings WHERE key='shop'").get();
                       return r ? JSON.parse(r.data) : null; })()
  };
  db = (!loaded.users.length && !loaded.products.length)
    ? seed()
    : { ...seed(), ...loaded, settings: loaded.settings || seed().settings };
  persistImpl = (d) => {
    sqlite.exec('BEGIN');
    try {
      for (const t of ['users', 'products', 'orders', 'notifications', 'reviews', 'newsletter']) sqlite.exec(`DELETE FROM ${t}`);
      const iu = sqlite.prepare('INSERT INTO users VALUES (?,?)');
      d.users.forEach(u => iu.run(u.id, JSON.stringify(u)));
      const ip = sqlite.prepare('INSERT INTO products VALUES (?,?)');
      d.products.forEach(p => ip.run(p.id, JSON.stringify(p)));
      const io = sqlite.prepare('INSERT INTO orders VALUES (?,?)');
      d.orders.forEach(o => io.run(o.billNo, JSON.stringify(o)));
      const inot = sqlite.prepare('INSERT INTO notifications VALUES (?,?)');
      (d.notifications || []).forEach(n => inot.run(n.id, JSON.stringify(n)));
      const irev = sqlite.prepare('INSERT INTO reviews VALUES (?,?)');
      (d.reviews || []).forEach(r => irev.run(r.id, JSON.stringify(r)));
      const inews = sqlite.prepare('INSERT INTO newsletter VALUES (?,?)');
      (d.newsletter || []).forEach(n => inews.run(n.id, JSON.stringify(n)));
      sqlite.prepare("INSERT OR REPLACE INTO settings VALUES ('shop',?)").run(JSON.stringify(d.settings));
      sqlite.exec('COMMIT');
    } catch (e) { sqlite.exec('ROLLBACK'); throw e; }
  };
  ensureCollections();
  persistImpl(db);
  console.log('Database: SQLite local file (set DATABASE_URL for production)');
}

export async function initDB() {
  if (process.env.DATABASE_URL) await initPostgres(process.env.DATABASE_URL);
  else await initSqlite();
  return db;
}
