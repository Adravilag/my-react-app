import type { Meta, StoryObj } from '@storybook/react';
import { OptimizedImage } from './OptimizedImage';
import { within, waitFor, fireEvent } from '@storybook/test'; // <-- fireEvent añadido aquí
import { expect } from 'vitest';

const meta: Meta<typeof OptimizedImage> = {
  title: 'UI/OptimizedImage',
  component: OptimizedImage,
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    src: { control: 'text' },
    alt: { control: 'text' },
    width: { control: 'number' },
    height: { control: 'number' },
    priority: { control: 'boolean' },
  },
  args: {
    alt: 'Example image alt text',
    width: 400,
    height: 300,
  },
};

export default meta;

type Story = StoryObj<typeof OptimizedImage>;

export const Default: Story = {
  args: {
    src: 'https://via.placeholder.com/400x300.png?text=Image+Placeholder',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const image = canvas.getByRole('img');
    
    await waitFor(() => expect(canvas.getByTestId('skeleton')).toBeVisible());
    
    // Simula el evento de carga exitosa
    fireEvent.load(image); // <-- Corregido
    
    await waitFor(() => expect(canvas.queryByTestId('skeleton')).not.toBeInTheDocument());
    await waitFor(() => expect(image).toHaveClass('opacity-100'));
  },
};

export const Priority: Story = {
  args: {
    src: 'https://via.placeholder.com/600x450.png?text=Priority+Image',
    priority: true,
    width: 600,
    height: 450,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const image = canvas.getByRole('img');
    
    await waitFor(() => expect(image).toHaveAttribute('loading', 'eager'));

    // Simula la carga de la imagen
    fireEvent.load(image); // <-- Corregido
  },
};

export const ErrorState: Story = {
  args: {
    src: 'https://invalid-url-for-error.com/non-existent-image.jpg',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const image = canvas.getByRole('img');
    
    // Simula el evento de error
    fireEvent.error(image); // <-- Corregido
    
    await waitFor(() => expect(canvas.getByText('Error al cargar la imagen')).toBeInTheDocument());
  },
};