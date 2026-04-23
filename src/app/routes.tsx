import { createBrowserRouter, Navigate } from 'react-router';
import { LoginPage } from './pages/LoginPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { ShopOwnerDashboard } from './pages/ShopOwnerDashboard';
import { SupplierDashboard } from './pages/SupplierDashboard';
import { ProductsPage } from './pages/ProductsPage';
import { NewOrderPage } from './pages/NewOrderPage';
import { OrdersPage } from './pages/OrdersPage';
import { UploadFilesPage } from './pages/UploadFilesPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { DashboardRouter } from './components/DashboardRouter';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/dashboard',
    element: (
      <ProtectedRoute>
        <DashboardRouter />
      </ProtectedRoute>
    ),
  },
  {
    path: '/products',
    element: (
      <ProtectedRoute allowedRoles={['shop_owner']}>
        <ProductsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/orders/new',
    element: (
      <ProtectedRoute allowedRoles={['shop_owner']}>
        <NewOrderPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/orders',
    element: (
      <ProtectedRoute allowedRoles={['shop_owner']}>
        <OrdersPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/upload-files',
    element: (
      <ProtectedRoute allowedRoles={['shop_owner']}>
        <UploadFilesPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
]);
