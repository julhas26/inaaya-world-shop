import { Product } from '../models/Product.js';
export const home = (req, res) => res.render('home', { products: Product.all() });
export const productPage = (req, res) => {
  const product = Product.all().find(x => String(x.id) === String(req.params.id));
  if (!product) return res.redirect('/#shop');
  res.render('product', { product, products: Product.all() });
};
