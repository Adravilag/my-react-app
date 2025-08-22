// src/components/forms/FormSelect.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import React, { useState } from 'react';
import { FormSelect } from './FormSelect';

const options = [
  { value: 'user', label: 'Usuario' },
  { value: 'moderator', label: 'Moderador' },
  { value: 'admin', label: 'Administrador' },
];

const meta: Meta<typeof FormSelect> = {
  title: 'Forms/FormSelect',
  component: FormSelect,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: {
    label: 'Rol',
    name: 'role',
    options,
    placeholder: 'Selecciona un rol...',
  },
};
export default meta;

type Story = StoryObj<typeof FormSelect>;

export const Default: Story = {};

export const WithError: Story = {
  args: {
    error: 'Selecciona un valor válido',
  },
};

export const Preselected: Story = {
  args: {
    defaultValue: 'moderator',
  },
};

export const Controlled: Story = {
  render: (args) => {
    const [value, setValue] = useState('');
    return (
      <div style={{ width: 360 }}>
        <FormSelect
          {...args}
          value={value}
          onChange={(e) => setValue((e.target as HTMLSelectElement).value)}
        />
        <p style={{ marginTop: 8, fontSize: 12, color: '#6b7280' }}>
          Valor actual: <strong>{value || '—'}</strong>
        </p>
      </div>
    );
  },
};
