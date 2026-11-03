import { Routes, Route } from 'react-router-dom'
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

// CUSTOMER
import CustomerProfile from '../pages/customer/Profile'
import CheckoutPage from '../pages/customer/CheckoutPage'
import BankTransferPage from '../pages/customer/BankTransferPage'
import PaymentReturnPage from '../pages/customer/PaymentReturnPage'
import MomoCheckoutPage from '../pages/customer/MomoCheckoutPage'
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
      <Route path="/login" element={<AuthLayout><Login /></AuthLayout>} />
      <Route path="/register" element={<AuthLayout><Register /></AuthLayout>} />
      <Route path="/forgot-password" element={<AuthLayout><ForgotPassword /></AuthLayout>} />

      {/* ================= CUSTOMER ================= */}
      <Route
        path="/customer/profile"
        element={<ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}><MainLayout><CustomerProfile /></MainLayout></ProtectedRoute>}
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
        path="/customer/payments/momo-checkout/:orderCode"
        element={<ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}><MainLayout><MomoCheckoutPage /></MainLayout></ProtectedRoute>}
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
        path="/admin/*"
        element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><AdminLayout /></ProtectedRoute>}
      >
        <Route path="accounts" element={<InternalAccounts />} />
        <Route path="security-logs" element={<SecurityLogs />} />
      </Route>

      {/* ================= MANAGER ================= */}
      <Route
        path="/manager/dashboard"
        element={<ProtectedRoute allowedRoles={[ROLES.MANAGER]}><MainLayout><ManagerDashboard /></MainLayout></ProtectedRoute>}
      />
      <Route
        path="/manager/products"
        element={<ProtectedRoute allowedRoles={[ROLES.MANAGER]}><MainLayout><ProductList /></MainLayout></ProtectedRoute>}
      />
      <Route
        path="/manager/brands"
        element={<ProtectedRoute allowedRoles={[ROLES.MANAGER]}><MainLayout><BrandListPage /></MainLayout></ProtectedRoute>}
      />
      <Route
        path="/manager/customers"
        element={<ProtectedRoute allowedRoles={[ROLES.MANAGER]}><MainLayout><CustomerList /></MainLayout></ProtectedRoute>}
      />
      {/* SHIPMENT */}
      <Route
        path="/manager/shipments"
        element={<ProtectedRoute allowedRoles={[ROLES.MANAGER]}><MainLayout><ShipmentPage /></MainLayout></ProtectedRoute>}
      />

      {/* INVENTORY */}
      <Route
        path="/manager/inventory"
        element={<ProtectedRoute allowedRoles={[ROLES.MANAGER]}><MainLayout><InventoryPage /></MainLayout></ProtectedRoute>}
      />
      {/* RETURN / REFUND */}
      <Route
        path="/manager/returns"
        element={<ProtectedRoute allowedRoles={[ROLES.MANAGER]}><MainLayout><ReturnManagement /></MainLayout></ProtectedRoute>}
      />
      {/* VOUCHERS */}
      <Route
        path="/manager/vouchers"
        element={<ProtectedRoute allowedRoles={[ROLES.MANAGER]}><MainLayout><VoucherManagePage /></MainLayout></ProtectedRoute>}
      />

      {/* ================= STAFF ================= */}
      <Route
        path="/staff/dashboard"
        element={<ProtectedRoute allowedRoles={[ROLES.STAFF]}><MainLayout><StaffDashboard /></MainLayout></ProtectedRoute>}
      />

    </Routes>
  )
}