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

/**
 * Convierte una cadena de texto en un "slug" amigable para URL.
 * @param str - La cadena a convertir.
 * @returns El slug.
 */
export const slugify = (str: string): string => {
  if (!str) return '';
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Elimina caracteres especiales
    .replace(/[\s_-]+/g, '-')  // Reemplaza espacios y guiones bajos con un solo guión
    .replace(/^-+|-+$/g, '');  // Elimina guiones al inicio o al final
};

/**
 * Formatea un número de teléfono.
 * @param phoneNumber - El número a formatear (debe ser solo dígitos).
 * @returns El número formateado o la cadena original si es inválido.
 */
export const formatPhoneNumber = (phoneNumber: string): string => {
  const cleaned = ('' + phoneNumber).replace(/\D/g, '');
  const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
  if (match) {
    return `(${match[1]}) ${match[2]}-${match[3]}`;
  }
  return phoneNumber;
};

/**
 * Valida si una cadena de texto es una dirección de correo electrónico válida.
 * @param email - La cadena a validar.
 * @returns true si el email es válido, de lo contrario false.
 */
export const isEmailValid = (email: string): boolean => {
  const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  return re.test(String(email).toLowerCase());
};

/**
 * Valida si una cadena de texto es una URL válida.
 * @param url - La cadena a validar.
 * @returns true si la URL es válida, de lo contrario false.
 */
export const isUrlValid = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch (e) {
    return false;
  }
};
