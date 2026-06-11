import { Routes, Route } from 'react-router-dom'

import HomePage from '../pages/public/HomePage'
import Login from '../pages/auth/Login'
import Register from '../pages/Register'

import MainLayout from '../layouts/MainLayout'
import AuthLayout from '../layouts/AuthLayout'

export default function AppRoutes() {
  return (
    <Routes>

      {/* PUBLIC + MAIN UI */}
      <Route
        path="/"
        element={
          <MainLayout>
            <HomePage />
          </MainLayout>
        }
      />

      {/* AUTH */}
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

    </Routes>
  )
}