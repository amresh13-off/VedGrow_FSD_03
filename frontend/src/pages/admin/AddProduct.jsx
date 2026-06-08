import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProductForm from '../../components/ProductForm';
import { productService } from '../../services/productService';
import { normaliseError } from '../../services/api';
import { useToast } from '../../hooks/useToast';

const AddProduct = () => {
  const navigate = useNavigate();
  const toast = useToast();

  const [serverErrors, setServerErrors] = useState(null);
  const [serverError, setServerError] = useState(null);

  const handleSubmit = async (formData) => {
    // Clear any prior server errors
    setServerErrors(null);
    setServerError(null);
    try {
      const product = await productService.create(formData);
      toast.success(`"${product.name}" was created`);
      navigate('/admin', { replace: true });
    } catch (err) {
      const normalised = normaliseError(err);
      setServerErrors(normalised.errors || null);
      setServerError(normalised.message || 'Failed to create product');
    }
  };

  return (
    <div className="space-y-4 max-w-2xl">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Add product</h2>
        <p className="text-sm text-gray-500">
          Create a new product entry. The image will be uploaded to Cloudinary.
        </p>
      </div>
      <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm">
        <ProductForm
          onSubmit={handleSubmit}
          submitText="Create product"
          onCancel={() => navigate('/admin')}
          serverErrors={serverErrors}
          serverError={serverError}
        />
      </div>
    </div>
  );
};

export default AddProduct;
