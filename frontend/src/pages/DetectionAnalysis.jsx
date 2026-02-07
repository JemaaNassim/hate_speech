import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  FileText,
  Image,
  Mic,
  Video,
  Send,
  Loader2,
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Sparkles,
} from "lucide-react";

const DetectionAnalysis = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("text");
  const [textContent, setTextContent] = useState("");
  const [audioFile, setAudioFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);

  const tabs = [
    { id: "text", icon: FileText, label: "Texte" },
    { id: "image", icon: Image, label: "Image" },
    { id: "voice", icon: Mic, label: "Vocal" },
    { id: "video", icon: Video, label: "Vidéo" },
  ];

  const handleAnalyze = async () => {
    if (activeTab === "voice") {
      if (!audioFile) {
        alert("Veuillez sélectionner un fichier audio (WAV, MP3).");
        return;
      }
      setIsAnalyzing(true);
      setResult(null);
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Connectez-vous pour utiliser l'analyse vocale Hume AI.");
        setIsAnalyzing(false);
        return;
      }
      try {
        const formData = new FormData();
        formData.append("file", audioFile);
        const res = await fetch("/api/classify/audio", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setResult({
            vocal: true,
            success: false,
            error: data.detail || data.error || data.message || "Erreur Hume AI",
          });
        } else {
          setResult({
            vocal: true,
            success: data.success,
            top_emotion: data.top_emotion || data.topEmotion,
            emotions: data.emotions || [],
            error: data.error,
          });
        }
      } catch (err) {
        setResult({
          vocal: true,
          success: false,
          error: err.message || "Erreur réseau",
        });
      }
      setIsAnalyzing(false);
      return;
    }

    if (activeTab === "text" && !textContent.trim()) return;

    setIsAnalyzing(true);
    setResult(null);

    setTimeout(() => {
      const hasHateSpeech =
        textContent.toLowerCase().includes("hate") ||
        textContent.toLowerCase().includes("haine") ||
        textContent.length > 50;

      setResult({
        detected: hasHateSpeech,
        confidence: hasHateSpeech ? 87 : 12,
        category: hasHateSpeech
          ? "Discours potentiellement négatif"
          : "Contenu neutre",
        suggestion: hasHateSpeech
          ? "Ce message pourrait être reformulé de manière plus constructive."
          : "Aucun contenu problématique détecté.",
        transformedText: hasHateSpeech
          ? "Suggestion: " + textContent.replace(/hate|haine/gi, "❤️")
          : null,
      });
      setIsAnalyzing(false);
    }, 2000);
  };

  const handleAudioFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) setAudioFile(file);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-xl border-b border-white/20">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/")}
              className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">
                  Détection Intelligente
                </h1>
                <p className="text-purple-200 text-sm">
                  Analysez votre contenu
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="card p-2 mb-6">
          <div className="flex gap-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? "bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Input Area */}
        <div className="card p-6 mb-6">
          {activeTab === "text" && (
            <div className="space-y-4">
              <label className="label flex items-center gap-2">
                <FileText className="w-4 h-4 text-purple-500" />
                Entrez votre texte à analyser
              </label>
              <textarea
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                placeholder="Collez ou tapez le texte que vous souhaitez analyser..."
                className="input w-full h-40 resize-none"
              />
              <div className="flex justify-between items-center text-sm text-gray-500">
                <span>{textContent.length} caractères</span>
                <span>Max: 5000 caractères</span>
              </div>
            </div>
          )}

          {activeTab === "image" && (
            <div className="space-y-4">
              <label className="label flex items-center gap-2">
                <Image className="w-4 h-4 text-purple-500" />
                Téléchargez une image à analyser
              </label>
              <div
                onClick={() => handleFileUpload("image")}
                className="border-2 border-dashed border-gray-300 rounded-2xl p-12 text-center cursor-pointer hover:border-purple-400 hover:bg-purple-50 transition-all"
              >
                <Image className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 font-medium">
                  Cliquez pour télécharger
                </p>
                <p className="text-gray-400 text-sm mt-1">
                  PNG, JPG jusqu'à 10MB
                </p>
              </div>
            </div>
          )}

          {activeTab === "voice" && (
            <div className="space-y-4">
              <label className="label flex items-center gap-2">
                <Mic className="w-4 h-4 text-purple-500" />
                Test Hume AI — émotions du message vocal
              </label>
              <input
                type="file"
                accept="audio/*,.wav,.mp3,.ogg,.m4a,.webm"
                onChange={handleAudioFileChange}
                className="hidden"
                id="audio-upload"
              />
              <label
                htmlFor="audio-upload"
                className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center cursor-pointer hover:border-purple-400 hover:bg-purple-50 transition-all block"
              >
                <Mic className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 font-medium">
                  {audioFile ? audioFile.name : "Choisir un fichier audio (WAV, MP3…)"}
                </p>
                <p className="text-gray-400 text-sm mt-1">
                  MP3, WAV jusqu'à 25 MB — analysé par Hume AI (Prosody)
                </p>
              </label>
            </div>
          )}

          {activeTab === "video" && (
            <div className="space-y-4">
              <label className="label flex items-center gap-2">
                <Video className="w-4 h-4 text-purple-500" />
                Téléchargez une vidéo à analyser
              </label>
              <div
                onClick={() => handleFileUpload("video")}
                className="border-2 border-dashed border-gray-300 rounded-2xl p-12 text-center cursor-pointer hover:border-purple-400 hover:bg-purple-50 transition-all"
              >
                <Video className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 font-medium">
                  Cliquez pour télécharger
                </p>
                <p className="text-gray-400 text-sm mt-1">
                  MP4, MOV jusqu'à 100MB
                </p>
              </div>
            </div>
          )}

          {/* Analyze Button */}
          <button
            onClick={handleAnalyze}
            disabled={
              isAnalyzing ||
              (activeTab === "text" && !textContent.trim()) ||
              (activeTab === "voice" && !audioFile)
            }
            className="w-full btn btn-primary py-4 mt-6 text-lg"
          >
            {isAnalyzing ? (
              <div className="flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyse en cours...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                Analyser le contenu
              </div>
            )}
          </button>
        </div>

        {/* Results */}
        {result && (
          <div className="card p-6 animate-in fade-in duration-500">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-purple-500" />
              {result.vocal ? "Résultat Hume AI — Émotions vocales" : "Résultat de l'analyse"}
            </h3>

            {result.vocal ? (
              <>
                {result.success ? (
                  <>
                    <div className="p-4 rounded-2xl mb-4 bg-gradient-to-r from-indigo-50 to-purple-50 border border-purple-200">
                      <p className="text-sm text-purple-600 mb-1">Émotion dominante</p>
                      <p className="text-xl font-bold text-purple-900">
                        {result.top_emotion || result.topEmotion || "—"}
                      </p>
                    </div>
                    {result.emotions && result.emotions.length > 0 && (
                      <div className="space-y-2 mb-4">
                        <p className="text-sm font-medium text-gray-700">Top émotions (Hume Prosody)</p>
                        <ul className="space-y-2">
                          {result.emotions.map((e, i) => (
                            <li
                              key={i}
                              className="flex justify-between items-center py-2 px-3 bg-gray-50 rounded-lg"
                            >
                              <span className="font-medium text-gray-800">{e.name}</span>
                              <span className="text-purple-600 font-semibold">
                                {typeof e.score === "number" ? (e.score * 100).toFixed(1) : e.score}%
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="p-4 rounded-2xl mb-4 bg-red-50 border border-red-200">
                    <AlertTriangle className="w-5 h-5 text-red-500 inline mr-2" />
                    <span className="text-red-700">{result.error || "Erreur d'analyse"}</span>
                  </div>
                )}
                <button
                  onClick={() => {
                    setResult(null);
                    setAudioFile(null);
                  }}
                  className="w-full btn btn-outline py-3"
                >
                  Nouvelle analyse vocale
                </button>
              </>
            ) : (
              <>
                <div
                  className={`p-4 rounded-2xl mb-4 ${
                    result.detected
                      ? "bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200"
                      : "bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {result.detected ? (
                      <AlertTriangle className="w-6 h-6 text-amber-500 flex-shrink-0" />
                    ) : (
                      <CheckCircle className="w-6 h-6 text-emerald-500 flex-shrink-0" />
                    )}
                    <div>
                      <p
                        className={`font-bold ${result.detected ? "text-amber-700" : "text-emerald-700"}`}
                      >
                        {result.category}
                      </p>
                      <p
                        className={`text-sm mt-1 ${result.detected ? "text-amber-600" : "text-emerald-600"}`}
                      >
                        Confiance: {result.confidence}%
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">Suggestion</p>
                    <p className="text-gray-600">{result.suggestion}</p>
                  </div>
                  {result.transformedText && (
                    <div className="p-4 bg-purple-50 rounded-xl border border-purple-200">
                      <p className="text-sm font-medium text-purple-700 mb-2">
                        💡 Reformulation suggérée
                      </p>
                      <p className="text-purple-900">{result.transformedText}</p>
                    </div>
                  )}
                </div>

                <div className="flex gap-3 mt-6">
                  <button className="flex-1 btn btn-secondary py-3">Copier la suggestion</button>
                  <button
                    onClick={() => {
                      setResult(null);
                      setTextContent("");
                    }}
                    className="flex-1 btn btn-outline py-3"
                  >
                    Nouvelle analyse
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DetectionAnalysis;
