import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useAuthStore } from "../../store/authStore";
import {
  Chrome,
  CheckCircle,
  XCircle,
  ToggleLeft,
  ToggleRight,
  ExternalLink,
  Shield,
  Zap,
  BarChart3,
  Globe,
} from "lucide-react";

const ExtensionManager = () => {
  const { t } = useTranslation();
  const { isAuthenticated, user } = useAuthStore();
  const isGoogleUser = Boolean(user?.isGoogleUser);
  const [extensionStatus, setExtensionStatus] = useState({
    installed: false,
    enabled: false,
    version: null,
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    checkExtensionStatus();
  }, []);

  const checkExtensionStatus = async () => {
    try {
      const ch = globalThis.chrome;
      if (typeof ch !== "undefined" && ch?.runtime) {
        const extensionId = "your-extension-id"; // Replace with actual extension ID
        ch.runtime.sendMessage(
          extensionId,
          { type: "getStatus" },
          (response) => {
            if (response) {
              setExtensionStatus({
                installed: true,
                enabled: response.enabled || false,
                version: response.version || null,
              });
            }
          },
        );
      }
    } catch {
      console.log("Extension not detected");
    }
  };

  const toggleExtension = async () => {
    if (!isGoogleUser) return;
    setIsLoading(true);
    try {
      const ch = globalThis.chrome;
      if (typeof ch !== "undefined" && ch?.runtime) {
        const extensionId = "your-extension-id";
        ch.runtime.sendMessage(
          extensionId,
          {
            type: "toggle",
            enabled: !extensionStatus.enabled,
          },
          (response) => {
            if (response) {
              setExtensionStatus((prev) => ({
                ...prev,
                enabled: response.enabled,
              }));
            }
          },
        );
      }
    } catch (error) {
      console.error("Failed to toggle extension:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const installExtension = () => {
    if (!isGoogleUser) return;
    window.open(
      "https://chrome.google.com/webstore/detail/your-extension-id",
      "_blank",
    );
  };

  return (
    <div className="card p-8 bg-white/70 backdrop-blur border-0 shadow-xl hover:shadow-2xl transition-all duration-300">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg">
          <Chrome className="w-8 h-8 text-white" />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-gradient">
            {t("extension.title")}
          </h3>
          <p className="text-gray-600 text-sm mt-1">
            Gérez votre extension navigateur
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {isAuthenticated && !isGoogleUser && (
          <div className="border border-amber-200/60 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <Shield className="w-6 h-6 text-amber-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-amber-800">
                  Connexion Google requise
                </p>
                <p className="text-xs text-amber-700 mt-1">
                  Pour utiliser l'extension, vous devez être connecté avec un
                  compte Google.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="border border-gray-200/60 bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Zap className="w-5 h-5 text-indigo-500" />
                {t("extension.status")}
              </h4>
              <div className="flex items-center gap-3 mt-3">
                {extensionStatus.installed ? (
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-emerald-50 to-green-50 rounded-xl">
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                    <span className="text-sm font-semibold text-emerald-700">
                      Extension installée (v{extensionStatus.version || "1.0.0"}
                      )
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-xl">
                    <XCircle className="w-5 h-5 text-gray-400" />
                    <span className="text-sm font-medium text-gray-600">
                      Extension non installée
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {extensionStatus.installed ? (
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl border border-indigo-100">
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-xl bg-white shadow-sm">
                  {extensionStatus.enabled ? (
                    <ToggleRight className="w-6 h-6 text-indigo-600" />
                  ) : (
                    <ToggleLeft className="w-6 h-6 text-gray-400" />
                  )}
                </div>
                <div>
                  <span className="text-sm font-semibold text-gray-900">
                    {t("extension.toggle")}
                  </span>
                  <p className="text-xs text-gray-600 mt-1">
                    {extensionStatus.enabled
                      ? t("home.extensionActive")
                      : t("home.extensionInactive")}
                  </p>
                </div>
              </div>
              <button
                onClick={toggleExtension}
                disabled={isLoading || !isGoogleUser}
                className={`relative inline-flex h-8 w-14 items-center rounded-full transition-all duration-300 shadow-md ${
                  extensionStatus.enabled
                    ? "bg-gradient-to-r from-indigo-500 to-purple-600"
                    : "bg-gray-300"
                } ${!isGoogleUser ? "opacity-50 cursor-not-allowed" : "hover:scale-105"}`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-lg transition-transform ${
                    extensionStatus.enabled ? "translate-x-7" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          ) : (
            <button
              onClick={installExtension}
              disabled={!isGoogleUser}
              className="w-full btn btn-primary py-4 px-6 flex items-center justify-center gap-3 text-base font-semibold shadow-lg hover:shadow-xl"
            >
              <ExternalLink className="w-5 h-5" />
              {t("extension.install")}
            </button>
          )}
        </div>

        {isAuthenticated && extensionStatus.installed && (
          <div className="border border-indigo-200/60 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-xl bg-indigo-100">
                <CheckCircle className="w-5 h-5 text-indigo-600" />
              </div>
              <span className="text-sm font-bold text-indigo-900">
                Synchronisation active
              </span>
            </div>
            <p className="text-sm text-indigo-700 leading-relaxed">
              Vos paramètres sont synchronisés avec l'extension. Les
              modifications seront appliquées en temps réel sur tous vos
              navigateurs.
            </p>
          </div>
        )}

        <div className="border border-gray-200/60 bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 shadow-sm">
          <h4 className="text-lg font-semibold text-gray-900 mb-5 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-purple-500" />
            Fonctionnalités de l'extension
          </h4>
          <ul className="space-y-4">
            <li className="flex items-start gap-3 group">
              <div className="p-1.5 rounded-lg bg-gradient-to-r from-emerald-100 to-green-100 group-hover:scale-110 transition-transform">
                <Zap className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <span className="text-sm font-semibold text-gray-900">
                  Détection en temps réel
                </span>
                <p className="text-xs text-gray-600 mt-1">
                  Analyse instantanée des discours haineux
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3 group">
              <div className="p-1.5 rounded-lg bg-gradient-to-r from-blue-100 to-indigo-100 group-hover:scale-110 transition-transform">
                <Shield className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <span className="text-sm font-semibold text-gray-900">
                  Transformation automatique
                </span>
                <p className="text-xs text-gray-600 mt-1">
                  Conversion intelligente des messages
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3 group">
              <div className="p-1.5 rounded-lg bg-gradient-to-r from-purple-100 to-pink-100 group-hover:scale-110 transition-transform">
                <BarChart3 className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <span className="text-sm font-semibold text-gray-900">
                  Gamification avancée
                </span>
                <p className="text-xs text-gray-600 mt-1">
                  Points, badges et statistiques détaillées
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3 group">
              <div className="p-1.5 rounded-lg bg-gradient-to-r from-orange-100 to-red-100 group-hover:scale-110 transition-transform">
                <Globe className="w-4 h-4 text-orange-600" />
              </div>
              <div>
                <span className="text-sm font-semibold text-gray-900">
                  Multi-plateformes
                </span>
                <p className="text-xs text-gray-600 mt-1">
                  Facebook, Twitter, Instagram, TikTok
                </p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ExtensionManager;
