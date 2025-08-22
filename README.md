# 🌀 Proyecto React App

Aplicación web moderna construida con **React + Vite**, enfocada en
escalabilidad, buenas prácticas de arquitectura y testing.\
Incluye gestión de estado con **Zustand**, llamadas a API tipadas con
**Axios + Zod**, **React Query** para cacheo de datos, y un sistema de
componentes reutilizables (UI, Layout, Formularios, etc).

------------------------------------------------------------------------

## 🚀 Características principales

-   ⚡ **Vite + React 18 + TypeScript** para un desarrollo rápido y
    tipado.
-   🎨 **Componentes modulares** (UI, Layout, Forms, Navigation).
-   🗂️ **Arquitectura por features** (auth, users, dashboard, etc).
-   🛠️ **Hooks reutilizables**: useDebounce, useLocalStorage,
    useNavigate, useTheme, etc.
-   🔐 **Autenticación** con guardas de ruta (`AuthGuard`) y store
    global con **Zustand**.
-   🔄 **React Query** para queries y mutations con cache automático.
-   ✅ **Validación de formularios** con **react-hook-form + zod**.
-   🧪 **Testing** con **Vitest + React Testing Library**.
-   🌙 **Temas dinámicos** (light/dark/system) con hook `useTheme`.
-   📦 **Virtualización de listas** (`VirtualizedList`) para grandes
    volúmenes de datos.
-   📊 **Utilidades** para API, formateo, validaciones y métricas web
    (Web Vitals).
-   🔔 **Feedback al usuario** con `sonner` para notificaciones en
    tiempo real.
-   📈 **Optimización de rendimiento** con lazy loading, hooks de
    memoización y profiler.

------------------------------------------------------------------------

## 📂 Estructura de carpetas

``` plaintext
src/
 ┣ app/              # Punto de entrada (App, main, router, providers)
 ┣ assets/           # Recursos estáticos
 ┣ components/       # UI y Layout (Button, Header, Footer, Sidebar, etc.)
 ┣ features/         # Funcionalidades agrupadas (auth, users, products...)
 ┣ hooks/            # Custom hooks reutilizables
 ┣ pages/            # Páginas principales (Home, About, Login, NotFound)
 ┣ services/         # API, react-query, storage, workers
 ┣ store/            # Estado global (Zustand + middleware)
 ┣ styles/           # Estilos globales y tokens CSS
 ┣ types/            # Tipados y esquemas Zod
 ┣ utils/            # Constantes, helpers, validadores, formatters
 ┣ test/             # Configuración de testing
```

### Principales directorios y roles

-   **`app/`** → Contiene la raíz de la aplicación (App.tsx, router.tsx,
    providers.tsx).\
-   **`components/`** → Librería de UI + layouts (botones, headers,
    formularios, modales, etc).\
-   **`features/`** → Estructura por dominio: auth, users, dashboard,
    products. Cada módulo tiene sus componentes, hooks, servicios y
    store.\
-   **`hooks/`** → Hooks custom para lógica reutilizable (`useDebounce`,
    `useTheme`, `useNavigate`).\
-   **`pages/`** → Vistas de la aplicación, conectadas al router
    (`HomePage`, `AboutPage`, `LoginPage`, `NotFoundPage`).\
-   **`services/`** → Cliente API con Axios, tipado de respuestas, hooks
    de React Query.\
-   **`store/`** → Estado global con Zustand, incluyendo `authStore`.\
-   **`styles/`** → Tokens, utilidades y estilos globales CSS.\
-   **`types/`** → Tipos TypeScript y esquemas de validación con Zod.\
-   **`utils/`** → Funciones de ayuda: validaciones, formateadores,
    constantes.

------------------------------------------------------------------------

## 🛠️ Requisitos previos

-   Node.js \>= 18
-   pnpm / npm / yarn

------------------------------------------------------------------------

## ▶️ Instalación y uso

``` bash
# Instalar dependencias
pnpm install

# Levantar entorno de desarrollo
pnpm dev

# Compilar para producción
pnpm build

# Ejecutar preview de producción
pnpm preview

# Ejecutar tests
pnpm test
```

------------------------------------------------------------------------

## 🌐 Variables de entorno

El proyecto utiliza variables de entorno para configurar endpoints y
opciones.\
Crea un archivo `.env` en la raíz con:

``` env
VITE_API_BASE_URL=https://api.tu-backend.com
```

------------------------------------------------------------------------

## 🔍 Scripts principales

-   `pnpm dev` → modo desarrollo
-   `pnpm build` → build de producción
-   `pnpm preview` → servidor local con build
-   `pnpm test` → ejecutar tests con Vitest
-   `pnpm lint` → chequeo de ESLint + Prettier
-   `pnpm storybook` → correr Storybook con componentes documentados

------------------------------------------------------------------------

## ✅ Testing

-   **Framework:** [Vitest](https://vitest.dev) + [React Testing
    Library](https://testing-library.com/docs/react-testing-library/intro/).
-   **Cobertura:** componentes, hooks, stores y servicios API.\
-   Configuración en `src/test/setup.ts`.\
-   Ejemplo de ejecución:

``` bash
pnpm test
pnpm test --coverage
```

------------------------------------------------------------------------

## 🖼️ Storybook

El proyecto usa **Storybook** para documentar y visualizar componentes
de UI en aislamiento.\
Archivos `.stories.tsx` están presentes en casi todos los componentes
(`Button`, `FormField`, `UserForm`, etc).

``` bash
pnpm storybook
```

------------------------------------------------------------------------

## 🔐 Autenticación

-   Estado de sesión manejado en `store/zustand/authStore.ts`.
-   Persistencia en `localStorage` de token y usuario.
-   `AuthGuard` protege rutas privadas según si el usuario está
    autenticado.

------------------------------------------------------------------------

## 🧩 API y React Query

-   Cliente Axios en `services/api/client.ts` con interceptores para
    manejar tokens y errores.\
-   Validación de respuestas con **Zod** para garantizar datos tipados.\
-   Hooks con React Query (`useUsers`, `useCreateUser`, etc) para
    manejar caché y actualizaciones.

------------------------------------------------------------------------

## 🎨 Theming

-   Hook `useTheme` controla `light | dark | system`.\
-   Persistencia en localStorage + escucha de `prefers-color-scheme`.\
-   Aplica el tema mediante `data-theme` en `<html>`.

------------------------------------------------------------------------

## 📊 Métricas y rendimiento

-   Integración con **Web Vitals** (`utils/webVitals.ts`) para enviar
    métricas a Google Analytics u otro sistema.\
-   `profiler.tsx` ayuda a analizar renderizados innecesarios.

------------------------------------------------------------------------

## 🚦 Estado actual

-   Base sólida con **arquitectura escalable**.
-   Features implementadas: autenticación, gestión de usuarios.
-   Componentes de UI documentados en Storybook.
-   Tests unitarios con alta cobertura.

------------------------------------------------------------------------

## 🗺️ Roadmap

-   [ ] Integración con más endpoints (products, dashboard).\
-   [ ] Añadir tests de e2e con Playwright.\
-   [ ] Mejorar accesibilidad con `eslint-plugin-jsx-a11y`.\
-   [ ] Internacionalización (i18n).\
-   [ ] Integración continua con GitHub Actions.

------------------------------------------------------------------------

## 📜 Licencia

MIT -- Libre para uso personal y comercial.

------------------------------------------------------------------------
