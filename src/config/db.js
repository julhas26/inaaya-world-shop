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
  orders: [], notifications: [],
  settings: {
    shopName: 'INAAYA WORLD', tagline: 'Style for Every Generation',
    phone: '01729860253', phoneDisplay: '01729-860253', address: 'Dhaka, Bangladesh',
    facebook: '#', youtube: '#', instagram: '#', tiktok: '#',
    deliveryInside: 80, deliveryOutside: 130,
    promo1Code: 'INAAYA10', promo1Percent: 10,
    promo2Code: 'FIRST50', promo2Amount: 50, metaPixelId: '', gaId: ''
  }
});

const demoProducts = () => [
    {id:100,name:'Premium Chiffon Hijab (Demo)',cat:'Hijab',price:1750,old:2450,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:101,name:'Luxury Jersey Hijab (Demo)',cat:'Hijab',price:1787,old:2500,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:102,name:'Silk Satin Hijab (Demo)',cat:'Hijab',price:1824,old:2550,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:103,name:'Cotton Everyday Hijab (Demo)',cat:'Hijab',price:1861,old:2610,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:104,name:'Elegant Party Abaya (Demo)',cat:'Abaya',price:1898,old:2660,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:105,name:'Everyday Abaya (Demo)',cat:'Abaya',price:1935,old:2710,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:106,name:'Embroidered Abaya (Demo)',cat:'Abaya',price:1972,old:2760,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:107,name:'Open Front Abaya (Demo)',cat:'Abaya',price:2009,old:2810,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:108,name:'Classic Black Borka (Demo)',cat:'Borka',price:2046,old:2860,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:109,name:'Dubai Style Borka (Demo)',cat:'Borka',price:2083,old:2920,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:110,name:'Stone Work Borka (Demo)',cat:'Borka',price:2120,old:2970,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:111,name:'Simple Daily Borka (Demo)',cat:'Borka',price:2157,old:3020,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:112,name:'Floral Maxi Dress (Demo)',cat:'Dresses',price:2194,old:3070,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:113,name:'Party Gown Dress (Demo)',cat:'Dresses',price:2231,old:3120,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:114,name:'Casual Long Dress (Demo)',cat:'Dresses',price:2268,old:3180,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:115,name:'Eid Special Dress (Demo)',cat:'Dresses',price:2305,old:3230,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:116,name:'Silk Saree (Demo)',cat:'Saree',price:2342,old:3280,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:117,name:'Cotton Saree (Demo)',cat:'Saree',price:2379,old:3330,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:118,name:'Party Georgette Saree (Demo)',cat:'Saree',price:2416,old:3380,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:119,name:'Half Silk Saree (Demo)',cat:'Saree',price:253,old:350,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:120,name:'3-Piece Salwar Kameez (Demo)',cat:'Salwar Kameez',price:290,old:410,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:121,name:'Cotton Kurti (Demo)',cat:'Salwar Kameez',price:327,old:460,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:122,name:'Party Kameez Set (Demo)',cat:'Salwar Kameez',price:364,old:510,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:123,name:'Embroidered Kurti (Demo)',cat:'Salwar Kameez',price:401,old:560,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:124,name:'Casual Top (Demo)',cat:'Tops & Blouse',price:438,old:610,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:125,name:'Formal Blouse (Demo)',cat:'Tops & Blouse',price:475,old:660,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:126,name:'Long Tunic Top (Demo)',cat:'Tops & Blouse',price:512,old:720,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:127,name:'Printed Top (Demo)',cat:'Tops & Blouse',price:549,old:770,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:128,name:'Long Skirt (Demo)',cat:'Skirt & Palazzo',price:586,old:820,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:129,name:'Palazzo Pant (Demo)',cat:'Skirt & Palazzo',price:623,old:870,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:130,name:'Pleated Skirt (Demo)',cat:'Skirt & Palazzo',price:660,old:920,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:131,name:'Wide Leg Palazzo (Demo)',cat:'Skirt & Palazzo',price:697,old:980,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:132,name:'Cotton Night Dress (Demo)',cat:'Nightwear',price:734,old:1030,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:133,name:'Satin Nightwear Set (Demo)',cat:'Nightwear',price:771,old:1080,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:134,name:'Soft Pajama Set (Demo)',cat:'Nightwear',price:808,old:1130,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:135,name:'Long Nighty (Demo)',cat:'Nightwear',price:845,old:1180,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:136,name:'Comfort Inner Set (Demo)',cat:'Innerwear',price:882,old:1230,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:137,name:'Cotton Inner (Demo)',cat:'Innerwear',price:919,old:1290,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:138,name:'Seamless Inner (Demo)',cat:'Innerwear',price:956,old:1340,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:139,name:'Daily Comfort Pack (Demo)',cat:'Innerwear',price:993,old:1390,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:140,name:'Maternity Dress (Demo)',cat:'Maternity',price:1030,old:1440,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:141,name:'Maternity Top (Demo)',cat:'Maternity',price:1067,old:1490,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:142,name:'Nursing Friendly Dress (Demo)',cat:'Maternity',price:1104,old:1550,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:143,name:'Comfort Maternity Set (Demo)',cat:'Maternity',price:1141,old:1600,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:144,name:'Ladies Heel Sandal (Demo)',cat:'Shoes & Sandal',price:1178,old:1650,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:145,name:'Flat Sandal (Demo)',cat:'Shoes & Sandal',price:1215,old:1700,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:146,name:'Casual Sneaker (Demo)',cat:'Shoes & Sandal',price:1252,old:1750,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:147,name:'Party Shoe (Demo)',cat:'Shoes & Sandal',price:1289,old:1800,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:148,name:'Luxury Handbag (Demo)',cat:'Bags',price:1326,old:1860,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:149,name:'Shoulder Bag (Demo)',cat:'Bags',price:1363,old:1910,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:150,name:'Clutch Purse (Demo)',cat:'Bags',price:1400,old:1960,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:151,name:'Tote Bag (Demo)',cat:'Bags',price:1437,old:2010,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:152,name:'Gold Plated Necklace (Demo)',cat:'Jewellery',price:1474,old:2060,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:153,name:'Jhumka Earring (Demo)',cat:'Jewellery',price:1511,old:2120,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:154,name:'Bangle Set (Demo)',cat:'Jewellery',price:1548,old:2170,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:155,name:'Pearl Jewellery Set (Demo)',cat:'Jewellery',price:1585,old:2220,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:156,name:'Ladies Fashion Watch (Demo)',cat:'Watches',price:1622,old:2270,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:157,name:'Gold Tone Watch (Demo)',cat:'Watches',price:1659,old:2320,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:158,name:'Leather Strap Watch (Demo)',cat:'Watches',price:1696,old:2370,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:159,name:'Stone Watch (Demo)',cat:'Watches',price:1733,old:2430,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:160,name:'Stylish Sunglass (Demo)',cat:'Sunglasses',price:1770,old:2480,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:161,name:'Cat Eye Sunglass (Demo)',cat:'Sunglasses',price:1807,old:2530,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:162,name:'Classic Black Sunglass (Demo)',cat:'Sunglasses',price:1844,old:2580,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:163,name:'Gradient Sunglass (Demo)',cat:'Sunglasses',price:1881,old:2630,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:164,name:'Matte Lipstick (Demo)',cat:'Cosmetics',price:1918,old:2690,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:165,name:'Foundation (Demo)',cat:'Cosmetics',price:1955,old:2740,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:166,name:'Makeup Brush Set (Demo)',cat:'Cosmetics',price:1992,old:2790,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:167,name:'Compact Powder (Demo)',cat:'Cosmetics',price:2029,old:2840,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:168,name:'Face Wash (Demo)',cat:'Skincare',price:2066,old:2890,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:169,name:'Moisturizing Cream (Demo)',cat:'Skincare',price:2103,old:2940,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:170,name:'Vitamin C Serum (Demo)',cat:'Skincare',price:2140,old:3000,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:171,name:'Sunscreen Lotion (Demo)',cat:'Skincare',price:2177,old:3050,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:172,name:'Hair Oil (Demo)',cat:'Hair Care',price:2214,old:3100,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:173,name:'Herbal Shampoo (Demo)',cat:'Hair Care',price:2251,old:3150,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:174,name:'Hair Clip Set (Demo)',cat:'Hair Care',price:2288,old:3200,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:175,name:'Conditioner (Demo)',cat:'Hair Care',price:2325,old:3260,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:176,name:'Hijab Pin Set (Demo)',cat:'Accessories',price:2362,old:3310,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:177,name:'Inner Cap (Demo)',cat:'Accessories',price:2399,old:3360,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:178,name:'Hair Band Set (Demo)',cat:'Accessories',price:2436,old:3410,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:179,name:'Fashion Belt (Demo)',cat:'Accessories',price:273,old:380,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:180,name:'Kids Party Dress (Demo)',cat:'Kids Dress',price:310,old:430,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:181,name:'Kids Frock (Demo)',cat:'Kids Dress',price:347,old:490,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:182,name:'Kids Eid Dress (Demo)',cat:'Kids Dress',price:384,old:540,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:183,name:'Kids Casual Dress (Demo)',cat:'Kids Dress',price:421,old:590,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:184,name:'Kids Chiffon Hijab (Demo)',cat:'Kids Hijab',price:458,old:640,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:185,name:'Kids Jersey Hijab (Demo)',cat:'Kids Hijab',price:495,old:690,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:186,name:'Kids Instant Hijab (Demo)',cat:'Kids Hijab',price:532,old:740,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:187,name:'Kids Bow Hijab (Demo)',cat:'Kids Hijab',price:569,old:800,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:188,name:'Kids Party Abaya (Demo)',cat:'Kids Abaya',price:606,old:850,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:189,name:'Kids Everyday Abaya (Demo)',cat:'Kids Abaya',price:643,old:900,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:190,name:'Kids Embroidered Abaya (Demo)',cat:'Kids Abaya',price:680,old:950,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:191,name:'Kids Open Abaya (Demo)',cat:'Kids Abaya',price:717,old:1000,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:192,name:'Baby Romper Set (Demo)',cat:'Baby Clothes',price:754,old:1060,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:193,name:'Newborn Dress Set (Demo)',cat:'Baby Clothes',price:791,old:1110,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:194,name:'Baby Cotton Set (Demo)',cat:'Baby Clothes',price:828,old:1160,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:195,name:'Baby Winter Set (Demo)',cat:'Baby Clothes',price:865,old:1210,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:196,name:'Boys Shirt (Demo)',cat:'Boys Clothing',price:902,old:1260,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:197,name:'Boys Panjabi (Demo)',cat:'Boys Clothing',price:939,old:1310,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:198,name:'Boys Pant Set (Demo)',cat:'Boys Clothing',price:976,old:1370,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:199,name:'Boys T-Shirt Set (Demo)',cat:'Boys Clothing',price:1013,old:1420,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:200,name:'Girls Frock (Demo)',cat:'Girls Clothing',price:1050,old:1470,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:201,name:'Girls Top Skirt Set (Demo)',cat:'Girls Clothing',price:1087,old:1520,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:202,name:'Girls Kurti (Demo)',cat:'Girls Clothing',price:1124,old:1570,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:203,name:'Girls Party Set (Demo)',cat:'Girls Clothing',price:1161,old:1630,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:204,name:'Kids Sandal (Demo)',cat:'Kids Shoes',price:1198,old:1680,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:205,name:'Kids Sneaker (Demo)',cat:'Kids Shoes',price:1235,old:1730,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:206,name:'Kids Party Shoe (Demo)',cat:'Kids Shoes',price:1272,old:1780,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:207,name:'Baby Soft Shoe (Demo)',cat:'Kids Shoes',price:1309,old:1830,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:208,name:'Kids School Bag (Demo)',cat:'Kids Bags',price:1346,old:1880,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:209,name:'Kids Party Bag (Demo)',cat:'Kids Bags',price:1383,old:1940,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:210,name:'Cartoon Backpack (Demo)',cat:'Kids Bags',price:1420,old:1990,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:211,name:'Kids Mini Bag (Demo)',cat:'Kids Bags',price:1457,old:2040,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:212,name:'Soft Teddy Bear (Demo)',cat:'Toys',price:1494,old:2090,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:213,name:'Educational Toy (Demo)',cat:'Toys',price:1531,old:2140,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:214,name:'Toy Car Set (Demo)',cat:'Toys',price:1568,old:2200,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:215,name:'Doll Set (Demo)',cat:'Toys',price:1605,old:2250,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:216,name:'Baby Lotion (Demo)',cat:'Baby Care',price:1642,old:2300,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:217,name:'Baby Powder (Demo)',cat:'Baby Care',price:1679,old:2350,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:218,name:'Baby Wipes Pack (Demo)',cat:'Baby Care',price:1716,old:2400,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:219,name:'Baby Shampoo (Demo)',cat:'Baby Care',price:1753,old:2450,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:220,name:'Baby Feeding Bottle (Demo)',cat:'Feeding',price:1790,old:2510,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:221,name:'Sippy Cup (Demo)',cat:'Feeding',price:1827,old:2560,c1:'#8a6a7d',c2:'#5b4350',demo:true},
    {id:222,name:'Feeding Bowl Set (Demo)',cat:'Feeding',price:1864,old:2610,c1:'#6d144f',c2:'#4a0e3a',demo:true},
    {id:223,name:'Bottle Cleaner (Demo)',cat:'Feeding',price:1901,old:2660,c1:'#c9a24b',c2:'#8a6a24',demo:true},
    {id:224,name:'School Bag (Demo)',cat:'School Items',price:1938,old:2710,c1:'#a34a7d',c2:'#6d144f',demo:true},
    {id:225,name:'Water Bottle (Demo)',cat:'School Items',price:1975,old:2760,c1:'#d98bb4',c2:'#a34a7d',demo:true},
    {id:226,name:'Tiffin Box (Demo)',cat:'School Items',price:2012,old:2820,c1:'#7a1c4d',c2:'#3d0a2e',demo:true},
    {id:227,name:'Pencil Box Set (Demo)',cat:'School Items',price:2049,old:2870,c1:'#8a6a7d',c2:'#5b4350',demo:true},
];

// Demo products: prottek Women/Kids category te 4 ta kore demo item thakbe.
// Admin chaile dashboard theke delete/edit korte parbe; delete kora demo abar asbe na
// (settings.demoSeeded flag diye ekbar-i boshe).
function ensureDemoProducts() {
  if (db.settings && db.settings.demoSeeded) return;
  const names = new Set(db.products.map(p => p.name));
  for (const p of demoProducts()) if (!names.has(p.name)) db.products.push(p);
  db.settings = db.settings || {};
  db.settings.demoSeeded = true;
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
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, data JSONB NOT NULL);
  `);
  const read = async (t) => (await pool.query(`SELECT data FROM ${t}`)).rows.map(r => r.data);
  const loaded = {
    users: await read('users'), products: await read('products'),
    orders: await read('orders'), notifications: await read('notifications'),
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
      for (const t of ['users', 'products', 'orders', 'notifications'])
        await client.query(`DELETE FROM ${t}`);
      for (const u of d.users) await client.query('INSERT INTO users VALUES ($1,$2)', [u.id, u]);
      for (const p of d.products) await client.query('INSERT INTO products VALUES ($1,$2)', [p.id, p]);
      for (const o of d.orders) await client.query('INSERT INTO orders VALUES ($1,$2)', [o.billNo, o]);
      for (const n of d.notifications || []) await client.query('INSERT INTO notifications VALUES ($1,$2)', [n.id, n]);
      await client.query("INSERT INTO settings VALUES ('shop',$1) ON CONFLICT (key) DO UPDATE SET data=$1", [d.settings]);
      await client.query('COMMIT');
    } catch (e) { await client.query('ROLLBACK'); throw e; }
    finally { client.release(); }
  };
  ensureDemoProducts();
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
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, data TEXT NOT NULL);
  `);
  const read = (t) => sqlite.prepare(`SELECT data FROM ${t}`).all().map(r => JSON.parse(r.data));
  const loaded = {
    users: read('users'), products: read('products'), orders: read('orders'),
    notifications: read('notifications'),
    settings: (() => { const r = sqlite.prepare("SELECT data FROM settings WHERE key='shop'").get();
                       return r ? JSON.parse(r.data) : null; })()
  };
  db = (!loaded.users.length && !loaded.products.length)
    ? seed()
    : { ...seed(), ...loaded, settings: loaded.settings || seed().settings };
  persistImpl = (d) => {
    sqlite.exec('BEGIN');
    try {
      for (const t of ['users', 'products', 'orders', 'notifications']) sqlite.exec(`DELETE FROM ${t}`);
      const iu = sqlite.prepare('INSERT INTO users VALUES (?,?)');
      d.users.forEach(u => iu.run(u.id, JSON.stringify(u)));
      const ip = sqlite.prepare('INSERT INTO products VALUES (?,?)');
      d.products.forEach(p => ip.run(p.id, JSON.stringify(p)));
      const io = sqlite.prepare('INSERT INTO orders VALUES (?,?)');
      d.orders.forEach(o => io.run(o.billNo, JSON.stringify(o)));
      const inot = sqlite.prepare('INSERT INTO notifications VALUES (?,?)');
      (d.notifications || []).forEach(n => inot.run(n.id, JSON.stringify(n)));
      sqlite.prepare("INSERT OR REPLACE INTO settings VALUES ('shop',?)").run(JSON.stringify(d.settings));
      sqlite.exec('COMMIT');
    } catch (e) { sqlite.exec('ROLLBACK'); throw e; }
  };
  ensureDemoProducts();
  persistImpl(db);
  console.log('Database: SQLite local file (set DATABASE_URL for production)');
}

export async function initDB() {
  if (process.env.DATABASE_URL) await initPostgres(process.env.DATABASE_URL);
  else await initSqlite();
  return db;
}
