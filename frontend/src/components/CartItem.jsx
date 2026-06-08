import Button from './Button';
import ProductImage from './ProductImage';
import { useCart } from '../hooks/useCart';

/**
 * Single line in the cart list.
 * - Image, name, price, quantity stepper, line total, remove button
 */
const CartItem = ({ item }) => {
  const { increaseQty, decreaseQty, removeFromCart } = useCart();

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 bg-white border border-stone-200 rounded-2xl animate-fade-in-scale motion-reduce:animate-fadeIn">
      <div className="w-20 h-20 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
        <ProductImage src={item.imageUrl} alt={item.name} category={item.category} className="w-full h-full object-cover" iconClass="w-8 h-8" />
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-semibold text-gray-900 truncate">{item.name}</h3>
        <p className="text-xs text-gray-500 mt-0.5">{item.category}</p>
        <p className="text-sm font-medium text-gray-900 mt-1">
          ${Number(item.price).toFixed(2)} each
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => decreaseQty(item.id)}
          aria-label={`Decrease quantity of ${item.name}`}
        >
          −
        </Button>
        <span
          className="w-8 text-center font-medium text-sm"
          aria-label={`Quantity: ${item.qty}`}
        >
          {item.qty}
        </span>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => increaseQty(item.id)}
          disabled={item.stock > 0 && item.qty >= item.stock}
          aria-label={`Increase quantity of ${item.name}`}
        >
          +
        </Button>
      </div>

      <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:min-w-[100px]">
        <span className="text-base font-bold text-gray-900">
          ${(item.price * item.qty).toFixed(2)}
        </span>
        <button
          type="button"
          onClick={() => removeFromCart(item.id)}
          className="text-xs text-red-600 hover:text-red-800 hover:underline px-2 py-1.5 -mr-2"
        >
          Remove
        </button>
      </div>
    </div>
  );
};

export default CartItem;
