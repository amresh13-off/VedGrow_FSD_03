import { useEffect, useRef, useState } from 'react';

/**
 * Debounced search input.
 * - Calls `onSearch(value)` only after the user stops typing for `delay` ms
 * - Pressing Enter or Escape flushes immediately
 * - Clear (✕) button appears when there's a value
 * - Controlled value lives in the parent (so it can live in the URL too)
 */
const SearchBar = ({
  value = '',
  onSearch,
  placeholder = 'Search products…',
  delay = 250,
  autoFocus = false,
}) => {
  const [local, setLocal] = useState(value);
  const timerRef = useRef(null);
  const isFirst = useRef(true);
  const inputRef = useRef(null);

  // Debounce local -> parent
  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => onSearch?.(local), delay);
    return () => clearTimeout(timerRef.current);
  }, [local, delay, onSearch]);

  // External value changes (e.g. clear button) sync into the input
  useEffect(() => {
    setLocal(value);
  }, [value]);

  const flush = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    onSearch?.(local);
  };

  const clear = () => {
    setLocal('');
    onSearch?.('');
    inputRef.current?.focus();
  };

  return (
    <div className="relative w-full">
      <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 pointer-events-none" aria-hidden>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </span>
      <input
        ref={inputRef}
        type="search"
        role="searchbox"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') flush();
          if (e.key === 'Escape' && local) {
            e.preventDefault();
            clear();
          }
        }}
        placeholder={placeholder}
        autoFocus={autoFocus}
         className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-primary-500"
        aria-label="Search products"
      />
      {local && (
        <button
          type="button"
          onClick={clear}
          className="absolute inset-y-1 right-1 flex items-center justify-center w-10 text-gray-400 hover:text-gray-600"
          aria-label="Clear search"
        >
          ✕
        </button>
      )}
    </div>
  );
};

export default SearchBar;
