// src/components/navigation/Breadcrumbs.stories.tsx
import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter } from 'react-router-dom';
import Breadcrumbs from './Breadcrumbs';

// Decorador de ayuda para montar el componente en una ruta concreta
const withRoute =
  (path: string) =>
  (Story: React.ComponentType) =>
    (
      <MemoryRouter initialEntries={[path]}>
        <div style={{ padding: 16, maxWidth: 800 }}>
          <Story />
        </div>
      </MemoryRouter>
    );

const meta: Meta<typeof Breadcrumbs> = {
  title: 'Navigation/Breadcrumbs',
  component: Breadcrumbs,
  parameters: {
    layout: 'padded',
    controls: { hideNoControlsWarning: true },
  },
};
export default meta;

type Story = StoryObj<typeof Breadcrumbs>;

export const Root: Story = {
  name: 'Ruta raíz (no renderiza)',
  decorators: [withRoute('/')],
};

export const SingleSegment: Story = {
  name: 'Un segmento (no renderiza)',
  decorators: [withRoute('/dashboard')],
};

export const TwoSegmentsMapped: Story = {
  name: 'Dos segmentos mapeados',
  decorators: [withRoute('/dashboard/users')],
};

export const ThreeSegmentsMixed: Story = {
  name: 'Tres segmentos (mixto mapeado/no mapeado)',
  decorators: [withRoute('/settings/profile/security')],
};

export const UnknownSegments: Story = {
  name: 'Segmentos no mapeados',
  decorators: [withRoute('/foo/bar/baz')],
};

export const DeepPath: Story = {
  name: 'Ruta profunda',
  decorators: [withRoute('/dashboard/custom-segment/deep/more')],
};
