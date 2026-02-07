import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  Eye,
  Brain,
  Target,
  Zap,
  Shield,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";

const DetectionIntelligente = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState("racism");

  // Forcer le scroll en haut de page au chargement
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const detectionCategories = [
    {
      id: "racism",
      title: t("detection.categories.racism"),
      icon: "🚫",
      color: "red",
      description: t("detection.categories.racism_desc"),
      keywords: ["nigger", "racist", "nazi", "white power", "black"],
      examples: [
        "Je déteste les gens de cette couleur",
        "Les [groupe ethnique] sont inférieurs",
        "Discours haineux basé sur l'origine",
      ],
      accuracy: 98,
    },
    {
      id: "sexism",
      title: t("detection.categories.sexism"),
      icon: "⚧️",
      color: "orange",
      description: t("detection.categories.sexism_desc"),
      keywords: ["bitch", "whore", "slut", "women", "girl"],
      examples: [
        "Les femmes ne savent pas conduire",
        "Retourne à la cuisine",
        "Harcèlement basé sur le genre",
      ],
      accuracy: 96,
    },
    {
      id: "religious",
      title: t("detection.categories.religious"),
      icon: "🙏",
      color: "purple",
      description: t("detection.categories.religious_desc"),
      keywords: ["muslim", "jew", "christian", "allah", "god"],
      examples: [
        "Les [religion] sont des terroristes",
        "Ta religion est stupide",
        "Intolérance religieuse",
      ],
      accuracy: 94,
    },
    {
      id: "lgbtq",
      title: t("detection.categories.lgbtq"),
      icon: "🏳️‍🌈",
      color: "pink",
      description: t("detection.categories.lgbtq_desc"),
      keywords: ["gay", "fag", "lesbian", "tranny", "queer"],
      examples: [
        "C'est dégoûtant d'être gay",
        "Les LGBTQ+ sont anormaux",
        "Harcèlement homophobe",
      ],
      accuracy: 97,
    },
    {
      id: "disability",
      title: t("detection.categories.disability"),
      icon: "♿",
      color: "blue",
      description: t("detection.categories.disability_desc"),
      keywords: ["retard", "cripple", "handicap", "disabled"],
      examples: [
        "Tu te comportes comme un handicapé",
        "Les [handicap] sont inutiles",
        "Moqueries sur le handicap",
      ],
      accuracy: 95,
    },
    {
      id: "other",
      title: "Autres",
      icon: "⚠️",
      color: "gray",
      description: "Détection générale de contenus haineux",
      keywords: ["hate", "kill", "stupid", "idiot", "fuck", "toxic"],
      examples: ["Je te déteste", "Tu es stupide", "Généralités négatives"],
      accuracy: 92,
    },
  ];

  const activeCategoryData = detectionCategories.find(
    (c) => c.id === activeCategory,
  );

  const technologies = [
    {
      title: "NLP Avancé",
      description:
        "Traitement du langage naturel avec compréhension contextuelle",
      icon: Brain,
      color: "purple",
    },
    {
      title: "Machine Learning",
      description:
        "Algorithmes d'apprentissage continu pour une précision croissante",
      icon: TrendingUp,
      color: "blue",
    },
    {
      title: "Analyse Sémantique",
      description: "Compréhension profonde du sens et des intentions",
      icon: Target,
      color: "green",
    },
    {
      title: "Détection Temps Réel",
      description: "Analyse instantanée avec latence inférieure à 100ms",
      icon: Zap,
      color: "orange",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md z-50 border-b border-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button
              onClick={() => navigate("/", { state: { scrollPosition: 0 } })}
              className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>{t("common.back")}</span>
            </button>
            <div className="flex items-center space-x-2">
              <Eye className="w-8 h-8 text-blue-600" />
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {t("detection.title")}
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center space-x-2 bg-blue-100 px-4 py-2 rounded-full mb-8">
              <Brain className="w-4 h-4 text-blue-600" />
              <span className="text-sm font-medium text-blue-700">
                {t("detection.ai_tech")}
              </span>
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
              {t("detection.content_detection")}
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {t("detection.content_detection_desc")}
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
            <div className="bg-white rounded-xl p-6 text-center shadow-sm border border-blue-100">
              <div className="text-3xl font-bold text-blue-600 mb-2">95%</div>
              <div className="text-gray-600 text-sm">
                {t("detection.overall_accuracy")}
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 text-center shadow-sm border border-purple-100">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                &lt;100ms
              </div>
              <div className="text-gray-600 text-sm">Temps de détection</div>
            </div>
            <div className="bg-white rounded-xl p-6 text-center shadow-sm border border-green-100">
              <div className="text-3xl font-bold text-green-600 mb-2">6</div>
              <div className="text-gray-600 text-sm">Catégories détectées</div>
            </div>
            <div className="bg-white rounded-xl p-6 text-center shadow-sm border border-orange-100">
              <div className="text-3xl font-bold text-orange-600 mb-2">
                24/7
              </div>
              <div className="text-gray-600 text-sm">Surveillance continue</div>
            </div>
          </div>

          {/* Category Selector */}
          <div className="mb-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
              Catégories de Détection
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {detectionCategories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                    activeCategory === category.id
                      ? "border-blue-600 bg-blue-50 shadow-lg"
                      : "border-gray-200 bg-white hover:border-blue-300"
                  }`}
                >
                  <div className="text-2xl mb-2">{category.icon}</div>
                  <div className="font-bold text-gray-900 text-sm">
                    {category.title}
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    {category.accuracy}%
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Active Category Details */}
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-blue-100">
            <div className="flex items-center space-x-4 mb-8">
              <div className="text-4xl">{activeCategoryData.icon}</div>
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                  Détection {activeCategoryData.title}
                </h2>
                <p className="text-gray-600">
                  {activeCategoryData.description}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Mots-clés détectés
                </h3>
                <div className="flex flex-wrap gap-2 mb-6">
                  {activeCategoryData.keywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Exemples de contenus détectés
                </h3>
                <div className="space-y-3">
                  {activeCategoryData.examples.map((example, index) => (
                    <div
                      key={index}
                      className="bg-red-50 p-4 rounded-lg border border-red-200"
                    >
                      <div className="flex items-center space-x-2 mb-2">
                        <AlertTriangle className="w-4 h-4 text-red-600" />
                        <span className="text-sm font-medium text-red-700">
                          Contenu problématique
                        </span>
                      </div>
                      <p className="text-gray-900">{example}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Performance de détection
                </h3>
                <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-gray-700">Précision</span>
                    <span className="text-2xl font-bold text-blue-600">
                      {activeCategoryData.accuracy}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-blue-600 to-purple-600 h-3 rounded-full"
                      style={{ width: `${activeCategoryData.accuracy}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-gray-700">
                      Faux positifs : {100 - activeCategoryData.accuracy}%
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-gray-700">
                      Temps de réponse : &lt;100ms
                    </span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-gray-700">Mise à jour continue</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Technology Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Technologies de Détection
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Des algorithmes avancés pour une détection précise et rapide
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {technologies.map((tech, index) => {
              const TechIcon = tech.icon;
              return (
                <div
                  key={index}
                  className="bg-gray-50 rounded-xl p-6 text-center"
                >
                  <div
                    className={`w-12 h-12 mx-auto mb-4 rounded-xl flex items-center justify-center ${
                      tech.color === "purple"
                        ? "bg-purple-100"
                        : tech.color === "blue"
                          ? "bg-blue-100"
                          : tech.color === "green"
                            ? "bg-green-100"
                            : "bg-orange-100"
                    }`}
                  >
                    <TechIcon
                      className={`w-6 h-6 ${
                        tech.color === "purple"
                          ? "text-purple-600"
                          : tech.color === "blue"
                            ? "text-blue-600"
                            : tech.color === "green"
                              ? "text-green-600"
                              : "text-orange-600"
                      }`}
                    />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{tech.title}</h3>
                  <p className="text-sm text-gray-600">{tech.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Processus de Détection
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Comment notre IA identifie les contenus problématiques
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl p-6 text-center shadow-sm">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-blue-600 font-bold">1</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Analyse</h3>
              <p className="text-sm text-gray-600">
                Scanne du contenu en temps réel
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 text-center shadow-sm">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-purple-600 font-bold">2</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Classification</h3>
              <p className="text-sm text-gray-600">
                Catégorisation automatique
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 text-center shadow-sm">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-green-600 font-bold">3</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Alerte</h3>
              <p className="text-sm text-gray-600">Notification utilisateur</p>
            </div>
            <div className="bg-white rounded-xl p-6 text-center shadow-sm">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-orange-600 font-bold">4</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Action</h3>
              <p className="text-sm text-gray-600">Blocage ou transformation</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DetectionIntelligente;
