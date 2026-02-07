import React from "react";
import { useAuthStore } from "../../store/authStore";
import { useNavigate, useLocation } from "react-router-dom";
import { User, Settings, LogOut, Home, BarChart3, Award } from "lucide-react";

const Layout = ({ children }) => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const navItems = [
    { icon: Home, label: "Accueil", path: "/dashboard" },
    { icon: BarChart3, label: "Stats", path: "/stats" },
    { icon: Award, label: "Badges", path: "/badges" },
    { icon: Settings, label: "Réglages", path: "/settings" },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700">
      {/* Main Content */}
      <div className="pb-20 md:pb-0 md:pl-20">
        <main className="min-h-screen">
          <div className="max-w-4xl mx-auto px-4 py-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center border border-white/30">
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt=""
                      className="w-10 h-10 rounded-xl"
                    />
                  ) : (
                    <User className="w-6 h-6 text-white" />
                  )}
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white">
                    Salut {user?.firstName} !
                  </h1>
                  <p className="text-purple-200 text-sm">
                    👋 Tu fais un travail incroyable
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="p-3 rounded-xl bg-white/10 backdrop-blur border border-white/20 text-white hover:bg-white/20 transition-all duration-200"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>

            {/* Page Content */}
            {children}
          </div>
        </main>
      </div>

      {/* Bottom Navigation - Mobile */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-gray-100 px-6 py-3 md:hidden z-50">
        <div className="flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all duration-200 ${
                  active
                    ? "text-purple-600 bg-purple-50"
                    : "text-gray-400 hover:text-purple-500"
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${active ? "text-purple-600" : ""}`}
                />
                <span
                  className={`text-xs font-medium ${active ? "text-purple-600" : ""}`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Side Navigation - Desktop */}
      <nav className="hidden md:flex fixed left-0 top-0 bottom-0 w-20 bg-white/10 backdrop-blur-xl border-r border-white/20 flex-col items-center py-6 z-50">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center mb-8 shadow-lg">
          <span className="text-2xl">✨</span>
        </div>
        <div className="flex-1 flex flex-col items-center gap-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`p-3 rounded-xl transition-all duration-200 ${
                  active
                    ? "bg-white/20 text-white shadow-lg"
                    : "text-white/60 hover:bg-white/10 hover:text-white"
                }`}
                title={item.label}
              >
                <Icon className="w-6 h-6" />
              </button>
            );
          })}
        </div>
        <button
          onClick={handleLogout}
          className="p-3 rounded-xl text-white/60 hover:bg-red-500/20 hover:text-red-300 transition-all duration-200"
          title="Déconnexion"
        >
          <LogOut className="w-6 h-6" />
        </button>
      </nav>
    </div>
  );
};

export default Layout;
