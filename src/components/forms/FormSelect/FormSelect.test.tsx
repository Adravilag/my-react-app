// src/components/forms/FormSelect.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { FormSelect } from './FormSelect';

const baseOptions = [
  { value: 'user', label: 'Usuario' },
  { value: 'moderator', label: 'Moderador' },
  { value: 'admin', label: 'Administrador' },
];

describe('FormSelect', () => {
  it('renderiza label y select asociados', () => {
    render(
      <FormSelect
        label="Rol"
        name="role"
        options={baseOptions}
        placeholder="Selecciona un rol..."
      />
    );

    const select = screen.getByLabelText(/rol/i) as HTMLSelectElement;
    expect(select).toBeInTheDocument();

    const label = screen.getByText('Rol').closest('label');
    expect(label).toBeInTheDocument();
    expect(label).toHaveAttribute('for', select.id);
  });

  it('usa name como id por defecto y respeta id personalizado', () => {
    const { rerender } = render(
      <FormSelect label="Rol" name="roleName" options={baseOptions} />
    );
    const select1 = screen.getByLabelText(/rol/i);
    expect(select1).toHaveAttribute('id', 'roleName');

    rerender(
      <FormSelect label="Rol" id="rol-id" name="roleName" options={baseOptions} />
    );
    const select2 = screen.getByLabelText(/rol/i);
    expect(select2).toHaveAttribute('id', 'rol-id');
  });

  it('muestra placeholder cuando se proporciona y aparece como primera opción', () => {
    render(
      <FormSelect
        label="Rol"
        name="role"
        options={baseOptions}
        placeholder="Selecciona un rol..."
      />
    );

    const select = screen.getByLabelText(/rol/i) as HTMLSelectElement;
    const options = screen.getAllByRole('option');
    expect(options[0]).toHaveTextContent('Selecciona un rol...');
    expect(options[0]).toHaveValue('');

    // Como no hay value por defecto, el primer option (placeholder) queda seleccionado
    expect(select.value).toBe('');
  });

  it('renderiza todas las opciones proporcionadas', () => {
    render(<FormSelect label="Rol" name="role" options={baseOptions} />);
    expect(screen.getByRole('option', { name: 'Usuario' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Moderador' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Administrador' })).toBeInTheDocument();
  });

  it('dispara onChange y actualiza el valor seleccionado', () => {
    const handleChange = vi.fn();
    render(
      <FormSelect
        label="Rol"
        name="role"
        options={baseOptions}
        onChange={handleChange}
        placeholder="Selecciona un rol..."
      />
    );

    const select = screen.getByLabelText(/rol/i) as HTMLSelectElement;

    // Cambiamos a "admin"
    fireEvent.change(select, { target: { value: 'admin' } });
    expect(handleChange).toHaveBeenCalledTimes(1);
    expect(select.value).toBe('admin');
  });

  it('muestra mensaje de error y aplica clases de error', () => {
    render(
      <FormSelect
        label="Rol"
        name="role"
        options={baseOptions}
        error="Campo requerido"
      />
    );

    // Mensaje de error visible
    expect(screen.getByText('Campo requerido')).toBeInTheDocument();

    // Clases de error aplicadas
    const select = screen.getByLabelText(/rol/i);
    expect(select.className).toContain('border-red-300');
    expect(select.className).toContain('focus:border-red-500');
    expect(select.className).toContain('focus:ring-red-500');
  });

  it('combina className externa con las clases base', () => {
    render(
      <FormSelect
        label="Rol"
        name="role"
        options={baseOptions}
        className="extra-class"
      />
    );

    const select = screen.getByLabelText(/rol/i);
    expect(select.className).toContain('extra-class');
    expect(select.className).toContain('rounded-md');
  });

  it('hace forward del ref al elemento select', () => {
    const ref = React.createRef<HTMLSelectElement>();
    render(<FormSelect label="Rol" name="role" options={baseOptions} ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLSelectElement);
    expect(ref.current).toBe(screen.getByLabelText(/rol/i));
  });
});
