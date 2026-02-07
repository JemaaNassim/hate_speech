import { create } from "zustand";

const safeReadJson = async (response) => {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        const errorData = await safeReadJson(response);
        throw new Error(
          errorData?.error || `Login failed (${response.status})`,
        );
      }

      const data = await safeReadJson(response);
      if (!data) throw new Error("Réponse serveur invalide");

      // Store token in localStorage
      if (data.token) {
        localStorage.setItem("token", data.token);
      }

      set({
        user: data.user,
        isAuthenticated: true,
        isLoading: false,
      });
      return data;
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      });
      throw error;
    }
  },

  loginWithGoogle: async (idToken) => {
    set({ isLoading: true, error: null });
    try {
      if (!idToken) {
        throw new Error("idToken manquant");
      }

      const response = await fetch("/api/auth/google", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ idToken }),
      });

      if (!response.ok) {
        const errorData = await safeReadJson(response);
        throw new Error(
          errorData?.error || `Google login failed (${response.status})`,
        );
      }

      const data = await safeReadJson(response);
      if (!data) throw new Error("Réponse serveur invalide");

      if (data.token) {
        localStorage.setItem("token", data.token);
      }

      set({
        user: data.user,
        isAuthenticated: true,
        isLoading: false,
      });

      return data;
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      });
      throw error;
    }
  },

  register: async (userData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        const errorData = await safeReadJson(response);
        throw new Error(
          errorData?.error || `Registration failed (${response.status})`,
        );
      }

      const data = await safeReadJson(response);
      if (!data) throw new Error("Réponse serveur invalide");

      // Store token in localStorage
      if (data.token) {
        localStorage.setItem("token", data.token);
      }

      set({
        user: data.user,
        isAuthenticated: true,
        isLoading: false,
      });
      return data;
    } catch (error) {
      set({
        error: error.message,
        isLoading: false,
      });
      throw error;
    }
  },

  logout: () => {
    // Remove token from localStorage
    localStorage.removeItem("token");
    set({
      user: null,
      isAuthenticated: false,
      error: null,
    });
  },

  clearError: () => {
    set({ error: null });
  },

  // Initialize auth state from localStorage
  initializeAuth: () => {
    const token = localStorage.getItem("token");
    if (token) {
      // Verify token with backend
      fetch("/api/auth/verify", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
        .then((response) => safeReadJson(response))
        .then((data) => {
          if (data.valid) {
            set({
              user: data.user,
              isAuthenticated: true,
            });
          } else {
            localStorage.removeItem("token");
            set({ user: null, isAuthenticated: false });
          }
        })
        .catch(() => {
          localStorage.removeItem("token");
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        });
    }
  },
}));
