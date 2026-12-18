import { lazy, Suspense } from 'react';
import VelaroLoader from '../components/common/VelaroLoader';
import { Routes, Route, Navigate } from 'react-router-dom'
import { ROLES } from '../constants/role';

// PUBLIC (Eager cho trang chủ để bảo vệ LCP)
import HomePage from '../pages/public/HomePage'

// LAYOUTS & GUARD (Eager cho MainLayout & ProtectedRoute)
import MainLayout from '../layouts/MainLayout'
import ProtectedRoute from '../guards/ProtectedRoute'

// LAZY ROUTES (Code-splitting toàn bộ các route ngoài trang chủ)
const AuthLayout = lazy(() => import('../layouts/AuthLayout'));
const AdminLayout = lazy(() => import('../layouts/AdminLayout'));
const ManagerLayout = lazy(() => import('../layouts/ManagerLayout'));
const StaffLayout = lazy(() => import('../layouts/StaffLayout'));

// AUTH
const Login = lazy(() => import('../pages/auth/Login'));
const Register = lazy(() => import('../pages/auth/Register'));
const ForgotPassword = lazy(() => import('../pages/auth/ForgotPassword'));

// PUBLIC / CATALOG
const ProductsPage = lazy(() => import('../pages/public/ProductsPage'));
const ProductDetail = lazy(() => import('../pages/public/ProductDetail'));
const ComboDetail = lazy(() => import('../pages/public/ComboDetail'));
const ComboPage = lazy(() => import('../pages/public/ComboPage'));
const CartPage = lazy(() => import('../pages/public/CartPage'));
const ReturnPolicyPage = lazy(() => import('../pages/public/ReturnPolicyPage'));
const ShoppingGuidePage = lazy(() => import('../pages/public/ShoppingGuidePage'));
const TermsOfServicePage = lazy(() => import('../pages/public/TermsOfServicePage'));

// CUSTOMER
const CustomerProfile = lazy(() => import('../pages/customer/Profile'));
const MyVouchersPage = lazy(() => import('../pages/customer/MyVouchersPage'));
const CheckoutPage = lazy(() => import('../pages/customer/CheckoutPage'));
const BankTransferPage = lazy(() => import('../pages/customer/BankTransferPage'));
const PaymentReturnPage = lazy(() => import('../pages/customer/PaymentReturnPage'));
const OrderPage = lazy(() => import('../pages/customer/OrderPage'));
const OrderDetail = lazy(() => import('../pages/customer/OrderDetail'));
const MySupportTickets = lazy(() => import('../pages/customer/MySupportTickets'));

// DASHBOARDS & ADMIN
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const SecurityLogs = lazy(() => import('../pages/admin/SecurityLogs'));
const InternalAccounts = lazy(() => import('../pages/admin/InternalAccounts'));
const EmailQueueMonitor = lazy(() => import('../pages/admin/EmailQueueMonitor'));
const SystemSettings = lazy(() => import('../pages/admin/SystemSettings'));
const StaffDashboard = lazy(() => import('../pages/staff/Dashboard'));
const ManagerDashboard = lazy(() => import('../pages/manager/Dashboard'));

const PageLoader = () => <VelaroLoader label="Đang tải trang..." minHeight="min-h-[70vh]" />;

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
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
        element={<Navigate to="/admin/dashboard" replace />}
      />
      <Route
        path="/admin/*"
        element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><AdminLayout /></ProtectedRoute>}
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="accounts" element={<InternalAccounts />} />
        <Route path="security-logs" element={<SecurityLogs />} />
        <Route path="system-jobs" element={<EmailQueueMonitor />} />
        <Route path="settings" element={<SystemSettings />} />
      </Route>

      {/* ================= MANAGER ================= */}
      <Route
        path="/manager"
        element={<Navigate to="/manager/dashboard" replace />}
      />
      <Route
        path="/manager/*"
        element={
          <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
            <ManagerLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        {[
          "dashboard",
          "products",
          "categories",
          "combos",
          "orders",
          "returns",
          "shipments",
          "customers",
          "brands",
          "vouchers",
          "inventory",
          "campaigns",
        ].map((subPath) => (
          <Route key={subPath} path={subPath} element={<ManagerDashboard />} />
        ))}
        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Route>

      {/* ================= STAFF ================= */}
      <Route
        path="/staff"
        element={<Navigate to="/staff/dashboard" replace />}
      />
      {[
        "/staff/dashboard",
        "/staff/orders",
        "/staff/returns"
      ].map((path) => (
        <Route
          key={path}
          path={path}
          element={<ProtectedRoute allowedRoles={[ROLES.STAFF]}><StaffLayout><StaffDashboard /></StaffLayout></ProtectedRoute>}
        />
      ))}
      <Route
        path="/staff/support"
        element={<ProtectedRoute allowedRoles={[ROLES.STAFF, ROLES.MANAGER, ROLES.ADMIN]}><StaffLayout><StaffDashboard /></StaffLayout></ProtectedRoute>}
      />

      </Routes>
    </Suspense>
  )
}