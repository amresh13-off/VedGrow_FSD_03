const mongoose = require('mongoose');
const { CATEGORIES } = require('../config/constants');

/**
 * Sub-schema for image storage.
 * Stores the Cloudinary URL + public_id so we can delete the asset later.
 * publicId is optional in dev when images are external URLs.
 */
const imageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true,
    },
    publicId: {
      type: String,
      default: null,
    },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      minlength: [2, 'Product name must be at least 2 characters'],
      maxlength: [100, 'Product name cannot exceed 100 characters'],
      index: true,
    },

    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },

    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price cannot be negative'],
    },

    category: {
      type: String,
      required: [true, 'Product category is required'],
      enum: {
        values: CATEGORIES,
        message: `Category must be one of: ${CATEGORIES.join(', ')}`,
      },
      index: true,
    },

    image: {
      type: imageSchema,
      required: [true, 'Product image is required'],
    },

    stock: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Stock cannot be negative'],
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt automatically
    versionKey: false, // removes __v from JSON output
  }
);

/**
 * Full-text index for search (Phase 7).
 * Allows $text queries, but we'll also use $regex for partial matches
 * so the UI can match any substring the user types.
 */
productSchema.index({ name: 'text', description: 'text' });

/**
 * Compound index optimised for the listing page:
 * filter by category, sort by newest first.
 */
productSchema.index({ category: 1, createdAt: -1 });

/**
 * Normalise the category to title case on save
 * (e.g. "electronics" -> "Electronics") so DB stays clean
 * even if a client sends the wrong casing.
 * Mongoose 9 uses async pre-hooks (no `next` callback).
 */
productSchema.pre('validate', async function () {
  if (this.category && typeof this.category === 'string') {
    const lower = this.category.toLowerCase();
    const match = CATEGORIES.find((c) => c.toLowerCase() === lower);
    if (match) this.category = match;
  }
});

/**
 * Strip the image sub-document wrapper for cleaner API output.
 * Reshape: { image: { url, publicId } } -> { imageUrl: url, imagePublicId: id }
 * Keeps the response shape stable for the frontend.
 */
productSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id;
    ret.imageUrl = ret.image?.url ?? null;
    ret.imagePublicId = ret.image?.publicId ?? null;
    delete ret._id;
    delete ret.image;
    return ret;
  },
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;
