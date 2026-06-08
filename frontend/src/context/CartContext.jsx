import { createContext, useEffect, useMemo, useReducer } from 'react';
import { storage, STORAGE_KEYS } from '../services/storage';
import {
  addItem,
  removeItem,
  increaseQty,
  decreaseQty,
  clearCart,
  totalItems,
  totalPrice,
  sanitiseCart,
} from './cartLogic';

export const CartContext = createContext(null);

const initialState = {
  items: [],
  isHydrated: false, // flips true once we've read localStorage
};

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'HYDRATE':
      return { ...state, items: sanitiseCart(action.payload), isHydrated: true };

    case 'ADD': {
      const { product, qty } = action.payload;
      return { ...state, items: addItem(state.items, product, qty) };
    }

    case 'REMOVE':
      return { ...state, items: removeItem(state.items, action.payload) };

    case 'INCREASE':
      return { ...state, items: increaseQty(state.items, action.payload) };

    case 'DECREASE':
      return { ...state, items: decreaseQty(state.items, action.payload) };

    case 'CLEAR':
      return { ...state, items: clearCart() };

    default:
      return state;
  }
};

/**
 * <CartProvider> wraps the app and exposes cart state + actions
 * through context. Cart state is mirrored to localStorage so a
 * page refresh / new tab keeps the cart.
 */
export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // 1) Hydrate from localStorage on mount.
  useEffect(() => {
    const stored = storage.get(STORAGE_KEYS.CART, []);
    dispatch({ type: 'HYDRATE', payload: stored });
  }, []);

  // 2) Persist to localStorage on every change (after hydration).
  useEffect(() => {
    if (!state.isHydrated) return; // don't overwrite storage on first mount
    storage.set(STORAGE_KEYS.CART, state.items);
  }, [state.items, state.isHydrated]);

  const value = useMemo(
    () => ({
      items: state.items,
      isHydrated: state.isHydrated,

      addToCart: (product, qty = 1) =>
        dispatch({ type: 'ADD', payload: { product, qty } }),
      removeFromCart: (id) => dispatch({ type: 'REMOVE', payload: id }),
      increaseQty: (id) => dispatch({ type: 'INCREASE', payload: id }),
      decreaseQty: (id) => dispatch({ type: 'DECREASE', payload: id }),
      clearCart: () => dispatch({ type: 'CLEAR' }),

      totalItems: totalItems(state.items),
      totalPrice: totalPrice(state.items),
    }),
    [state.items, state.isHydrated]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
