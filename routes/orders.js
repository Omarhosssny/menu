const express = require('express');
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const { protect, restaurantOnly } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/orders
// @desc    Create new order (public)
// @access  Public
router.post('/', [
  body('restaurant').notEmpty().withMessage('المطعم مطلوب'),
  body('customerName').notEmpty().withMessage('اسم العميل مطلوب'),
  body('customerPhone').notEmpty().withMessage('رقم الهاتف مطلوب'),
  body('orderType').isIn(['dine-in', 'pickup', 'delivery']).withMessage('نوع الطلب غير صالح'),
  body('items').isArray({ min: 1 }).withMessage('يجب إضافة منتج واحد على الأقل')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { restaurant, customerName, customerPhone, orderType, deliveryAddress, items, notes } = req.body;

    // Calculate totals
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItemId);
      
      if (!menuItem || !menuItem.isAvailable || !menuItem.isActive) {
        return res.status(400).json({
          success: false,
          message: `المنتج ${item.name} غير متاح`
        });
      }

      let itemSubtotal = menuItem.price * item.quantity;
      
      // Add extras
      if (item.extras && item.extras.length > 0) {
        item.extras.forEach(extra => {
          itemSubtotal += extra.price * item.quantity;
        });
      }

      subtotal += itemSubtotal;

      orderItems.push({
        menuItem: menuItem._id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: item.quantity,
        extras: item.extras || [],
        subtotal: itemSubtotal
      });
    }

    const deliveryFee = orderType === 'delivery' ? 10 : 0; // يمكن جعلها قابلة للتعديل
    const total = subtotal + deliveryFee;

    const order = await Order.create({
      restaurant,
      customerName,
      customerPhone,
      orderType,
      deliveryAddress: orderType === 'delivery' ? deliveryAddress : '',
      items: orderItems,
      subtotal,
      deliveryFee,
      total,
      notes
    });

    res.status(201).json({
      success: true,
      order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في إنشاء الطلب',
      error: error.message
    });
  }
});

// All routes below require restaurant authentication
router.use(protect, restaurantOnly);

// @route   GET /api/orders
// @desc    Get all orders for restaurant
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { status, startDate, endDate } = req.query;
    const query = { restaurant: req.restaurant._id };

    if (status) {
      query.status = status;
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const orders = await Order.find(query)
      .populate('items.menuItem', 'name image')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({
      success: true,
      orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب الطلبات',
      error: error.message
    });
  }
});

// @route   GET /api/orders/:id
// @desc    Get single order
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      restaurant: req.restaurant._id
    }).populate('items.menuItem', 'name image');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'الطلب غير موجود'
      });
    }

    res.json({
      success: true,
      order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب الطلب',
      error: error.message
    });
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status
// @access  Private
router.put('/:id/status', [
  body('status').isIn(['new', 'preparing', 'ready', 'delivered', 'cancelled']).withMessage('حالة الطلب غير صالحة')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      restaurant: req.restaurant._id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'الطلب غير موجود'
      });
    }

    order.status = req.body.status;
    await order.save();

    res.json({
      success: true,
      order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث حالة الطلب',
      error: error.message
    });
  }
});

module.exports = router;
