/**
 * Seed script — inserts a curated starter catalog of 34 products.
 *
 * Run with:
 *   node scripts/seed.js
 *
 * Uses the same MONGODB_URI as the server. Idempotent: re-running
 * will not duplicate products (matched by name + category).
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const Product = require('../src/models/Product');

/**
 * Curated seed list. Image URLs use Unsplash's hotlinkable image CDN
 * (images.unsplash.com) with stable photo IDs. If any image fails to
 * load in the future, replace it via the admin panel — no other code
 * changes needed.
 */
const PRODUCTS = [
  // ---------------- Electronics (8) ----------------
  {
    name: 'Wireless Ergonomic Mouse',
    description:
      'Silent-click 2.4GHz wireless mouse with a sculpted grip, USB-C rechargeable battery (up to 90 days per charge), and adjustable DPI from 800 to 2400. Pairs instantly via the included USB receiver — no driver install required.',
    price: 29.99,
    category: 'Electronics',
    stock: 42,
    image:
      'https://images.pexels.com/photos/13870516/pexels-photo-13870516.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'RGB Mechanical Keyboard',
    description:
      'Full-size mechanical keyboard with hot-swappable red switches, per-key RGB backlighting with 18 lighting modes, and a solid aluminium frame. Detachable USB-C cable, double-shot PBT keycaps, and full N-key rollover for fast typists and competitive gamers alike.',
    price: 129.99,
    category: 'Electronics',
    stock: 18,
    image:
      'https://images.pexels.com/photos/11530740/pexels-photo-11530740.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: '7-in-1 USB-C Hub',
    description:
      'Compact aluminium hub that adds HDMI 4K@60Hz, two USB-A 3.0, USB-C PD passthrough (100W), SD and microSD card readers, and a gigabit Ethernet port to any USB-C laptop or tablet. Plug-and-play, no drivers required.',
    price: 45.99,
    category: 'Electronics',
    stock: 35,
    image:
      'https://images.pexels.com/photos/4195406/pexels-photo-4195406.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Active Noise-Cancelling Headphones',
    description:
      'Over-ear wireless headphones with hybrid active noise cancellation, 40mm custom drivers, and 35-hour battery life. Bluetooth 5.3 with multipoint pairing, plush memory-foam earcups, and a foldable travel design that includes a hard carrying case.',
    price: 199.99,
    category: 'Electronics',
    stock: 22,
    image:
      'https://images.pexels.com/photos/18254084/pexels-photo-18254084.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Smartwatch with Health Monitoring',
    description:
      'Feature-packed smartwatch with a vibrant AMOLED display, continuous heart-rate and SpO2 monitoring, built-in GPS, and sleep tracking. Water-resistant to 50 metres with a 14-day battery life. Compatible with both iOS and Android via the companion app.',
    price: 149.99,
    category: 'Electronics',
    stock: 15,
    image:
      'https://images.pexels.com/photos/13991170/pexels-photo-13991170.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Adjustable Tablet Stand',
    description:
      'Aluminium tablet stand with a wide adjustable base and 60-degree tilt range. Foldable design fits any desk or nightstand, compatible with tablets from 4.7 to 12.9 inches. Silicone pads prevent slipping and protect your device from scratches.',
    price: 34.99,
    category: 'Electronics',
    stock: 55,
    image:
      'https://images.pexels.com/photos/6476589/pexels-photo-6476589.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: '4K Webcam with Auto-Focus',
    description:
      'Ultra HD 4K webcam with Sony Starvis sensor, auto-focus, and dual omnidirectional microphones. 90-degree wide-angle lens captures the full room, while the built-in privacy shutter gives you peace of mind. Plug-and-play USB-C with a detachable cable.',
    price: 89.99,
    category: 'Electronics',
    stock: 20,
    image:
      'https://images.pexels.com/photos/24347621/pexels-photo-24347621.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Portable Bluetooth Speaker',
    description:
      'Rugged IP67-rated Bluetooth speaker with 360-degree sound, 20-hour battery life, and a built-in power bank for charging your phone on the go. Weighs only 540 g and fits in a water bottle pocket. Wireless stereo pairing for left-right channel separation.',
    price: 79.99,
    category: 'Electronics',
    stock: 40,
    image:
      'https://images.pexels.com/photos/31683433/pexels-photo-31683433.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },

  // ---------------- Fashion (7) ----------------
  {
    name: 'Classic Crew-Neck T-Shirt',
    description:
      '100% combed ringspun cotton, 180 gsm mid-weight fabric that holds its shape wash after wash. Reinforced shoulder taping, side-seamed for a tailored fit, and pre-shrunk for true-to-size wear. A wardrobe staple available in five core colours.',
    price: 19.99,
    category: 'Fashion',
    stock: 120,
    image:
      'https://images.pexels.com/photos/5622571/pexels-photo-5622571.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Slim-Fit Selvedge Denim Jeans',
    description:
      'Mid-rise slim-fit jeans cut from 13.5oz Japanese selvedge denim with a touch of stretch for all-day comfort. Chain-stitched hems, copper rivets at the stress points, and a button fly. Designed to fade beautifully with regular wear.',
    price: 49.99,
    category: 'Fashion',
    stock: 60,
    image:
      'https://images.pexels.com/photos/8638592/pexels-photo-8638592.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Genuine Leather Crossbody Bag',
    description:
      'Full-grain vegetable-tanned leather crossbody bag with an adjustable webbed strap, brass hardware, and a secure YKK zip closure. Two interior pockets, a hidden back pocket for your phone, and a dedicated pen loop. Develops a rich patina over time.',
    price: 79.99,
    category: 'Fashion',
    stock: 28,
    image:
      'https://images.pexels.com/photos/16690455/pexels-photo-16690455.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Lightweight Running Shoes',
    description:
      'Breathable knit upper running shoes with a responsive EVA midsole and shock-absorbing heel pod. Weighs only 230 g per shoe with a 6 mm drop, reflective accents for low-light visibility, and a wide toe box for natural splay.',
    price: 89.99,
    category: 'Fashion',
    stock: 48,
    image:
      'https://images.pexels.com/photos/5788986/pexels-photo-5788986.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Zip-Up Cotton Hoodie',
    description:
      'Heavyweight 400 gsm organic French-terry hoodie with a full-length YKK zipper, ribbed cuffs and hem, and a kangaroo pocket with hidden media port. Garment-dyed for a lived-in look that only gets better with age.',
    price: 59.99,
    category: 'Fashion',
    stock: 65,
    image:
      'https://images.pexels.com/photos/6175706/pexels-photo-6175706.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Cashmere-Blend Scarf',
    description:
      'Luxuriously soft scarf in a 70/30 cashmere-merino blend, measuring 180x30 cm. Rib-knit texture with hand-fringed ends, temperature-regulating properties, and a timeless neutral tone that pairs with any coat.',
    price: 44.99,
    category: 'Fashion',
    stock: 35,
    image:
      'https://images.pexels.com/photos/20568187/pexels-photo-20568187.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Cuffed Wool Beanie',
    description:
      'Double-layer knit beanie in 100% merino wool with a deep turn-back cuff. Warm without the itch, naturally moisture-wicking, and finished with a woven brand patch. One size fits most adults.',
    price: 22.99,
    category: 'Fashion',
    stock: 80,
    image:
      'https://images.pexels.com/photos/7026780/pexels-photo-7026780.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },

  // ---------------- Books (7) ----------------
  {
    name: 'The Pragmatic Programmer (20th Anniversary Edition)',
    description:
      'Updated classic that cuts through the increasing specialisation of modern software development, reminding readers of the core career-focused skills that have staying value. Packed with practical tips, hands-on exercises, and a brand-new chapter on modern tooling and AI-assisted workflows.',
    price: 34.99,
    category: 'Books',
    stock: 45,
    image:
      'https://images.pexels.com/photos/2465878/pexels-photo-2465878.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Clean Code: A Handbook of Agile Software Craftsmanship',
    description:
      'Robert C. Martin distils the principles of writing code that is readable, maintainable, and robust. Case studies of good and bad code illustrate the cost of poor design, and the "code smells" catalog gives every developer a shared vocabulary for refactoring.',
    price: 39.99,
    category: 'Books',
    stock: 38,
    image:
      'https://images.pexels.com/photos/7034645/pexels-photo-7034645.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Designing Data-Intensive Applications',
    description:
      'Martin Kleppmann\'s tour de force through the engineering trade-offs behind modern data systems — from replication and partitioning to consensus, streaming, and the boundaries of consistency. Essential reading for anyone building services that have to scale.',
    price: 44.99,
    category: 'Books',
    stock: 27,
    image:
      'https://images.pexels.com/photos/3248644/pexels-photo-3248644.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Designer Eau de Parfum',
    description:
      'A sophisticated long-lasting fragrance with top notes of bergamot and jasmine, a heart of rose and iris, and a warm base of amber, vanilla, and sandalwood. Housed in a sculpted glass bottle with a magnetic cap, this 100 ml Eau de Parfum offers 8–10 hours of lasting wear.',
    price: 89.99,
    category: 'Fashion',
    stock: 25,
    image:
      'https://images.pexels.com/photos/755992/pexels-photo-755992.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Oversized Pullover Hoodie',
    description:
      'Relaxed-fit pullover hoodie in a heavyweight 400 GSM cotton-polyester blend French-terry fabric. Features a kangaroo pocket, adjustable drawstring hood, ribbed cuffs and hem, and a garment-dyed finish for a lived-in look. Pre-shrunk and fade-resistant.',
    price: 59.99,
    category: 'Fashion',
    stock: 35,
    image:
      'https://images.pexels.com/photos/6311646/pexels-photo-6311646.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'The Art of War',
    description:
      'Sun Tzu\'s ancient Chinese military treatise that has become an enduring classic of strategy and leadership. This edition features the original 1910 Lionel Giles translation with commentary, a cloth-bound cover, and a ribbon bookmark.',
    price: 12.99,
    category: 'Books',
    stock: 100,
    image:
      'https://images.pexels.com/photos/1172018/pexels-photo-1172018.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'The Design of Everyday Things',
    description:
      'Don Norman\'s seminal work on human-centred design, exploring why some products satisfy while others frustrate. Essential reading on affordances, signifiers, mapping, feedback, and the seven stages of action — equally relevant for designers, engineers, and product managers.',
    price: 19.99,
    category: 'Books',
    stock: 42,
    image:
      'https://images.pexels.com/photos/14351842/pexels-photo-14351842.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },

  // ---------------- Gaming (6) ----------------
  {
    name: 'Wireless Pro Gaming Controller',
    description:
      'Low-latency 2.4GHz wireless controller with Hall-effect thumbsticks and triggers that never drift, four remappable back paddles, and a swappable D-pad. 40-hour battery life, USB-C fast charging, and a textured grip that stays put during long sessions.',
    price: 59.99,
    category: 'Gaming',
    stock: 32,
    image:
      'https://images.pexels.com/photos/8791126/pexels-photo-8791126.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Extended RGB Gaming Mouse Pad',
    description:
      '900x400mm desk-sized mouse pad with a micro-textured surface tuned for both optical and laser sensors, anti-slip rubber base, and a stitched edge that won\'t fray. Detachable USB-A cable powers the 15-mode RGB underglow along the perimeter.',
    price: 24.99,
    category: 'Gaming',
    stock: 50,
    image:
      'https://images.pexels.com/photos/28779688/pexels-photo-28779688.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Surround-Sound Gaming Headset',
    description:
      'Over-ear gaming headset with 50mm neodymium drivers, detachable broadcast-grade boom mic, and on-ear cup controls. Lightweight aluminium frame with memory-foam cushions, multi-platform compatibility (PC, PlayStation, Xbox, Switch), and 3.5mm + USB dual connectivity.',
    price: 89.99,
    category: 'Gaming',
    stock: 24,
    image:
      'https://images.pexels.com/photos/3165335/pexels-photo-3165335.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Ergonomic Gaming Chair',
    description:
      'Full-size racing-style gaming chair with adjustable lumbar support, 4D armrests, a 180-degree recline mechanism, and a detachable headrest pillow. Breathable PU leather over cold-cured foam, class-4 gas lift, and a sturdy aluminium base with 60mm silent-roll casters.',
    price: 299.99,
    category: 'Gaming',
    stock: 12,
    image:
      'https://images.pexels.com/photos/7858743/pexels-photo-7858743.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Dual Controller Charging Station',
    description:
      'Charges two controllers simultaneously in under 3 hours with included rechargeable battery packs. LED status indicators, overcharge protection, and a compact design that fits inside most media consoles. Compatible with PlayStation and Xbox controllers.',
    price: 29.99,
    category: 'Gaming',
    stock: 38,
    image:
      'https://images.pexels.com/photos/12718848/pexels-photo-12718848.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'RGB LED Strip Kit with App Control',
    description:
      '5-metre addressable RGB LED strip with 30 LEDs per metre, music-sync mode via built-in microphone, and Wi-Fi control through the companion app. Works with Alexa and Google Home for voice-controlled ambient lighting. Self-adhesive backing for tool-free installation.',
    price: 34.99,
    category: 'Gaming',
    stock: 60,
    image:
      'https://images.pexels.com/photos/30469967/pexels-photo-30469967.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },

  // ---------------- Accessories (6) ----------------
  {
    name: 'Insulated Stainless Steel Water Bottle',
    description:
      '750ml double-wall vacuum-insulated bottle that keeps drinks cold for 24 hours or hot for 12. 18/8 food-grade stainless steel, BPA-free, leakproof powder-coated finish, and a wide mouth that fits ice cubes and standard ice brushes. Fits standard car cup holders.',
    price: 24.99,
    category: 'Accessories',
    stock: 75,
    image:
      'https://images.pexels.com/photos/14088124/pexels-photo-14088124.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Bifold Leather Wallet',
    description:
      'Slim bifold wallet in full-grain Italian leather, hand-stitched in saddle thread. Six card slots, two long pockets for cash or boarding passes, and a clear ID window. RFID-blocking lining protects against contactless skimming.',
    price: 39.99,
    category: 'Accessories',
    stock: 40,
    image:
      'https://images.pexels.com/photos/1423583/pexels-photo-1423583.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Polarised UV400 Sunglasses',
    description:
      'Classic wayfarer silhouette with polarised UV400 lenses that cut glare and 100% of UVA / UVB rays. Hand-polished acetate frames, stainless-steel hinges with five-barrel construction, and a microfibre cleaning pouch included in the box.',
    price: 59.99,
    category: 'Accessories',
    stock: 33,
    image:
      'https://images.pexels.com/photos/1191522/pexels-photo-1191522.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Slim Laptop Sleeve with Handle',
    description:
      'Padded neoprene laptop sleeve in a minimalist design with a reinforced top handle and dual zippers. Fits devices up to 15.6 inches, with a front pocket for charger and cables. Soft inner lining prevents scratches while the water-resistant shell protects from light rain.',
    price: 29.99,
    category: 'Accessories',
    stock: 55,
    image:
      'https://images.pexels.com/photos/4965149/pexels-photo-4965149.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Shockproof Phone Case with Kickstand',
    description:
      'Dual-layer military-grade drop-protection phone case with a built-in aluminium kickstand for hands-free viewing. Raised bezels protect the screen and camera, precise cut-outs for all ports, and wireless-charging compatible.',
    price: 19.99,
    category: 'Accessories',
    stock: 90,
    image:
      'https://images.pexels.com/photos/8490260/pexels-photo-8490260.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
  {
    name: 'Bamboo Desk Organiser',
    description:
      'Multi-compartment desk organiser crafted from natural bamboo with a soft felt liner. Holds pens, sticky notes, a smartphone, business cards, and small stationery in a compact 25x18 cm footprint. Slanted pen slot for easy reach.',
    price: 32.99,
    category: 'Accessories',
    stock: 44,
    image:
      'https://images.pexels.com/photos/3747295/pexels-photo-3747295.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop',
  },
];

const main = async () => {
  console.log('🌱 Seeding catalog…');
  await connectDB();

  let inserted = 0;
  let skipped = 0;

  for (const p of PRODUCTS) {
    // Idempotency: skip if a product with the same name + category already exists.
    const existing = await Product.findOne({ name: p.name, category: p.category });
    if (existing) {
      console.log(`  ⏭  Skipped (already exists): ${p.name}`);
      skipped += 1;
      continue;
    }
    // The Mongoose schema expects `image` as an embedded sub-document
    // { url, publicId }. The API validator normalises a string URL into
    // this shape; we do the same here so the seed bypasses the API.
    await Product.create({
      ...p,
      image: { url: p.image, publicId: null },
    });
    console.log(`  ✅ Inserted: ${p.name}  (${p.category})`);
    inserted += 1;
  }

  const total = await Product.countDocuments();
  console.log(`\n📊 Done — inserted ${inserted}, skipped ${skipped}, total in DB: ${total}`);

  await mongoose.disconnect();
  process.exit(0);
};

main().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
