import { render, screen } from "@testing-library/react";
import Header from "./Header";
import { describe, it, expect } from "vitest";

describe("Header", () => {
  it("renderiza con el título por defecto y landmark banner", () => {
    render(<Header />);
    // landmark
    expect(screen.getByRole("banner")).toBeInTheDocument();
    // heading H1 con 'Mi App'
    expect(screen.getByRole("heading", { level: 1, name: /mi app/i })).toBeInTheDocument();
  });

  it("acepta título personalizado y slots left/right", () => {
    render(<Header title="Dashboard" left={<span>Left</span>} right={<button>Salir</button>} />);
    expect(screen.getByRole("heading", { name: /dashboard/i })).toBeInTheDocument();
    expect(screen.getByText("Left")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /salir/i })).toBeInTheDocument();
  });

  it("aplica className adicional al contenedor", () => {
    const { container } = render(<Header className="extra" />);
    // el primer nodo renderizado es <header ... />
    expect(container.firstChild).toHaveClass("extra");
  });
});
