import { Link } from 'react-router-dom';
import CartItem from '../components/CartItem';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';
import { useCart } from '../hooks/useCart';

const Cart = () => {
  const { items, totalItems, totalPrice, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Looks like you haven't added any products yet."
        action={
          <Link to="/products">
            <Button variant="primary">Browse products</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">
            Your cart ({totalItems} {totalItems === 1 ? 'item' : 'items'})
          </h1>
          <button
            type="button"
            onClick={clearCart}
            className="text-sm text-red-600 hover:underline px-3 py-2 -mr-3"
          >
            Clear cart
          </button>
        </div>
        {items.map((item) => (
          <CartItem key={item.id} item={item} />
        ))}
      </section>

      <aside className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-6 h-fit sticky top-20 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">Order summary</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <dt>Items</dt>
            <dd>{totalItems}</dd>
          </div>
          <div className="flex justify-between text-gray-600">
            <dt>Subtotal</dt>
            <dd>${totalPrice.toFixed(2)}</dd>
          </div>
          <div className="flex justify-between text-gray-600">
            <dt>Shipping</dt>
            <dd>Calculated at checkout</dd>
          </div>
          <div className="border-t border-gray-200 pt-3 mt-3 flex justify-between text-base font-bold text-gray-900">
            <dt>Total</dt>
            <dd>${totalPrice.toFixed(2)}</dd>
          </div>
        </dl>
        <Button variant="primary" size="lg" className="w-full mt-6" disabled>
          Checkout (demo)
        </Button>
        <Link
          to="/products"
          className="block text-center text-sm text-primary-600 hover:underline mt-3 py-2"
        >
          Continue shopping
        </Link>
      </aside>
    </div>
  );
};

export default Cart;
