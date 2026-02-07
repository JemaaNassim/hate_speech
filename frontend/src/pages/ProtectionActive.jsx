import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  Shield,
  Lock,
  Eye,
  CheckCircle,
  AlertTriangle,
  Zap,
  Clock,
  Users,
} from "lucide-react";

const ProtectionActive = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [activeStep, setActiveStep] = useState(0);

  // Forcer le scroll en haut de page au chargement
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const steps = [
    {
      id: 1,
      title: t("protection.step1_title"),
      description: t("protection.step1_desc"),
      icon: Eye,
      color: "purple",
      details: [
        "Détection instantanée des contenus haineux",
        "Analyse contextuelle avancée",
        "Précision de 95% sur les contenus problématiques",
      ],
    },
    {
      id: 2,
      title: t("protection.step2_title"),
      description: t("protection.step2_desc"),
      icon: AlertTriangle,
      color: "orange",
      details: [
        "Alerte non-intrusive",
        "Suggestion de correction",
        "Option de modification ou d'annulation",
      ],
    },
    {
      id: 3,
      title: t("protection.step3_title"),
      description: t("protection.step3_desc"),
      icon: Lock,
      color: "red",
      details: [
        "Blocage temporaire du message",
        "Préservation de votre contenu",
        "Possibilité de modification",
      ],
    },
    {
      id: 4,
      title: t("protection.step4_title"),
      description: t("protection.step4_desc"),
      icon: CheckCircle,
      color: "green",
      details: [
        "Suggestions alternatives",
        "Maintien du sens original",
        "Communication plus positive",
      ],
    },
  ];

  const platforms = [
    { name: "Facebook", icon: "📘", protected: true },
    { name: "Twitter/X", icon: "🐦", protected: true },
    { name: "Instagram", icon: "📷", protected: true },
    { name: "TikTok", icon: "🎵", protected: true },
    { name: "YouTube", icon: "📺", protected: true },
    { name: "LinkedIn", icon: "💼", protected: false },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md z-50 border-b border-purple-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button
              onClick={() => navigate("/", { state: { scrollPosition: 0 } })}
              className="flex items-center space-x-2 text-purple-600 hover:text-purple-700 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>{t("common.back")}</span>
            </button>
            <div className="flex items-center space-x-2">
              <Shield className="w-8 h-8 text-purple-600" />
              <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                {t("protection.title")}
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center space-x-2 bg-purple-100 px-4 py-2 rounded-full mb-8">
              <Shield className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-purple-700">
                {t("home.how_it_works")}
              </span>
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-6">
              {t("protection.title")} 24/7
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {t("protection.subtitle")}
            </p>
          </div>

          {/* Steps Visualization */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-16">
            {steps.map((step, index) => {
              const StepIcon = step.icon;
              return (
                <div
                  key={step.id}
                  className={`relative cursor-pointer transition-all duration-300 ${
                    activeStep === index ? "scale-105" : "scale-100"
                  }`}
                  onClick={() => setActiveStep(index)}
                >
                  <div
                    className={`bg-white rounded-2xl p-6 border-2 transition-all duration-300 ${
                      activeStep === index
                        ? "border-purple-600 shadow-xl"
                        : "border-gray-200 hover:border-purple-300"
                    }`}
                  >
                    <div
                      className={`w-16 h-16 mx-auto mb-4 rounded-xl flex items-center justify-center ${
                        step.color === "purple"
                          ? "bg-purple-100"
                          : step.color === "orange"
                            ? "bg-orange-100"
                            : step.color === "red"
                              ? "bg-red-100"
                              : "bg-green-100"
                      }`}
                    >
                      <StepIcon
                        className={`w-8 h-8 ${
                          step.color === "purple"
                            ? "text-purple-600"
                            : step.color === "orange"
                              ? "text-orange-600"
                              : step.color === "red"
                                ? "text-red-600"
                                : "text-green-600"
                        }`}
                      />
                    </div>
                    <div className="text-center">
                      <div className="text-sm font-medium text-purple-600 mb-2">
                        Étape {step.id}
                      </div>
                      <h3 className="font-bold text-gray-900 mb-2">
                        {step.title}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {step.description}
                      </p>
                    </div>
                  </div>
                  {index < steps.length - 1 && (
                    <div className="hidden md:block absolute top-1/2 -right-3 w-6 h-0.5 bg-purple-300" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Active Step Details */}
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-purple-100">
            <div className="flex items-center space-x-4 mb-6">
              {(() => {
                const StepIcon = steps[activeStep].icon;
                const stepColor = steps[activeStep].color;
                return (
                  <>
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        stepColor === "purple"
                          ? "bg-purple-100"
                          : stepColor === "orange"
                            ? "bg-orange-100"
                            : stepColor === "red"
                              ? "bg-red-100"
                              : "bg-green-100"
                      }`}
                    >
                      <StepIcon
                        className={`w-6 h-6 ${
                          stepColor === "purple"
                            ? "text-purple-600"
                            : stepColor === "orange"
                              ? "text-orange-600"
                              : stepColor === "red"
                                ? "text-red-600"
                                : "text-green-600"
                        }`}
                      />
                    </div>
                  </>
                );
              })()}
              <div>
                <h3 className="text-2xl font-bold text-gray-900">
                  {steps[activeStep].title}
                </h3>
                <p className="text-gray-600">{steps[activeStep].description}</p>
              </div>
            </div>

            <div className="space-y-3">
              {steps[activeStep].details.map((detail, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span className="text-gray-700">{detail}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Platforms Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Plateformes Protégées
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              CalmBeforeSend fonctionne sur les principales plateformes de
              réseaux sociaux
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {platforms.map((platform) => (
              <div
                key={platform.name}
                className={`bg-gray-50 rounded-xl p-6 text-center transition-all duration-300 ${
                  platform.protected
                    ? "hover:bg-purple-50 border-2 border-purple-200"
                    : "opacity-50 border-2 border-gray-200"
                }`}
              >
                <div className="text-3xl mb-2">{platform.icon}</div>
                <div className="font-medium text-gray-900">{platform.name}</div>
                {platform.protected ? (
                  <div className="flex items-center justify-center mt-2 text-green-600">
                    <CheckCircle className="w-4 h-4 mr-1" />
                    <span className="text-xs">Protégé</span>
                  </div>
                ) : (
                  <div className="text-gray-500 text-xs mt-2">
                    Bientôt disponible
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Fonctionnalités Avancées
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Des technologies de pointe pour une protection optimale
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Analyse en temps réel
              </h3>
              <p className="text-gray-600">
                Traitement instantané des contenus avec une latence inférieure à
                100ms
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Apprentissage continu
              </h3>
              <p className="text-gray-600">
                Notre IA s'améliore constamment grâce aux millions de données
                analysées
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
                <Clock className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Protection 24/7
              </h3>
              <p className="text-gray-600">
                Surveillance continue sans interruption sur toutes les
                plateformes
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProtectionActive;
