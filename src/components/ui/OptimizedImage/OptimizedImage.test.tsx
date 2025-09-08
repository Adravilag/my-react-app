import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { OptimizedImage } from './OptimizedImage';

// Mock del componente Skeleton para simplificar las pruebas
vi.mock('./../Skeleton/Skeleton', () => ({
  Skeleton: (props: any) => <div data-testid="skeleton" {...props} />,
}));

describe('OptimizedImage', () => {
  const defaultProps = {
    src: 'test-image.jpg',
    alt: 'Test Alt Text',
    width: 200,
    height: 150,
  };

  it('should render with a skeleton while loading', () => {
    render(<OptimizedImage {...defaultProps} />);
    
    const skeleton = screen.getByTestId('skeleton');
    const image = screen.getByRole('img', { name: defaultProps.alt });

    expect(skeleton).toBeInTheDocument();
    expect(image).toHaveClass('opacity-0');
  });

  it('should hide skeleton and show image on successful load', () => {
    render(<OptimizedImage {...defaultProps} />);

    const image = screen.getByRole('img', { name: defaultProps.alt });
    
    fireEvent.load(image);

    const skeleton = screen.queryByTestId('skeleton');
    
    expect(skeleton).not.toBeInTheDocument();
    expect(image).toHaveClass('opacity-100');
  });

  it('should display an error message on image load failure', () => {
    render(<OptimizedImage {...defaultProps} />);

    const image = screen.getByRole('img', { name: defaultProps.alt });
    fireEvent.error(image);

    const errorMessage = screen.getByText('Error al cargar la imagen');
    const skeleton = screen.queryByTestId('skeleton');

    expect(errorMessage).toBeInTheDocument();
    expect(skeleton).not.toBeInTheDocument();
  });

  it('should set loading to "eager" when priority is true', () => {
    render(<OptimizedImage {...defaultProps} priority />);
    
    const image = screen.getByRole('img', { name: defaultProps.alt });

    expect(image).toHaveAttribute('loading', 'eager');
  });

  it('should set loading to "lazy" when priority is false or not provided', () => {
    const { rerender } = render(<OptimizedImage {...defaultProps} />);
    let image = screen.getByRole('img', { name: defaultProps.alt });
    expect(image).toHaveAttribute('loading', 'lazy');

    rerender(<OptimizedImage {...defaultProps} priority={false} />);
    image = screen.getByRole('img', { name: defaultProps.alt });
    expect(image).toHaveAttribute('loading', 'lazy');
  });
});