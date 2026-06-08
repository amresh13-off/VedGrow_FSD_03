import { useContext } from 'react';
import { CartContext } from '../context/CartContext';

/**
 * Convenience hook for consuming the cart context.
 * Throws a clear error if used outside <CartProvider> so devs
 * find the bug immediately instead of getting silent undefined values.
 */
export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside a <CartProvider>');
  }
  return ctx;
};
