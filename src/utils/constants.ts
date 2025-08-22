export const API_BASE_URL = "https://your-api.com/api/v1";

// Mensajes de error comunes
export const API_ERROR_MESSAGES = {
  UNAUTHORIZED: "Sesión expirada o no autorizada. Por favor, inicia sesión de nuevo.",
  FORBIDDEN: "No tienes permisos para realizar esta acción.",
  NOT_FOUND: "El recurso solicitado no fue encontrado.",
  TIMEOUT: "La solicitud ha superado el tiempo de espera. Por favor, intenta de nuevo.",
  NETWORK_ERROR: "Error de conexión. Por favor, verifica tu conexión a internet.",
  GENERIC_ERROR: "Ha ocurrido un error inesperado. Por favor, intenta de nuevo más tarde.",
};

// Rutas de la aplicación
export const APP_ROUTES = {
  HOME: "/",
  ABOUT: "/about",
  LOGIN: "/login",
  DASHBOARD: "/dashboard",
  //... otras rutas
};

// Claves de localStorage
export const LOCAL_STORAGE_KEYS = {
  AUTH_TOKEN: "authToken",
  THEME: "theme",
};

// Códigos de estado HTTP comunes
export const HTTP_STATUS_CODES = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
};

// Paginación
export const PAGINATION_CONSTANTS = {
  ITEMS_PER_PAGE: 10,
  DEFAULT_PAGE: 1,
};

// Otros
export const DEBOUNCE_DELAY_MS = 300;
export const MAX_FILE_SIZE_MB = 5;
