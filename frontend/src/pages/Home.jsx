import React, { useEffect, useState } from "react";
import { useAuthStore } from "../store/authStore";
import { useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Heart,
  Shield,
  Users,
  ArrowRight,
  Chrome,
  Sparkles,
  Calendar,
  MapPin,
  Globe,
  Zap,
  Award,
  MessageSquare,
  Brain,
  Eye,
  Lock,
  CheckCircle,
  Star,
  TrendingUp,
} from "lucide-react";

const Home = () => {
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const { i18n, t } = useTranslation();
  const [scrollY, setScrollY] = useState(0);
  const [currentLang, setCurrentLang] = useState(i18n.language);
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);

  // Restaurer la position de scroll quand on revient sur la page
  useEffect(() => {
    if (location.state?.scrollPosition) {
      window.scrollTo(0, location.state.scrollPosition);
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.state?.scrollPosition]);

  // Écouter les changements de langue
  useEffect(() => {
    const handleLanguageChange = () => {
      setCurrentLang(i18n.language);
    };

    i18n.on("languageChanged", handleLanguageChange);

    return () => {
      i18n.off("languageChanged", handleLanguageChange);
    };
  }, [i18n]);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fermer le menu de langue quand on clique en dehors
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isLanguageMenuOpen && !event.target.closest('.language-menu-container')) {
        setIsLanguageMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isLanguageMenuOpen]);

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate("/dashboard");
    } else {
      navigate("/auth");
    }
  };

  const changeLanguage = (lang) => {
    console.log("Changing language to:", lang);
    i18n.changeLanguage(lang);
    // Sauvegarder dans localStorage pour persistance
    localStorage.setItem("i18nextLng", lang);
    // Forcer le re-rendu
    setCurrentLang(lang);
    // Fermer le menu
    setIsLanguageMenuOpen(false);
    console.log("Language changed to:", i18n.language);
  };

  const languages = [
    { code: "fr", flag: "🇫🇷", name: "Français" },
    { code: "en", flag: "🇬🇧", name: "English" },
    { code: "es", flag: "🇪🇸", name: "Español" },
    { code: "it", flag: "🇮🇹", name: "Italiano" },
    { code: "de", flag: "🇩🇪", name: "Deutsch" },
  ];

  const handleInstallExtension = () => {
    // Check if extension is already installed
    if (
      typeof window !== "undefined" &&
      window.chrome &&
      window.chrome.runtime &&
      window.chrome.runtime.id
    ) {
      alert("✅ L'extension est déjà installée !");
      return;
    }

    // Open installation instructions or Chrome Web Store
    alert(
      "📦 Installation de l'extension:\n\n" +
        "1. Ouvrez chrome://extensions/ dans Chrome\n" +
        "2. Activez le 'Mode développeur'\n" +
        "3. Cliquez sur 'Charger l'extension non empaquetée'\n" +
        "4. Sélectionnez le dossier 'extension' du projet\n\n" +
        "L'extension sera bientôt disponible sur le Chrome Web Store !",
    );
  };

  const events = [
    {
      id: 1,
      title: "Workshop Erasmus+ - Communication Non Violente",
      date: "15 Mars 2026",
      location: "Paris, France",
      type: "Workshop",
      color: "purple",
    },
    {
      id: 2,
      title: "Conférence Européenne - IA & Éthique",
      date: "22 Avril 2026",
      location: "Bruxelles, Belgique",
      type: "Conférence",
      color: "blue",
    },
    {
      id: 3,
      title: "Hackathon - Solutions Anti-Haine",
      date: "10 Mai 2026",
      location: "Berlin, Allemagne",
      type: "Hackathon",
      color: "green",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 overflow-x-hidden">
      {/* Navigation with scroll effect */}
      <nav
        className={`fixed top-0 w-full bg-white/80 backdrop-blur-md z-50 border-b border-purple-100 transition-all duration-300 ${
          scrollY > 50 ? "bg-white/95 shadow-lg" : "bg-white/80"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Shield
                className={`w-8 h-8 text-purple-600 transition-all duration-300 ${
                  scrollY > 50 ? "scale-90" : "scale-100"
                }`}
              />
              <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                {t("common.app_name", "CalmBeforeSend")}
              </span>
            </div>

            <div className="flex items-center space-x-6">
              {/* Language Selector */}
              <div className="relative language-menu-container">
                <button 
                  onClick={() => setIsLanguageMenuOpen(!isLanguageMenuOpen)}
                  className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-purple-50 transition-colors"
                >
                  <Globe className="w-4 h-4 text-purple-600" />
                  <span className="text-sm font-medium text-gray-700">
                    {languages.find((lang) => lang.code === currentLang)
                      ?.flag || ""}
                  </span>
                </button>
                {isLanguageMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-purple-100 z-50">
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => changeLanguage(lang.code)}
                        className={`w-full flex items-center space-x-3 px-4 py-3 hover:bg-purple-50 transition-colors first:rounded-t-xl last:rounded-b-xl ${
                          currentLang === lang.code ? 'bg-purple-50' : ''
                        }`}
                      >
                        <span className="text-lg">{lang.flag}</span>
                        <span className="text-sm font-medium text-gray-700">
                          {lang.name}
                        </span>
                        {currentLang === lang.code && (
                          <CheckCircle className="w-4 h-4 text-purple-600 ml-auto" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Auth Buttons */}
              {isAuthenticated ? (
                <button
                  onClick={() => navigate("/dashboard")}
                  className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition-all duration-200"
                >
                  Tableau de bord
                </button>
              ) : (
                <button
                  onClick={() => navigate("/auth")}
                  className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition-all duration-200"
                >
                  Se connecter
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section with parallax effect */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="absolute inset-0 overflow-hidden">
          <div
            className={`absolute top-20 left-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 transition-all duration-1000 ${
              scrollY > 100 ? "translate-y-20" : "translate-y-0"
            }`}
          ></div>
          <div
            className={`absolute top-40 right-10 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 transition-all duration-1000 ${
              scrollY > 100 ? "-translate-y-20" : "translate-y-0"
            }`}
          ></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div
            className={`text-center transition-all duration-700 ${
              scrollY > 200 ? "opacity-90 scale-95" : "opacity-100 scale-100"
            }`}
          >
            <div className="inline-flex items-center space-x-2 bg-purple-100 px-4 py-2 rounded-full mb-8">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-purple-700">
                {t("home.new_generation")}
              </span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6">
              <span className="bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 bg-clip-text text-transparent">
                {t("home.hero_title")}
              </span>
            </h1>

            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              {t("home.hero_description")}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <button
                onClick={handleGetStarted}
                className="px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-2 transform hover:scale-105"
              >
                <span>{t("home.get_started")}</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={handleInstallExtension}
                className="px-8 py-4 bg-white border-2 border-purple-200 text-purple-600 rounded-xl hover:bg-purple-50 transition-all duration-200 flex items-center justify-center space-x-2 transform hover:scale-105"
              >
                <Chrome className="w-5 h-5" />
                <span>{t("home.install_extension")}</span>
              </button>

              <button
                onClick={() => navigate("/detection")}
                className="px-8 py-4 bg-white border-2 border-blue-200 text-blue-600 rounded-xl hover:bg-blue-50 transition-all duration-200 flex items-center justify-center space-x-2 transform hover:scale-105"
              >
                <Sparkles className="w-5 h-5" />
                <span>Tester un message (texte / image / vocal / vidéo)</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section with scroll animations */}
      <section
        className={`py-20 bg-white transition-all duration-700 ${
          scrollY > 300
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-20"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center space-x-2 bg-purple-100 px-4 py-2 rounded-full mb-4">
              <Brain className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-purple-700">
                {t("home.how_it_works")}
              </span>
            </div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-4">
              {t("home.three_steps")}
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              {t("home.three_steps_description")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div
              onClick={() =>
                navigate("/detection-intelligente", {
                  state: { scrollPosition: window.scrollY },
                })
              }
              className={`group p-8 text-center hover:scale-105 transition-all duration-300 cursor-pointer bg-gradient-to-br from-purple-50 to-white rounded-2xl border border-purple-100 hover:shadow-xl ${
                scrollY > 400
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
              }`}
              style={{ transitionDelay: "100ms" }}
            >
              <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <Eye className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {t("home.smart_detection")}
              </h3>
              <p className="text-gray-600 mb-4">
                {t("home.smart_detection_desc")}
              </p>
              <div className="flex items-center justify-center space-x-2 text-purple-600 font-medium">
                <span>{t("home.how_it_works")}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            <div
              onClick={() =>
                navigate("/protection", {
                  state: { scrollPosition: window.scrollY },
                })
              }
              className={`group p-8 text-center hover:scale-105 transition-all duration-300 cursor-pointer bg-gradient-to-br from-blue-50 to-white rounded-2xl border border-blue-100 hover:shadow-xl ${
                scrollY > 400
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
              }`}
              style={{ transitionDelay: "200ms" }}
            >
              <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {t("home.active_protection")}
              </h3>
              <p className="text-gray-600 mb-4">
                {t("home.active_protection_desc")}
              </p>
              <div className="flex items-center justify-center space-x-2 text-blue-600 font-medium">
                <span>{t("home.protection_steps")}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            <div
              onClick={() =>
                navigate("/transformation", {
                  state: { scrollPosition: window.scrollY },
                })
              }
              className={`group p-8 text-center hover:scale-105 transition-all duration-300 cursor-pointer bg-gradient-to-br from-green-50 to-white rounded-2xl border border-green-100 hover:shadow-xl ${
                scrollY > 400
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
              }`}
              style={{ transitionDelay: "300ms" }}
            >
              <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center bg-gradient-to-r from-green-600 to-blue-600 rounded-xl group-hover:scale-110 transition-transform duration-300">
                <Heart className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {t("home.positive_transformation")}
              </h3>
              <p className="text-gray-600 mb-4">
                {t("home.positive_transformation_desc")}
              </p>
              <div className="flex items-center justify-center space-x-2 text-green-600 font-medium">
                <span>{t("home.see_transformation")}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section with animated counters */}
      <section
        className={`py-20 bg-gradient-to-br from-purple-50 to-blue-50 transition-all duration-700 ${
          scrollY > 500
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-20"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center space-x-2 bg-white px-4 py-2 rounded-full mb-4 shadow-sm">
              <TrendingUp className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-purple-700">
                {t("home.measurable_impact")}
              </span>
            </div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-4">
              {t("home.concrete_results")}
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              {t("home.impact_description")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div
              className={`text-center transition-all duration-700 ${
                scrollY > 600 ? "opacity-100 scale-100" : "opacity-0 scale-90"
              }`}
              style={{ transitionDelay: "100ms" }}
            >
              <div className="w-20 h-20 mx-auto mb-4 flex items-center justify-center bg-gradient-to-r from-purple-600 to-blue-600 rounded-full">
                <Users className="w-10 h-10 text-white" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">50K+</div>
              <div className="text-gray-600">{t("home.active_users")}</div>
            </div>

            <div
              className={`text-center transition-all duration-700 ${
                scrollY > 600 ? "opacity-100 scale-100" : "opacity-0 scale-90"
              }`}
              style={{ transitionDelay: "200ms" }}
            >
              <div className="w-20 h-20 mx-auto mb-4 flex items-center justify-center bg-gradient-to-r from-blue-600 to-purple-600 rounded-full">
                <Shield className="w-10 h-10 text-white" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">2M+</div>
              <div className="text-gray-600">
                {t("home.protected_messages")}
              </div>
            </div>

            <div
              className={`text-center transition-all duration-700 ${
                scrollY > 600 ? "opacity-100 scale-100" : "opacity-0 scale-90"
              }`}
              style={{ transitionDelay: "300ms" }}
            >
              <div className="w-20 h-20 mx-auto mb-4 flex items-center justify-center bg-gradient-to-r from-green-600 to-blue-600 rounded-full">
                <Heart className="w-10 h-10 text-white" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">95%</div>
              <div className="text-gray-600">
                {t("home.detection_accuracy")}
              </div>
            </div>

            <div
              className={`text-center transition-all duration-700 ${
                scrollY > 600 ? "opacity-100 scale-100" : "opacity-0 scale-90"
              }`}
              style={{ transitionDelay: "400ms" }}
            >
              <div className="w-20 h-20 mx-auto mb-4 flex items-center justify-center bg-gradient-to-r from-purple-600 to-green-600 rounded-full">
                <Star className="w-10 h-10 text-white" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">4.9</div>
              <div className="text-gray-600">{t("home.average_rating")}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section
        className={`py-20 bg-white transition-all duration-700 ${
          scrollY > 700
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-20"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center space-x-2 bg-purple-100 px-4 py-2 rounded-full mb-4">
              <MessageSquare className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-purple-700">
                {t("home.testimonials")}
              </span>
            </div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-4">
              {t("home.what_users_say")}
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              {t("home.testimonials_description")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div
              className={`bg-gradient-to-br from-purple-50 to-white p-6 rounded-2xl border border-purple-100 hover:shadow-xl transition-all duration-300 ${
                scrollY > 800
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
              }`}
              style={{ transitionDelay: "100ms" }}
            >
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center text-white font-bold mr-3">
                  JD
                </div>
                <div>
                  <div className="font-semibold text-gray-900">Jean Dupont</div>
                  <div className="text-sm text-gray-600">
                    {t("home.community_manager")}
                  </div>
                </div>
              </div>
              <div className="flex mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 text-yellow-400 fill-current"
                  />
                ))}
              </div>
              <p className="text-gray-600">
                "Cette extension a transformé ma façon de gérer les réseaux
                sociaux. Plus besoin de modérer constamment !"
              </p>
            </div>

            <div
              className={`bg-gradient-to-br from-blue-50 to-white p-6 rounded-2xl border border-blue-100 hover:shadow-xl transition-all duration-300 ${
                scrollY > 800
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
              }`}
              style={{ transitionDelay: "200ms" }}
            >
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold mr-3">
                  SM
                </div>
                <div>
                  <div className="font-semibold text-gray-900">
                    Sophie Martin
                  </div>
                  <div className="text-sm text-gray-600">
                    {t("home.influencer")}
                  </div>
                </div>
              </div>
              <div className="flex mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 text-yellow-400 fill-current"
                  />
                ))}
              </div>
              <p className="text-gray-600">
                "L'IA est incroyablement précise. Elle me protège même des
                commentaires que je n'aurais pas vus."
              </p>
            </div>

            <div
              className={`bg-gradient-to-br from-green-50 to-white p-6 rounded-2xl border border-green-100 hover:shadow-xl transition-all duration-300 ${
                scrollY > 800
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
              }`}
              style={{ transitionDelay: "300ms" }}
            >
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center text-white font-bold mr-3">
                  PL
                </div>
                <div>
                  <div className="font-semibold text-gray-900">
                    Pierre Leroy
                  </div>
                  <div className="text-sm text-gray-600">
                    {t("home.developer")}
                  </div>
                </div>
              </div>
              <div className="flex mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 text-yellow-400 fill-current"
                  />
                ))}
              </div>
              <p className="text-gray-600">
                "Outils indispensable pour toute communauté en ligne. Simple,
                efficace et intelligent."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Events Section */}
      <section
        className={`py-20 bg-gradient-to-br from-gray-50 to-white transition-all duration-700 ${
          scrollY > 900
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-20"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center space-x-2 bg-green-100 px-4 py-2 rounded-full mb-4">
              <Calendar className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-green-700">
                📅 {t("home.upcoming_events")}
              </span>
            </div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent mb-4">
              {t("home.professional_events")}
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              {t("home.workshops_conferences")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {events.map((event, index) => (
              <div
                key={event.id}
                className={`group bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-xl transition-all duration-300 cursor-pointer hover:scale-105 ${
                  scrollY > 1000
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-10"
                }`}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <div
                  className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${
                    event.color === "purple"
                      ? "bg-purple-100"
                      : event.color === "blue"
                        ? "bg-blue-100"
                        : "bg-green-100"
                  }`}
                >
                  <Calendar
                    className={`w-6 h-6 ${
                      event.color === "purple"
                        ? "text-purple-600"
                        : event.color === "blue"
                          ? "text-blue-600"
                          : "text-green-600"
                    }`}
                  />
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-500 mb-2">
                  <MapPin className="w-4 h-4" />
                  <span>{event.location}</span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-green-600 transition-colors">
                  {event.title}
                </h3>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{event.date}</span>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      event.color === "purple"
                        ? "bg-purple-100 text-purple-700"
                        : event.color === "blue"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-green-100 text-green-700"
                    }`}
                  >
                    {event.type}
                  </span>
                </div>
                <button 
                  onClick={() => window.open('https://erasmus-plus.ec.europa.eu/fr', '_blank')}
                  className="mt-4 w-full px-4 py-2 border-2 border-green-600 text-green-600 rounded-lg hover:bg-green-600 hover:text-white transition-all duration-200"
                >
                  En savoir plus
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section
        className={`py-20 bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 transition-all duration-700 ${
          scrollY > 1100
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-20"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur px-4 py-2 rounded-full mb-4">
              <TrendingUp className="w-4 h-4 text-white" />
              <span className="text-sm font-medium text-white">
                {t("home.community_impact")}
              </span>
            </div>
            <h2 className="text-4xl font-bold text-white mb-4">
              {t("home.numbers_that_speak")}
            </h2>
            <p className="text-purple-200 max-w-2xl mx-auto">
              {t("home.measured_impact")}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "50K+", label: t("home.users"), icon: Users },
              { value: "2M+", label: t("home.messages"), icon: MessageSquare },
              { value: "85%", label: t("home.satisfaction"), icon: Heart },
              { value: "24/7", label: t("home.protection"), icon: Zap },
            ].map((stat, i) => (
              <div
                key={i}
                className={`bg-white/10 backdrop-blur-md p-6 rounded-2xl text-center border border-white/20 transition-all duration-700 ${
                  scrollY > 1200
                    ? "opacity-100 scale-100"
                    : "opacity-0 scale-90"
                }`}
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center bg-white/20 rounded-xl">
                  <stat.icon className="w-8 h-8 text-yellow-300" />
                </div>
                <div className="text-3xl font-bold text-white mb-2">
                  {stat.value}
                </div>
                <div className="text-purple-200 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-600 flex items-center justify-center">
                <Heart className="h-6 w-6 text-white" />
              </div>
              <span className="text-lg font-bold">Hate to Harmony</span>
            </div>
            <div className="flex gap-4">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => changeLanguage(lang.code)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {lang.flag}
                </button>
              ))}
            </div>
            <p className="text-gray-400 text-sm">{t("home.project_erasmus")}</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
