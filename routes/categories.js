const express = require('express');
const { body, validationResult } = require('express-validator');
const Category = require('../models/Category');
const { protect, restaurantOnly } = require('../middleware/auth');

const router = express.Router();

// All private routes require restaurant authentication
router.use(protect, restaurantOnly);

// @route   GET /api/categories
// @desc    Get all categories for restaurant
// @access  Private
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find({ 
      restaurant: req.restaurant._id,
      isActive: true 
    })
    .sort({ order: 1, createdAt: 1 });

    res.json({
      success: true,
      categories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب الأقسام',
      error: error.message
    });
  }
});

// @route   GET /api/categories/public/:restaurantId
// @desc    Get categories for public menu
// @access  Public
router.get('/public/:restaurantId', async (req, res) => {
  try {
    const categories = await Category.find({ 
      restaurant: req.params.restaurantId,
      isActive: true 
    })
    .sort({ order: 1, createdAt: 1 });

    res.json({
      success: true,
      categories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب الأقسام',
      error: error.message
    });
  }
});

// @route   POST /api/categories
// @desc    Create new category
// @access  Private
router.post('/', [
  body('name').notEmpty().withMessage('اسم القسم مطلوب')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { name, nameEn, description, image, order } = req.body;

    const category = await Category.create({
      restaurant: req.restaurant._id,
      name,
      nameEn,
      description,
      image,
      order: order || 0
    });

    res.status(201).json({
      success: true,
      category
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في إنشاء القسم',
      error: error.message
    });
  }
});

// @route   PUT /api/categories/:id
// @desc    Update category
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    const category = await Category.findOne({
      _id: req.params.id,
      restaurant: req.restaurant._id
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'القسم غير موجود'
      });
    }

    const { name, nameEn, description, image, order, isActive } = req.body;

    if (name) category.name = name;
    if (nameEn !== undefined) category.nameEn = nameEn;
    if (description !== undefined) category.description = description;
    if (image !== undefined) category.image = image;
    if (order !== undefined) category.order = order;
    if (isActive !== undefined) category.isActive = isActive;

    await category.save();

    res.json({
      success: true,
      category
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث القسم',
      error: error.message
    });
  }
});

// @route   DELETE /api/categories/:id
// @desc    Delete category
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const category = await Category.findOne({
      _id: req.params.id,
      restaurant: req.restaurant._id
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'القسم غير موجود'
      });
    }

    // Soft delete
    category.isActive = false;
    await category.save();

    res.json({
      success: true,
      message: 'تم حذف القسم بنجاح'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في حذف القسم',
      error: error.message
    });
  }
});

module.exports = router;
