import { useEffect, useState } from 'react';

/**
 * Debounce a fast-changing value.
 * Returns the value only after it has remained stable for `delay` ms.
 *
 * @param {*} value - the value to debounce
 * @param {number} delay - milliseconds to wait
 * @returns the debounced value
 */
export const useDebounce = (value, delay = 300) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
};
