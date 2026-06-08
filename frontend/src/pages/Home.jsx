import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import HeroCarousel from '../components/HeroCarousel';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorState from '../components/ErrorState';
import { productService } from '../services/productService';

/**
 * Home / landing page.
 * - Hero section
 * - Featured products (latest 8)
 * - Quick links to all categories
 */
const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const { products } = await productService.list({ limit: 16, sort: '-createdAt' });
      setProducts(products);
    } catch (err) {
      setError(err.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-10">
      <HeroCarousel />

      {/* Featured */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Latest products</h2>
          <Link to="/products" className="text-sm text-primary-600 hover:underline">
            View all →
          </Link>
        </div>

        {loading && <LoadingSpinner size="w-10 h-10" />}
        {error && <ErrorState message={error} onRetry={load} />}

        {!loading && !error && products.length === 0 && (
          <div className="rounded-2xl border border-dashed border-stone-300 p-10 text-center text-gray-500">
            No products yet. Be the first to{' '}
            <Link to="/admin/products/new" className="text-primary-600 hover:underline">
              add one
            </Link>
            .
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {products.map((p, i) => (
              <div key={p.id} className="animate-fade-in-scale motion-reduce:animate-fadeIn" style={{ animationDelay: `${i * 0.06}s`, animationFillMode: 'backwards' }}>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
