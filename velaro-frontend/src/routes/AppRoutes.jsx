import { Routes, Route } from 'react-router-dom'

import HomePage from '../pages/public/HomePage'
import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'

// CUSTOMER
import CustomerProfile from '../pages/customer/Profile'

// DASHBOARDS
import AdminDashboard from '../pages/admin/Dashboard'
import StaffDashboard from '../pages/staff/Dashboard'
import ManagerDashboard from '../pages/manager/Dashboard'

// LAYOUTS
import MainLayout from '../layouts/MainLayout'
import AuthLayout from '../layouts/AuthLayout'

// GUARD
import ProtectedRoute from '../guards/ProtectedRoute'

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
          <ProtectedRoute allowedRoles={['customer']}>
            <MainLayout>
              <CustomerProfile />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* ================= ADMIN ================= */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <MainLayout>
              <AdminDashboard />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* ================= MANAGER ================= */}
      <Route
        path="/manager/dashboard"
        element={
          <ProtectedRoute allowedRoles={['manager']}>
            <MainLayout>
              <ManagerDashboard />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* ================= STAFF ================= */}
      <Route
        path="/staff/dashboard"
        element={
          <ProtectedRoute allowedRoles={['staff']}>
            <MainLayout>
              <StaffDashboard />
            </MainLayout>
          </ProtectedRoute>
        }
      />

    </Routes>
  )
}