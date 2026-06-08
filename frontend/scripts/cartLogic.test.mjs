/**
 * Unit tests for the pure cart logic (cartLogic.js).
 * Run with: node scripts/cartLogic.test.mjs
 */
import {
  addItem,
  removeItem,
  increaseQty,
  decreaseQty,
  clearCart,
  totalItems,
  totalPrice,
  sanitiseCart,
} from '../src/context/cartLogic.js';

let pass = 0;
let fail = 0;
const check = (label, cond, extra = '') => {
  if (cond) { console.log(`  ✅ ${label}`); pass++; }
  else { console.log(`  ❌ ${label}  ${extra}`); fail++; }
};
const eq = (label, a, b) => check(label, JSON.stringify(a) === JSON.stringify(b),
  `expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);

const mouse = {
  id: 'p1',
  name: 'Mouse',
  price: 10,
  imageUrl: 'https://x.com/m.png',
  category: 'Electronics',
  stock: 3,
};
const book = {
  id: 'p2',
  name: 'Book',
  price: 5,
  imageUrl: '',
  category: 'Books',
  stock: 10,
};

let cart = [];
console.log('▶ addItem');
cart = addItem(cart, mouse);
eq('addItem adds a new item', cart, [{ ...mouse, qty: 1 }]);
eq('totalItems = 1', totalItems(cart), 1);
eq('totalPrice = 10', totalPrice(cart), 10);

cart = addItem(cart, mouse, 2);
eq('addItem with same id increases qty (now 3)', cart, [{ ...mouse, qty: 3 }]);
eq('stock cap prevents qty > 3', addItem(cart, mouse, 5).find(i => i.id==='p1').qty, 3);

cart = addItem(cart, book);
eq('addItem of a different id appends', cart, [
  { ...mouse, qty: 3 },
  { ...book, qty: 1 },
]);
eq('totalItems = 4', totalItems(cart), 4);
eq('totalPrice = 35', totalPrice(cart), 35);

console.log('\n▶ increaseQty / decreaseQty');
cart = increaseQty(cart, 'p2');
eq('increaseQty +1', cart.find(i => i.id==='p2').qty, 2);
cart = increaseQty(cart, 'p1'); // already at stock cap
eq('increaseQty caps at stock', cart.find(i => i.id==='p1').qty, 3);

cart = decreaseQty(cart, 'p1');
eq('decreaseQty -1', cart.find(i => i.id==='p1').qty, 2);
cart = decreaseQty(cart, 'p1');
cart = decreaseQty(cart, 'p1');
eq('decreaseQty removes item at qty 0', cart.find(i => i.id==='p1'), undefined);

console.log('\n▶ removeItem');
// Cart is currently [{ ...book, qty: 2 }] (mouse was already removed)
eq('cart has 1 item before remove', cart.length, 1);
cart = removeItem(cart, 'p2');
eq('removeItem drops the item', cart.length, 0);
cart = removeItem(cart, 'p2'); // removing again is a no-op
eq('removeItem on absent id is a no-op', cart.length, 0);

console.log('\n▶ clearCart');
cart = clearCart(cart);
eq('clearCart returns []', cart, []);

console.log('\n▶ sanitiseCart (defence against corrupt localStorage)');
eq('handles null', sanitiseCart(null), []);
eq('handles non-array', sanitiseCart({}), []);
eq('drops items missing fields', sanitiseCart([{ id: 'x' }]), []);
eq('drops items with negative price', sanitiseCart([{ id: 'x', name: 'A', price: -1 }]), []);
eq('keeps a valid item with capped qty', sanitiseCart([{ id: 'x', name: 'A', price: 1, stock: 2, qty: 999 }])[0].qty, 2);
eq('keeps a valid item with negative qty clamped to 1', sanitiseCart([{ id: 'x', name: 'A', price: 1, qty: -5 }])[0].qty, 1);

console.log(`\n=========================================`);
console.log(`✅ Passed: ${pass}   ❌ Failed: ${fail}`);
console.log(`=========================================`);
process.exitCode = fail > 0 ? 1 : 0;
