/**
 * Phase 3+4 smoke test: boots the real Express app on top of an in-memory
 * MongoDB and hits every endpoint with native fetch() to verify behaviour.
 *
 * Cloudinary is mocked so the test never hits the real network.
 *
 * Run with: npm run test:smoke
 */

// --- Cloudinary mock (must be set BEFORE requiring app) ---
const cloudinaryMock = {
  uploaded: [],
  deleted: [],
  configCalls: 0,
};

const fakeCloudinary = {
  config: (_cfg) => {
    cloudinaryMock.configCalls++;
  },
  uploader: {
    upload_stream: (_opts, cb) => {
      const { Writable } = require('stream');
      cloudinaryMock.uploaded.push(_opts);
      const stream = new Writable({
        write(_chunk, _enc, done) { done(); },
      });
      setImmediate(() => {
        cb(null, {
          secure_url: `https://res.cloudinary.com/test/image/upload/fake_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.jpg`,
          public_id: `ecommerce-catalog/products/fake_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        });
      });
      return stream;
    },
    destroy: async (publicId) => {
      cloudinaryMock.deleted.push(publicId);
      return { result: 'ok' };
    },
  },
};

// Replace the cloudinary.v2 export so the real module never makes a network call.
const cloudinary = require('cloudinary');
cloudinary.v2 = fakeCloudinary;

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongo;

const start = async () => {
  console.log('⏳ Spinning up in-memory MongoDB...');
  mongo = await MongoMemoryServer.create();
  const uri = mongo.getUri();
  process.env.MONGODB_URI = uri;
  // Don't set Cloudinary env vars — we want configureCloudinary() to skip
  // the warning since we're mocking anyway.
  process.env.CLOUDINARY_CLOUD_NAME = 'mock-cloud';
  process.env.CLOUDINARY_API_KEY = 'mock-key';
  process.env.CLOUDINARY_API_SECRET = 'mock-secret';

  await mongoose.connect(uri);

  const app = require('../src/app');
  const server = app.listen(0);
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}/api`;
  console.log(`✅ App listening on ${base}\n`);

  const req = async (method, path, body) => {
    const opts = { method, headers: { 'Content-Type': 'application/json' } };
    if (body) opts.body = JSON.stringify(body);
    const r = await fetch(`${base}${path}`, opts);
    const data = await r.json();
    return { status: r.status, data };
  };

  /**
   * Multipart request helper for file uploads.
   * Uses native FormData + fetch with a Buffer as the file part.
   */
  const reqMultipart = async (path, fields, file) => {
    const fd = new FormData();
    for (const [k, v] of Object.entries(fields)) {
      fd.append(k, String(v));
    }
    if (file) {
      const blob = new Blob([file.buffer], { type: file.mimetype });
      fd.append('image', blob, file.filename);
    }
    const r = await fetch(`${base}${path}`, { method: 'POST', body: fd });
    const data = await r.json();
    return { status: r.status, data };
  };

  // 1x1 transparent PNG (smallest valid image)
  const PNG_1x1 = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNgAAIAAAUAAen63NgAAAAASUVORK5CYII=',
    'base64'
  );

  let pass = 0;
  let fail = 0;
  const check = (label, ok, extra = '') => {
    if (ok) { console.log(`  ✅ ${label}`); pass++; }
    else { console.log(`  ❌ ${label}  ${extra}`); fail++; }
  };

  try {
    // --- 1) Health ---
    console.log('▶ Health');
    {
      const r = await req('GET', '/health');
      check('GET /api/health returns 200', r.status === 200 && r.data.success === true);
    }

    // --- 2) Empty list ---
    console.log('\n▶ List (empty)');
    {
      const r = await req('GET', '/products');
      check('GET /api/products returns 200', r.status === 200);
      check('  data is an empty array', Array.isArray(r.data.data) && r.data.data.length === 0);
      check('  pagination present', r.data.pagination && r.data.pagination.total === 0);
    }

    // --- 3) Categories ---
    console.log('\n▶ Categories');
    {
      const r = await req('GET', '/products/categories');
      check('GET /api/products/categories returns 200', r.status === 200);
      check('  returns 5 categories', Array.isArray(r.data.data) && r.data.data.length === 5);
      check('  contains Electronics', r.data.data.includes('Electronics'));
    }

    // --- 3b) Category stats (empty) ---
    console.log('\n▶ Category stats (empty)');
    {
      const r = await req('GET', '/products/categories/stats');
      check('GET /api/products/categories/stats -> 200', r.status === 200);
      check('  returns 5 entries (one per category)', r.data.data?.length === 5);
      check('  every count is 0 (no products yet)', r.data.data?.every(s => s.count === 0));
      check('  includes zero-count Electronics', r.data.data?.find(s => s.name === 'Electronics')?.count === 0);
    }

    // --- 4) Create products (3 with URL strings, like Phase 3) ---
    console.log('\n▶ Create (with URL string)');
    const created = [];
    for (const p of [
      { name: 'Wireless Mouse', description: 'Ergonomic wireless mouse with long battery life.', price: 29.99, category: 'Electronics', image: 'https://example.com/mouse.png', stock: 50 },
      { name: 'Mechanical Keyboard', description: 'RGB mechanical keyboard with hot-swap switches.', price: 129.0, category: 'Gaming', image: 'https://example.com/kb.png', stock: 20 },
      { name: 'The Pragmatic Programmer', description: 'A classic book on software craftsmanship and best practices.', price: 35.0, category: 'Books', image: 'https://example.com/book.png', stock: 100 },
    ]) {
      const r = await req('POST', '/products', p);
      check(`POST /api/products "${p.name}" -> 201`, r.status === 201 && r.data.data?.id);
      if (r.data.data?.id) created.push(r.data.data);
    }

    // --- 5) Create with file upload (multipart) ---
    console.log('\n▶ Create (with file upload → Cloudinary)');
    const uploadsBefore = cloudinaryMock.uploaded.length;
    {
      const r = await reqMultipart(
        '/products',
        {
          name: 'Uploaded Headphones',
          description: 'A product created via multipart file upload for testing.',
          price: 199.0,
          category: 'Electronics',
          stock: 5,
        },
        { buffer: PNG_1x1, mimetype: 'image/png', filename: 'hp.png' }
      );
      check('multipart POST -> 201', r.status === 201);
      check('  imageUrl is a Cloudinary URL', r.data.data?.imageUrl?.startsWith('https://res.cloudinary.com/'));
      check('  imagePublicId is set', !!r.data.data?.imagePublicId);
      check('Cloudinary uploader was called', cloudinaryMock.uploaded.length === uploadsBefore + 1);
      created.push(r.data.data);
    }

    // --- 5b) Category stats (populated) ---
    // We now have: 2 Electronics (mouse + headphones), 1 Gaming, 1 Books, 0 Fashion, 0 Accessories.
    console.log('\n▶ Category stats (populated)');
    {
      const r = await req('GET', '/products/categories/stats');
      check('GET /api/products/categories/stats -> 200', r.status === 200);
      const byName = Object.fromEntries((r.data.data || []).map(s => [s.name, s.count]));
      check('  Electronics = 2', byName.Electronics === 2);
      check('  Gaming = 1', byName.Gaming === 1);
      check('  Books = 1', byName.Books === 1);
      check('  Fashion = 0 (zero-count preserved)', byName.Fashion === 0);
      check('  Accessories = 0 (zero-count preserved)', byName.Accessories === 0);
      check('  total entries = 5', r.data.data?.length === 5);
    }

    // --- 6) Validation errors ---
    console.log('\n▶ Validation');
    {
      const r = await req('POST', '/products', { name: 'X' });
      check('Empty body -> 400', r.status === 400);
      check('  errors array present', Array.isArray(r.data.errors) && r.data.errors.length >= 4);
    }
    {
      const r = await req('POST', '/products', {
        name: 'Bad',
        description: 'long enough description here',
        price: -5,
        category: 'Plumbing',
        image: 'https://x.com/x.png',
      });
      check('Negative price + bad category -> 400', r.status === 400);
      check('  reports price error', r.data.errors.some(e => e.toLowerCase().includes('price')));
      check('  reports category error', r.data.errors.some(e => e.toLowerCase().includes('category')));
    }

    // --- 7) Get one ---
    console.log('\n▶ Get by id');
    const first = created[0];
    {
      const r = await req('GET', `/products/${first.id}`);
      check('GET /api/products/:id -> 200', r.status === 200);
      check('  returns the right product', r.data.data?.name === first.name);
    }
    {
      const r = await req('GET', '/products/000000000000000000000000');
      check('Unknown id -> 404', r.status === 404);
    }
    {
      const r = await req('GET', '/products/not-a-valid-id');
      check('Malformed id -> 400', r.status === 400);
    }

    // --- 8) Update with text only (no image change) ---
    console.log('\n▶ Update (no image change)');
    const deletesBefore = cloudinaryMock.deleted.length;
    {
      const r = await req('PUT', `/products/${first.id}`, { price: 24.99, stock: 100 });
      check('PUT /api/products/:id -> 200', r.status === 200);
      check('  price updated', r.data.data?.price === 24.99);
      check('  stock updated', r.data.data?.stock === 100);
      check('  image unchanged', r.data.data?.imageUrl === first.imageUrl);
      check('  no Cloudinary delete called', cloudinaryMock.deleted.length === deletesBefore);
    }
    {
      const r = await req('PUT', '/products/000000000000000000000000', { price: 1 });
      check('Update unknown id -> 404', r.status === 404);
    }

    // --- 9) Update with new file upload (triggers Cloudinary delete) ---
    console.log('\n▶ Update (replaces image)');
    const uploadedProduct = created[3]; // the one with a real publicId
    const oldPublicId = uploadedProduct.imagePublicId;
    {
      const r = await reqMultipart(
        `/products/${uploadedProduct.id}`,
        { price: 179.0, _method: 'PUT' }, // _method is just ignored
        { buffer: PNG_1x1, mimetype: 'image/png', filename: 'hp2.png' }
      );
      // Note: our helper only does POST. To do a PUT multipart we'd need a helper.
      // For this test, do it inline:
    }
    // Actual PUT-with-file test:
    {
      const fd = new FormData();
      fd.append('price', '179');
      fd.append('stock', '3');
      const blob = new Blob([PNG_1x1], { type: 'image/png' });
      fd.append('image', blob, 'hp2.png');
      const r = await fetch(`${base}/products/${uploadedProduct.id}`, { method: 'PUT', body: fd });
      const data = await r.json();
      check('PUT with file -> 200', r.status === 200);
      check('  price updated', data.data?.price === 179);
      check('  imageUrl is a new Cloudinary URL', data.data?.imageUrl !== uploadedProduct.imageUrl);
      check('  imagePublicId changed', data.data?.imagePublicId !== oldPublicId);
      // give the fire-and-forget delete a tick to run
      await new Promise(r => setTimeout(r, 50));
      check('  old Cloudinary publicId was deleted', cloudinaryMock.deleted.includes(oldPublicId));
      // Update our local copy so the delete test below uses fresh data
      created[3] = data.data;
    }

    // --- 10) Update with new URL string (also triggers Cloudinary delete) ---
    console.log('\n▶ Update (replaces image with URL)');
    {
      const p = created[2];
      const oldPid = p.imagePublicId;
      const r = await req('PUT', `/products/${p.id}`, { image: 'https://example.com/newbook.png' });
      check('PUT with new URL -> 200', r.status === 200);
      check('  imageUrl updated', r.data.data?.imageUrl === 'https://example.com/newbook.png');
      check('  imagePublicId cleared (manual URL has no publicId)', r.data.data?.imagePublicId === null);
      await new Promise(r => setTimeout(r, 50));
      check('  previous publicId (if any) was deleted', oldPid === null || cloudinaryMock.deleted.includes(oldPid));
    }

    // --- 11) Search ---
    console.log('\n▶ Search');
    {
      const r = await req('GET', '/products?search=keyboard');
      check('search=keyboard -> 200', r.status === 200);
      check('  finds 1 result', r.data.data?.length === 1);
      check('  match is the keyboard', r.data.data?.[0]?.name === 'Mechanical Keyboard');
    }
    {
      const r = await req('GET', '/products?search=PROGRAMMER');
      check('search is case-insensitive', r.data.data?.length === 1);
    }
    {
      const r = await req('GET', '/products?search=zzznotfound');
      check('search miss -> empty', r.data.data?.length === 0);
    }
    {
      // "ergonomic" only appears in the mouse description, not its name.
      const r = await req('GET', '/products?search=ergonomic');
      check('search matches description keyword', r.data.data?.length === 1);
      check('  match is the mouse (name + description $or)', r.data.data?.[0]?.name === 'Wireless Mouse');
    }
    {
      // Two-word search should still match (regex is built from one term,
      // but "long" appears in the mouse description only).
      const r = await req('GET', '/products?search=long');
      check('search by partial description word', r.data.data?.length >= 1);
    }
    {
      // Regex metachars must be escaped, NOT interpreted.
      // The book description contains no parens, so this should miss.
      const r = await req('GET', '/products?search=' + encodeURIComponent('(none)'));
      check('regex metachars are escaped (no crash)', r.status === 200);
      check('  no false matches from special chars', r.data.data?.length === 0);
    }
    {
      // Empty / whitespace-only search is ignored (returns all).
      const r = await req('GET', '/products?search=' + encodeURIComponent('   '));
      check('whitespace-only search returns all', r.status === 200);
      check('  returns the full list', r.data.data?.length >= 3);
    }

    // --- 12) Filter by category ---
    console.log('\n▶ Filter');
    {
      const r = await req('GET', '/products?category=Gaming');
      check('category=Gaming -> 200', r.status === 200);
      check('  finds 1 Gaming product', r.data.data?.length === 1);
      check('  all results are Gaming', r.data.data.every(p => p.category === 'Gaming'));
    }
    {
      const r = await req('GET', '/products?category=Plumbing');
      check('Invalid category -> 400', r.status === 400);
    }

    // --- 13) Pagination ---
    console.log('\n▶ Pagination');
    {
      const r = await req('GET', '/products?page=1&limit=2');
      check('limit=2 returns 2', r.data.data?.length === 2);
      check('  pagination.total = 4', r.data.pagination?.total === 4);
      check('  pagination.pages = 2', r.data.pagination?.pages === 2);
    }
    {
      const r = await req('GET', '/products?page=2&limit=2');
      check('page=2 returns the remaining products', r.data.data?.length === 2);
    }
    {
      const r = await req('GET', '/products?limit=99999');
      check('limit clamped to max', r.data.pagination?.limit === 100);
    }

    // --- 14) Compound: search + category ---
    console.log('\n▶ Compound filter');
    {
      const r = await req('GET', '/products?search=headphones&category=Electronics');
      check('search + category matches', r.data.data?.length === 1);
    }
    {
      const r = await req('GET', '/products?search=headphones&category=Books');
      check('search + category mismatch is empty', r.data.data?.length === 0);
    }

    // --- 15) Delete (triggers Cloudinary delete) ---
    console.log('\n▶ Delete (cleans up image)');
    const deletesBefore15 = cloudinaryMock.deleted.length;
    {
      const p = created[3]; // the one with a Cloudinary publicId
      const pid = p.imagePublicId;
      const r = await req('DELETE', `/products/${p.id}`);
      check('DELETE /api/products/:id -> 200', r.status === 200);
      await new Promise(r => setTimeout(r, 50));
      check('  Cloudinary delete was called for the publicId', cloudinaryMock.deleted.includes(pid));
    }
    {
      const r = await req('GET', `/products/${created[3].id}`);
      check('Deleted product -> 404 on subsequent GET', r.status === 404);
    }
    {
      const r = await req('DELETE', '/products/000000000000000000000000');
      check('Delete unknown -> 404', r.status === 404);
    }

    // --- 16) 404 for unknown routes ---
    console.log('\n▶ 404 handler');
    {
      const r = await req('GET', '/products/abc/extra/path');
      check('GET /api/products/abc/extra/path -> 404 (notFound handler)', r.status === 404);
    }
    {
      const r = await req('GET', '/no-such-route');
      check('GET /api/no-such-route -> 404', r.status === 404);
      check('  message includes the path', r.data.message?.includes('no-such-route'));
    }

    console.log(`\n=========================================`);
    console.log(`✅ Passed: ${pass}   ❌ Failed: ${fail}`);
    console.log(`=========================================`);
    process.exitCode = fail > 0 ? 1 : 0;
  } catch (err) {
    console.error('💥 Smoke test crashed:', err);
    process.exitCode = 1;
  } finally {
    server.close();
    await mongoose.disconnect();
    if (mongo) await mongo.stop();
  }
};

start();
