import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSettingsStore } from '../../store/settingsStore';
import { useAuthStore } from '../../store/authStore';
import { Download, Trash2, AlertTriangle, Shield } from 'lucide-react';

const PrivacySettings = () => {
  const { t } = useTranslation();
  const { exportSettings } = useSettingsStore();
  const { user, logout } = useAuthStore();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleExportData = async () => {
    try {
      const settingsData = exportSettings();
      const userData = {
        profile: user,
        settings: JSON.parse(settingsData),
        exportDate: new Date().toISOString()
      };

      const blob = new Blob([JSON.stringify(userData, null, 2)], {
        type: 'application/json'
      });
      
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hate-to-harmony-data-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      // TODO: Implement actual API call to delete account
      await fetch('/api/users/delete-account', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${user?.token}`
        }
      });
      
      logout();
    } catch (error) {
      console.error('Delete account failed:', error);
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-6 h-6 text-primary-600" />
          <h3 className="text-lg font-semibold text-gray-900">
            {t('settings.privacy')}
          </h3>
        </div>

        <div className="space-y-6">
          <div className="border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Download className="w-5 h-5 text-gray-600" />
                <div>
                  <h4 className="text-md font-medium text-gray-900">
                    {t('settings.exportData')}
                  </h4>
                  <p className="text-sm text-gray-500">
                    Téléchargez toutes vos données personnelles et paramètres
                  </p>
                </div>
              </div>
              <button
                onClick={handleExportData}
                className="btn btn-outline px-4 py-2 text-sm font-medium"
              >
                {t('common.save')}
              </button>
            </div>
          </div>

          <div className="border border-red-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Trash2 className="w-5 h-5 text-red-600" />
                <div>
                  <h4 className="text-md font-medium text-red-900">
                    {t('settings.deleteAccount')}
                  </h4>
                  <p className="text-sm text-red-700">
                    {t('settings.deleteAccountWarning')}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-4 py-2 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-md hover:bg-red-100"
              >
                {t('settings.deleteAccount')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-600" />
              <h3 className="text-lg font-semibold text-gray-900">
                Confirmer la suppression
              </h3>
            </div>
            
            <p className="text-gray-600 mb-6">
              {t('settings.deleteAccountWarning')} Cette action ne peut pas être annulée.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="flex-1 btn btn-outline px-4 py-2"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={isDeleting}
                className="flex-1 px-4 py-2 text-white font-medium bg-red-600 border border-red-600 rounded-md hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? t('common.loading') : t('settings.deleteAccount')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrivacySettings;
