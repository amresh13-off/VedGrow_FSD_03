/**
 * Pure cart logic — no React, no localStorage, no side effects.
 * Easy to unit-test in isolation; the React provider just dispatches
 * to these functions.
 *
 * Cart item shape:
 *   {
 *     id:        string (Mongo ObjectId)
 *     name:      string
 *     price:     number
 *     imageUrl:  string
 *     category:  string
 *     stock:     number  (max allowed qty)
 *     qty:       number  (>= 1)
 *   }
 */

const MAX_QTY_PER_ITEM = 99;

const clampQty = (qty, stock) => {
  const safe = Math.max(1, Math.floor(Number(qty) || 1));
  const cap = stock > 0 ? Math.min(stock, MAX_QTY_PER_ITEM) : MAX_QTY_PER_ITEM;
  return Math.min(cap, safe);
};

export const addItem = (cart, product, qty = 1) => {
  if (!product || !product.id) return cart;

  const existing = cart.find((item) => item.id === product.id);
  const incomingQty = clampQty(qty, product.stock);

  if (existing) {
    return cart.map((item) =>
      item.id === product.id
        ? { ...item, qty: clampQty(item.qty + incomingQty, product.stock) }
        : item
    );
  }

  return [
    ...cart,
    {
      id: product.id,
      name: product.name,
      price: Number(product.price) || 0,
      imageUrl: product.imageUrl || '',
      category: product.category || '',
      stock: product.stock ?? 0,
      qty: incomingQty,
    },
  ];
};

export const removeItem = (cart, id) => cart.filter((item) => item.id !== id);

export const increaseQty = (cart, id) =>
  cart.map((item) =>
    item.id === id
      ? { ...item, qty: clampQty(item.qty + 1, item.stock) }
      : item
  );

export const decreaseQty = (cart, id) =>
  cart
    .map((item) =>
      item.id === id ? { ...item, qty: Math.max(0, item.qty - 1) } : item
    )
    .filter((item) => item.qty > 0);

export const clearCart = () => [];

export const totalItems = (cart) =>
  cart.reduce((sum, item) => sum + item.qty, 0);

export const totalPrice = (cart) =>
  Number(
    cart.reduce((sum, item) => sum + item.qty * item.price, 0).toFixed(2)
  );

/**
 * Sanitise a cart loaded from localStorage so we never trust client data.
 * Drops items missing required fields, caps qty, filters out negative prices.
 */
export const sanitiseCart = (raw) => {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item) =>
        item &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        Number.isFinite(Number(item.price)) &&
        Number(item.price) >= 0
    )
    .map((item) => ({
      id: item.id,
      name: item.name,
      price: Number(item.price),
      imageUrl: item.imageUrl || '',
      category: item.category || '',
      stock: Number(item.stock) || 0,
      qty: clampQty(item.qty, Number(item.stock) || 0),
    }));
};
