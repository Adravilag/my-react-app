// src/app/router.tsx
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { lazy, Suspense } from "react";
import type { ReactNode } from "react";

import RootLayout from "@/components/layout/RootLayout/RootLayout";
import HomePage from "@/pages/HomePage/HomePage";
import { LoadingSpinner } from "@/components/ui";

// Lazy pages
const AboutPage = lazy(() => import("@/pages/AboutPage/AboutPage"));
const AIDemoPage = lazy(() => import("@/pages/AIDemoPage/AIDemoPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage/NotFoundPage"));
const UsersPage = lazy(() => import("@/pages/UsersPage/UsersPage"));
const UsersVirtualizedPage = lazy(() =>
  import("@/pages/UsersPage/UsersVirtualizedPage")
);

const withSuspense = (node: ReactNode) => (
  <Suspense
    fallback={
      <div className="flex items-center justify-center py-16">
        <LoadingSpinner label="Cargando..." />
      </div>
    }
  >
    {node}
  </Suspense>
);

export const router = createBrowserRouter([
  {
    path: "/",
    element: withSuspense(<RootLayout />), // Layout principal con <Outlet />
    errorElement: withSuspense(<NotFoundPage />),
    children: [
      { index: true, element: <HomePage /> },
      { path: "about", element: withSuspense(<AboutPage />) },
      { path: "ai-demo", element: withSuspense(<AIDemoPage />) },
      { path: "users", element: withSuspense(<UsersPage />) },
      { path: "users/virtualized", element: withSuspense(<UsersVirtualizedPage />) },
      { path: "*", element: withSuspense(<NotFoundPage />) },
    ],
  },
]);

export function Router() {
  return <RouterProvider router={router} />;
}
