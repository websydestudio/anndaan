import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";

import Login       from "./pages/Login";
import Browse      from "./pages/Browse";
import Donate      from "./pages/Donate";
import ListingDetail from "./pages/ListingDetail";
import MyDonations from "./pages/MyDonations";
import MyClaims    from "./pages/MyClaims";

// Protect authenticated routes
function ProtectedRoute({ children }) {
  const { currentUser, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-brand-bg">
        <div className="spinner" />
      </div>
    );
  }
  return currentUser ? children : <Navigate to="/" replace />;
}

function AppRoutes() {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-brand-bg">
        <div className="text-center">
          <div className="text-5xl mb-4">🌿</div>
          <div className="spinner mx-auto" />
          <p className="text-sm text-gray-500 mt-3 font-medium">Loading Anndaan…</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={currentUser ? <Navigate to="/browse" replace /> : <Login />}
      />
      <Route
        path="/browse"
        element={<ProtectedRoute><><Navbar /><Browse /></></ProtectedRoute>}
      />
      <Route
        path="/browse/:id"
        element={<ProtectedRoute><><Navbar /><ListingDetail /></></ProtectedRoute>}
      />
      <Route
        path="/donate"
        element={<ProtectedRoute><><Navbar /><Donate /></></ProtectedRoute>}
      />
      <Route
        path="/my-donations"
        element={<ProtectedRoute><><Navbar /><MyDonations /></></ProtectedRoute>}
      />
      <Route
        path="/my-claims"
        element={<ProtectedRoute><><Navbar /><MyClaims /></></ProtectedRoute>}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
