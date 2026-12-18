import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Marketplace from './pages/Marketplace';
import LandLeasing from './pages/LandLeasing';
import Dashboard from './pages/Dashboard';
import FarmerDashboard from './pages/FarmerDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import BusinessDashboard from './pages/BusinessDashboard';
import LandownerDashboard from './pages/LandownerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import CartPage from './pages/CartPage';
import ComplaintsPage from './pages/ComplaintsPage';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

function App() {
  return (
    <Router>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/lands" element={<LandLeasing />} />

              {/* Role Redirect */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />

              {/* Role-Specific Protected Dashboards */}
              <Route
                path="/dashboard/farmer"
                element={
                  <ProtectedRoute allowedRoles={['Farmer', 'Admin']}>
                    <FarmerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/customer"
                element={
                  <ProtectedRoute allowedRoles={['Customer', 'Admin']}>
                    <CustomerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/shop"
                element={
                  <ProtectedRoute allowedRoles={['Agricultural Shop', 'Admin']}>
                    <BusinessDashboard businessRole="Agricultural Shop" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/juice"
                element={
                  <ProtectedRoute allowedRoles={['Juice Business', 'Admin']}>
                    <BusinessDashboard businessRole="Juice Business" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/goshala"
                element={
                  <ProtectedRoute allowedRoles={['Goshala', 'Admin']}>
                    <BusinessDashboard businessRole="Goshala" />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/landowner"
                element={
                  <ProtectedRoute allowedRoles={['Landowner', 'Admin']}>
                    <LandownerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/admin"
                element={
                  <ProtectedRoute allowedRoles={['Admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Shared Authenticated Modules */}
              <Route
                path="/cart"
                element={
                  <ProtectedRoute>
                    <CartPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/complaints"
                element={
                  <ProtectedRoute>
                    <ComplaintsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />

              {/* 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </Router>
  );
}

export default App;
