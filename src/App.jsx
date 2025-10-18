import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import CommercialRoofersLogin from './pages/Login';
import DashboardLayout from './pages/Dashboard';
import Dashboard from './components/Dashboard';
import UsersScreen from './components/User';
import OrdersScreen from './components/Order';
import SupplierEmailScreen from './components/Supplier';
import UserTeammateScreen from './pages/Project'
import UserPdfsScreen from './pages/Pdf'
import ProtectedRoute from './ProtectedRoute'; // ✅ Import
import './App.css'
const CreateOrder = () => <div>Create New Order</div>;

function App() {
  return (
    <Routes>
      {/* Public Route - Redirect to dashboard if already logged in */}
      <Route
        path="/"
        element={
          localStorage.getItem("auth")
            ? <Navigate to="/dashboard" replace />
            : <CommercialRoofersLogin />
        }
      />

      {/* Protected Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/users"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <UsersScreen />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/orders"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <OrdersScreen />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/create-order"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <CreateOrder />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/emails"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <SupplierEmailScreen />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/projects"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <UserTeammateScreen />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/userpdf"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <UserPdfsScreen />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
