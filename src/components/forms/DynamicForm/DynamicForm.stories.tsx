// src/components/forms/DynamicSkillsForm.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { DynamicSkillsForm } from './DynamicForm';

const meta: Meta<typeof DynamicSkillsForm> = {
  title: 'Forms/DynamicSkillsForm',
  component: DynamicSkillsForm,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
};
export default meta;

type Story = StoryObj<typeof DynamicSkillsForm>;

export const Default: Story = {
  render: () => (
    <div style={{ width: 520 }}>
      <DynamicSkillsForm />
    </div>
  ),
};

export const ManySkillsPreset: Story = {
  render: () => {
    // El propio componente define defaultValues, así que
    // mostramos una nota para guiar la interacción.
    return (
      <div style={{ width: 520 }}>
        <p style={{ marginBottom: 12, fontSize: 12, color: '#6b7280' }}>
          Usa “Agregar skill” para añadir entradas y “Eliminar” para quitarlas.
        </p>
        <DynamicSkillsForm />
      </div>
    );
  },
};
