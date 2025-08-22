// src/components/forms/FormField.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import React, { useState } from 'react';
import { FormField } from './FormField';

const meta: Meta<typeof FormField> = {
  title: 'Forms/FormField',
  component: FormField,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: {
    label: 'Email',
    name: 'email',
    placeholder: 'tu@email.com',
  },
};
export default meta;

type Story = StoryObj<typeof FormField>;

export const Default: Story = {};

export const Required: Story = {
  args: {
    required: true,
  },
};

export const WithHelper: Story = {
  args: {
    helper: 'Usa el email corporativo.',
  },
};

export const WithError: Story = {
  args: {
    error: 'Este campo es obligatorio',
  },
};

export const Password: Story = {
  args: {
    label: 'Contraseña',
    name: 'password',
    type: 'password',
    placeholder: '••••••••',
  },
};

export const NumberType: Story = {
  args: {
    label: 'Edad',
    name: 'age',
    type: 'number',
    placeholder: '18',
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    value: 'valor no editable',
  },
};

export const Controlled: Story = {
  render: (args) => {
    const [value, setValue] = useState('');
    return (
      <div style={{ width: 360 }}>
        <FormField
          {...args}
          label="Nombre"
          name="firstName"
          placeholder="Ada"
          value={value}
          onChange={(e) => setValue((e.target as HTMLInputElement).value)}
          helper="Este es un ejemplo controlado."
        />
        <p style={{ marginTop: 8, fontSize: 12, color: '#6b7280' }}>
          Valor actual: <strong>{value || '—'}</strong>
        </p>
      </div>
    );
  },
};
