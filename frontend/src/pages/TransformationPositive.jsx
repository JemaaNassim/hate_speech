import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  Heart,
  FileText,
  Mic,
  Image,
  Video,
  Sparkles,
  Brain,
  CheckCircle,
  ArrowRight,
} from "lucide-react";

const TransformationPositive = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [activeType, setActiveType] = useState("text");

  // Forcer le scroll en haut de page au chargement
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const transformationTypes = [
    {
      id: "text",
      title: t("transformation.text"),
      icon: FileText,
      color: "purple",
      description: t("transformation.text_desc"),
      examples: [
        {
          before: t("transformation.example1_before"),
          after: t("transformation.example1_after"),
          type: t("transformation.insult_to_respect"),
        },
        {
          before: t("transformation.example2_before"),
          after: t("transformation.example2_after"),
          type: t("transformation.critique_to_constructive"),
        },
        {
          before: t("transformation.example3_before"),
          after: t("transformation.example3_after"),
          type: t("transformation.generalization_to_dialogue"),
        },
      ],
    },
    {
      id: "vocal",
      title: t("transformation.vocal"),
      icon: Mic,
      color: "blue",
      description: t("transformation.vocal_desc"),
      examples: [
        {
          before: "Tonalité agressive + mots blessants",
          after: "Suggestion de reformulation avec ton plus calme",
          type: "Détection tonale",
        },
        {
          before: "Discours haineux en direct",
          after: "Alerte et suggestion de pause avant continuation",
          type: "Interruption intelligente",
        },
        {
          before: "Insultes vocales",
          after: "Conversion en expression d'opinion respectueuse",
          type: "Reformulation audio",
        },
      ],
    },
    {
      id: "image",
      title: "Image",
      icon: Image,
      color: "green",
      description: "Détecte et floute les contenus visuels inappropriés",
      examples: [
        {
          before: "Images violentes ou haineuses",
          after: "Floutage automatique avec avertissement",
          type: "Protection visuelle",
        },
        {
          before: "Symboles haineux",
          after: "Masquage et explication du contexte",
          type: "Filtrage de symboles",
        },
        {
          before: "Contenus sensibles",
          after: "Avertissement avant affichage",
          type: "Alerte de contenu",
        },
      ],
    },
    {
      id: "video",
      title: "Vidéo",
      icon: Video,
      color: "orange",
      description:
        "Analyse les flux vidéo pour détecter les contenus problématiques",
      examples: [
        {
          before: "Vidéos avec discours haineux",
          after: "Transcription et analyse en temps réel",
          type: "Analyse vocale vidéo",
        },
        {
          before: "Contenus violents",
          after: "Floutage sélectif et avertissements",
          type: "Filtrage visuel",
        },
        {
          before: "Gestes ou symboles haineux",
          after: "Détection et masquage automatique",
          type: "Reconnaissance gestuelle",
        },
      ],
    },
  ];

  const activeTransformation = transformationTypes.find(
    (t) => t.id === activeType,
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md z-50 border-b border-green-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button
              onClick={() => navigate("/", { state: { scrollPosition: 0 } })}
              className="flex items-center space-x-2 text-green-600 hover:text-green-700 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Retour</span>
            </button>
            <div className="flex items-center space-x-2">
              <Heart className="w-8 h-8 text-green-600" />
              <span className="text-xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                Transformation Positive
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center space-x-2 bg-green-100 px-4 py-2 rounded-full mb-8">
              <Sparkles className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-green-700">
                Transformation intelligente
              </span>
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent mb-6">
              Transformez le négatif en positif
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Notre technologie IA transforme automatiquement les contenus
              problématiques en communications constructives et respectueuses.
            </p>
          </div>

          {/* Type Selector */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
            {transformationTypes.map((type) => {
              const TypeIcon = type.icon;
              return (
                <button
                  key={type.id}
                  onClick={() => setActiveType(type.id)}
                  className={`p-6 rounded-2xl border-2 transition-all duration-300 ${
                    activeType === type.id
                      ? "border-green-600 bg-green-50 shadow-lg"
                      : "border-gray-200 bg-white hover:border-green-300"
                  }`}
                >
                  <div
                    className={`w-12 h-12 mx-auto mb-3 rounded-xl flex items-center justify-center ${
                      type.color === "purple"
                        ? "bg-purple-100"
                        : type.color === "blue"
                          ? "bg-blue-100"
                          : type.color === "green"
                            ? "bg-green-100"
                            : "bg-orange-100"
                    }`}
                  >
                    <TypeIcon
                      className={`w-6 h-6 ${
                        type.color === "purple"
                          ? "text-purple-600"
                          : type.color === "blue"
                            ? "text-blue-600"
                            : type.color === "green"
                              ? "text-green-600"
                              : "text-orange-600"
                      }`}
                    />
                  </div>
                  <div className="font-bold text-gray-900">{type.title}</div>
                  <div className="text-sm text-gray-600 mt-1">
                    {type.description}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Type Details */}
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-green-100">
            <div className="flex items-center space-x-4 mb-8">
              {(() => {
                const ActiveIcon = activeTransformation.icon;
                const activeColor = activeTransformation.color;
                return (
                  <div
                    className={`w-16 h-16 rounded-xl flex items-center justify-center ${
                      activeColor === "purple"
                        ? "bg-purple-100"
                        : activeColor === "blue"
                          ? "bg-blue-100"
                          : activeColor === "green"
                            ? "bg-green-100"
                            : "bg-orange-100"
                    }`}
                  >
                    <ActiveIcon
                      className={`w-8 h-8 ${
                        activeColor === "purple"
                          ? "text-purple-600"
                          : activeColor === "blue"
                            ? "text-blue-600"
                            : activeColor === "green"
                              ? "text-green-600"
                              : "text-orange-600"
                      }`}
                    />
                  </div>
                );
              })()}
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                  Transformation {activeTransformation.title}
                </h2>
                <p className="text-gray-600">
                  {activeTransformation.description}
                </p>
              </div>
            </div>

            {/* Examples */}
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Exemples de transformation
              </h3>
              {activeTransformation.examples.map((example, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-xl overflow-hidden"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2">
                    <div className="bg-red-50 p-6 border-r border-gray-200">
                      <div className="flex items-center space-x-2 mb-3">
                        <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                          <span className="text-red-600 font-bold text-sm">
                            AVANT
                          </span>
                        </div>
                        <span className="text-sm font-medium text-red-700">
                          {example.type}
                        </span>
                      </div>
                      <p className="text-gray-900 font-medium">
                        {example.before}
                      </p>
                    </div>
                    <div className="bg-green-50 p-6">
                      <div className="flex items-center space-x-2 mb-3">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                          <span className="text-green-600 font-bold text-sm">
                            APRÈS
                          </span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-green-600" />
                      </div>
                      <p className="text-gray-900 font-medium">
                        {example.after}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Technology Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Technologie de Transformation
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Notre IA utilise des algorithmes avancés pour des transformations
              naturelles
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-gradient-to-br from-purple-50 to-white rounded-2xl p-6 border border-purple-100">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                <Brain className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Analyse Contextuelle
              </h3>
              <p className="text-gray-600">
                Compréhension profonde du contexte et des intentions pour des
                transformations pertinentes
              </p>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-white rounded-2xl p-6 border border-blue-100">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Génération Naturelle
              </h3>
              <p className="text-gray-600">
                Transformations qui préservent votre style personnel tout en
                étant plus positives
              </p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-white rounded-2xl p-6 border border-green-100">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Validation Qualité
              </h3>
              <p className="text-gray-600">
                Contrôle automatique pour garantir des transformations
                cohérentes et appropriées
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gradient-to-br from-green-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Bénéfices de la Transformation
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Des avantages concrets pour des interactions plus positives
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl p-6 text-center shadow-sm">
              <div className="text-3xl font-bold text-green-600 mb-2">85%</div>
              <div className="text-gray-600 text-sm">
                Réduction des conflits
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 text-center shadow-sm">
              <div className="text-3xl font-bold text-blue-600 mb-2">3x</div>
              <div className="text-gray-600 text-sm">
                Conversations plus constructives
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 text-center shadow-sm">
              <div className="text-3xl font-bold text-purple-600 mb-2">92%</div>
              <div className="text-gray-600 text-sm">
                Satisfaction utilisateurs
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 text-center shadow-sm">
              <div className="text-3xl font-bold text-orange-600 mb-2">
                24/7
              </div>
              <div className="text-gray-600 text-sm">Disponibilité</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TransformationPositive;
