// INAAYA WORLD departments & categories (16 Dec 2026 premium family fashion structure).
// New department lists come first; legacy categories stay in the sidebar after them
// so products added under the old category names remain reachable.
export const WOMEN_CATS = [
  ['Borka','Full coverage'],['Abaya','Everyday & party abaya'],['Hijab','Chiffon, jersey & silk'],
  ['Saree','Silk, cotton & party saree'],['Three Piece','Elegant three-piece sets'],
  ['Kurti','Everyday & festive kurti'],["Women's Accessories",'Pins, bags & more'],
  // Legacy categories (existing products may use these)
  ['Borka','Full coverage'],['Dresses','Maxi, gown, party'],
  ['Salwar Kameez','3-piece & kurti'],['Tops & Blouse','Casual & formal'],
  ['Skirt & Palazzo','Comfortable fit'],['Nightwear','Soft & cozy'],
  ['Innerwear','Comfort essentials'],['Maternity','For mothers'],
  ['Shoes & Sandal','Heel, flat, sneaker'],['Bags','Handbag & purse'],
  ['Jewellery','Necklace, earring, bangle'],['Watches','Ladies watch'],
  ['Sunglasses','Stylish frames'],['Cosmetics','Makeup & beauty'],
  ['Skincare','Cream, serum, lotion'],['Hair Care','Oil, shampoo, clips'],
  ['Accessories','Pin, cap, belt']
];
export const MEN_CATS = [
  ['Panjabi','Festive & everyday panjabi'],['Shirt','Formal & casual shirts'],
  ['T-Shirt','Premium cotton tees'],['Pants','Trousers & casual pants'],
  ["Men's Accessories",'Wallet, belt & more']
];
export const KIDS_CATS = [
  ['Girls Clothing','Frock, top & sets'],['Boys Clothing','Shirt, pant, panjabi'],
  ['Baby Clothing','Soft newborn & baby wear'],['Kids Hijab','Gentle hijab for girls'],
  ['Kids Abaya','Modest & cute'],['Kids Shoes','Sandal & sneaker'],
  ['Kids Bags','School & party bags'],['Toys','Play & learn'],
  ['Baby Care','Lotion, powder, wipes'],['Feeding Products','Bottles & accessories'],
  ['School Items','Bag, bottle, tiffin'],
  // Legacy categories
  ['Kids Dress','Party & casual'],['Baby Clothes','0-24 months'],['Feeding','Bottles & accessories']
];
export const BABY_CATS = [
  ['Baby Clothing','Soft newborn & baby wear'],['Baby Care','Lotion, powder, wipes'],
  ['Feeding Products','Bottles & accessories'],['Toys','Soft & safe toys'],
  ['Baby Clothes','0-24 months'],['Feeding','Bottles & accessories']
];
export const BEAUTY_CATS = [
  ['Cosmetics','Makeup & beauty'],['Skincare','Cream, serum, lotion'],
  ['Hair Care','Oil, shampoo, clips'],['Fragrance','Perfume & attar'],['Personal Care','Sanitary pad & hygiene']
];
export const DEPARTMENTS = [
  { key: 'women', title: 'Women', path: '/women', cats: WOMEN_CATS, blurb: 'Saree, three piece, kurti, abaya & hijab' },
  { key: 'men', title: 'Men', path: '/men', cats: MEN_CATS, blurb: 'Panjabi, shirts & everyday essentials' },
  { key: 'kids', title: 'Kids', path: '/kids', cats: KIDS_CATS, blurb: 'Clothing, shoes, toys & school items' },
  { key: 'baby', title: 'Baby', path: '/baby', cats: BABY_CATS, blurb: 'Baby clothing, care & feeding' },
  { key: 'beauty', title: 'Beauty', path: '/beauty', cats: BEAUTY_CATS, blurb: 'Cosmetics, skincare, hair care & fragrance' }
];
export const ALL_CATS = [...new Set(DEPARTMENTS.flatMap(d => d.cats.map(c => c[0])))];
