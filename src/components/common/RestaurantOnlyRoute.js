import React from 'react';
import { Navigate } from 'react-router-dom';
import { isAuthenticated, isRestaurant } from '../../utils/auth';

const RestaurantOnlyRoute = ({ children }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!isRestaurant()) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default RestaurantOnlyRoute;
