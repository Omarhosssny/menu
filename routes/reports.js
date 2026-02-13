const express = require('express');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const { protect, restaurantOnly } = require('../middleware/auth');

const router = express.Router();

// All routes require restaurant authentication
router.use(protect, restaurantOnly);

// @route   GET /api/reports/summary
// @desc    Get summary statistics
// @access  Private
router.get('/summary', async (req, res) => {
  try {
    const { period = 'today' } = req.query;
    
    let startDate = new Date();
    let endDate = new Date();

    switch (period) {
      case 'today':
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);
        break;
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
    }

    const orders = await Order.find({
      restaurant: req.restaurant._id,
      createdAt: { $gte: startDate, $lte: endDate },
      status: { $ne: 'cancelled' }
    });

    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Count orders by status
    const statusCounts = {
      new: orders.filter(o => o.status === 'new').length,
      preparing: orders.filter(o => o.status === 'preparing').length,
      ready: orders.filter(o => o.status === 'ready').length,
      delivered: orders.filter(o => o.status === 'delivered').length
    };

    res.json({
      success: true,
      summary: {
        totalOrders,
        totalRevenue,
        averageOrderValue,
        statusCounts
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب التقارير',
      error: error.message
    });
  }
});

// @route   GET /api/reports/top-items
// @desc    Get top selling items
// @access  Private
router.get('/top-items', async (req, res) => {
  try {
    const { limit = 10, period = 'month' } = req.query;
    
    let startDate = new Date();
    switch (period) {
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
    }

    const orders = await Order.find({
      restaurant: req.restaurant._id,
      createdAt: { $gte: startDate },
      status: { $ne: 'cancelled' }
    });

    // Count items
    const itemCounts = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        const itemId = item.menuItem.toString();
        if (!itemCounts[itemId]) {
          itemCounts[itemId] = {
            menuItem: item.menuItem,
            name: item.name,
            quantity: 0,
            revenue: 0
          };
        }
        itemCounts[itemId].quantity += item.quantity;
        itemCounts[itemId].revenue += item.subtotal;
      });
    });

    const topItems = Object.values(itemCounts)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, parseInt(limit));

    // Populate menu item details
    const menuItemIds = topItems.map(item => item.menuItem);
    const menuItems = await MenuItem.find({ _id: { $in: menuItemIds } })
      .select('name image price');

    const topItemsWithDetails = topItems.map(item => {
      const menuItem = menuItems.find(mi => mi._id.toString() === item.menuItem.toString());
      return {
        ...item,
        menuItem: menuItem || null
      };
    });

    res.json({
      success: true,
      topItems: topItemsWithDetails
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب المنتجات الأكثر مبيعاً',
      error: error.message
    });
  }
});

// @route   GET /api/reports/sales-chart
// @desc    Get sales data for chart
// @access  Private
router.get('/sales-chart', async (req, res) => {
  try {
    const { period = 'week' } = req.query;
    
    let startDate = new Date();
    let groupBy = 'day';

    switch (period) {
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        groupBy = 'day';
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        groupBy = 'day';
        break;
      case 'year':
        startDate.setFullYear(startDate.getFullYear() - 1);
        groupBy = 'month';
        break;
    }

    const orders = await Order.find({
      restaurant: req.restaurant._id,
      createdAt: { $gte: startDate },
      status: { $ne: 'cancelled' }
    }).sort({ createdAt: 1 });

    // Group by date
    const salesData = {};
    orders.forEach(order => {
      let key;
      if (groupBy === 'day') {
        key = order.createdAt.toISOString().split('T')[0];
      } else {
        key = `${order.createdAt.getFullYear()}-${String(order.createdAt.getMonth() + 1).padStart(2, '0')}`;
      }

      if (!salesData[key]) {
        salesData[key] = {
          date: key,
          revenue: 0,
          orders: 0
        };
      }

      salesData[key].revenue += order.total;
      salesData[key].orders += 1;
    });

    const chartData = Object.values(salesData).sort((a, b) => 
      new Date(a.date) - new Date(b.date)
    );

    res.json({
      success: true,
      chartData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطأ في جلب بيانات المبيعات',
      error: error.message
    });
  }
});

module.exports = router;
