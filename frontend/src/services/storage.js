/**
 * Tiny, safe localStorage wrapper.
 * - Returns `fallback` if storage is unavailable (SSR, privacy mode, quota).
 * - Never throws — corrupt JSON just returns the fallback.
 */

export const STORAGE_KEYS = Object.freeze({
  CART: 'ecommerce_cart_v1',
});

export const storage = {
  get(key, fallback = null) {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return fallback;
      const raw = window.localStorage.getItem(key);
      if (raw == null) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      console.warn(`storage.get(${key}) failed:`, err.message);
      return fallback;
    }
  },

  set(key, value) {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return false;
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.warn(`storage.set(${key}) failed:`, err.message);
      return false;
    }
  },

  remove(key) {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return false;
      window.localStorage.removeItem(key);
      return true;
    } catch (err) {
      console.warn(`storage.remove(${key}) failed:`, err.message);
      return false;
    }
  },
};
