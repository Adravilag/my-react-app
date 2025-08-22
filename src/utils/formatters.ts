/**
 * src/utils/formatters.ts
 * Este archivo contiene funciones de utilidad para formatear datos
 * como fechas, números y cadenas de texto.
 */

/**
 * Formatea una fecha en formato 'YYYY-MM-DD'.
 * @param date - La fecha a formatear. Puede ser un string o un objeto Date.
 * @returns La fecha formateada como string.
 */
export const formatDate = (date: string | Date): string => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const day = d.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Formatea un número como moneda.
 * @param amount - El número a formatear.
 * @param currency - El código de moneda (por defecto 'USD').
 * @param locale - El locale para el formato (por defecto 'en-US').
 * @returns El número formateado como string de moneda.
 */
export const formatCurrency = (amount: number, currency: string = 'USD', locale: string = 'en-US'): string => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
  }).format(amount);
};

/**
 * Capitaliza la primera letra de una cadena de texto.
 * @param str - La cadena a capitalizar.
 * @returns La cadena con la primera letra en mayúscula.
 */
export const capitalizeFirstLetter = (str: string): string => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Limita una cadena de texto a una longitud máxima y añade puntos suspensivos si es necesario.
 * @param str - La cadena a truncar.
 * @param maxLength - La longitud máxima permitida.
 * @returns La cadena truncada.
 */
export const truncateString = (str: string, maxLength: number): string => {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + '...';
};
