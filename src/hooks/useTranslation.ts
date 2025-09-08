// hooks/useTranslation.ts
import { useTranslation as useI18nTranslation } from 'react-i18next';
import { useMemo } from 'react';

// Hook extendido con utilidades
export function useTranslation(namespace?: string) {
  const { t, i18n, ready } = useI18nTranslation(namespace);

  const helpers = useMemo(() => ({
    // Formateo de fechas relativas
    formatRelativeTime: (date: Date) => {
      const now = new Date();
      const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
      
      if (diffInMinutes < 1) return t('time.now');
      if (diffInMinutes < 60) return t('time.minute', { count: diffInMinutes });
      
      const diffInHours = Math.floor(diffInMinutes / 60);
      if (diffInHours < 24) return t('time.hour', { count: diffInHours });
      
      const diffInDays = Math.floor(diffInHours / 24);
      return t('time.day', { count: diffInDays });
    },

    // Formateo de moneda
    formatCurrency: (amount: number) => {
      return new Intl.NumberFormat(i18n.language, {
        style: 'currency',
        currency: i18n.language === 'es' ? 'EUR' : 'USD',
      }).format(amount);
    },

    // Formateo de números
    formatNumber: (number: number) => {
      return new Intl.NumberFormat(i18n.language).format(number);
    },

    // Formateo de porcentajes
    formatPercent: (value: number) => {
      return new Intl.NumberFormat(i18n.language, {
        style: 'percent',
      }).format(value);
    },

    // Formateo de fechas
    formatDate: (date: Date, options?: Intl.DateTimeFormatOptions) => {
      return new Intl.DateTimeFormat(i18n.language, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        ...options,
      }).format(date);
    },

    // Obtener idiomas disponibles
    getAvailableLanguages: () => [
      { code: 'es', name: 'Español', flag: '🇪🇸' },
      { code: 'en', name: 'English', flag: '🇺🇸' },
      { code: 'fr', name: 'Français', flag: '🇫🇷' },
      { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
    ],

    // Cambiar idioma
    changeLanguage: async (lng: string) => {
      await i18n.changeLanguage(lng);
      // Actualizar HTML lang attribute
      document.documentElement.lang = lng;
      // Guardar en localStorage
      localStorage.setItem('i18nextLng', lng);
    },
  }), [t, i18n]);

  return {
    t,
    i18n,
    ready,
    ...helpers,
  };
}

// Hook para traducciones de formularios
export function useFormTranslation(namespace: string = 'common') {
  const { t } = useTranslation(namespace);

  return {
    getFieldLabel: (field: string) => t(`form.fields.${field}.label`),
    getFieldPlaceholder: (field: string) => t(`form.fields.${field}.placeholder`),
    getFieldError: (field: string, error: string, options?: any) => 
      t(`form.validation.${field}.${error}`, options),
    getValidationError: (error: string, options?: any) => 
      t(`validation.${error}`, options),
  };
}