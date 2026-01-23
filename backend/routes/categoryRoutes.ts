
import express from 'express';
import Category from '../models/Category';
import Product from '../models/Product';
import { protect, admin } from '../middleware/authMiddleware';

const router = express.Router();

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find({}).sort({ name: 1 });
    
    // Calculate counts manually or via aggregation for accuracy
    const categoriesWithCount = await Promise.all(categories.map(async (cat: any) => {
      const count = await Product.countDocuments({ category: cat.name });
      return { ...cat.toObject(), itemCount: count };
    }));

    res.json(categoriesWithCount);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching categories' });
  }
});

// @desc    Create a category
// @route   POST /api/categories
// @access  Private/Admin
router.post('/', protect, admin, async (req: any, res: any) => {
  try {
    const { name, description, bannerImage } = req.body;
    const slug = name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');

    const categoryExists = await Category.findOne({ name });
    if (categoryExists) {
      return res.status(400).json({ message: 'Category already exists' });
    }

    const category = await Category.create({
      name,
      slug,
      description,
      bannerImage
    });

    res.status(201).json(category);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Invalid category data' });
  }
});

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Private/Admin
router.put('/:id', protect, admin, async (req: any, res: any) => {
  try {
    const category = await Category.findById(req.params.id);

    if (category) {
      category.name = req.body.name || category.name;
      if (req.body.name) {
         category.slug = req.body.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
      }
      category.description = req.body.description || category.description;
      category.bannerImage = req.body.bannerImage || category.bannerImage;
      category.isActive = req.body.isActive !== undefined ? req.body.isActive : category.isActive;

      const updatedCategory = await category.save();
      res.json(updatedCategory);
    } else {
      res.status(404).json({ message: 'Category not found' });
    }
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Update failed' });
  }
});

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);

    if (category) {
      await category.deleteOne();
      res.json({ message: 'Category removed' });
    } else {
      res.status(404).json({ message: 'Category not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting category' });
  }
});

export default router;
