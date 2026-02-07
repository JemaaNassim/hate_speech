import React from "react";
import { useStatsStore } from "../../store/statsStore";
import {
  TrendingUp,
  MessageSquare,
  CheckCircle,
  Target,
  Award,
  Zap,
  Star,
} from "lucide-react";

const StatsCards = () => {
  const { stats } = useStatsStore();

  // Progress calculation for next level
  const progressToNextLevel = Math.min(
    ((stats.totalPoints % 500) / 500) * 100,
    100,
  );

  const getBadgeEmoji = (badge) => {
    const badges = {
      Débutant: "🌱",
      Apprenti: "📚",
      Gardien: "🛡️",
      Protecteur: "⚔️",
      Champion: "🏆",
      Ambassadeur: "👑",
      Légende: "⭐",
    };
    return badges[badge] || "🏅";
  };

  const transformationRate =
    stats.totalAnalyzed > 0
      ? Math.round((stats.totalTransformed / stats.totalAnalyzed) * 100)
      : 0;

  const todayMessages = stats.todayStats?.messagesAnalyzed || 0;
  const todayPoints = stats.todayStats?.pointsEarned || 0;

  return (
    <div className="space-y-6">
      {/* Welcome Card with Badge */}
      <div className="bg-gradient-to-br from-purple-600 via-purple-500 to-pink-500 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12"></div>

        <div className="relative z-10 flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-3xl">{getBadgeEmoji(stats.badge)}</span>
              <div>
                <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium">
                  {stats.badge || "Débutant"}
                </span>
              </div>
            </div>
            <div className="mb-4">
              <p className="text-purple-100 text-sm mb-1">
                Niveau {stats.level || 1}
              </p>
              <p className="text-3xl font-bold">
                {stats.totalPoints || 0} points
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-purple-100">
                <span>Prochain niveau</span>
                <span>{stats.totalPoints % 500}/500 pts</span>
              </div>
              <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-all duration-500"
                  style={{ width: `${progressToNextLevel}%` }}
                ></div>
              </div>
            </div>
          </div>
          <div className="text-6xl opacity-80">
            <Award className="w-16 h-16" />
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Messages analysés */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-purple-600" />
            </div>
            <Zap className="w-4 h-4 text-yellow-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mb-1">
            {stats.totalAnalyzed || 0}
          </p>
          <p className="text-sm text-gray-500">Messages analysés</p>
          {stats.weeklyStats?.messagesAnalyzed > 0 && (
            <p className="text-xs text-emerald-600 font-medium mt-2 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              {stats.weeklyStats.messagesAnalyzed} cette semaine
            </p>
          )}
        </div>

        {/* Transformés */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            </div>
            <Star className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900 mb-1">
            {stats.totalTransformed || 0}
          </p>
          <p className="text-sm text-gray-500">Messages améliorés</p>
          <p className="text-xs text-emerald-600 font-medium mt-2">
            ✨ Messages positifs
          </p>
        </div>

        {/* Taux de transformation */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-pink-100 rounded-xl flex items-center justify-center">
              <Target className="w-5 h-5 text-pink-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 mb-1">
            {transformationRate}%
          </p>
          <p className="text-sm text-gray-500">Taux de transformation</p>
          <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-pink-500 to-purple-500 rounded-full"
              style={{ width: `${transformationRate}%` }}
            ></div>
          </div>
        </div>

        {/* Points cette semaine */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
              <span className="text-lg">🔥</span>
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 mb-1">
            {todayMessages}
          </p>
          <p className="text-sm text-gray-500">Messages aujourd'hui</p>
          <p className="text-xs text-amber-600 font-medium mt-2">
            🔥 {todayPoints} points gagnés aujourd'hui
          </p>
        </div>
      </div>
    </div>
  );
};

export default StatsCards;
