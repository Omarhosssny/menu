const jwt = require('jsonwebtoken');
const Restaurant = require('../models/Restaurant');
const Customer = require('../models/Customer');

exports.protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'غير مصرح لك بالوصول'
      });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Try to find restaurant first
      const restaurant = await Restaurant.findById(decoded.id).select('-password');
      if (restaurant) {
        req.restaurant = restaurant;
        req.user = { id: restaurant._id, type: 'restaurant' };
        return next();
      }

      // Try to find customer
      const customer = await Customer.findById(decoded.id).select('-password');
      if (customer) {
        req.customer = customer;
        req.user = { id: customer._id, type: 'customer' };
        return next();
      }

      return res.status(401).json({
        success: false,
        message: 'المستخدم غير موجود'
      });
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'رمز غير صالح'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في المصادقة',
      error: error.message
    });
  }
};

// Middleware to protect restaurant routes only
exports.restaurantOnly = async (req, res, next) => {
  if (!req.restaurant) {
    return res.status(403).json({
      success: false,
      message: 'هذه الصفحة متاحة فقط لأصحاب المطاعم'
    });
  }
  next();
};
