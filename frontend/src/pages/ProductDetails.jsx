import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorState from '../components/ErrorState';
import ProductImage from '../components/ProductImage';
import { productService } from '../services/productService';
import { normaliseError } from '../services/api';
import { useCart } from '../hooks/useCart';

const ProductDetails = () => {
  const { id } = useParams();
  const { addToCart, items } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    productService
      .get(id)
      .then((p) => !cancelled && setProduct(p))
      .catch((err) => {
        const n = normaliseError(err);
        if (!cancelled) setError(n.message);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="py-16">
        <LoadingSpinner size="w-10 h-10" />
      </div>
    );
  }
  if (error) {
    return <ErrorState message={error} />;
  }
  if (!product) return null;

  const inCartQty = items.find((i) => i.id === product.id)?.qty ?? 0;
  const outOfStock = product.stock === 0;

  const handleAdd = () => {
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm animate-fade-in-scale motion-reduce:animate-fadeIn" style={{ animationFillMode: 'backwards' }}>
        <div className="aspect-square bg-gray-100">
          <ProductImage src={product.imageUrl} alt={product.name} category={product.category} className="w-full h-full object-cover" iconClass="w-20 h-20" />
        </div>
      </div>

      <div className="flex flex-col animate-fade-in-up motion-reduce:animate-fadeIn" style={{ animationDelay: '0.15s', animationFillMode: 'backwards' }}>
        <Link
          to="/products"
          className="text-sm text-primary-600 hover:text-primary-700 hover:underline self-start py-2"
        >
          ← Back to products
        </Link>
        <span className="mt-3 text-xs font-semibold uppercase tracking-wide text-primary-600/80">
          {product.category}
        </span>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-gray-900">
          {product.name}
        </h1>
        <p className="mt-2 text-3xl font-bold text-gray-900">
          ${Number(product.price).toFixed(2)}
        </p>

        <p className="mt-4 text-gray-700 leading-relaxed whitespace-pre-line">
          {product.description}
        </p>

        <div className="mt-6 flex items-center gap-2 text-sm">
          <span
            className={
              'inline-block w-2 h-2 rounded-full ' +
              (outOfStock ? 'bg-red-500' : product.stock <= 5 ? 'bg-amber-500' : 'bg-green-500')
            }
            aria-hidden
          />
          <span className="text-gray-700">
            {outOfStock
              ? 'Out of stock'
              : product.stock <= 5
                ? `Only ${product.stock} left in stock`
                : `In stock (${product.stock} available)`}
          </span>
        </div>

        <div className="mt-8 flex items-center gap-3">
          <Button
            size="lg"
            onClick={handleAdd}
            disabled={outOfStock}
            className="min-w-[180px]"
          >
            {outOfStock
              ? 'Out of stock'
              : inCartQty > 0
                ? `Add another (${inCartQty} in cart)`
                : 'Add to cart'}
          </Button>
          {added && (
            <span className="text-sm text-green-600 font-medium animate-bounce-in motion-reduce:animate-fadeIn">✓ Added!</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
