import { Routes, Route } from 'react-router-dom'
import { ROLES } from '../constants/role';

// AUTH
import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'
import ProductsPage from '../pages/public/ProductsPage'

// PUBLIC
import HomePage from '../pages/public/HomePage'
import ProductPage from '../pages/public/ProductPage';
import ProductDetail from '../pages/public/ProductDetail';
import CartPage from '../pages/public/CartPage'

// CUSTOMER
import CustomerProfile from '../pages/customer/Profile'
import CheckoutPage from '../pages/customer/CheckoutPage'
import OrderPage from '../pages/customer/OrderPage'
import OrderDetail from '../pages/customer/OrderDetail'

// DASHBOARDS
import AdminDashboard from '../pages/admin/Dashboard'
import SecurityLogs from '../pages/admin/SecurityLogs'
import BackupRestore from '../pages/admin/BackupRestore'
import StaffDashboard from '../pages/staff/Dashboard'
import ManagerDashboard from '../pages/manager/Dashboard'

// LAYOUTS
import MainLayout from '../layouts/MainLayout'
import AuthLayout from '../layouts/AuthLayout'
import AdminLayout from '../layouts/AdminLayout'

// GUARD
import ProtectedRoute from '../guards/ProtectedRoute'
// MANAGER PAGES
import ProductList from '../pages/manager/ProductList'
// ADMIN
import InternalAccounts from '../pages/admin/InternalAccounts'
//CATEGORY
import CategoryList from '../pages/manager/CategoryList'
export default function AppRoutes() {
  return (
    <Routes>

      {/* ================= PUBLIC ================= */}
      <Route
        path="/"
        element={
          <MainLayout>
            <HomePage />
          </MainLayout>

        }
      />
      {/* ================= Products ================= */}
      <Route
        path="/products"
        element={
          <MainLayout>
            <ProductsPage />
          </MainLayout>
        }
      />
      <Route
        path="/products"
        element={
          <MainLayout>
            <ProductPage />
          </MainLayout>
        }
      />

      <Route
        path="/products/:id"
        element={
          <MainLayout>
            <ProductDetail />
          </MainLayout>
        }
      />

      <Route
        path="/cart"
        element={
          <MainLayout>
            <CartPage />
          </MainLayout>
        }
      />
      <Route
        path="/manager/categories"
        element={
          <ProtectedRoute allowedRoles={['manager']}>
            <MainLayout>
              <CategoryList />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      {/* ================= AUTH ================= */}
      <Route
        path="/login"
        element={
          <AuthLayout>
            <Login />
          </AuthLayout>
        }
      />

      <Route
        path="/register"
        element={
          <AuthLayout>
            <Register />
          </AuthLayout>
        }
      />

      {/* ================= CUSTOMER ================= */}
      {/* Route dành cho khách hàng xem và chỉnh sửa Profile (Admin không được vào đây) */}
      <Route
        path="/customer/profile"
        element={
          <ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}>
            <MainLayout>
              <CustomerProfile />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/customer/checkout"
        element={
          <ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}>
            <MainLayout>
              <CheckoutPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/customer/orders"
        element={
          <ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}>
            <MainLayout>
              <OrderPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/customer/orders/:id"
        element={
          <ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}>
            <MainLayout>
              <OrderDetail />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* ================= ADMIN ================= */}
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="accounts" element={<InternalAccounts />} />
        <Route path="security-logs" element={<SecurityLogs />} />
        <Route path="backups" element={<BackupRestore />} />
      </Route>

      {/* ================= MANAGER ================= */}
      <Route
        path="/manager/dashboard"
        element={
          <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
            <MainLayout>
              <ManagerDashboard />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* THÊM VÀO ĐÂY */}
      <Route
        path="/manager/products"
        element={
          <ProtectedRoute allowedRoles={['manager']}>
            <MainLayout>
              <ProductList />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* ================= STAFF ================= */}
      <Route
        path="/staff/dashboard"
        element={
          <ProtectedRoute allowedRoles={[ROLES.STAFF]}>
            <MainLayout>
              <StaffDashboard />
            </MainLayout>
          </ProtectedRoute>
        }
      />

    </Routes>
  )
}