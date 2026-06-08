import { useState } from 'react';
import Input from './Input';
import Button from './Button';

const CATEGORIES = ['Electronics', 'Fashion', 'Books', 'Gaming', 'Accessories'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

/**
 * Shared product create/edit form.
 *
 * Props:
 *   - initial:      object (default values, used by Edit)
 *   - onSubmit:     async (formData) => void   <-- receives FormData
 *   - submitText:   string (e.g. "Create product")
 *   - onCancel:     () => void
 *   - serverErrors: object  (key -> message) returned by the API
 *                    Merged into local validation errors (server wins)
 *   - serverError:  string  Top-level error banner (e.g. network failure)
 */
const ProductForm = ({
  initial = {},
  onSubmit,
  submitText = 'Save',
  onCancel,
  serverErrors = null,
  serverError = null,
}) => {
  const [name, setName] = useState(initial.name || '');
  const [description, setDescription] = useState(initial.description || '');
  const [price, setPrice] = useState(initial.price ?? '');
  const [category, setCategory] = useState(initial.category || '');
  const [stock, setStock] = useState(initial.stock ?? 0);
  const [imageFile, setImageFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const validate = () => {
    const e = {};
    if (!name.trim() || name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!description.trim() || description.trim().length < 10)
      e.description = 'Description must be at least 10 characters';
    const p = Number(price);
    if (!Number.isFinite(p) || p < 0) e.price = 'Price must be a non-negative number';
    if (!CATEGORIES.includes(category)) e.category = 'Pick a valid category';
    const s = parseInt(stock, 10);
    if (!Number.isFinite(s) || s < 0) e.stock = 'Stock must be a non-negative integer';
    if (imageFile) {
      if (imageFile.size > MAX_IMAGE_BYTES) e.image = 'Image must be 5 MB or smaller';
      else if (!ALLOWED_IMAGE_TYPES.includes(imageFile.type))
        e.image = 'Image must be JPEG, PNG, WEBP or GIF';
    }
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('description', description.trim());
    formData.append('price', String(price));
    formData.append('category', category);
    formData.append('stock', String(parseInt(stock, 10)));
    if (imageFile) formData.append('image', imageFile);

    try {
      setSubmitting(true);
      await onSubmit(formData);
    } catch (err) {
      setSubmitError(err.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  // Merge local validation errors with server errors. Server wins on conflicts
  // because the server's view is the source of truth.
  const mergedErrors = { ...errors, ...(serverErrors || {}) };
  const bannerError = serverError || submitError;
  const imagePreview = imageFile ? URL.createObjectURL(imageFile) : initial.imageUrl;

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <Input
        label="Name"
        name="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        error={mergedErrors.name}
        placeholder="Wireless Mouse"
      />

      <div className="flex flex-col gap-1">
        <label htmlFor="description" className="text-sm font-medium text-gray-700">
          Description<span className="text-red-500 ml-1">*</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the product in detail…"
          required
          className={
            'px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 ' +
            (mergedErrors.description ? 'border-red-400' : 'border-gray-300')
          }
        />
        {mergedErrors.description && (
          <p className="text-xs text-red-600">{mergedErrors.description}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input
          label="Price"
          name="price"
          type="number"
          step="0.01"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
          error={mergedErrors.price}
          placeholder="29.99"
        />
        <div className="flex flex-col gap-1">
          <label htmlFor="category" className="text-sm font-medium text-gray-700">
            Category<span className="text-red-500 ml-1">*</span>
          </label>
          <select
            id="category"
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
            className={
              'px-3 py-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-400 ' +
              (mergedErrors.category ? 'border-red-400' : 'border-gray-300')
            }
          >
            <option value="">Select…</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          {mergedErrors.category && <p className="text-xs text-red-600">{mergedErrors.category}</p>}
        </div>
        <Input
          label="Stock"
          name="stock"
          type="number"
          min="0"
          step="1"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          required
          error={mergedErrors.stock}
          placeholder="0"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">Image</label>
        {imagePreview && (
          <img
            src={imagePreview}
            alt="preview"
            className="w-32 h-32 object-cover rounded-lg border border-gray-200"
          />
        )}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={(e) => setImageFile(e.target.files?.[0] || null)}
          className="block text-sm text-gray-600 file:mr-3 file:py-1.5 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-100 file:text-primary-800 hover:file:bg-primary-200"
        />
        <p className="text-xs text-gray-500">
          JPEG, PNG, WEBP or GIF · max 5 MB
          {initial.imageUrl && !imageFile && ' · leave empty to keep the current image'}
        </p>
        {mergedErrors.image && <p className="text-xs text-red-600">{mergedErrors.image}</p>}
      </div>

      {bannerError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-md text-sm text-red-700">
          {bannerError}
        </div>
      )}

      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" variant="primary" loading={submitting}>
          {submitText}
        </Button>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
};

export default ProductForm;
