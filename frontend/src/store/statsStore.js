import { create } from "zustand";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const defaultStats = {
  totalPoints: 0,
  level: 1,
  badge: "Débutant",
  weeklyStats: {
    messagesAnalyzed: 0,
    transformationRate: 0,
    evolution: 0,
  },
  todayStats: {
    messagesAnalyzed: 0,
    transformed: 0,
    pointsEarned: 0,
  },
  hateTypeDistribution: [],
  topPlatforms: [],
  recentHistory: [],
  totalAnalyzed: 0,
  totalTransformed: 0,
};

export const useStatsStore = create((set) => ({
  stats: defaultStats,
  isLoading: false,
  error: null,

  fetchStats: async (token) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`${API_URL}/logs/stats/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch stats");
      }

      const data = await response.json();
      set({
        stats: { ...defaultStats, ...data },
        isLoading: false,
      });
      return data;
    } catch (error) {
      console.error("Stats fetch error:", error);
      set({
        error: error.message,
        isLoading: false,
      });
      throw error;
    }
  },

  updateStats: (newStats) => {
    set((state) => ({
      stats: { ...state.stats, ...newStats },
    }));
  },

  addHistoryItem: (item) => {
    set((state) => ({
      stats: {
        ...state.stats,
        recentHistory: [item, ...state.stats.recentHistory.slice(0, 6)],
      },
    }));
  },

  clearError: () => {
    set({ error: null });
  },
}));
