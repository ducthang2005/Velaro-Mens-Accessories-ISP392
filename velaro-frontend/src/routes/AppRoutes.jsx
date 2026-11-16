import { Routes, Route, Navigate } from 'react-router-dom'
import { ROLES } from '../constants/role';

// AUTH
import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'
import ForgotPassword from '../pages/auth/ForgotPassword'
import ProductsPage from '../pages/public/ProductsPage'

// PUBLIC
import HomePage from '../pages/public/HomePage'
import ProductDetail from '../pages/public/ProductDetail';
import ComboDetail from '../pages/public/ComboDetail';
import ComboPage from '../pages/public/ComboPage';
import CartPage from '../pages/public/CartPage'
import ReturnPolicyPage from '../pages/public/ReturnPolicyPage'
import ShoppingGuidePage from '../pages/public/ShoppingGuidePage'
import TermsOfServicePage from '../pages/public/TermsOfServicePage'

// CUSTOMER
import CustomerProfile from '../pages/customer/Profile'
import MyVouchersPage from '../pages/customer/MyVouchersPage'
import CheckoutPage from '../pages/customer/CheckoutPage'
import BankTransferPage from '../pages/customer/BankTransferPage'
import PaymentReturnPage from '../pages/customer/PaymentReturnPage'
import OrderPage from '../pages/customer/OrderPage'
import OrderDetail from '../pages/customer/OrderDetail'
import MySupportTickets from '../pages/customer/MySupportTickets'

// DASHBOARDS
import SecurityLogs from '../pages/admin/SecurityLogs'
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
import BrandListPage from '../pages/manager/BrandListPage' // Đã chuyển sang import từ thư mục manager
import CustomerList from '../pages/manager/CustomerList'
import ShipmentPage from '../pages/manager/ShipmentPage'
import ReturnManagement from '../pages/manager/ReturnManagement'
import VoucherManagePage from '../pages/manager/VoucherManagePage'

// ADMIN PAGES
import InternalAccounts from '../pages/admin/InternalAccounts'

//CATEGORY
import CategoryList from '../pages/manager/CategoryList'

// INVENTORY
import InventoryPage from '../pages/manager/InventoryPage'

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
        path="/products/:id"
        element={
          <MainLayout>
            <ProductDetail />
          </MainLayout>
        }
      />

      <Route
        path="/combos"
        element={
          <MainLayout>
            <ComboPage />
          </MainLayout>
        }
      />

      <Route
        path="/combo/:id"
        element={
          <MainLayout>
            <ComboDetail />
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

      {/* ================= POLICIES & DISCOVERY ================= */}
      <Route
        path="/policy/returns"
        element={
          <MainLayout>
            <ReturnPolicyPage />
          </MainLayout>
        }
      />
      <Route
        path="/policy/guide"
        element={
          <MainLayout>
            <ShoppingGuidePage />
          </MainLayout>
        }
      />
      <Route
        path="/policy/terms"
        element={
          <MainLayout>
            <TermsOfServicePage />
          </MainLayout>
        }
      />
      {/* ================= AUTH ================= */}
      <Route path="/login" element={<AuthLayout><Login /></AuthLayout>} />
      <Route path="/register" element={<AuthLayout><Register /></AuthLayout>} />
      <Route path="/forgot-password" element={<AuthLayout><ForgotPassword /></AuthLayout>} />

      {/* ================= CUSTOMER ================= */}
      <Route
        path="/customer/profile"
        element={<ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}><MainLayout><CustomerProfile /></MainLayout></ProtectedRoute>}
      />
      <Route
        path="/customer/vouchers"
        element={<ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}><MainLayout><MyVouchersPage /></MainLayout></ProtectedRoute>}
      />
      <Route
        path="/customer/checkout"
        element={<ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}><MainLayout><CheckoutPage /></MainLayout></ProtectedRoute>}
      />
      <Route
        path="/customer/checkout/bank-transfer/:orderCode"
        element={<ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}><MainLayout><BankTransferPage /></MainLayout></ProtectedRoute>}
      />
            <Route
        path="/customer/payments/return"
        element={<ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}><MainLayout><PaymentReturnPage /></MainLayout></ProtectedRoute>}
      />
      <Route
        path="/customer/orders"
        element={<ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}><MainLayout><OrderPage /></MainLayout></ProtectedRoute>}
      />
      <Route
        path="/customer/orders/:id"
        element={<ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}><MainLayout><OrderDetail /></MainLayout></ProtectedRoute>}
      />
      <Route
        path="/customer/support"
        element={<ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}><MainLayout><MySupportTickets /></MainLayout></ProtectedRoute>}
      />

      {/* ================= ADMIN ================= */}
      <Route
        path="/admin"
        element={<Navigate to="/admin/accounts" replace />}
      />
      <Route
        path="/admin/dashboard"
        element={<Navigate to="/admin/accounts" replace />}
      />
      <Route
        path="/admin/*"
        element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><AdminLayout /></ProtectedRoute>}
      >
        <Route index element={<Navigate to="accounts" replace />} />
        <Route path="accounts" element={<InternalAccounts />} />
        <Route path="security-logs" element={<SecurityLogs />} />
      </Route>

      {/* ================= MANAGER ================= */}
      <Route
        path="/manager"
        element={<Navigate to="/manager/dashboard" replace />}
      />
      {[
        "/manager/dashboard",
        "/manager/products",
        "/manager/categories",
        "/manager/combos",
        "/manager/orders",
        "/manager/returns",
        "/manager/shipments",
        "/manager/customers",
        "/manager/brands",
        "/manager/vouchers",
        "/manager/inventory"
      ].map((path) => (
        <Route
          key={path}
          path={path}
          element={<ProtectedRoute allowedRoles={[ROLES.MANAGER]}><MainLayout><ManagerDashboard /></MainLayout></ProtectedRoute>}
        />
      ))}

      {/* ================= STAFF ================= */}
      <Route
        path="/staff"
        element={<Navigate to="/staff/dashboard" replace />}
      />
      {[
        "/staff/dashboard",
        "/staff/orders",
        "/staff/support",
        "/staff/returns"
      ].map((path) => (
        <Route
          key={path}
          path={path}
          element={<ProtectedRoute allowedRoles={[ROLES.STAFF]}><MainLayout><StaffDashboard /></MainLayout></ProtectedRoute>}
        />
      ))}

    </Routes>
  )
}