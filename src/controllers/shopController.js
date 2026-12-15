import { Product } from '../models/Product.js';
export const home = (req, res) => { const cat = req.query.cat || ''; const all = Product.all(); res.render('home', { products: cat ? all.filter(p => p.cat === cat) : all, activeCat: cat }); };
export const productPage = (req, res) => {
  const product = Product.all().find(x => String(x.id) === String(req.params.id));
  if (!product) return res.redirect('/#shop');
  res.render('product', { product, products: Product.all() });
};
