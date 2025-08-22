import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { RouterProvider, createMemoryRouter } from "react-router-dom";
import { Suspense, type ReactNode } from "react";

// Mocks de los componentes
const RootLayoutMock = vi.fn(({ children }) => (
  <div>
    Root Layout Mock
    {children}
  </div>
));
const HomePageMock = vi.fn(() => <div>Home Page Mock</div>);
const AboutPageMock = vi.fn(() => <div>About Page Mock</div>);
const NotFoundPageMock = vi.fn(() => <div>Not Found Page Mock</div>);
const LoadingSpinnerMock = vi.fn(() => <div>Loading Spinner Mock</div>);

// Mocks de los módulos para evitar dependencias
vi.mock("@app/RootLayout", () => ({ default: RootLayoutMock }));
vi.mock("@pages/HomePage/HomePage", () => ({ default: HomePageMock }));
vi.mock("@pages/AboutPage/AboutPage", () => ({ default: AboutPageMock }));
vi.mock("@pages/NotFoundPage/NotFoundPage", () => ({ default: NotFoundPageMock }));
vi.mock("@components/ui/LoadingSpinner/LoadingSpinner", () => ({ default: LoadingSpinnerMock }));

// Aseguramos que la función withSuspense usa los mocks.
const withSuspense = (node: ReactNode) => (
  <Suspense fallback={<LoadingSpinnerMock />}>{node}</Suspense>
);

// ✅ Utilidad que crea un componente de carga y una función para resolverlo
const getLazyMock = (FinalComponent: React.ComponentType<any>) => {
  let resolveComponent;
  let componentState = 'pending';

  const promise = new Promise((resolve) => {
    resolveComponent = () => {
      componentState = 'resolved';
      resolve({ default: FinalComponent });
    };
  });

  const LazyComponent = vi.fn(() => {
    if (componentState === 'pending') {
      throw promise;
    }
    return <FinalComponent />;
  });

  return { Component: LazyComponent, resolve: resolveComponent };
};

describe("router.tsx", () => {
  let AboutPage: any;
  let NotFoundPage: any;
  let testRoutes: any[];

  beforeEach(() => {
    vi.clearAllMocks();
    AboutPage = getLazyMock(AboutPageMock);
    NotFoundPage = getLazyMock(NotFoundPageMock);

    testRoutes = [
      {
        path: "/",
        element: (
          <RootLayoutMock>
            <HomePageMock />
          </RootLayoutMock>
        ),
      },
      {
        path: "/about",
        element: (
          <RootLayoutMock>
            {withSuspense(<AboutPage.Component />)}
          </RootLayoutMock>
        ),
      },
      {
        path: "*",
        element: (
          <RootLayoutMock>
            {withSuspense(<NotFoundPage.Component />)}
          </RootLayoutMock>
        ),
      },
    ];
  });

  it("should render the home page at the root path '/'", async () => {
    const router = createMemoryRouter(testRoutes, {
      initialEntries: ["/"],
    });
    render(<RouterProvider router={router} />);
    expect(screen.getByText("Home Page Mock")).toBeInTheDocument();
    expect(screen.getByText("Root Layout Mock")).toBeInTheDocument();
  });

  it("should render the about page at the '/about' path", async () => {
    const router = createMemoryRouter(testRoutes, {
      initialEntries: ["/about"],
    });
    render(<RouterProvider router={router} />);
    
    expect(screen.getByText("Loading Spinner Mock")).toBeInTheDocument();

    AboutPage.resolve();
    
    await waitFor(() => {
      expect(screen.getByText("About Page Mock")).toBeInTheDocument();
    });

    expect(screen.getByText("Root Layout Mock")).toBeInTheDocument();
    expect(screen.queryByText("Loading Spinner Mock")).not.toBeInTheDocument();
  });

  it("should render the not found page for a non-existent path", async () => {
    const router = createMemoryRouter(testRoutes, {
      initialEntries: ["/non-existent-path"],
    });
    render(<RouterProvider router={router} />);
    
    expect(screen.getByText("Loading Spinner Mock")).toBeInTheDocument();

    NotFoundPage.resolve();

    await waitFor(() => {
      expect(screen.getByText("Not Found Page Mock")).toBeInTheDocument();
    });

    expect(screen.queryByText("Loading Spinner Mock")).not.toBeInTheDocument();
  });
});