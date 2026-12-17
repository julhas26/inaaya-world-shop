import { Product, isDemo } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { getDB, saveDB, nextId } from '../config/db.js';
import { WOMEN_CATS, MEN_CATS, KIDS_CATS, BABY_CATS, BEAUTY_CATS, DEPARTMENTS, ALL_CATS } from '../config/catalog.js';

export { WOMEN_CATS, MEN_CATS, KIDS_CATS, BABY_CATS };

const soldCount = () => {
  const m = new Map();
  for (const o of Order.all()) for (const i of o.items || [])
    if (i.productId) m.set(i.productId, (m.get(i.productId) || 0) + (i.qty || 0));
  return m;
};

export function sortProducts(list, sort) {
  const sold = soldCount();
  const arr = [...list];
  if (sort === 'price-low') arr.sort((a, b) => a.price - b.price);
  else if (sort === 'price-high') arr.sort((a, b) => b.price - a.price);
  else if (sort === 'best') arr.sort((a, b) => (sold.get(b.id) || 0) - (sold.get(a.id) || 0) || b.createdAt - a.createdAt);
  else arr.sort((a, b) => b.createdAt - a.createdAt); // newest
  return arr;
}

// Smart search + category/price/size/colour filters, shared by Shop & departments.
export function filterProducts(list, q = {}) {
  let out = list;
  const raw = String(q.q || '').trim().toLowerCase();
  const SYN = { 'শাড়ি':'saree','শাড়ি':'saree','পাঞ্জাবি':'panjabi','হিজাব':'hijab','বোরকা':'abaya borka',
    'বাচ্চা':'kids baby','শিশু':'kids baby','বেবি':'baby','মেয়ে':'women girls','মহিলা':'women',
    'ছেলে':'men boys','পুরুষ':'men','প্যাড':'pad personal care','জামা':'dress clothing','খেলনা':'toys','জুতা':'shoes','ব্যাগ':'bags' };
  const term = SYN[raw] || raw;
  if (term) out = out.filter(p => {
    const hay = [p.name, p.cat, p.sku, p.fabric, p.description, ...(p.colours||[])].join(' ').toLowerCase();
    return term.split(/\s+/).some(w => hay.includes(w));
  });
  if (q.cat) out = out.filter(p => p.cat === q.cat);
  if (q.min) out = out.filter(p => p.price >= Number(q.min));
  if (q.max) out = out.filter(p => p.price <= Number(q.max));
  if (q.size) out = out.filter(p => p.sizes.includes(q.size));
  if (q.colour) out = out.filter(p => p.colours.includes(q.colour));
  if (q.stock === 'in') out = out.filter(p => p.stock === null || p.stock > 0);
  return sortProducts(out, q.sort || 'newest');
}
const filterOptions = (list) => ({
  sizes: [...new Set(['XS','S','M','L','XL','XXL','XXXL', ...list.flatMap(p => p.sizes)])],
  colours: [...new Set(list.flatMap(p => p.colours))].sort(),
  cats: ALL_CATS
});

export const home = (req, res) => {
  const visible = Product.visible();
  const sold = soldCount();
  const byFlag = (flag) => visible.filter(p => p[flag]);
  const newArrivals = sortProducts([...byFlag('isNew'),
    ...visible.filter(p => !p.isNew)], 'newest').slice(0, 8);
  const fashionFirst = ['Saree','Girls Clothing','Boys Clothing','Kurti','Three Piece','Abaya','Panjabi','Baby Clothing','Kids Dress','Dresses'];
  const bestSellers = visible.filter(p => p.bestSeller || sold.get(p.id))
    .sort((a,b) => (sold.get(b.id)||0)-(sold.get(a.id)||0)
      || (fashionFirst.indexOf(a.cat)+1||99)-(fashionFirst.indexOf(b.cat)+1||99)).slice(0, 8);
  const trending = sortProducts(byFlag('trending'), 'newest').slice(0, 8);
  const offers = visible.filter(p => p.old > p.price)
    .sort((a, b) => (b.old - b.price) - (a.old - a.price)).slice(0, 8);
  const reviews = (getDB().reviews || []).slice().reverse().slice(0, 6)
    .map(r => ({ ...r, product: Product.findById(r.productId) }));
  res.render('home', {
    departments: DEPARTMENTS, newArrivals, bestSellers, trending, offers, reviews,
    products: visible, newsletterMsg: req.query.newsletter || ''
  });
};

export const shopPage = (req, res) => {
  const visible = Product.visible();
  res.render('shop', {
    products: filterProducts(visible, req.query), allProducts: visible,
    filters: req.query, options: filterOptions(visible)
  });
};

export const productPage = (req, res) => {
  const product = Product.findById(req.params.id);
  if (!product) return res.redirect('/shop');
  const visible = Product.visible();
  // Related: same category ONLY, serially below the product. Never unrelated.
  const related = visible.filter(p => p.cat === product.cat && p.id !== product.id);
  const reviews = (getDB().reviews || []).filter(r => r.productId === product.id).slice().reverse();
  const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null;
  res.render('product', {
    product, products: visible, related, reviews, avgRating: avg,
    title: product.name + ' — INAAYA WORLD',
    description: product.description || `${product.name} (${product.cat}) — premium family fashion at INAAYA WORLD Bangladesh.`,
    ogImage: product.images[0] || '/images/logo.png',
    jsonLd: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product',
      name: product.name, sku: product.sku, category: product.cat,
      description: product.description || product.name,
      image: product.images,
      offers: { '@type': 'Offer', priceCurrency: 'BDT', price: product.price,
        availability: (product.stock === null || product.stock > 0)
          ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' },
      ...(avg ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: avg, reviewCount: reviews.length } } : {})
    })
  });
};

export const submitReview = (req, res) => {
  const product = Product.findById(req.params.id);
  if (!product || isDemo(product)) return res.redirect('/shop');
  const rating = Math.min(5, Math.max(1, Number(req.body.rating) || 5));
  const text = String(req.body.text || '').trim().slice(0, 1000);
  if (text) {
    const db = getDB(); db.reviews = db.reviews || [];
    db.reviews.push({ id: nextId(db.reviews), productId: product.id,
      name: req.session.user.name, phone: req.session.user.phone, rating, text,
      date: new Date().toLocaleDateString('en-GB'), ts: Date.now() });
    saveDB();
  }
  res.redirect('/product/' + product.id + '#reviews');
};

export const subscribeNewsletter = (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.redirect('/?newsletter=invalid#newsletter');
  const db = getDB(); db.newsletter = db.newsletter || [];
  if (!db.newsletter.some(n => n.email === email)) {
    db.newsletter.push({ id: nextId(db.newsletter), email,
      date: new Date().toLocaleDateString('en-GB'), ts: Date.now() });
    saveDB();
  }
  res.redirect('/?newsletter=ok#newsletter');
};

export const wishlistPage = (req, res) => {
  const visible = Product.visible();
  let accountWishlist = null;
  if (req.session.user) {
    const me = getDB().users.find(u => u.id === req.session.user.id);
    const ids = Array.isArray(me?.wishlist) ? me.wishlist : [];
    accountWishlist = ids.map(id => visible.find(p => p.id === id)).filter(Boolean);
  }
  res.render('wishlist', { products: visible, allProducts: visible, accountWishlist });
};

// Account wishlist: stored on the user record, follows the customer on any device.
export const toggleWishlist = (req, res) => {
  const me = getDB().users.find(u => u.id === req.session.user.id);
  if (!me) return res.status(401).json({ error: 'Please log in first' });
  if (!Array.isArray(me.wishlist)) me.wishlist = [];
  const valid = (id) => { const p = Product.findById(id); return p ? p.id : null; };
  if (Array.isArray(req.body.merge)) {
    for (const raw of req.body.merge) { const id = valid(raw); if (id && !me.wishlist.includes(id)) me.wishlist.push(id); }
  } else {
    const id = valid(req.body.id ?? req.body.productId);
    if (!id) return res.status(404).json({ error: 'Product not found' });
    const adding = !me.wishlist.includes(id);
    me.wishlist = adding ? [...me.wishlist, id] : me.wishlist.filter(x => x !== id);
    if (adding) {
      const prod = Product.findById(id);
      getDB().notifications = getDB().notifications || [];
      getDB().notifications.push({ id: Date.now(), phone: '01729860253', title: '♡ Wishlist Alert',
        message: `${me.name} (${me.phone || me.email}) wishlist-e rekheche: ${prod?.name} ৳${prod?.price}`,
        date: new Date().toLocaleString('en-GB'), read: false, productId: id });
    }
  }
  saveDB();
  if ((req.headers.accept || '').includes('application/json'))
    return res.json({ wishlist: me.wishlist });
  res.redirect(req.headers.referer || '/wishlist');
};

const categoryPage = (title, cats, basePath) => (req, res) => {
  const visible = Product.visible();
  const activeCat = cats.some(c => c[0] === req.query.cat) ? req.query.cat : cats[0][0];
  const inDept = visible.filter(p => p.cat === activeCat);
  res.render('category', {
    title, categories: cats, basePath, activeCat,
    products: filterProducts(inDept, { ...req.query, cat: '' }),
    allProducts: visible, filters: req.query, options: filterOptions(inDept)
  });
};
export const womenPage = categoryPage('Women', WOMEN_CATS, '/women');
export const menPage = categoryPage('Men', MEN_CATS, '/men');
export const kidsPage = categoryPage('Kids', KIDS_CATS, '/kids');
export const babyPage = categoryPage('Baby', BABY_CATS, '/baby');
export const beautyPage = categoryPage('Beauty', BEAUTY_CATS, '/beauty');

export const offersPage=(req,res)=>{const visible=Product.visible().filter(p=>p.old>p.price);res.render('shop',{products:filterProducts(visible,req.query),allProducts:visible,filters:req.query,options:filterOptions(visible),pageTitle:'Offers'});};
