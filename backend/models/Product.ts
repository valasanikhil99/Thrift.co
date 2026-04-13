import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, 'Please add a product name'],
    trim: true
  },
  description: { 
    type: String, 
    required: [true, 'Please add a description'] 
  },
  price: { 
    type: Number, 
    required: [true, 'Please add a price'],
    min: [0, 'Price must be positive']
  },
  category: { 
    type: String, 
    required: [true, 'Please select a category'],
    index: true // Indexed for faster filtering
  },
  sizes: {
    type: [String],
    required: true,
    default: ['S', 'M', 'L', 'XL']
  },
  images: {
    type: [String],
    required: true
  },
  stock: { 
    type: Number, 
    required: true, 
    default: 0,
    min: [0, 'Stock cannot be negative']
  },
  isNewArrival: { type: Boolean, default: false },
  isBestSeller: { type: Boolean, default: false },
  status: {
    type: String,
    enum: ['ACTIVE', 'DRAFT', 'ARCHIVED'],
    default: 'ACTIVE'
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, { 
  timestamps: true 
});

const Product = mongoose.model('Product', productSchema);
export default Product;