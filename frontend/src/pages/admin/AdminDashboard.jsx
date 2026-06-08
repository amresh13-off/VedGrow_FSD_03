import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorState from '../../components/ErrorState';
import EmptyState from '../../components/EmptyState';
import StatCard from '../../components/StatCard';
import ProductImage from '../../components/ProductImage';
import { productService } from '../../services/productService';
import { normaliseError } from '../../services/api';
import { useToast } from '../../hooks/useToast';
import { useConfirm } from '../../hooks/useConfirm';

const LOW_STOCK_THRESHOLD = 5;

const AdminDashboard = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const toast = useToast();
  const confirm = useConfirm();

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const { products } = await productService.list({ limit: 100, sort: '-createdAt' });
      setProducts(products);
    } catch (err) {
      setError(normaliseError(err).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(() => {
    const totalStock = products.reduce((sum, p) => sum + (Number(p.stock) || 0), 0);
    const lowStock = products.filter(
      (p) => Number(p.stock) > 0 && Number(p.stock) <= LOW_STOCK_THRESHOLD
    ).length;
    const outOfStock = products.filter((p) => Number(p.stock) === 0).length;
    return {
      total: products.length,
      totalStock,
      lowStock,
      outOfStock,
    };
  }, [products]);

  const handleDelete = async (id, name) => {
    const ok = await confirm({
      title: 'Delete product?',
      message: `"${name}" will be removed from the catalog. This cannot be undone.`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      setDeletingId(id);
      await productService.remove(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      toast.success(`"${name}" was deleted`);
    } catch (err) {
      toast.error(normaliseError(err).message || 'Failed to delete product');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="py-12">
        <LoadingSpinner size="w-10 h-10" />
      </div>
    );
  }
  if (error) {
    return <ErrorState message={error} onRetry={load} />;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Total products" value={stats.total} tone="blue" />
        <StatCard label="Total stock" value={stats.totalStock} tone="green" />
        <StatCard
          label="Low stock"
          value={stats.lowStock}
          tone="amber"
          hint={`≤ ${LOW_STOCK_THRESHOLD} in stock`}
        />
        <StatCard label="Out of stock" value={stats.outOfStock} tone="red" />
      </div>

      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-lg font-semibold text-gray-900">
          Products ({products.length})
        </h2>
        <Link to="/admin/products/new">
          <Button variant="primary" size="sm">
            + Add product
          </Button>
        </Link>
      </div>

      {products.length === 0 ? (
        <EmptyState
          title="No products yet"
          description="Get started by adding your first product to the catalog."
          action={
            <Link to="/admin/products/new">
              <Button variant="primary">Add product</Button>
            </Link>
          }
        />
      ) : (
        <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="text-left px-4 py-3">Product</th>
                  <th className="text-left px-4 py-3">Category</th>
                  <th className="text-right px-4 py-3">Price</th>
                  <th className="text-right px-4 py-3">Stock</th>
                  <th className="text-right px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-stone-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded bg-gray-100 overflow-hidden flex-shrink-0">
                          <ProductImage src={p.imageUrl} alt={p.name} category={p.category} className="w-full h-full object-cover" iconClass="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-gray-900 truncate">{p.name}</p>
                          <p className="text-xs text-gray-500 truncate">{p.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{p.category}</td>
                    <td className="px-4 py-3 text-right text-gray-900 font-medium">
                      ${Number(p.price).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={
                          'inline-block px-2 py-0.5 rounded text-xs font-medium ' +
                          (p.stock === 0
                            ? 'bg-red-100 text-red-700'
                            : p.stock <= LOW_STOCK_THRESHOLD
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-green-100 text-green-700')
                        }
                      >
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <Link to={`/admin/products/${p.id}/edit`}>
                          <Button size="sm" variant="secondary">
                            Edit
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="danger"
                          loading={deletingId === p.id}
                          onClick={() => handleDelete(p.id, p.name)}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
