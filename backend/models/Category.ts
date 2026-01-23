
import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, 'Please add a category name'],
    trim: true,
    unique: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  description: {
    type: String,
    default: ''
  },
  bannerImage: {
    type: String,
    required: [true, 'Please add a banner image URL']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual to count products in this category (requires lookup in aggregation usually, 
// but here we define the relationship for population)
categorySchema.virtual('products', {
  ref: 'Product',
  localField: 'name',
  foreignField: 'category',
  justOne: false,
  count: true // Only get the count
});

const Category = mongoose.model('Category', categorySchema);
export default Category;
