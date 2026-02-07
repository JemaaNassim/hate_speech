import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../store/authStore';
import { useStatsStore } from '../store/statsStore';
import { 
  TrendingUp, 
  Calendar, 
  Target, 
  CheckCircle, 
  XCircle,
  BarChart3,
  PieChart,
  Activity
} from 'lucide-react';

export default function Stats() {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const { stats, fetchStats, loading } = useStatsStore();
  const [timeRange, setTimeRange] = useState('week'); // week, month, year, all

  useEffect(() => {
    if (user?.id) {
      fetchStats(user.id);
    }
  }, [user, fetchStats]);

  // Calculer les stats par période
  const getStatsByPeriod = () => {
    if (!stats?.history) return { detections: 0, accepted: 0, ignored: 0 };
    
    const now = new Date();
    const filtered = stats.history.filter(item => {
      const itemDate = new Date(item.timestamp);
      const diffDays = Math.floor((now - itemDate) / (1000 * 60 * 60 * 24));
      
      if (timeRange === 'week') return diffDays <= 7;
      if (timeRange === 'month') return diffDays <= 30;
      if (timeRange === 'year') return diffDays <= 365;
      return true; // all
    });

    return {
      detections: filtered.length,
      accepted: filtered.filter(item => item.action === 'accepted').length,
      ignored: filtered.filter(item => item.action === 'ignored').length
    };
  };

  const periodStats = getStatsByPeriod();
  const acceptanceRate = periodStats.detections > 0 
    ? Math.round((periodStats.accepted / periodStats.detections) * 100) 
    : 0;

  // Stats par plateforme
  const platformStats = stats?.history?.reduce((acc, item) => {
    const platform = item.platform || 'other';
    acc[platform] = (acc[platform] || 0) + 1;
    return acc;
  }, {}) || {};

  // Stats par type de haine
  const hateTypeStats = stats?.history?.reduce((acc, item) => {
    const type = item.hateType || 'other';
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {}) || {};

  const timeRanges = [
    { value: 'week', label: '7 jours' },
    { value: 'month', label: '30 jours' },
    { value: 'year', label: '1 an' },
    { value: 'all', label: 'Tout' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des statistiques...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
            📊 Statistiques Détaillées
          </h1>
          <p className="text-gray-600">Analysez votre utilisation de Hate to Harmony</p>
        </div>

        {/* Filtres de période */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {timeRanges.map(range => (
            <button
              key={range.value}
              onClick={() => setTimeRange(range.value)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                timeRange === range.value
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>

        {/* Stats principales */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-purple-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center">
                <Target className="w-6 h-6 text-white" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <div className="text-3xl font-bold text-purple-600 mb-1">{periodStats.detections}</div>
            <div className="text-sm text-gray-600">Détections totales</div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-green-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <Activity className="w-5 h-5 text-green-500" />
            </div>
            <div className="text-3xl font-bold text-green-600 mb-1">{periodStats.accepted}</div>
            <div className="text-sm text-gray-600">Suggestions acceptées</div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-red-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center">
                <XCircle className="w-6 h-6 text-white" />
              </div>
              <Activity className="w-5 h-5 text-red-500" />
            </div>
            <div className="text-3xl font-bold text-red-600 mb-1">{periodStats.ignored}</div>
            <div className="text-sm text-gray-600">Suggestions ignorées</div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                <PieChart className="w-6 h-6 text-white" />
              </div>
              <TrendingUp className="w-5 h-5 text-blue-500" />
            </div>
            <div className="text-3xl font-bold text-blue-600 mb-1">{acceptanceRate}%</div>
            <div className="text-sm text-gray-600">Taux d'acceptation</div>
          </div>
        </div>

        {/* Stats par plateforme */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-purple-600" />
              Détections par plateforme
            </h2>
            <div className="space-y-3">
              {Object.entries(platformStats).map(([platform, count]) => {
                const total = Object.values(platformStats).reduce((a, b) => a + b, 0);
                const percentage = Math.round((count / total) * 100);
                const platformEmojis = {
                  facebook: '📘',
                  instagram: '📷',
                  twitter: '🐦',
                  tiktok: '🎵',
                  youtube: '▶️',
                  other: '🌐'
                };
                
                return (
                  <div key={platform}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700 capitalize flex items-center gap-2">
                        <span>{platformEmojis[platform] || '🌐'}</span>
                        {platform}
                      </span>
                      <span className="text-sm font-bold text-gray-900">{count} ({percentage}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Stats par type de haine */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <PieChart className="w-5 h-5 text-purple-600" />
              Types de contenu détectés
            </h2>
            <div className="space-y-3">
              {Object.entries(hateTypeStats).map(([type, count]) => {
                const total = Object.values(hateTypeStats).reduce((a, b) => a + b, 0);
                const percentage = Math.round((count / total) * 100);
                const typeLabels = {
                  racism: 'Racisme',
                  sexism: 'Sexisme',
                  lgbtq: 'LGBTQ+phobia',
                  religious: 'Discrimination religieuse',
                  disability: 'Handicap',
                  other: 'Autre'
                };
                
                return (
                  <div key={type}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">
                        {typeLabels[type] || type}
                      </span>
                      <span className="text-sm font-bold text-gray-900">{count} ({percentage}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gradient-to-r from-red-500 to-orange-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Historique récent */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-purple-600" />
            Historique récent
          </h2>
          <div className="space-y-2">
            {stats?.history?.slice(0, 10).map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${item.action === 'accepted' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <span className="text-sm text-gray-700 capitalize">{item.platform}</span>
                  <span className="text-xs text-gray-500">•</span>
                  <span className="text-xs text-gray-500">{item.hateType}</span>
                </div>
                <span className="text-xs text-gray-500">
                  {new Date(item.timestamp).toLocaleDateString('fr-FR')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
