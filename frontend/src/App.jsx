import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import GuestLanding from "./pages/GuestLanding.jsx";
import CustomerDashboard from "./pages/CustomerDashboard.jsx";
import PartnerDashboard from "./pages/PartnerDashboard.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { useAuth } from "./state/AuthContext.jsx";

const App = () => {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<GuestLanding />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/guest" element={<GuestLanding />} />

      {/* Authenticated app */}
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <Layout>
              {/* Simple role-based landing */}
              {user?.role === "customer" && <CustomerDashboard />}
              {user?.role === "delivery_partner" && <PartnerDashboard />}
              {user?.role === "admin" && <AdminDashboard />}
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* After login, we always send users to /app */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;


