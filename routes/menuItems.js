const express = require('express');
const { body, validationResult } = require('express-validator');
const MenuItem = require('../models/MenuItem');
const Category = require('../models/Category');
const { protect, restaurantOnly } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/menu-items/public/:restaurantId
// @desc    Get menu items for public menu
// @access  Public
router.get('/public/:restaurantId', async (req, res) => {
  try {
    const { categoryId } = req.query;
    const query = { 
      restaurant: req.params.restaurantId,
      isActive: true,
      isAvailable: true
    };

    if (categoryId) {
      query.category = categoryId;
    }

    const menuItems = await MenuItem.find(query)
      .populate('category', 'name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      menuItems
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب المنتجات',
      error: error.message
    });
  }
});

// All routes below require restaurant authentication
router.use(protect, restaurantOnly);

// @route   GET /api/menu-items
// @desc    Get all menu items for restaurant
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { categoryId } = req.query;
    const query = { restaurant: req.restaurant._id };

    if (categoryId) {
      query.category = categoryId;
    }

    const menuItems = await MenuItem.find(query)
      .populate('category', 'name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      menuItems
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب المنتجات',
      error: error.message
    });
  }
});

// @route   GET /api/menu-items/:id
// @desc    Get single menu item
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const menuItem = await MenuItem.findOne({
      _id: req.params.id,
      restaurant: req.restaurant._id
    }).populate('category', 'name');

    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
    }

    res.json({
      success: true,
      menuItem
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب المنتج',
      error: error.message
    });
  }
});

// @route   POST /api/menu-items
// @desc    Create new menu item
// @access  Private
router.post('/', [
  body('name').notEmpty().withMessage('اسم المنتج مطلوب'),
  body('price').isNumeric().withMessage('السعر يجب أن يكون رقماً'),
  body('category').notEmpty().withMessage('القسم مطلوب')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { name, nameEn, description, price, category, image, extras, isAvailable } = req.body;

    // Verify category belongs to restaurant
    const categoryDoc = await Category.findOne({
      _id: category,
      restaurant: req.restaurant._id
    });

    if (!categoryDoc) {
      return res.status(404).json({
        success: false,
        message: 'القسم غير موجود'
      });
    }

    const menuItem = await MenuItem.create({
      restaurant: req.restaurant._id,
      category,
      name,
      nameEn,
      description,
      price,
      image,
      extras: extras || [],
      isAvailable: isAvailable !== undefined ? isAvailable : true
    });

    await menuItem.populate('category', 'name');

    res.status(201).json({
      success: true,
      menuItem
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في إنشاء المنتج',
      error: error.message
    });
  }
});

// @route   PUT /api/menu-items/:id
// @desc    Update menu item
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    const menuItem = await MenuItem.findOne({
      _id: req.params.id,
      restaurant: req.restaurant._id
    });

    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
    }

    const { name, nameEn, description, price, category, image, extras, isAvailable, isActive } = req.body;

    if (name) menuItem.name = name;
    if (nameEn !== undefined) menuItem.nameEn = nameEn;
    if (description !== undefined) menuItem.description = description;
    if (price !== undefined) menuItem.price = price;
    if (image !== undefined) menuItem.image = image;
    if (extras !== undefined) menuItem.extras = extras;
    if (isAvailable !== undefined) menuItem.isAvailable = isAvailable;
    if (isActive !== undefined) menuItem.isActive = isActive;

    if (category && category !== menuItem.category.toString()) {
      // Verify category belongs to restaurant
      const categoryDoc = await Category.findOne({
        _id: category,
        restaurant: req.restaurant._id
      });

      if (!categoryDoc) {
        return res.status(404).json({
          success: false,
          message: 'القسم غير موجود'
        });
      }

      menuItem.category = category;
    }

    await menuItem.save();
    await menuItem.populate('category', 'name');

    res.json({
      success: true,
      menuItem
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث المنتج',
      error: error.message
    });
  }
});

// @route   DELETE /api/menu-items/:id
// @desc    Delete menu item
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const menuItem = await MenuItem.findOne({
      _id: req.params.id,
      restaurant: req.restaurant._id
    });

    if (!menuItem) {
      return res.status(404).json({
        success: false,
        message: 'المنتج غير موجود'
      });
    }

    // Soft delete
    menuItem.isActive = false;
    await menuItem.save();

    res.json({
      success: true,
      message: 'تم حذف المنتج بنجاح'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في حذف المنتج',
      error: error.message
    });
  }
});

module.exports = router;
