// services/api/client.ts
import axios, { isAxiosError } from "axios";
import type { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { toast } from "sonner";

export const redirectTo = (url: string) => {
  if (typeof window !== "undefined") window.location.assign(url);
};

/* ============================
   Helpers runtime-safe (SSR/test)
============================ */
const isBrowser = typeof window !== "undefined";
const getAuthToken = (): string | null =>
  isBrowser ? window.localStorage.getItem("authToken") : null;

const removeAuthToken = () => {
  if (isBrowser) window.localStorage.removeItem("authToken");
};

const notifyError = (msg: string) => {
  // Evita romper en tests/SSR si no hay DOM
  try {
    toast.error(msg);
  } catch {
    /* noop */
  }
};

/* ============================
   Tipos
============================ */
export interface ApiResponse<T> {
  data: T;
  message?: string;
  meta?: {
    total: number;
    page: number;
    limit: number;
  };
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  status: number; // 0 => sin respuesta (network/timeout)
}

export function isApiError(e: unknown): e is ApiError {
  return (
    !!e &&
    typeof e === "object" &&
    "message" in e &&
    "status" in e &&
    typeof (e as any).status === "number"
  );
}

/** Normaliza AxiosError a ApiError consistente */
function toApiError(error: AxiosError<any>): ApiError {
  const status = error.response?.status ?? 0;
  const data = (error.response?.data ?? {}) as {
    message?: string;
    errors?: Record<string, string[]>;
  };

  // Network / timeout sin response
  if (!error.response) {
    const msg =
      error.code === "ECONNABORTED"
        ? "Tiempo de espera agotado."
        : "Error de conexión. Verifica tu internet.";
    return { status: 0, message: msg, errors: undefined };
  }

  // Mensaje preferente del backend, si existe
  const messageFromBackend =
    data?.message ||
    (status >= 500
      ? "Error interno del servidor. Intenta más tarde."
      : status === 404
        ? "Recurso no encontrado."
        : status === 403
          ? "No tienes permisos para realizar esta acción."
          : "Error inesperado. Intenta más tarde.");

  return {
    status,
    message: messageFromBackend,
    errors: data?.errors,
  };
}

/* ============================
   Axios instance
============================ */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 10_000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});

/* ============================
   Request: auth header
============================ */
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getAuthToken();
    if (token) {
      // En Axios v1, headers puede ser objeto o AxiosHeaders
      if ((config.headers as any)?.set) {
        (config.headers as any).set("Authorization", `Bearer ${token}`);
      } else {
        config.headers = {
          ...(config.headers as Record<string, any>),
          Authorization: `Bearer ${token}`,
        } as any;
      }
    }
    return config;
  },
  (error: unknown) => Promise.reject(error),
);

/* ============================
   Response: manejo de errores
============================ */
apiClient.interceptors.response.use(
  (res: AxiosResponse) => res,
  (error: unknown) => {
    if (!isAxiosError(error)) {
      // Error no Axios (throw manual, etc.)
      notifyError("Error inesperado. Intenta más tarde.");
      return Promise.reject({
        status: 0,
        message: error instanceof Error ? error.message : "Unknown error",
      } satisfies ApiError);
    }

    const apiErr = toApiError(error);

    // Adjunta la versión normalizada sin perder el tipo de AxiosError
    (error as AxiosError & { apiError?: ApiError }).apiError = apiErr;

    // Acciones por estado
    if (apiErr.status === 401) {
      removeAuthToken();
      notifyError("Sesión expirada. Por favor inicia sesión.");
      redirectTo("/login"); // ⬅️ en vez de tocar window.location aquí
      return Promise.reject(error);
    }

    if (apiErr.status === 422 && apiErr.errors) {
      // Muestra todos los mensajes de validación
      Object.values(apiErr.errors)
        .flat()
        .forEach(msg => notifyError(msg));
      return Promise.reject(error);
    }

    // Resto de errores
    notifyError(apiErr.message);
    return Promise.reject(error);
  },
);
