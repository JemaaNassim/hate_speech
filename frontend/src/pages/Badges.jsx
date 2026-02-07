import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../store/authStore';
import { useStatsStore } from '../store/statsStore';
import { Trophy, Award, Star, Target, Zap, Heart, Shield, Sparkles } from 'lucide-react';

export default function Badges() {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const { stats, fetchStats, loading } = useStatsStore();
  const [badges, setBadges] = useState([]);

  useEffect(() => {
    if (user?.id) {
      fetchStats(user.id);
    }
  }, [user, fetchStats]);

  useEffect(() => {
    if (stats) {
      calculateBadges();
    }
  }, [stats]);

  const calculateBadges = () => {
    const acceptedCount = stats.history?.filter(item => item.action === 'accepted').length || 0;
    const totalDetections = stats.history?.length || 0;
    const currentLevel = stats.level || 1;
    const currentPoints = stats.points || 0;
    const currentStreak = stats.streak || 0;
    const allBadges = [
      {
        id: 'first-step',
        name: 'Premier Pas',
        description: 'Accepter votre première suggestion',
        icon: Star,
        color: 'from-yellow-400 to-orange-500',
        requirement: 1,
        unlocked: acceptedCount >= 1
      },
      {
        id: 'peacemaker',
        name: 'Artisan de Paix',
        description: 'Accepter 10 suggestions',
        icon: Heart,
        color: 'from-pink-400 to-rose-500',
        requirement: 10,
        unlocked: acceptedCount >= 10
      },
      {
        id: 'harmony-hero',
        name: 'Héros de l\'Harmonie',
        description: 'Accepter 50 suggestions',
        icon: Shield,
        color: 'from-blue-400 to-indigo-500',
        requirement: 50,
        unlocked: acceptedCount >= 50
      },
      {
        id: 'master',
        name: 'Maître de l\'Harmonie',
        description: 'Accepter 100 suggestions',
        icon: Trophy,
        color: 'from-purple-400 to-pink-500',
        requirement: 100,
        unlocked: acceptedCount >= 100
      },
      {
        id: 'detector',
        name: 'Détecteur Expert',
        description: 'Détecter 25 contenus',
        icon: Target,
        color: 'from-green-400 to-emerald-500',
        requirement: 25,
        unlocked: totalDetections >= 25
      },
      {
        id: 'streak-7',
        name: 'Série de 7 Jours',
        description: 'Utiliser l\'extension 7 jours consécutifs',
        icon: Zap,
        color: 'from-yellow-400 to-amber-500',
        requirement: 7,
        unlocked: currentStreak >= 7
      },
      {
        id: 'level-5',
        name: 'Niveau 5',
        description: 'Atteindre le niveau 5',
        icon: Award,
        color: 'from-cyan-400 to-blue-500',
        requirement: 5,
        unlocked: currentLevel >= 5
      },
      {
        id: 'legend',
        name: 'Légende',
        description: 'Atteindre 1000 points',
        icon: Sparkles,
        color: 'from-violet-400 to-purple-500',
        requirement: 1000,
        unlocked: currentPoints >= 1000
      }
    ];

    setBadges(allBadges);
  };

  const unlockedBadges = badges.filter(b => b.unlocked);
  const lockedBadges = badges.filter(b => !b.unlocked);

  const acceptedCount = stats?.history?.filter(item => item.action === 'accepted').length || 0;
  const totalDetections = stats?.history?.length || 0;
  const currentLevel = stats?.level || 1;
  const currentPoints = stats?.points || 0;
  const currentStreak = stats?.streak || 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des badges...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
      {/* Header avec Stats Principales */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
            🏆 Badges & Statistiques
          </h1>
          <p className="text-gray-600">Suivez votre progression et débloquez des badges</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-purple-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Niveau</span>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center">
                <Trophy className="w-5 h-5 text-white" />
              </div>
            </div>
            <div className="text-3xl font-bold text-purple-600">{currentLevel}</div>
            <div className="text-xs text-gray-500 mt-1">+{currentPoints} points</div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Détections</span>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                <Target className="w-5 h-5 text-white" />
              </div>
            </div>
            <div className="text-3xl font-bold text-blue-600">{totalDetections}</div>
            <div className="text-xs text-gray-500 mt-1">Total</div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-green-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Acceptées</span>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
                <Heart className="w-5 h-5 text-white" />
              </div>
            </div>
            <div className="text-3xl font-bold text-green-600">{acceptedCount}</div>
            <div className="text-xs text-gray-500 mt-1">Suggestions</div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-orange-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600 text-sm">Série</span>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
            </div>
            <div className="text-3xl font-bold text-orange-600">{currentStreak}</div>
            <div className="text-xs text-gray-500 mt-1">Jours consécutifs</div>
          </div>
        </div>

        {/* Badges Débloqués */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-purple-600" />
            Badges Débloqués ({unlockedBadges.length}/{badges.length})
          </h2>
          
          {unlockedBadges.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center shadow-lg border border-gray-100">
              <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-10 h-10 text-gray-400" />
              </div>
              <p className="text-gray-600 mb-2">Aucun badge débloqué pour le moment</p>
              <p className="text-sm text-gray-500">Commencez à utiliser l'extension pour débloquer des badges !</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {unlockedBadges.map((badge) => {
                const Icon = badge.icon;
                return (
                  <div
                    key={badge.id}
                    className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${badge.color} flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="font-bold text-gray-800 text-center mb-2">{badge.name}</h3>
                    <p className="text-sm text-gray-600 text-center mb-3">{badge.description}</p>
                    <div className="flex items-center justify-center gap-2">
                      <div className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                        ✓ Débloqué
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Badges Verrouillés */}
        {lockedBadges.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Shield className="w-6 h-6 text-gray-400" />
              Badges à Débloquer
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {lockedBadges.map((badge) => {
                const Icon = badge.icon;
                return (
                  <div
                    key={badge.id}
                    className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200 opacity-60 hover:opacity-80 transition-opacity"
                  >
                    <div className="w-16 h-16 rounded-2xl bg-gray-200 flex items-center justify-center mx-auto mb-4">
                      <Icon className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="font-bold text-gray-600 text-center mb-2">{badge.name}</h3>
                    <p className="text-sm text-gray-500 text-center mb-3">{badge.description}</p>
                    <div className="flex items-center justify-center gap-2">
                      <div className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold">
                        🔒 Verrouillé
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
