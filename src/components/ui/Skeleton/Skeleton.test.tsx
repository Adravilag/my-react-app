import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Skeleton, UserCardSkeleton } from './Skeleton';

describe('Skeleton', () => {
  it('should render with default classes', () => {
    render(<Skeleton />);
    const skeletonElement = screen.getByTestId('skeleton');
    expect(skeletonElement).toHaveClass('animate-pulse');
    expect(skeletonElement).toHaveClass('bg-gray-200');
    expect(skeletonElement).toHaveClass('rounded');
  });

  it('should apply custom className', () => {
    render(<Skeleton className="custom-class" />);
    const skeletonElement = screen.getByTestId('skeleton');
    expect(skeletonElement).toHaveClass('custom-class');
  });

  it('should apply number width and height styles', () => {
    render(<Skeleton width={100} height={50} />);
    const skeletonElement = screen.getByTestId('skeleton');
    expect(skeletonElement).toHaveStyle({ width: '100px', height: '50px' });
  });

  it('should apply string width and height styles', () => {
    render(<Skeleton width="50%" height="10rem" />);
    const skeletonElement = screen.getByTestId('skeleton');
    expect(skeletonElement).toHaveStyle({ width: '50%', height: '10rem' });
  });
});

describe('UserCardSkeleton', () => {
  it('should render the outer container and three inner Skeleton components', () => {
    render(<UserCardSkeleton />);
    const parentContainer = screen.getByTestId('user-card-skeleton');
    const skeletonElements = screen.getAllByTestId('skeleton');

    expect(parentContainer).toBeInTheDocument();
    expect(parentContainer).toHaveClass('p-4');
    // Debería haber 3 componentes Skeleton hijos
    expect(skeletonElements).toHaveLength(3); 
  });

  it('should render the inner skeletons with correct dimensions', () => {
    render(<UserCardSkeleton />);
    const skeletonElements = screen.getAllByTestId('skeleton');
    
    // Verifica los estilos del primer esqueleto hijo
    expect(skeletonElements[0]).toHaveStyle({ height: '20px', width: '60%' });
    // Verifica los estilos del segundo esqueleto hijo
    expect(skeletonElements[1]).toHaveStyle({ height: '16px', width: '40%' });
    // Verifica los estilos del tercer esqueleto hijo
    expect(skeletonElements[2]).toHaveStyle({ height: '16px', width: '80%' });
  });
});