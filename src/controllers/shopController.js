import { Product } from '../models/Product.js';
export const home = (req, res) => { const cat = req.query.cat || ''; const all = Product.all(); res.render('home', { products: cat ? all.filter(p => p.cat === cat) : all, activeCat: cat }); };
export const productPage = (req, res) => {
  const all = Product.all();
  const product = all.find(x => String(x.id) === String(req.params.id));
  if (!product) return res.redirect('/shop');
  const related = all.filter(x => x.cat === product.cat && x.id !== product.id);
  const others = all.filter(x => x.cat !== product.cat);
  res.render('product', { product, products: all, related: [...related, ...others] });
};
export const shopPage = (req, res) => res.render('shop', { products: Product.all() });

export const WOMEN_CATS = [['Hijab','Chiffon, jersey, silk'],['Abaya','Everyday & party'],['Borka','Full coverage'],['Dresses','Maxi, gown, party'],['Saree','Silk, cotton, party'],['Salwar Kameez','3-piece & kurti'],['Tops & Blouse','Casual & formal'],['Skirt & Palazzo','Comfortable fit'],['Nightwear','Soft & cozy'],['Innerwear','Comfort essentials'],['Maternity','Ma der jonno'],['Shoes & Sandal','Heel, flat, sneaker'],['Bags','Handbag & purse'],['Jewellery','Necklace, earring, bangle'],['Watches','Ladies watch'],['Sunglasses','Stylish frame'],['Cosmetics','Makeup & beauty'],['Skincare','Cream, serum, lotion'],['Hair Care','Oil, shampoo, clip'],['Accessories','Pin, cap, belt']];
export const KIDS_CATS = [['Kids Dress','Party & casual'],['Kids Hijab','Choto der hijab'],['Kids Abaya','Modest & cute'],['Baby Clothes','0-24 months'],['Boys Clothing','Shirt, pant, panjabi'],['Girls Clothing','Frock, top, skirt'],['Kids Shoes','Sandal & sneaker'],['Kids Bags','School & party bag'],['Toys','Khelna'],['Baby Care','Lotion, powder, wipes'],['Feeding','Bottle & accessories'],['School Items','Bag, bottle, tiffin']];
const categoryPage = (title, cats, basePath) => (req, res) => {
  const all = Product.all();
  const activeCat = cats.some(c => c[0] === req.query.cat) ? req.query.cat : cats[0][0];
  res.render('category', { title, categories: cats, basePath, activeCat,
    products: all.filter(p => p.cat === activeCat), allProducts: all });
};
export const womenPage = categoryPage('Women', WOMEN_CATS, '/women');
export const kidsPage = categoryPage('Kids', KIDS_CATS, '/kids');
