// src/components/forms/DynamicForm.test.tsx
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { DynamicSkillsForm } from './DynamicForm';

describe('DynamicSkillsForm', () => {
  const user = userEvent.setup();

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renderiza campos iniciales y botones básicos', () => {
    render(<DynamicSkillsForm />);

    // Campo de nombre principal
    expect(screen.getByLabelText(/nombre/i)).toBeInTheDocument();

    // Primer skill
    expect(screen.getByLabelText(/skill 1/i)).toBeInTheDocument();

    // Select de nivel
    const levelSelects = screen.getAllByLabelText(/nivel/i);
    expect(levelSelects).toHaveLength(1);
    expect(levelSelects[0]).toBeInTheDocument();

    // Botones
    expect(screen.getByRole('button', { name: /agregar skill/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /guardar/i })).toBeInTheDocument();

    // No debe mostrar botón "Eliminar" con solo 1 fila
    expect(screen.queryByRole('button', { name: /eliminar/i })).not.toBeInTheDocument();
  });

  it('permite añadir y eliminar filas de skills', async () => {
    render(<DynamicSkillsForm />);

    // Añadir segunda skill
    await user.click(screen.getByRole('button', { name: /agregar skill/i }));

    // Ahora hay 2 filas (2 inputs con label "Skill 1" y "Skill 2") y 2 selects "Nivel"
    expect(screen.getByLabelText(/skill 1/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/skill 2/i)).toBeInTheDocument();
    expect(screen.getAllByLabelText(/nivel/i)).toHaveLength(2);

    // Debe existir botón Eliminar (al menos para la segunda fila)
    const deleteBtns = screen.getAllByRole('button', { name: /eliminar/i });
    expect(deleteBtns.length).toBeGreaterThanOrEqual(1);

    // Eliminar la segunda fila
    await user.click(deleteBtns[0]);

    // Debe quedar solo 1 fila y desaparecer botón eliminar
    expect(screen.queryByLabelText(/skill 2/i)).not.toBeInTheDocument();
    expect(screen.getAllByLabelText(/nivel/i)).toHaveLength(1);
    expect(screen.queryByRole('button', { name: /eliminar/i })).not.toBeInTheDocument();
  });

  it('muestra errores de validación cuando el formulario está vacío', async () => {
    render(<DynamicSkillsForm />);

    // Enviar sin rellenar
    await user.click(screen.getByRole('button', { name: /guardar/i }));

    // Errores de validación
    expect(await screen.findByText(/nombre requerido/i)).toBeInTheDocument();
    expect(await screen.findByText(/skill name required/i)).toBeInTheDocument();
    // El error de "al menos una skill" no aparecerá porque siempre hay 1 fila mínima
  });

  it('valida cada fila de skill de forma independiente', async () => {
    render(<DynamicSkillsForm />);

    // Añadir segunda fila
    await user.click(screen.getByRole('button', { name: /agregar skill/i }));

    // Rellenar nombre y la "Skill 1" únicamente
    await user.type(screen.getByLabelText(/nombre/i), 'Alice');
    await user.type(screen.getByLabelText(/skill 1/i), 'React');

    // Dejar "Skill 2" vacía -> debería marcar error en la 2ª fila
    await user.click(screen.getByRole('button', { name: /guardar/i }));

    // Error en skill vacía
    expect(await screen.findByText(/skill name required/i)).toBeInTheDocument();
  });

  it('envía datos correctos cuando el formulario es válido (espía console.log)', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    render(<DynamicSkillsForm />);

    // Rellenar campos
    await user.type(screen.getByLabelText(/nombre/i), 'Alice');

    // Primera skill
    await user.type(screen.getByLabelText(/skill 1/i), 'React');
    await user.selectOptions(screen.getByLabelText(/nivel/i), 'advanced');

    // Añadir segunda skill y rellenar
    await user.click(screen.getByRole('button', { name: /agregar skill/i }));
    await user.type(screen.getByLabelText(/skill 2/i), 'Testing');
    const selects = screen.getAllByLabelText(/nivel/i);
    await user.selectOptions(selects[1], 'intermediate');

    // Enviar
    await user.click(screen.getByRole('button', { name: /guardar/i }));

    await waitFor(() => {
      expect(logSpy).toHaveBeenCalledWith(
        'Submit DynamicSkillsForm:',
        expect.objectContaining({
          name: 'Alice',
          skills: expect.arrayContaining([
            expect.objectContaining({ name: 'React', level: 'advanced' }),
            expect.objectContaining({ name: 'Testing', level: 'intermediate' }),
          ]),
        }),
      );
    });
  });
});
