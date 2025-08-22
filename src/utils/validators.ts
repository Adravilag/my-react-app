/**
 * src/utils/validators.ts
 * Este archivo contiene funciones de utilidad para validar datos
 * como correos electrónicos, URLs, y otros tipos de entrada.
 */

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

/**
 * Valida si una cadena de texto tiene una longitud mínima requerida.
 * @param str - La cadena a validar.
 * @param minLength - La longitud mínima.
 * @returns true si la cadena es válida, de lo contrario false.
 */
export const isMinLength = (str: string, minLength: number): boolean => {
  if (!str) return false;
  return str.length >= minLength;
};

/**
 * Valida si una cadena de texto tiene una longitud máxima permitida.
 * @param str - La cadena a validar.
 * @param maxLength - La longitud máxima.
 * @returns true si la cadena es válida, de lo contrario false.
 */
export const isMaxLength = (str: string, maxLength: number): boolean => {
  if (!str) return true; // Una cadena vacía pasa la validación de longitud máxima
  return str.length <= maxLength;
};

/**
 * Valida si una cadena de texto no está vacía o solo contiene espacios en blanco.
 * @param str - La cadena a validar.
 * @returns true si la cadena no está vacía, de lo contrario false.
 */
export const isNotEmpty = (str: string): boolean => {
  return str.trim().length > 0;
};

/**
 * Valida si un valor es un número positivo.
 * @param num - El valor a validar.
 * @returns true si es un número positivo, de lo contrario false.
 */
export const isPositiveNumber = (num: number): boolean => {
  return typeof num === 'number' && !isNaN(num) && num > 0;
};
