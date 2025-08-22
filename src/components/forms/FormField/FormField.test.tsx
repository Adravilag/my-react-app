// src/components/forms/FormField.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { FormField } from './FormField';

describe('FormField', () => {
  it('renderiza label e input asociados y muestra asterisco cuando es required', () => {
    render(<FormField label="Email" name="email" required />);

    const input = screen.getByLabelText(/email/i); // <- regex para ignorar el "*"
    expect(input).toBeInTheDocument();

    const label = screen.getByText(/email/i).closest('label');
    expect(label).toBeInTheDocument();
    expect(label?.textContent).toContain('*');
  });

  it('usa name como id por defecto y respeta id personalizado', () => {
    const { rerender } = render(<FormField label="Nombre" name="firstName" />);
    const input1 = screen.getByLabelText(/nombre/i);
    expect(input1).toHaveAttribute('id', 'firstName');

    rerender(<FormField label="Apellido" id="apellido-id" name="lastName" />);
    const input2 = screen.getByLabelText(/apellido/i);
    expect(input2).toHaveAttribute('id', 'apellido-id');
  });

  it('muestra helper cuando no hay error y no establece aria-describedby', () => {
    render(<FormField label="Usuario" name="username" helper="Entre 3 y 20 caracteres" />);
    expect(screen.getByText('Entre 3 y 20 caracteres')).toBeInTheDocument();

    const input = screen.getByLabelText(/usuario/i);
    expect(input).not.toHaveAttribute('aria-describedby');
    expect(input).toHaveAttribute('aria-invalid', 'false');
  });

  it('muestra mensaje de error y atributos de accesibilidad cuando hay error', () => {
    render(<FormField label="Edad" name="age" error="Debe ser un número" />);
    expect(screen.getByText('Debe ser un número')).toBeInTheDocument();

    const input = screen.getByLabelText(/edad/i);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', 'age-error');
    expect(screen.queryByText(/Entre 3 y 20 caracteres/i)).not.toBeInTheDocument();
  });

  it('aplica clases de éxito (verde) cuando tiene valor y no hay error', () => {
    render(<FormField label="Nombre" name="firstName" value="Juan" onChange={() => {}} />);
    const input = screen.getByLabelText(/nombre/i);
    expect(input.className).toContain('border-green-300');
    expect(input.className).toContain('focus:border-green-500');
    expect(input.className).toContain('focus:ring-green-500');
  });

  it('aplica clases de error (rojo) cuando hay error', () => {
    render(<FormField label="Teléfono" name="phone" error="Formato inválido" />);
    const input = screen.getByLabelText(/teléfono/i);
    expect(input.className).toContain('border-red-300');
    expect(input.className).toContain('focus:border-red-500');
    expect(input.className).toContain('focus:ring-red-500');
  });

  it('propaga ref al elemento input', () => {
    const ref = React.createRef<HTMLInputElement>();
    render(<FormField label="Ciudad" name="city" ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(ref.current).toBe(screen.getByLabelText(/ciudad/i));
  });

  it('soporta estado disabled', () => {
    render(<FormField label="Código" name="code" disabled />);
    const input = screen.getByLabelText(/código/i) as HTMLInputElement;
    expect(input.disabled).toBe(true);
  });
});
