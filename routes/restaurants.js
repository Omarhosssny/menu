const express = require('express');
const Restaurant = require('../models/Restaurant');
const { protect, restaurantOnly } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/restaurants
// @desc    Get all restaurants (for customer homepage)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const restaurants = await Restaurant.find({ isActive: true })
      .select('name image rating address')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      restaurants
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب المطاعم',
      error: error.message
    });
  }
});

// @route   GET /api/restaurants/:id
// @desc    Get single restaurant
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id)
      .select('name image rating address phone');

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'المطعم غير موجود'
      });
    }

    res.json({
      success: true,
      restaurant
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب بيانات المطعم',
      error: error.message
    });
  }
});

// @route   PUT /api/restaurants/me
// @desc    Update current restaurant profile (name, image, address, phone)
// @access  Private (restaurant only)
router.put('/me', protect, restaurantOnly, async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.restaurant._id);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'المطعم غير موجود'
      });
    }

    const { name, phone, address, image } = req.body;

    if (name !== undefined) restaurant.name = name;
    if (phone !== undefined) restaurant.phone = phone;
    if (address !== undefined) restaurant.address = address;
    if (image !== undefined) restaurant.image = image;

    await restaurant.save();

    res.json({
      success: true,
      restaurant: {
        id: restaurant._id,
        name: restaurant.name,
        email: restaurant.email,
        phone: restaurant.phone,
        address: restaurant.address,
        image: restaurant.image,
        rating: restaurant.rating,
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في تحديث بيانات المطعم',
      error: error.message
    });
  }
});

module.exports = router;
