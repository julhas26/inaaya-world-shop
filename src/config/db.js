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
    instagram: 'https://www.instagram.com/inaayaworlds/',
    telegram: 'https://t.me/inaayaworld',
    tiktok: 'https://www.tiktok.com/@user6531658412426',
    deliveryInside: 80, deliveryOutside: 130,
    promo1Code: 'INAAYA10', promo1Percent: 10,
    promo2Code: 'FIRST50', promo2Amount: 50, metaPixelId: '', gaId: ''
  }
});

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
}
let db = seed();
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
