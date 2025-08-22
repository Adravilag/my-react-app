// src/app/App.test.tsx
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import HomePage from "./HomePage";

// Mock del Button para poder inspeccionar props como data-attrs
vi.mock("@components/ui/Button/Button", () => ({
  Button: (props: any) => (
    <button
      data-variant={props.variant}
      data-size={props.size}
      data-loading={String(!!props.loading)}
      data-fullwidth={String(!!props.fullWidth)}
      disabled={props.disabled || props.loading}
      onClick={props.onClick}
    >
      {props.children}
    </button>
  ),
}));

describe("<HomePage />", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renderiza título y el botón con estado inicial", () => {
    render(<HomePage />);
    expect(screen.getByRole("heading", { name: /vite \+ react/i })).toBeInTheDocument();

    const mainBtn = screen.getByRole("button", { name: /count is 0/i });
    expect(mainBtn).toBeInTheDocument();
    expect(mainBtn).toHaveAttribute("data-variant", "primary");
    expect(mainBtn).toHaveAttribute("data-size", "md");
    expect(mainBtn).toHaveAttribute("data-loading", "false");
    expect(mainBtn).toHaveAttribute("data-fullwidth", "false");
    expect(mainBtn).not.toBeDisabled();
  });

  it("incrementa el contador y permite resetearlo", () => {
    render(<HomePage />);

    const mainBtn = screen.getByRole("button", { name: /count is 0/i });
    fireEvent.click(mainBtn);
    expect(screen.getByRole("button", { name: /count is 1/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /reset/i }));
    expect(screen.getByRole("button", { name: /count is 0/i })).toBeInTheDocument();
  });

  it("la casilla 'disabled' deshabilita el botón principal y no incrementa", () => {
    render(<HomePage />);

    const checkbox = screen.getByRole("checkbox", { name: /disabled/i });
    fireEvent.click(checkbox);

    const mainBtn = screen.getByRole("button", { name: /count is 0/i });
    expect(mainBtn).toBeDisabled();

    fireEvent.click(mainBtn);
    // sigue en 0
    expect(screen.getByRole("button", { name: /count is 0/i })).toBeInTheDocument();
  });

  it("la casilla 'loading' marca loading (deshabilita) y no incrementa", () => {
    render(<HomePage />);

    const loadingCb = screen.getByRole("checkbox", { name: /loading/i });
    fireEvent.click(loadingCb);

    const mainBtn = screen.getByRole("button", { name: /count is 0/i });
    expect(mainBtn).toBeDisabled();
    expect(mainBtn).toHaveAttribute("data-loading", "true");

    fireEvent.click(mainBtn);
    expect(screen.getByRole("button", { name: /count is 0/i })).toBeInTheDocument();
  });

  it("cambia variant y size vía selects y refleja en data-attrs del botón", () => {
    render(<HomePage />);

    // Variant -> danger
    fireEvent.change(screen.getByLabelText(/variant/i), { target: { value: "danger" } });
    let mainBtn = screen.getByRole("button", { name: /count is 0/i });
    expect(mainBtn).toHaveAttribute("data-variant", "danger");

    // Size -> lg
    fireEvent.change(screen.getByLabelText(/size/i), { target: { value: "lg" } });
    mainBtn = screen.getByRole("button", { name: /count is 0/i });
    expect(mainBtn).toHaveAttribute("data-size", "lg");
  });

  it("toggle loading/disabled mediante los botones secundarios", () => {
    render(<HomePage />);

    const toggleLoading = screen.getByRole("button", { name: /toggle loading/i });
    const toggleDisabled = screen.getByRole("button", { name: /toggle disabled/i });

    // Toggle loading -> true
    fireEvent.click(toggleLoading);
    let mainBtn = screen.getByRole("button", { name: /count is 0/i });
    expect(mainBtn).toHaveAttribute("data-loading", "true");
    expect(mainBtn).toBeDisabled();

    // Toggle disabled -> true (sigue deshabilitado)
    fireEvent.click(toggleDisabled);
    mainBtn = screen.getByRole("button", { name: /count is 0/i });
    expect(mainBtn).toBeDisabled();

    // Toggle loading -> false (pero disabled sigue true)
    fireEvent.click(toggleLoading);
    mainBtn = screen.getByRole("button", { name: /count is 0/i });
    expect(mainBtn).toHaveAttribute("data-loading", "false");
    expect(mainBtn).toBeDisabled();

    // Toggle disabled -> false (habilitado otra vez)
    fireEvent.click(toggleDisabled);
    mainBtn = screen.getByRole("button", { name: /count is 0/i });
    expect(mainBtn).not.toBeDisabled();
  });

  it("fullWidth cambia el data-fullwidth del botón", () => {
    render(<HomePage />);
    const fullWidthCb = screen.getByRole("checkbox", { name: /fullwidth/i });

    fireEvent.click(fullWidthCb);
    let mainBtn = screen.getByRole("button", { name: /count is 0/i });
    expect(mainBtn).toHaveAttribute("data-fullwidth", "true");

    fireEvent.click(fullWidthCb);
    mainBtn = screen.getByRole("button", { name: /count is 0/i });
    expect(mainBtn).toHaveAttribute("data-fullwidth", "false");
  });
});
