import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '../../store/settingsStore';
import {
  Shield,
  AlertTriangle,
  Brain,
  Globe,
  Bell,
  Cloud,
  FileText,
  Image,
  Mic,
  Video,
} from 'lucide-react';

const AIParameters = () => {
  const { t } = useTranslation();
  const { settings, updateSettings, updateHateTypes, updateContentTypes } =
    useSettingsStore();

  const handleHateTypeChange = (type, checked) => {
    updateHateTypes(type, checked);
  };

  const handleSettingChange = (key, value) => {
    updateSettings({ [key]: value });
  };

  const handleContentTypeChange = (type, checked) => {
    updateContentTypes(type, checked);
  };

  const hateTypeIcons = {
    racism: '🚫',
    sexism: '♀️',
    religious: '⛪',
    lgbtq: '🏳️‍🌈',
    disability: '♿',
    other: '📝'
  };

  return (
    <div className="space-y-6">
      <div className="card p-6 transform hover:scale-[1.01] transition-all duration-300">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">
            {t('settings.ai_parameters')}
          </h3>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-5 border border-purple-100">
            <h4 className="text-md font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-purple-600" />
              {t('settings.hate_types')}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {Object.entries(settings.hateTypes).map(([type, enabled]) => (
                <label key={type} className="flex items-center gap-3 p-4 bg-white border-2 border-gray-200 rounded-xl hover:border-purple-300 hover:shadow-md cursor-pointer transition-all duration-200 group">
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={(e) => handleHateTypeChange(type, e.target.checked)}
                    className="w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500 cursor-pointer"
                  />
                  <span className="text-2xl group-hover:scale-110 transition-transform duration-200">{hateTypeIcons[type]}</span>
                  <span className="text-sm font-medium text-gray-900 group-hover:text-purple-600 transition-colors">
                    {t(`settings.${type}`)}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-5 border border-blue-100">
            <h4 className="text-md font-medium text-gray-900 mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-blue-600" />
              {t('settings.content_types')}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="flex items-center gap-3 p-4 bg-white border-2 border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-md cursor-pointer transition-all duration-200 group">
                <input
                  type="checkbox"
                  checked={settings.contentTypes?.text}
                  onChange={(e) =>
                    handleContentTypeChange('text', e.target.checked)
                  }
                  className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                />
                <FileText className="w-5 h-5 text-blue-600 group-hover:scale-110 transition-transform duration-200" />
                <span className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                  {t('settings.text')}
                </span>
              </label>
              <label className="flex items-center gap-3 p-4 bg-white border-2 border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-md cursor-pointer transition-all duration-200 group">
                <input
                  type="checkbox"
                  checked={settings.contentTypes?.image}
                  onChange={(e) =>
                    handleContentTypeChange('image', e.target.checked)
                  }
                  className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                />
                <Image className="w-5 h-5 text-blue-600 group-hover:scale-110 transition-transform duration-200" />
                <span className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                  {t('settings.image')}
                </span>
              </label>
              <label className="flex items-center gap-3 p-4 bg-white border-2 border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-md cursor-pointer transition-all duration-200 group">
                <input
                  type="checkbox"
                  checked={settings.contentTypes?.audio}
                  onChange={(e) =>
                    handleContentTypeChange('audio', e.target.checked)
                  }
                  className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                />
                <Mic className="w-5 h-5 text-blue-600 group-hover:scale-110 transition-transform duration-200" />
                <span className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                  {t('settings.vocal')}
                </span>
              </label>
              <label className="flex items-center gap-3 p-4 bg-white border-2 border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-md cursor-pointer transition-all duration-200 group">
                <input
                  type="checkbox"
                  checked={settings.contentTypes?.video}
                  onChange={(e) =>
                    handleContentTypeChange('video', e.target.checked)
                  }
                  className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                />
                <Video className="w-5 h-5 text-blue-600 group-hover:scale-110 transition-transform duration-200" />
                <span className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                  {t('settings.video')}
                </span>
              </label>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border-2 border-gray-200">
            <label className="block text-sm font-medium text-gray-900 mb-3">
              {t('settings.default_action')}
            </label>
            <select
              value={settings.defaultAction}
              onChange={(e) => handleSettingChange('defaultAction', e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 hover:border-purple-300 cursor-pointer"
            >
              <option value="block">🚫 {t('settings.block')}</option>
              <option value="modify">✨ {t('settings.modify')}</option>
              <option value="alert">⚠️ {t('settings.alert')}</option>
            </select>
          </div>

          <div className="bg-white rounded-2xl p-5 border-2 border-gray-200">
            <label className="block text-sm font-medium text-gray-900 mb-3">
              {t('settings.sensitivity')}
            </label>
            <div className="flex items-center gap-4">
              {['low', 'medium', 'high'].map((level) => (
                <label key={level} className="flex-1 cursor-pointer">
                  <input
                    type="radio"
                    name="sensitivity"
                    value={level}
                    checked={settings.sensitivity === level}
                    onChange={(e) => handleSettingChange('sensitivity', e.target.value)}
                    className="sr-only"
                  />
                  <div className={`p-4 rounded-xl border-2 text-center transition-all duration-200 ${
                    settings.sensitivity === level
                      ? 'border-purple-500 bg-purple-50 shadow-md scale-105'
                      : 'border-gray-300 hover:border-purple-300 hover:shadow-sm'
                  }`}>
                    <span className={`text-sm font-medium ${
                      settings.sensitivity === level ? 'text-purple-700' : 'text-gray-700'
                    }`}>
                      {t(`settings.${level}`)}
                    </span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border-2 border-gray-200">
            <label className="block text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
              <Globe className="w-4 h-4 text-gray-600" />
              {t('settings.language')}
            </label>
            <select
              value={settings.language}
              onChange={(e) => handleSettingChange('language', e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 hover:border-purple-300 cursor-pointer"
            >
              <option value="auto">🌍 {t('settings.auto')}</option>
              <option value="fr">🇫🇷 Français</option>
              <option value="en">🇬🇧 English</option>
              <option value="ar">🇹🇳 العربية</option>
            </select>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-3 p-4 bg-white border-2 border-gray-200 rounded-xl cursor-pointer hover:border-purple-300 hover:shadow-md transition-all duration-200 group">
              <input
                type="checkbox"
                checked={settings.notifications}
                onChange={(e) => handleSettingChange('notifications', e.target.checked)}
                className="w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500 cursor-pointer"
              />
              <Bell className="w-5 h-5 text-purple-600 group-hover:scale-110 transition-transform duration-200" />
              <div className="flex-1">
                <span className="text-sm font-medium text-gray-900 group-hover:text-purple-600 transition-colors">
                  {t('settings.notifications')}
                </span>
                <p className="text-xs text-gray-500 mt-1">
                  Recevoir des alertes en temps réel
                </p>
              </div>
            </label>

            <label className="flex items-center gap-3 p-4 bg-white border-2 border-gray-200 rounded-xl cursor-pointer hover:border-blue-300 hover:shadow-md transition-all duration-200 group">
              <input
                type="checkbox"
                checked={settings.cloudSync}
                onChange={(e) => handleSettingChange('cloudSync', e.target.checked)}
                className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
              />
              <Cloud className="w-5 h-5 text-blue-600 group-hover:scale-110 transition-transform duration-200" />
              <div className="flex-1">
                <span className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                  {t('settings.cloudSync')}
                </span>
                <p className="text-xs text-gray-500 mt-1">
                  Synchroniser les paramètres entre appareils
                </p>
              </div>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIParameters;
