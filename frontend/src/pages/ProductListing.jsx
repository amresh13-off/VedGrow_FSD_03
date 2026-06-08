import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';
import Skeleton from '../components/Skeleton';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';
import { productService } from '../services/productService';
import { normaliseError } from '../services/api';

/**
 * Product listing page.
 * - Search via query param `search`
 * - Filter via query param `category`
 * - Pagination via query params `page` and `limit`
 *
 * All filter state lives in the URL so the view is shareable.
 */
const ProductListing = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '12', 10);

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [categories, setCategories] = useState([]);
  const [categoryStats, setCategoryStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Track which request is "current" so out-of-order responses don't overwrite newer state.
  const requestIdRef = useState({ current: 0 })[0];

  // Load products whenever URL params change
  useEffect(() => {
    const myId = ++requestIdRef.current;
    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const { products: list, pagination: pg } = await productService.list({
          search: search || undefined,
          category: category || undefined,
          page,
          limit,
        });
        if (cancelled || myId !== requestIdRef.current) return;
        setProducts(list);
        setPagination(pg);
      } catch (err) {
        if (cancelled || myId !== requestIdRef.current) return;
        setError(normaliseError(err).message);
      } finally {
        if (!cancelled && myId === requestIdRef.current) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [search, category, page, limit, requestIdRef]);

  // Load categories + counts once on mount.
  useEffect(() => {
    Promise.all([productService.getCategories(), productService.getCategoryStats()])
      .then(([cats, stats]) => {
        setCategories(cats);
        setCategoryStats(stats);
      })
      .catch(() => {
        setCategories([]);
        setCategoryStats(null);
      });
  }, []);

  const updateParams = (changes) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([k, v]) => {
      if (v === '' || v == null) next.delete(k);
      else next.set(k, String(v));
    });
    // Any filter change should reset to page 1
    if ('search' in changes || 'category' in changes) next.set('page', '1');
    setSearchParams(next);
  };

  const isSearching = !!search || !!category;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {search ? 'Search results' : 'All products'}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {search ? (
              <>
                {pagination ? `${pagination.total} result${pagination.total === 1 ? '' : 's'} for` : 'Results for'}{' '}
                <span className="font-semibold text-gray-700">"{search}"</span>
              </>
            ) : (
              'Search and filter to find what you’re looking for.'
            )}
          </p>
        </div>
        {isSearching && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => updateParams({ search: '', category: '' })}
          >
            Clear filters
          </Button>
        )}
      </div>

      {/* Search + filter row */}
      <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-4 shadow-sm">
        <SearchBar
          value={search}
          onSearch={(v) => updateParams({ search: v })}
          placeholder="Search by name or keyword…"
        />
        <CategoryFilter
          categories={categories}
          stats={categoryStats}
          value={category}
          onChange={(v) => updateParams({ category: v })}
        />
      </div>

      {/* Results */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} variant="card" className="animate-fade-in-scale motion-reduce:animate-fadeIn" style={{ animationDelay: `${i * 0.04}s`, animationFillMode: 'backwards' }} />
          ))}
        </div>
      )}

      {error && <ErrorState message={error} onRetry={() => updateParams({})} />}

      {!loading && !error && products.length === 0 && (
        <EmptyState
          title={isSearching ? 'No matches' : 'No products yet'}
          description={
            isSearching
              ? 'Try a different keyword or clear the filters.'
              : 'Check back later — new products are added regularly.'
          }
          action={
            isSearching && (
              <Button
                variant="secondary"
                onClick={() => updateParams({ search: '', category: '' })}
              >
                Clear filters
              </Button>
            )
          }
        />
      )}

      {!loading && !error && products.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {products.map((p, i) => (
              <div key={p.id} className="animate-fade-in-scale motion-reduce:animate-fadeIn" style={{ animationDelay: `${i * 0.04}s`, animationFillMode: 'backwards' }}>
                <ProductCard product={p} highlightQuery={search} />
              </div>
            ))}
          </div>

          {pagination && pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => updateParams({ page: page - 1 })}
              >
                ← Prev
              </Button>
              <span className="text-sm text-gray-600 px-2">
                Page {pagination.page} of {pagination.pages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= pagination.pages}
                onClick={() => updateParams({ page: page + 1 })}
              >
                Next →
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ProductListing;
