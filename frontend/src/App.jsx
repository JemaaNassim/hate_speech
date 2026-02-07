import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuthStore } from "./store/authStore";
import { useAccessibility } from "./hooks/useAccessibility";
import "./i18n";
import "./index.css";

import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Settings from "./pages/Settings";
import Badges from "./pages/Badges";
import Stats from "./pages/Stats";
import DetectionAnalysis from "./pages/DetectionAnalysis";
import DetectionIntelligente from "./pages/DetectionIntelligente";
import ProtectionActive from "./pages/ProtectionActive";
import TransformationPositive from "./pages/TransformationPositive";
import LoginForm from "./components/Auth/LoginForm";
import RegisterForm from "./components/Auth/RegisterForm";
import Layout from "./components/Layout/Layout";
import Navigation from "./components/Navigation/Navigation";

function AppContent() {
  const { i18n } = useTranslation();
  const { isAuthenticated, user, initializeAuth } = useAuthStore();
  const location = useLocation();
  
  // Apply accessibility settings
  useAccessibility();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    if (user?.language && user.language !== "auto") {
      i18n.changeLanguage(user.language);
    }
  }, [user?.language, i18n]);

  // Don't show Navigation on Home page and Auth pages
  const hideNavigation =
    location.pathname === "/" ||
    location.pathname === "/auth" ||
    location.pathname === "/register" ||
    location.pathname === "/detection" ||
    location.pathname === "/protection" ||
    location.pathname === "/transformation" ||
    location.pathname === "/detection-intelligente";

  return (
    <div className="min-h-screen">
      {!hideNavigation && <Navigation />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/detection" element={<DetectionAnalysis />} />
        <Route path="/protection" element={<ProtectionActive />} />
        <Route path="/transformation" element={<TransformationPositive />} />
        <Route
          path="/detection-intelligente"
          element={<DetectionIntelligente />}
        />
        <Route
          path="/auth"
          element={
            !isAuthenticated ? (
              <LoginForm
                onToggleMode={() => (window.location.href = "/register")}
              />
            ) : (
              <Navigate to="/dashboard" replace />
            )
          }
        />
        <Route
          path="/register"
          element={
            !isAuthenticated ? (
              <RegisterForm
                onToggleMode={() => (window.location.href = "/auth")}
              />
            ) : (
              <Navigate to="/dashboard" replace />
            )
          }
        />
        <Route
          path="/dashboard"
          element={
            isAuthenticated ? (
              <Layout>
                <Dashboard />
              </Layout>
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />
        <Route
          path="/settings"
          element={
            isAuthenticated ? (
              <Layout>
                <Settings />
              </Layout>
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />
        <Route
          path="/badges"
          element={
            isAuthenticated ? (
              <Layout>
                <Badges />
              </Layout>
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />
        <Route
          path="/stats"
          element={
            isAuthenticated ? (
              <Layout>
                <Stats />
              </Layout>
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
