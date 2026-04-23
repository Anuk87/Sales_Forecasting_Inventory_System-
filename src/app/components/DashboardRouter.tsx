import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { AdminDashboard } from '../pages/AdminDashboard';
import { ShopOwnerDashboard } from '../pages/ShopOwnerDashboard';
import { SupplierDashboard } from '../pages/SupplierDashboard';
import { Navigate } from 'react-router';

export function DashboardRouter() {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  switch (user.role) {
    case 'admin':
      return <AdminDashboard />;
    case 'shop_owner':
      return <ShopOwnerDashboard />;
    case 'supplier':
      return <SupplierDashboard />;
    default:
      return <Navigate to="/login" replace />;
  }
}
