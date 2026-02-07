import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useSettingsStore = create(
  persist(
    (set, get) => ({
      settings: {
        hateTypes: {
          racism: true,
          sexism: true,
          religious: true,
          lgbtq: true,
          disability: true,
          other: true,
        },
        contentTypes: {
          text: true,
          image: true,
          video: false,
          audio: false,
        },
        defaultAction: 'modify', // 'block', 'modify', 'alert'
        sensitivity: 'medium', // 'low', 'medium', 'high'
        language: 'auto', // 'fr', 'en', 'ar', 'auto'
        notifications: true,
        notificationFrequency: 'weekly', // 'daily', 'weekly', 'monthly'
        notificationStyle: 'detailed', // 'detailed', 'short', 'educational'
        cloudSync: true,
        fastMode: true,
        educationalVideo: false,
        accessibility: {
          screenReader: false,
          largeText: false,
          darkMode: false,
        },
        guardianMode: false,
      },
      
      updateSettings: (newSettings) => {
        set((state) => ({
          settings: { ...state.settings, ...newSettings }
        }))
      },

      updateHateTypes: (type, value) => {
        set((state) => ({
          settings: {
            ...state.settings,
            hateTypes: {
              ...state.settings.hateTypes,
              [type]: value
            }
          }
        }))
      },

      updateContentTypes: (type, value) => {
        set((state) => ({
          settings: {
            ...state.settings,
            contentTypes: {
              ...state.settings.contentTypes,
              [type]: value,
            },
          },
        }))
      },

      updateAccessibility: (type, value) => {
        set((state) => ({
          settings: {
            ...state.settings,
            accessibility: {
              ...state.settings.accessibility,
              [type]: value,
            },
          },
        }))
      },

      resetSettings: () => {
        set({
          settings: {
            hateTypes: {
              racism: true,
              sexism: true,
              religious: true,
              lgbtq: true,
              disability: true,
              other: true,
            },
            contentTypes: {
              text: true,
              image: true,
              video: false,
              audio: false,
            },
            defaultAction: 'modify',
            sensitivity: 'medium',
            language: 'auto',
            notifications: true,
            notificationFrequency: 'weekly',
            notificationStyle: 'detailed',
            cloudSync: true,
            fastMode: true,
            educationalVideo: false,
            accessibility: {
              screenReader: false,
              largeText: false,
              darkMode: false,
            },
            guardianMode: false,
          }
        })
      },

      exportSettings: () => {
        const { settings } = get()
        return JSON.stringify(settings, null, 2)
      },

      importSettings: (settingsJson) => {
        try {
          const settings = JSON.parse(settingsJson)
          set({ settings })
          return true
        } catch (error) {
          console.error('Failed to import settings:', error)
          return false
        }
      },
    }),
    {
      name: 'hate-to-harmony-settings',
    }
  )
)
