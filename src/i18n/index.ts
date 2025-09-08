// src/i18n/index.ts
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import Backend from 'i18next-http-backend';
import ICU from 'i18next-icu';

// Recursos de idiomas
import en from '@locales/en/common.json';
import es from '@locales/es/common.json';

const isDevelopment = process.env.NODE_ENV === 'development';

i18n
  .use(Backend) // lazy loading de traducciones
  .use(LanguageDetector) // detectar idioma del usuario
  .use(ICU) // soporte para ICU (plurales, formateo)
  .use(initReactI18next) // integración con React
  .init({
    // Configuración de recursos
    resources: {
      en: {
        common: en,
      },
      es: {
        common: es,
      },
    },
    
    // Configuración de idiomas
    lng: 'es', // idioma por defecto
    fallbackLng: 'en', // idioma de respaldo
    supportedLngs: ['en', 'es', 'fr', 'de'], // idiomas soportados
    
    // Namespaces
    defaultNS: 'common',
    ns: ['common', 'auth', 'dashboard', 'users'],
    
    // Configuración de carga
    backend: {
      loadPath: '/locales/lng/ns.json',
      requestOptions: {
        cache: 'default',
      },
    },
    
    // Detección de idioma
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng',
    },
    
    // Opciones de interpolación
    interpolation: {
      escapeValue: false, // React ya escapa por defecto
      formatSeparator: ',',
      format: (value, format, lng) => {
        if (format === 'uppercase') return value.toUpperCase();
        if (format === 'lowercase') return value.toLowerCase();
        
        // Formateo de fechas
        if (value instanceof Date) {
          if (format === 'short') {
            return new Intl.DateTimeFormat(lng).format(value);
          }
          if (format === 'long') {
            return new Intl.DateTimeFormat(lng, {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            }).format(value);
          }
        }
        
        // Formateo de números
        if (typeof value === 'number') {
          if (format === 'currency') {
            return new Intl.NumberFormat(lng, {
              style: 'currency',
              currency: lng === 'es' ? 'EUR' : 'USD',
            }).format(value);
          }
          if (format === 'percent') {
            return new Intl.NumberFormat(lng, {
              style: 'percent',
            }).format(value);
          }
        }
        
        return value;
      },
    },
    
    // Debug en desarrollo
    debug: isDevelopment,
    
    // Configuración React
    react: {
      useSuspense: true, // usar Suspense para lazy loading
      bindI18n: 'languageChanged loaded',
      bindI18nStore: 'added removed',
      transKeepBasicHtmlNodesFor: ['br', 'strong', 'i', 'em'],
    },
  });

export default i18n;