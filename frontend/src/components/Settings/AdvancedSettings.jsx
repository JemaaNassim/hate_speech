import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '../../store/settingsStore';
import {
  Zap,
  Video,
  Bell,
  Eye,
  Type,
  Moon,
  ShieldCheck,
} from 'lucide-react';

const AdvancedSettings = () => {
  const { t } = useTranslation();
  const { settings, updateSettings, updateAccessibility } = useSettingsStore();

  const handleSettingChange = (key, value) => {
    updateSettings({ [key]: value });
  };

  const handleAccessibilityChange = (type, checked) => {
    updateAccessibility(type, checked);
    
    // Apply dark mode immediately
    if (type === 'darkMode') {
      if (checked) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
    
    // Apply large text immediately
    if (type === 'largeText') {
      if (checked) {
        document.documentElement.classList.add('text-large');
      } else {
        document.documentElement.classList.remove('text-large');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Performance Settings */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <Zap className="w-6 h-6 text-primary-600" />
          <h3 className="text-lg font-semibold text-gray-900">
            {t('settings.performance')}
          </h3>
        </div>

        <div className="space-y-4">
          <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="checkbox"
              checked={settings.fastMode}
              onChange={(e) => handleSettingChange('fastMode', e.target.checked)}
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <Zap className="w-5 h-5 text-gray-600" />
            <div className="flex-1">
              <span className="text-sm font-medium text-gray-900">
                {t('settings.fastMode')}
              </span>
              <p className="text-xs text-gray-500">
                Désactive les animations et réduit les délais pour une expérience plus rapide
              </p>
            </div>
          </label>

          <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="checkbox"
              checked={settings.educationalVideo}
              onChange={(e) => handleSettingChange('educationalVideo', e.target.checked)}
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <Video className="w-5 h-5 text-gray-600" />
            <div className="flex-1">
              <span className="text-sm font-medium text-gray-900">
                {t('settings.educationalVideo')}
              </span>
              <p className="text-xs text-gray-500">
                Afficher du contenu éducatif et des vidéos explicatives
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* Notification Settings */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <Bell className="w-6 h-6 text-primary-600" />
          <h3 className="text-lg font-semibold text-gray-900">
            {t('settings.notificationSettings')}
          </h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              {t('settings.notificationFrequency')}
            </label>
            <select
              value={settings.notificationFrequency}
              onChange={(e) => handleSettingChange('notificationFrequency', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              disabled={!settings.notifications}
            >
              <option value="daily">{t('settings.daily')}</option>
              <option value="weekly">{t('settings.weekly')}</option>
              <option value="monthly">{t('settings.monthly')}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              {t('settings.notificationStyle')}
            </label>
            <select
              value={settings.notificationStyle}
              onChange={(e) => handleSettingChange('notificationStyle', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              disabled={!settings.notifications}
            >
              <option value="detailed">{t('settings.detailed')}</option>
              <option value="short">{t('settings.short')}</option>
              <option value="educational">{t('settings.educational')}</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">
              {settings.notificationStyle === 'detailed' && 'Statistiques complètes avec graphiques'}
              {settings.notificationStyle === 'short' && 'Résumé court et concis'}
              {settings.notificationStyle === 'educational' && 'Conseils et contenu éducatif'}
            </p>
          </div>
        </div>
      </div>

      {/* Accessibility Settings */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <Eye className="w-6 h-6 text-primary-600" />
          <h3 className="text-lg font-semibold text-gray-900">
            {t('settings.accessibility')}
          </h3>
        </div>

        <div className="space-y-4">
          <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="checkbox"
              checked={settings.accessibility?.screenReader}
              onChange={(e) => handleAccessibilityChange('screenReader', e.target.checked)}
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <Eye className="w-5 h-5 text-gray-600" />
            <div className="flex-1">
              <span className="text-sm font-medium text-gray-900">
                {t('settings.screenReader')}
              </span>
              <p className="text-xs text-gray-500">
                Optimiser l'interface pour les lecteurs d'écran
              </p>
            </div>
          </label>

          <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="checkbox"
              checked={settings.accessibility?.largeText}
              onChange={(e) => handleAccessibilityChange('largeText', e.target.checked)}
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <Type className="w-5 h-5 text-gray-600" />
            <div className="flex-1">
              <span className="text-sm font-medium text-gray-900">
                {t('settings.largeText')}
              </span>
              <p className="text-xs text-gray-500">
                Augmenter la taille du texte pour une meilleure lisibilité
              </p>
            </div>
          </label>

          <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="checkbox"
              checked={settings.accessibility?.darkMode}
              onChange={(e) => handleAccessibilityChange('darkMode', e.target.checked)}
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <Moon className="w-5 h-5 text-gray-600" />
            <div className="flex-1">
              <span className="text-sm font-medium text-gray-900">
                {t('settings.darkMode')}
              </span>
              <p className="text-xs text-gray-500">
                Activer le mode sombre pour réduire la fatigue oculaire
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* Guardian Mode */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <ShieldCheck className="w-6 h-6 text-primary-600" />
          <h3 className="text-lg font-semibold text-gray-900">
            {t('settings.familySafety')}
          </h3>
        </div>

        <div className="space-y-4">
          <label className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
            <input
              type="checkbox"
              checked={settings.guardianMode}
              onChange={(e) => handleSettingChange('guardianMode', e.target.checked)}
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <ShieldCheck className="w-5 h-5 text-gray-600" />
            <div className="flex-1">
              <span className="text-sm font-medium text-gray-900">
                {t('settings.guardianMode')}
              </span>
              <p className="text-xs text-gray-500">
                Synchroniser avec l'application parentale pour un contrôle familial
              </p>
            </div>
          </label>

          {settings.guardianMode && (
            <div className="ml-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-900 mb-2">
                <strong>Mode Gardien activé</strong>
              </p>
              <p className="text-xs text-blue-700">
                Les parents peuvent suivre l'activité et recevoir des rapports réguliers.
                Les paramètres sensibles nécessitent une autorisation parentale.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdvancedSettings;
