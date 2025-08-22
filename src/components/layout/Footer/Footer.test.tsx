import { render, screen } from "@testing-library/react";
import Footer from "./Footer";
import { describe, it, expect } from "vitest";

describe("Footer", () => {
  it("renderiza el landmark contentinfo y el texto por defecto con el año actual", () => {
    render(<Footer />);
    const contentinfo = screen.getByRole("contentinfo");
    expect(contentinfo).toBeInTheDocument();

    const year = String(new Date().getFullYear());
    // Comprueba que aparece el año y el nombre de la app
    expect(screen.getByText(new RegExp(year, "i"))).toBeInTheDocument();
    expect(screen.getByText(/mi app/i)).toBeInTheDocument();
  });

  it("permite sobreescribir el contenido central con children", () => {
    render(<Footer>Custom center</Footer>);
    expect(screen.getByText(/custom center/i)).toBeInTheDocument();
  });

  it("acepta slots left y right", () => {
    render(<Footer left={<span>Izq</span>} right={<button>Der</button>} />);
    expect(screen.getByText("Izq")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /der/i })).toBeInTheDocument();
  });

  it("aplica className extra al contenedor raíz", () => {
    const { container } = render(<Footer className="extra-footer" />);
    expect(container.firstChild).toHaveClass("extra-footer");
  });
});
