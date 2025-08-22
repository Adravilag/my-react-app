// src/features/users/components/UserForm.test.tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { UserForm } from "./UserForm";

// Mock simple del Button para no arrastrar estilos/estados
vi.mock("@/components/ui/Button/Button", () => ({
  Button: ({ children, ...rest }: any) => <button {...rest}>{children}</button>,
}));

describe("UserForm", () => {
  const mockOnSubmit = vi.fn();
  const user = userEvent.setup();

  beforeEach(() => {
    vi.clearAllMocks();
    mockOnSubmit.mockReset();
  });

  it("should render all form fields correctly", () => {
    render(<UserForm onSubmit={mockOnSubmit} />);
    expect(screen.getByLabelText(/nombre/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/apellido/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/teléfono/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/edad/i)).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: /rol/i })).toBeInTheDocument();
    expect(screen.getByText(/biografía/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/sitio web/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/términos/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /guardar/i })).toBeInTheDocument();
  });

  it("should show validation errors for required fields on submit", async () => {
    render(<UserForm onSubmit={mockOnSubmit} />);

    // Con mode:'onBlur', fuerza la validación de estos campos
    await user.click(screen.getByLabelText(/nombre/i));
    await user.tab(); // blur
    await user.click(screen.getByLabelText(/apellido/i));
    await user.tab(); // blur

    // Edad inválida
    await user.type(screen.getByLabelText(/edad/i), "17");

    // 🔴 Fuerza 'terms' a pasar por touched/dirty: check -> uncheck
    const terms = screen.getByLabelText(/términos/i);
    await user.click(terms);   // true
    await user.click(terms);   // false (permanece inválido pero ya touched)

    // Enviar
    await user.click(screen.getByRole("button", { name: /guardar/i }));

    // Aserciones tolerantes por si RHF/Zod devuelven Required en inglés
    expect(
      await screen.findByText(/Nombre requerido|Required/i)
    ).toBeInTheDocument();

    expect(
      await screen.findByText(/Apellido requerido|Required/i)
    ).toBeInTheDocument();

    expect(
      await screen.findByText(/Email inválido|Email requerido|Required/i)
    ).toBeInTheDocument();

    expect(await screen.findByText("Debe ser mayor de edad")).toBeInTheDocument();

    // ✅ Ahora sí debería aparecer el error de términos
    expect(await screen.findByText("Debes aceptar los términos")).toBeInTheDocument();

    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it("should show an error for invalid email format", async () => {
    render(<UserForm onSubmit={mockOnSubmit} />);

    await user.type(screen.getByLabelText(/nombre/i), "Ada");
    await user.type(screen.getByLabelText(/apellido/i), "Lovelace");
    await user.type(screen.getByLabelText(/edad/i), "28");
    await user.selectOptions(screen.getByRole("combobox", { name: /rol/i }), "user");
    await user.click(screen.getByLabelText(/términos/i));

    await user.type(screen.getByLabelText(/email/i), "invalid-email");
    await user.click(screen.getByRole("button", { name: /guardar/i }));

    expect(await screen.findByText("Email inválido")).toBeInTheDocument();
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it("should require a phone number if the role is 'admin'", async () => {
    render(<UserForm onSubmit={mockOnSubmit} />);

    await user.type(screen.getByLabelText(/nombre/i), "Linus");
    await user.type(screen.getByLabelText(/apellido/i), "Torvalds");
    await user.type(screen.getByLabelText(/email/i), "linus@example.com");
    await user.type(screen.getByLabelText(/edad/i), "35");
    await user.selectOptions(screen.getByRole("combobox", { name: /rol/i }), "admin");
    await user.click(screen.getByLabelText(/términos/i));
    await user.click(screen.getByRole("button", { name: /guardar/i }));

    expect(
      await screen.findByText("Los administradores deben tener teléfono")
    ).toBeInTheDocument();
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it("should call onSubmit with the correct data when form is valid", async () => {
    render(<UserForm onSubmit={mockOnSubmit} />);

    await user.type(screen.getByLabelText(/nombre/i), "John");
    await user.type(screen.getByLabelText(/apellido/i), "Doe");
    await user.type(screen.getByLabelText(/email/i), "john.doe@test.com");
    await user.type(screen.getByLabelText(/edad/i), "30");
    await user.type(screen.getByLabelText(/teléfono/i), "+1234567890");
    await user.selectOptions(screen.getByRole("combobox", { name: /rol/i }), "admin");
    await user.click(screen.getByLabelText(/términos/i));

    await waitFor(() => {
      expect(screen.getByRole("combobox", { name: /rol/i })).toHaveValue("admin");
    });

    await user.click(screen.getByRole("button", { name: /guardar/i }));

    await waitFor(() =>
      expect(mockOnSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          firstName: "John",
          lastName: "Doe",
          email: "john.doe@test.com",
          phone: "+1234567890",
          age: 30,
          role: "admin",
          terms: true,
        })
      )
    );
  });

  it("should disable the button when isLoading prop is true", async () => {
    render(<UserForm onSubmit={mockOnSubmit} isLoading />);
    expect(screen.getByRole("button", { name: /guardar/i })).toBeDisabled();
  });
});
