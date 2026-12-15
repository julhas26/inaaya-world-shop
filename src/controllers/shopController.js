import { Product } from '../models/Product.js';
export const home = (req, res) => res.render('home', { products: Product.all() });
