import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ProductForm from '../../components/ProductForm';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorState from '../../components/ErrorState';
import { productService } from '../../services/productService';
import { normaliseError } from '../../services/api';
import { useToast } from '../../hooks/useToast';

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [serverErrors, setServerErrors] = useState(null);
  const [serverError, setServerError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    productService
      .get(id)
      .then((p) => !cancelled && setProduct(p))
      .catch((err) => !cancelled && setError(normaliseError(err).message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleSubmit = async (formData) => {
    setServerErrors(null);
    setServerError(null);
    try {
      const updated = await productService.update(id, formData);
      setProduct(updated);
      toast.success(`"${updated.name}" was updated`);
    } catch (err) {
      const normalised = normaliseError(err);
      setServerErrors(normalised.errors || null);
      setServerError(normalised.message || 'Failed to update product');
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
    return <ErrorState message={error} />;
  }
  if (!product) return null;

  return (
    <div className="space-y-4 max-w-2xl">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Edit product</h2>
        <p className="text-sm text-gray-500">
          Update fields and re-upload an image to replace the current one.
        </p>
      </div>
      <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm">
        <ProductForm
          initial={product}
          onSubmit={handleSubmit}
          submitText="Save changes"
          onCancel={() => navigate('/admin')}
          serverErrors={serverErrors}
          serverError={serverError}
        />
      </div>
    </div>
  );
};

export default EditProduct;
