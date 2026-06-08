/**
 * Fix / update product images in the database.
 * Run with: node scripts/fix-images.js
 *
 * Updates existing products (matched by name) without
 * dropping the collection or affecting cart / order data.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const Product = require('../src/models/Product');

const BASE = 'https://images.pexels.com/photos';
const SIZE = '?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop';

const IMAGE_FIXES = {
  'Wireless Ergonomic Mouse':               `${BASE}/13870516/pexels-photo-13870516.jpeg${SIZE}`,
  'RGB Mechanical Keyboard':                `${BASE}/11530740/pexels-photo-11530740.jpeg${SIZE}`,
  '7-in-1 USB-C Hub':                       `${BASE}/4195406/pexels-photo-4195406.jpeg${SIZE}`,
  'Active Noise-Cancelling Headphones':     `${BASE}/18254084/pexels-photo-18254084.jpeg${SIZE}`,
  'Smartwatch with Health Monitoring':      `${BASE}/13991170/pexels-photo-13991170.jpeg${SIZE}`,
  'Adjustable Tablet Stand':                `${BASE}/6476589/pexels-photo-6476589.jpeg${SIZE}`,
  '4K Webcam with Auto-Focus':              `${BASE}/24347621/pexels-photo-24347621.jpeg${SIZE}`,
  'Portable Bluetooth Speaker':             `${BASE}/31683433/pexels-photo-31683433.jpeg${SIZE}`,
  'Classic Crew-Neck T-Shirt':              `${BASE}/5622571/pexels-photo-5622571.jpeg${SIZE}`,
  'Slim-Fit Selvedge Denim Jeans':          `${BASE}/8638592/pexels-photo-8638592.jpeg${SIZE}`,
  'Genuine Leather Crossbody Bag':          `${BASE}/16690455/pexels-photo-16690455.jpeg${SIZE}`,
  'Lightweight Running Shoes':              `${BASE}/5788986/pexels-photo-5788986.jpeg${SIZE}`,
  'Zip-Up Cotton Hoodie':                   `${BASE}/6175706/pexels-photo-6175706.jpeg${SIZE}`,
  'Cashmere-Blend Scarf':                   `${BASE}/20568187/pexels-photo-20568187.jpeg${SIZE}`,
  'Cuffed Wool Beanie':                     `${BASE}/7026780/pexels-photo-7026780.jpeg${SIZE}`,
  'The Pragmatic Programmer (20th Anniversary Edition)': `${BASE}/2465878/pexels-photo-2465878.jpeg${SIZE}`,
  'Clean Code: A Handbook of Agile Software Craftsmanship': `${BASE}/7034645/pexels-photo-7034645.jpeg${SIZE}`,
  'Designing Data-Intensive Applications':  `${BASE}/3248644/pexels-photo-3248644.jpeg${SIZE}`,
  'Designer Eau de Parfum':                 `${BASE}/755992/pexels-photo-755992.jpeg${SIZE}`,
  'Oversized Pullover Hoodie':              `${BASE}/6311646/pexels-photo-6311646.jpeg${SIZE}`,
  'The Art of War':                         `${BASE}/1172018/pexels-photo-1172018.jpeg${SIZE}`,
  'The Design of Everyday Things':           `${BASE}/14351842/pexels-photo-14351842.jpeg${SIZE}`,
  'Wireless Pro Gaming Controller':         `${BASE}/8791126/pexels-photo-8791126.jpeg${SIZE}`,
  'Extended RGB Gaming Mouse Pad':          `${BASE}/28779688/pexels-photo-28779688.jpeg${SIZE}`,
  'Surround-Sound Gaming Headset':          `${BASE}/3165335/pexels-photo-3165335.jpeg${SIZE}`,
  'Ergonomic Gaming Chair':                 `${BASE}/7858743/pexels-photo-7858743.jpeg${SIZE}`,
  'Dual Controller Charging Station':       `${BASE}/12718848/pexels-photo-12718848.jpeg${SIZE}`,
  'RGB LED Strip Kit with App Control':     `${BASE}/30469967/pexels-photo-30469967.jpeg${SIZE}`,
  'Insulated Stainless Steel Water Bottle': `${BASE}/14088124/pexels-photo-14088124.jpeg${SIZE}`,
  'Bifold Leather Wallet':                  `${BASE}/1423583/pexels-photo-1423583.jpeg${SIZE}`,
  'Polarised UV400 Sunglasses':             `${BASE}/1191522/pexels-photo-1191522.jpeg${SIZE}`,
  'Slim Laptop Sleeve with Handle':         `${BASE}/4965149/pexels-photo-4965149.jpeg${SIZE}`,
  'Shockproof Phone Case with Kickstand':   `${BASE}/8490260/pexels-photo-8490260.jpeg${SIZE}`,
  'Bamboo Desk Organiser':                  `${BASE}/3747295/pexels-photo-3747295.jpeg${SIZE}`,
};

const main = async () => {
  console.log('Fixing product images…');
  await connectDB();

  let updated = 0;
  let skipped = 0;

  for (const [name, url] of Object.entries(IMAGE_FIXES)) {
    const product = await Product.findOne({ name });
    if (!product) {
      console.log(`  Not found in DB: ${name}`);
      skipped += 1;
      continue;
    }
    if (product.image?.url === url) {
      skipped += 1;
      continue;
    }
    await Product.updateOne({ _id: product._id }, { $set: { 'image.url': url } });
    console.log(`  Updated: ${name}`);
    updated += 1;
  }

  console.log(`\nDone — updated ${updated}, skipped ${skipped}`);
  await mongoose.disconnect();
  process.exit(0);
};

main().catch((err) => {
  console.error('Fix script failed:', err);
  process.exit(1);
});
