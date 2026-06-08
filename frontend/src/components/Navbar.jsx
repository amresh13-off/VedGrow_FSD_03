import { Link, NavLink } from 'react-router-dom';
import { useState } from 'react';
import { useCart } from '../hooks/useCart';

/**
 * Top navigation bar.
 * - Sticky on scroll
 * - Mobile-friendly hamburger menu
 * - Cart badge shows the total number of items
 */
const Navbar = () => {
  const { totalItems } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary-100 text-primary-800'
        : 'text-gray-700 hover:bg-stone-100'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-stone-200">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2">
            <svg className="w-7 h-7 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            <span className="text-lg font-bold text-gray-900 hidden sm:inline">
              <span className="text-primary-600">Bazaar</span>
            </span>
          </Link>

          {/* Right side — nav links + cart + hamburger */}
          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-1">
              <NavLink to="/" end className={linkClass}>
                Home
              </NavLink>
              <NavLink to="/products" className={linkClass}>
                Products
              </NavLink>
              <NavLink to="/admin" className={linkClass}>
                Admin
              </NavLink>
            </div>
            <Link
              to="/cart"
              className="relative inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-stone-100"
              aria-label={`Cart (${totalItems} items)`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
              </svg>
              <span className="hidden sm:inline">Cart</span>
              <span
                className={`absolute -top-1 -right-1 bg-primary-600 text-white text-xs font-semibold rounded-full min-w-[20px] h-5 px-1 flex items-center justify-center transition-all duration-200 ease-out motion-reduce:transition-none ${
                  totalItems > 0 ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
                }`}
              >
                {totalItems > 99 ? '99+' : totalItems}
              </span>
            </Link>

            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden p-2.5 rounded-lg text-gray-700 hover:bg-stone-100"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-200 ease-out motion-reduce:transition-none ${
            mobileOpen ? 'max-h-56 opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="pb-4 flex flex-col gap-1.5">
            <NavLink to="/" end className={linkClass} onClick={() => setMobileOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/products" className={linkClass} onClick={() => setMobileOpen(false)}>
              Products
            </NavLink>
            <NavLink to="/admin" className={linkClass} onClick={() => setMobileOpen(false)}>
              Admin
            </NavLink>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
