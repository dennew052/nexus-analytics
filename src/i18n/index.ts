import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import enCommon from './locales/en/common.json'
import ruCommon from './locales/ru/common.json'

function getInitialLanguage(): string {
  try {
    const raw = localStorage.getItem('nexus-analytics-settings')
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: { language?: string } }
      if (parsed?.state?.language === 'ru' || parsed?.state?.language === 'en') {
        return parsed.state.language
      }
    }
  } catch {
    // ignore storage errors
  }
  return 'en'
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: enCommon },
    ru: { translation: ruCommon },
  },
  lng: getInitialLanguage(),
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
})

export default i18n
