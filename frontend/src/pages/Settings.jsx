import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import AIParameters from "../components/Settings/AIParameters";
import AdvancedSettings from "../components/Settings/AdvancedSettings";
import PrivacySettings from "../components/Settings/PrivacySettings";
import { Settings as SettingsIcon, Sparkles, Lock, Zap } from "lucide-react";

const Settings = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('ai');

  const tabs = [
    { 
      id: 'ai', 
      label: t('settings.aiParameters') || 'Paramètres IA',
      icon: Sparkles,
      color: 'purple'
    },
    { 
      id: 'advanced', 
      label: t('settings.advanced') || 'Avancé',
      icon: Zap,
      color: 'blue'
    },
    { 
      id: 'privacy', 
      label: t('settings.privacy') || 'Confidentialité',
      icon: Lock,
      color: 'green'
    },
  ];

  const getTabColor = (color) => {
    const colors = {
      purple: 'border-purple-600 text-purple-600 bg-purple-50',
      blue: 'border-blue-600 text-blue-600 bg-blue-50',
      green: 'border-green-600 text-green-600 bg-green-50',
    };
    return colors[color] || colors.purple;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 right-10 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-1/2 w-96 h-96 bg-violet-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Enhanced Header */}
        <div className="mb-8 animate-fade-in">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 via-pink-500 to-violet-500 rounded-2xl flex items-center justify-center shadow-lg transform hover:rotate-12 transition-transform duration-300">
              <SettingsIcon className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-violet-600 bg-clip-text text-transparent mb-2">
                {t("settings.title")}
              </h1>
              <p className="text-gray-600 text-base">
                {t("settings.subtitle")}
              </p>
            </div>
          </div>
        </div>

        {/* Enhanced Tabs */}
        <div className="mb-8 animate-slide-up">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-2">
            <nav className="flex space-x-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 py-4 px-4 rounded-xl font-medium text-sm transition-all duration-300 flex items-center justify-center gap-2 ${
                      isActive
                        ? `${getTabColor(tab.color)} shadow-lg transform scale-105`
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? '' : 'opacity-50'}`} />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Tab Content with Transition */}
        <div className="animate-slide-up animation-delay-200">
          <div className="transition-all duration-500 ease-in-out">
            {activeTab === 'ai' && (
              <div className="animate-fade-in">
                <AIParameters />
              </div>
            )}
            {activeTab === 'advanced' && (
              <div className="animate-fade-in">
                <AdvancedSettings />
              </div>
            )}
            {activeTab === 'privacy' && (
              <div className="animate-fade-in">
                <PrivacySettings />
              </div>
            )}
          </div>
        </div>

        {/* Info Banner */}
        <div className="mt-8 bg-gradient-to-r from-purple-600 via-pink-600 to-violet-600 rounded-3xl p-6 shadow-2xl animate-slide-up animation-delay-300">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-white font-bold text-lg mb-1">
                💡 Astuce
              </h3>
              <p className="text-purple-100 text-sm">
                Personnalise tes paramètres pour une expérience optimale. Tous les changements sont sauvegardés automatiquement.
              </p>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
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
      `}</style>
    </div>
  );
};

export default Settings;
