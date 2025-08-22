// src/app/router.tsx

import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { lazy, Suspense } from "react";
import type { ReactNode } from "react";

import RootLayout from "../components/layout/RootLayout/RootLayout";
import HomePage from "@pages/HomePage/HomePage";
import LoadingSpinner from "@/components/ui/LoadingSpinner/LoadingSpinner";

// Lazy pages
const AboutPage = lazy(() => import("@pages/AboutPage/AboutPage"));
const NotFoundPage = lazy(() => import("@pages/NotFoundPage/NotFoundPage"));

const withSuspense = (node: ReactNode) => (
  <Suspense fallback={<LoadingSpinner />}>{node}</Suspense>
);

export const router = createBrowserRouter([
  {
    path: "/",
  element: <RootLayout />, // Layout principal con <Outlet />
    errorElement: withSuspense(<NotFoundPage />), // fallback global ante errores/rutas no resueltas
    children: [
      { index: true, element: <HomePage /> },
      { path: "about", element: withSuspense(<AboutPage />) },
      { path: "*", element: withSuspense(<NotFoundPage />) },
    ],
  },
]);

export function Router() {
  return <RouterProvider router={router} />;
}
