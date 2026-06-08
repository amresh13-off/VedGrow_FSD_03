import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';

/**
 * Layout for the admin section.
 * Sidebar nav on desktop, top tabs on mobile.
 */
const AdminLayout = () => {
  const location = useLocation();
  const navClass = ({ isActive }) =>
    `block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary-100 text-primary-800'
        : 'text-gray-700 hover:bg-stone-100'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      <Navbar />
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-primary-600/80 font-semibold">
              Admin
            </p>
            <h1 className="text-2xl font-bold text-gray-900">Catalog Management</h1>
          </div>
          <Link
            to="/"
            className="text-sm text-primary-600 hover:text-primary-700 hover:underline"
          >
            ← Back to storefront
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-6">
          <aside>
            <nav className="flex md:flex-col gap-1 overflow-x-auto">
              <NavLink to="/admin" end className={navClass}>
                Dashboard
              </NavLink>
              <NavLink to="/admin/products/new" className={navClass}>
                Add product
              </NavLink>
            </nav>
          </aside>
          <section>
            <div key={location.pathname} className="animate-fade-in-up motion-reduce:animate-fadeIn">
              <Outlet />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
