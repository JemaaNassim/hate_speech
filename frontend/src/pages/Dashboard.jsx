import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import StatsCards from "../components/Dashboard/StatsCards";
import HateTypeChart from "../components/Dashboard/HateTypeChart";
import PlatformsChart from "../components/Dashboard/PlatformsChart";
import RecentHistory from "../components/Dashboard/RecentHistory";
import { useStatsStore } from "../store/statsStore";
import { useAuthStore } from "../store/authStore";
import {
  Loader2,
  RefreshCw,
  Shield,
  Heart,
  TrendingUp,
  Award,
  Sparkles,
  Target,
} from "lucide-react";

const Dashboard = () => {
  const { t } = useTranslation();
  const { fetchStats, isLoading, error, stats } = useStatsStore();
  const { user } = useAuthStore();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetchStats(token);
    }
  }, [fetchStats]);

  // Debug pour voir les données utilisateur
  useEffect(() => {
    console.log("Debug - User data:", user);
    console.log("Debug - User avatar:", user?.avatar);
  }, [user]);

  const handleRefresh = () => {
    const token = localStorage.getItem("token");
    if (token) fetchStats(token);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-6"></div>
            <Sparkles className="w-8 h-8 text-purple-600 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
          </div>
          <p className="text-gray-600 font-medium">
            {t("dashboard.loading_stats")}
          </p>
          <p className="text-gray-400 text-sm mt-2">
            Chargement de vos statistiques...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
        <div className="text-center bg-white p-8 rounded-3xl shadow-2xl max-w-md w-full border border-red-100">
          <div className="w-20 h-20 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
            <Shield className="w-10 h-10 text-red-500" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Oups !</h3>
          <p className="text-red-500 mb-6 font-medium">{error}</p>
          <button
            onClick={handleRefresh}
            className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-3 rounded-xl hover:shadow-lg transition-all duration-300 flex items-center gap-2 mx-auto hover:scale-105"
          >
            <RefreshCw className="w-5 h-5" />
            {t("common.retry")}
          </button>
        </div>
      </div>
    );
  }

  const transformationRate =
    stats.totalAnalyzed > 0
      ? Math.round((stats.totalTransformed / stats.totalAnalyzed) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-5 left-20 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10 p-6 max-w-7xl mx-auto">
        <div className="absolute -bottom-8 left-1/2 w-72 h-72 bg-violet-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Enhanced Header */}
        <div className="mb-8 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <div className="relative">
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt="Profile"
                    className="w-16 h-16 rounded-2xl object-cover shadow-lg transform hover:scale-110 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-500 via-pink-500 to-violet-500 rounded-2xl flex items-center justify-center shadow-lg transform hover:scale-110 transition-transform duration-300">
                    <Heart className="w-8 h-8 text-white animate-pulse" />
                  </div>
                )}
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white"></div>
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-violet-600 bg-clip-text text-transparent mb-1">
                  {t("dashboard.title")}
                </h1>
                <p className="text-gray-600 text-base flex items-center gap-2">
                  <span className="text-2xl">👋</span>
                  <span>
                    Bienvenue,{" "}
                    <span className="font-semibold text-purple-600">
                      {user?.firstName || t("dashboard.user")}
                    </span>
                  </span>
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex items-center gap-1 bg-yellow-100 px-3 py-1 rounded-full">
                    <Award className="w-4 h-4 text-yellow-600" />
                    <span className="text-sm font-semibold text-yellow-700">
                      Niveau {stats.level || 1}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 bg-purple-100 px-3 py-1 rounded-full">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    <span className="text-sm font-semibold text-purple-700">
                      {stats.badge || "Débutant"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={handleRefresh}
              className="mt-6 md:mt-0 bg-white text-purple-600 px-6 py-3 rounded-xl border-2 border-purple-200 hover:bg-purple-50 hover:border-purple-300 transition-all duration-300 flex items-center gap-2 shadow-md hover:shadow-lg group"
            >
              <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
              <span className="font-medium">{t("common.refresh")}</span>
            </button>
          </div>
        </div>

        {/* Stats Cards with Animation */}
        <div className="animate-slide-up">
          <StatsCards />
        </div>

        {/* Quick Stats Banner */}
        <div className="my-8 bg-gradient-to-r from-purple-600 via-pink-600 to-violet-600 rounded-3xl p-6 shadow-2xl transform hover:scale-[1.02] transition-all duration-300 animate-slide-up animation-delay-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center">
                <Target className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white mb-1">
                  🎯 Excellent travail !
                </h3>
                <p className="text-purple-100">
                  Tu as transformé{" "}
                  <span className="font-bold text-white">
                    {stats.totalTransformed || 0}
                  </span>{" "}
                  messages en messages positifs
                </p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-center bg-white/10 backdrop-blur rounded-2xl px-6 py-4">
                <div className="flex items-center gap-2 justify-center mb-1">
                  <TrendingUp className="w-5 h-5 text-yellow-300" />
                  <p className="text-3xl font-bold text-white">
                    {transformationRate}%
                  </p>
                </div>
                <p className="text-purple-200 text-sm">
                  Taux de transformation
                </p>
              </div>
              <div className="text-center bg-white/10 backdrop-blur rounded-2xl px-6 py-4">
                <div className="flex items-center gap-2 justify-center mb-1">
                  <Sparkles className="w-5 h-5 text-yellow-300" />
                  <p className="text-3xl font-bold text-white">
                    {stats.totalPoints || 0}
                  </p>
                </div>
                <p className="text-purple-200 text-sm">Points gagnés</p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Section with Stagger Animation */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 my-8">
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden transform hover:scale-[1.02] transition-all duration-300 animate-slide-up animation-delay-300 min-h-[500px]">
            <HateTypeChart />
          </div>
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden transform hover:scale-[1.02] transition-all duration-300 animate-slide-up animation-delay-400 min-h-[500px]">
            <PlatformsChart />
          </div>
        </div>

        {/* Recent History with Animation */}
        <div className="animate-slide-up animation-delay-500">
          <RecentHistory />
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%,
          100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }
        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
        .animate-slide-up {
          animation: slide-up 0.6s ease-out;
        }
        .animation-delay-200 {
          animation-delay: 0.2s;
          animation-fill-mode: both;
        }
        .animation-delay-300 {
          animation-delay: 0.3s;
          animation-fill-mode: both;
        }
        .animation-delay-400 {
          animation-delay: 0.4s;
          animation-fill-mode: both;
        }
        .animation-delay-500 {
          animation-delay: 0.5s;
          animation-fill-mode: both;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
