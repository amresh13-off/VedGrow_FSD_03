/**
 * Shared application constants.
 * Centralised here so controllers, services and the frontend can import from one place.
 */

const CATEGORIES = Object.freeze([
  'Electronics',
  'Fashion',
  'Books',
  'Gaming',
  'Accessories',
]);

const PAGINATION_DEFAULTS = Object.freeze({
  PAGE: 1,
  LIMIT: 12,
  MAX_LIMIT: 100,
});

module.exports = {
  CATEGORIES,
  PAGINATION_DEFAULTS,
};
