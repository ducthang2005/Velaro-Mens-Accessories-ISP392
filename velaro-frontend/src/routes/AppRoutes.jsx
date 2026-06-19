import { Routes, Route } from 'react-router-dom'
import { ROLES } from '../constants/role';
import { ROUTES } from '../constants/routes';

// AUTH
import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'
import ProductsPage from '../pages/public/ProductsPage'

// PUBLIC
import HomePage from '../pages/public/HomePage'
import ProductDetail from '../pages/public/ProductDetail';
import CartPage from '../pages/public/CartPage'

// CUSTOMER
import CustomerProfile from '../pages/customer/Profile'
import CheckoutPage from '../pages/customer/CheckoutPage'
import PaymentReturnPage from '../pages/customer/PaymentReturnPage'
import OrderPage from '../pages/customer/OrderPage'
import OrderDetail from '../pages/customer/OrderDetail'

// DASHBOARDS
import AdminDashboard from '../pages/admin/Dashboard'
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
import BrandListPage from '../pages/manager/BrandListPage'
import CustomerList from '../pages/manager/CustomerList'
import OrderList from '../pages/manager/OrderList'

// ADMIN PAGES
import InternalAccounts from '../pages/admin/InternalAccounts'

//CATEGORY
import CategoryList from '../pages/manager/CategoryList'

export default function AppRoutes() {
  return (
    <Routes>

      {/*PUBLIC*/}
      <Route path={ROUTES.HOME} element={<MainLayout><HomePage /></MainLayout>} />
      <Route path={ROUTES.CART} element={<MainLayout><CartPage /></MainLayout>} />

      {/*PUBLIC - PRODUCT*/}
      <Route path={ROUTES.PRODUCTS} element={<MainLayout><ProductsPage /></MainLayout>}/>
      <Route path={ROUTES.PRODUCT_DETAIL} element={<MainLayout><ProductDetail /></MainLayout>}/>

      {/*AUTH*/}
      <Route path={ROUTES.LOGIN} element={<AuthLayout><Login /></AuthLayout>} />
      <Route path={ROUTES.REGISTER} element={<AuthLayout><Register /></AuthLayout>} />

      {/*CUSTOMER*/}
      <Route path={ROUTES.CUSTOMER_PROFILE} element={<ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}><MainLayout><CustomerProfile /></MainLayout></ProtectedRoute>}/>
      <Route path={ROUTES.CHECKOUT} element={<ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}><MainLayout><CheckoutPage /></MainLayout></ProtectedRoute>}/>
      <Route path={ROUTES.PAYMENT_RETURN} element={<ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}><MainLayout><PaymentReturnPage /></MainLayout></ProtectedRoute>}/>
      <Route path={ROUTES.ORDERS} element={<ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}><MainLayout><OrderPage /></MainLayout></ProtectedRoute>}/>
      <Route path={ROUTES.ORDER_DETAIL} element={<ProtectedRoute allowedRoles={[ROLES.CUSTOMER]}><MainLayout><OrderDetail /></MainLayout></ProtectedRoute>}/>

      {/*ADMIN*/}
      <Route path={ROUTES.ADMIN} element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><AdminLayout /></ProtectedRoute>}>
        <Route path={ROUTES.ADMIN_DASHBOARD} element={<AdminDashboard />} />
        <Route path={ROUTES.ADMIN_ACCOUNTS} element={<InternalAccounts />} />
        <Route path={ROUTES.ADMIN_SECURITY_LOGS} element={<SecurityLogs />} />
      </Route>

      {/*MANAGER*/}
      <Route path={ROUTES.MANAGER_CATEGORIES} element={<ProtectedRoute allowedRoles={[ROLES.MANAGER]}><MainLayout><CategoryList /></MainLayout></ProtectedRoute>}/>
      <Route path={ROUTES.MANAGER_DASHBOARD} element={<ProtectedRoute allowedRoles={[ROLES.MANAGER]}><MainLayout><ManagerDashboard /></MainLayout></ProtectedRoute>}/>
      <Route path={ROUTES.MANAGER_PRODUCTS} element={<ProtectedRoute allowedRoles={[ROLES.MANAGER]}><MainLayout><ProductList /></MainLayout></ProtectedRoute>}/>
      <Route path={ROUTES.MANAGER_BRANDS}element={<ProtectedRoute allowedRoles={[ROLES.MANAGER]}><MainLayout><BrandListPage /></MainLayout></ProtectedRoute>}/>
      <Route path={ROUTES.MANAGER_CUSTOMERS}element={<ProtectedRoute allowedRoles={[ROLES.MANAGER]}><MainLayout><CustomerList /></MainLayout></ProtectedRoute>}/>
      <Route path={ROUTES.MANAGER_ORDERS} element={<ProtectedRoute allowedRoles={[ROLES.MANAGER]}><MainLayout><OrderList /></MainLayout></ProtectedRoute>}/>

      {/*STAFF*/}
      <Route path={ROUTES.STAFF_DASHBOARD} element={<ProtectedRoute allowedRoles={[ROLES.STAFF]}><MainLayout><StaffDashboard /></MainLayout></ProtectedRoute>}/>

    </Routes>
  )
}