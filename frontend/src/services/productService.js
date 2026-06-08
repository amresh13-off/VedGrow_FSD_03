import api from './api';

/**
 * Thin wrapper over the Axios instance.
 * The frontend never sees the raw HTTP — it asks for typed data and
 * either gets the body or a normalised error.
 */
export const productService = {
  /**
   * List products with optional search/filter/pagination.
   * params: { search, category, page, limit, sort }
   * returns: { products, pagination }
   */
  list: async (params = {}) => {
    const { data } = await api.get('/products', { params });
    return { products: data.data, pagination: data.pagination };
  },

  /**
   * Get a single product by id.
   */
  get: async (id) => {
    const { data } = await api.get(`/products/${id}`);
    return data.data;
  },

  /**
   * List the valid categories from the backend.
   */
  getCategories: async () => {
    const { data } = await api.get('/products/categories');
    return data.data;
  },

  /**
   * List categories with product counts: [{ name, count }].
   * Always returns 5 entries (zero-count categories are preserved).
   */
  getCategoryStats: async () => {
    const { data } = await api.get('/products/categories/stats');
    return data.data;
  },

  /**
   * Create a product.
   * Accepts a FormData body (when an image file is included) OR a plain object.
   */
  create: async (payload) => {
    const isFormData = payload instanceof FormData;
    const { data } = await api.post('/products', payload, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
    });
    return data.data;
  },

  /**
   * Update a product by id.
   */
  update: async (id, payload) => {
    const isFormData = payload instanceof FormData;
    const { data } = await api.put(`/products/${id}`, payload, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
    });
    return data.data;
  },

  /**
   * Delete a product by id.
   */
  remove: async (id) => {
    const { data } = await api.delete(`/products/${id}`);
    return data.data;
  },
};
