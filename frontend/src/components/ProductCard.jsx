import { Link } from 'react-router-dom';
import Button from './Button';
import Highlight from './Highlight';
import ProductImage from './ProductImage';
import { useCart } from '../hooks/useCart';

/**
 * Card view of a single product. Used on listing pages and search results.
 * - Image with fallback placeholder
 * - Name, category badge, price, stock indicator
 * - Optional `highlightQuery` wraps the matching portion of the name in <mark>
 * - "Add to cart" button
 */
const ProductCard = ({ product, highlightQuery = '' }) => {
  const { addToCart, items } = useCart();
  const inCartQty = items.find((i) => i.id === product.id)?.qty ?? 0;
  const outOfStock = product.stock === 0;
  const stockLow = product.stock > 0 && product.stock <= 5;

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addToCart(product, 1);
  };

  return (
    <Link
      to={`/products/${product.id}`}
      className="group flex flex-col bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden hover:shadow-md hover:border-primary-300 hover:shadow-primary-100/50 transition-all"
    >
      <div className="aspect-square bg-gray-100 overflow-hidden relative">
        <ProductImage src={product.imageUrl} alt={product.name} category={product.category} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" iconClass="w-14 h-14" />
        {outOfStock && (
          <span className="absolute top-2 left-2 bg-red-600 text-white text-xs font-semibold px-2 py-1 rounded">
            Out of stock
          </span>
        )}
        {!outOfStock && stockLow && (
          <span className="absolute top-2 left-2 bg-amber-500 text-white text-xs font-semibold px-2 py-1 rounded">
            Only {product.stock} left
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <span className="text-xs font-semibold text-primary-600/80 uppercase tracking-wide">
          {product.category}
        </span>
        <h3 className="mt-1 text-sm font-semibold text-gray-900 line-clamp-2 group-hover:text-primary-700">
          <Highlight text={product.name} query={highlightQuery} />
        </h3>
        <div className="mt-auto pt-3 flex items-center justify-between gap-2">
          <span className="text-lg font-bold text-gray-900">
            ${Number(product.price).toFixed(2)}
          </span>
          <Button
            size="sm"
            variant={outOfStock ? 'secondary' : 'primary'}
            onClick={handleAdd}
            disabled={outOfStock}
            aria-label={outOfStock ? 'Out of stock' : `Add ${product.name} to cart`}
          >
            {outOfStock ? 'Unavailable' : inCartQty > 0 ? `In cart (${inCartQty})` : 'Add to cart'}
          </Button>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
