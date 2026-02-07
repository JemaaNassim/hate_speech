import { useEffect } from 'react';
import { useSettingsStore } from '../store/settingsStore';

export const useAccessibility = () => {
  const { settings } = useSettingsStore();

  useEffect(() => {
    // Apply dark mode
    if (settings.accessibility?.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // Apply large text
    if (settings.accessibility?.largeText) {
      document.documentElement.classList.add('text-large');
    } else {
      document.documentElement.classList.remove('text-large');
    }

    // Apply fast mode
    if (settings.fastMode) {
      document.documentElement.classList.add('fast-mode');
    } else {
      document.documentElement.classList.remove('fast-mode');
    }

    // Apply screen reader optimizations
    if (settings.accessibility?.screenReader) {
      // Add aria-live regions for dynamic content
      document.body.setAttribute('aria-live', 'polite');
    } else {
      document.body.removeAttribute('aria-live');
    }
  }, [settings.accessibility, settings.fastMode]);

  return settings;
};
