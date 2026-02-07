import React, { useState } from "react";
import { useStatsStore } from "../../store/statsStore";
import {
  CheckCircle,
  XCircle,
  MessageSquare,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Clock,
  Award,
  Filter,
} from "lucide-react";

const RecentHistory = () => {
  const { stats } = useStatsStore();
  const [expandedId, setExpandedId] = useState(null);
  const [filter, setFilter] = useState("all"); // all, accepted, ignored

  const getActionIcon = (action) => {
    return action === "accepté" ? (
      <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
        <CheckCircle className="w-5 h-5 text-emerald-600" />
      </div>
    ) : (
      <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
        <XCircle className="w-5 h-5 text-gray-400" />
      </div>
    );
  };

  const getPlatformIcon = (platform) => {
    const icons = {
      Facebook: "🔵",
      Instagram: "📸",
      "Twitter/X": "🐦",
      TikTok: "🎵",
      Messenger: "💬",
      YouTube: "🔴",
      Autres: "🌐",
    };
    return icons[platform] || "🌐";
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "À l'instant";
    if (diffMins < 60) return `Il y a ${diffMins} min`;
    if (diffHours < 24) return `Il y a ${diffHours}h`;
    if (diffDays < 7) return `Il y a ${diffDays}j`;

    return date.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const truncateText = (text, maxLength = 120) => {
    if (!text) return "";
    return text.length > maxLength
      ? text.substring(0, maxLength) + "..."
      : text;
  };

  const filteredHistory = stats.recentHistory?.filter((item) => {
    if (filter === "all") return true;
    if (filter === "accepted") return item.action === "accepté";
    if (filter === "ignored") return item.action === "ignoré";
    return true;
  }) || [];

  if (!stats.recentHistory || stats.recentHistory.length === 0) {
    return (
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 mt-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
              <MessageSquare className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                Historique des détections
              </h3>
              <p className="text-xs text-gray-500">Vos dernières activités</p>
            </div>
          </div>
        </div>
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <MessageSquare className="w-12 h-12 text-purple-400" />
          </div>
          <p className="text-base font-semibold text-gray-600 mb-2">
            Aucune détection pour le moment
          </p>
          <p className="text-sm text-gray-400">
            Utilisez l'extension sur les réseaux sociaux pour commencer
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 mt-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
            <MessageSquare className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              Historique des détections
            </h3>
            <p className="text-xs text-gray-500">
              {filteredHistory.length} détection{filteredHistory.length > 1 ? "s" : ""}
            </p>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              filter === "all"
                ? "bg-white text-purple-600 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Tous
          </button>
          <button
            onClick={() => setFilter("accepted")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              filter === "accepted"
                ? "bg-white text-emerald-600 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Acceptés
          </button>
          <button
            onClick={() => setFilter("ignored")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              filter === "ignored"
                ? "bg-white text-gray-600 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Ignorés
          </button>
        </div>
      </div>

      {/* History Items */}
      <div className="space-y-4">
        {filteredHistory.map((item, index) => (
          <div
            key={item.id}
            className="group relative bg-gradient-to-br from-gray-50 to-white border-2 border-gray-100 rounded-2xl p-5 hover:border-purple-200 hover:shadow-lg transition-all duration-300"
            style={{
              animation: `slideIn 0.3s ease-out ${index * 0.05}s both`,
            }}
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-4">
                <span className="text-3xl">{getPlatformIcon(item.platform)}</span>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-bold text-gray-900">{item.platform}</p>
                    {item.type && (
                      <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full">
                        {item.type}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Clock className="w-3 h-3" />
                    <span>{formatDate(item.date)}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                {getActionIcon(item.action)}
                <div className="flex items-center gap-1">
                  <Award className="w-4 h-4 text-yellow-500" />
                  <span
                    className={`font-bold text-sm ${
                      item.points > 0 ? "text-emerald-600" : "text-gray-400"
                    }`}
                  >
                    {item.points > 0 && "+"}
                    {item.points}
                  </span>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="space-y-3">
              {/* Message détecté */}
              {item.content && (
                <div className="relative bg-red-50 border-l-4 border-red-400 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageSquare className="w-4 h-4 text-red-500" />
                    <span className="text-xs font-bold text-red-600 uppercase tracking-wide">
                      Message détecté
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {expandedId === item.id
                      ? item.content
                      : truncateText(item.content)}
                  </p>
                </div>
              )}

              {/* Suggestion */}
              {item.suggestion && (
                <div className="relative bg-emerald-50 border-l-4 border-emerald-400 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-emerald-500" />
                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-wide">
                      Suggestion positive
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {expandedId === item.id
                      ? item.suggestion
                      : truncateText(item.suggestion)}
                  </p>
                </div>
              )}
            </div>

            {/* Expand button */}
            {(item.content?.length > 120 || item.suggestion?.length > 120) && (
              <button
                onClick={() =>
                  setExpandedId(expandedId === item.id ? null : item.id)
                }
                className="mt-3 flex items-center gap-1 text-xs font-semibold text-purple-600 hover:text-purple-800 transition-colors"
              >
                {expandedId === item.id ? (
                  <>
                    <ChevronUp className="w-4 h-4" /> Voir moins
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4" /> Voir plus
                  </>
                )}
              </button>
            )}
          </div>
        ))}
      </div>

      <style jsx>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default RecentHistory;
