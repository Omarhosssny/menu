import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Customer Routes
import HomePage from './pages/customer/HomePage';
import RestaurantMenu from './pages/customer/RestaurantMenu';
import Cart from './pages/customer/Cart';
import Checkout from './pages/customer/Checkout';

// Admin Routes
import AdminLogin from './pages/admin/AdminLogin';
import AdminRegister from './pages/admin/AdminRegister';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminCategories from './pages/admin/AdminCategories';
import AdminMenuItems from './pages/admin/AdminMenuItems';
import AdminOrders from './pages/admin/AdminOrders';
import AdminReports from './pages/admin/AdminReports';

// Customer Auth
import CustomerLogin from './pages/customer/CustomerLogin';
import CustomerRegister from './pages/customer/CustomerRegister';

// Protected Route Component
import ProtectedRoute from './components/common/ProtectedRoute';
import RestaurantOnlyRoute from './components/common/RestaurantOnlyRoute';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          {/* Customer Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/restaurant/:id" element={<RestaurantMenu />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />

          {/* Customer Auth */}
          <Route path="/login" element={<CustomerLogin />} />
          <Route path="/register" element={<CustomerRegister />} />

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/register" element={<AdminRegister />} />
          <Route
            path="/admin/dashboard"
            element={
              <RestaurantOnlyRoute>
                <AdminDashboard />
              </RestaurantOnlyRoute>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <RestaurantOnlyRoute>
                <AdminCategories />
              </RestaurantOnlyRoute>
            }
          />
          <Route
            path="/admin/menu-items"
            element={
              <RestaurantOnlyRoute>
                <AdminMenuItems />
              </RestaurantOnlyRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <RestaurantOnlyRoute>
                <AdminOrders />
              </RestaurantOnlyRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <RestaurantOnlyRoute>
                <AdminReports />
              </RestaurantOnlyRoute>
            }
          />

          {/* Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster position="top-center" />
      </div>
    </Router>
  );
}

export default App;
