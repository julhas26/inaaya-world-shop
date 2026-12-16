import { getDB, saveDB, nextId } from '../config/db.js';

// Original 8 sample products (ids 1-8) are placeholders, not the real catalog:
// they are hidden from the storefront like demo products, never deleted.
const SAMPLE_NAMES = new Set([
  'Premium Chiffon Hijab — Deep Purple','Luxury Jersey Hijab — Cream Gold',
  'Elegant Party Abaya — Maroon','Everyday Abaya — Black Gold Trim',
  'Floral Maxi Dress','Kids Party Dress — Pink',
  'Hijab Pin Set — Gold (12 pcs)','Inner Cap — Soft Cotton'
]);
export const isDemo = (p) => !!p.demo || (p.id <= 8 && SAMPLE_NAMES.has(p.name));

const list = (v) => Array.isArray(v) ? v.filter(Boolean)
  : String(v || '').split(/[\n,]/).map(s => s.trim()).filter(Boolean);

// Fill in premium product fields with safe defaults; never drops existing data.
export const normalize = (p) => ({
  ...p,
  images: list(p.images),
  sizes: list(p.sizes), colours: list(p.colours ?? p.colors), ages: list(p.ages),
  description: p.description || '', fabric: p.fabric || '',
  stock: (p.stock === null || p.stock === undefined || p.stock === '') ? null : Number(p.stock),
  sku: p.sku || ('IW-' + String(p.id).padStart(4, '0')),
  isNew: !!p.isNew, trending: !!p.trending, bestSeller: !!p.bestSeller, demo: isDemo(p),
  createdAt: p.createdAt || p.id
});
export const inStock = (p) => normalize(p).stock === null || normalize(p).stock > 0;

export const Product = {
  all() { return getDB().products.map(normalize); },
  // Storefront: demo products shown (badged Demo, not orderable) so the shop
  // looks full until real products arrive; real products come first.
  visible() { return this.all().filter(p => !p.hidden).sort((a, b) => (a.demo === b.demo ? 0 : a.demo ? 1 : -1)); },
  findById(id) { const p = getDB().products.find(p => p.id === Number(id)); return p ? normalize(p) : null; },
  rawById(id) { return getDB().products.find(p => p.id === Number(id)); },
  create(data) {
    const id = nextId(getDB().products);
    const p = normalize({ id, c1: '#6d144f', c2: '#3d0a2e', createdAt: Date.now(),
      sku: data.sku || ('IW-' + String(id).padStart(4, '0')), ...data });
    getDB().products.push(p); saveDB(); return p;
  },
  remove(id) {
    const db = getDB();
    db.products = db.products.filter(p => p.id !== Number(id)); saveDB();
  }
};
