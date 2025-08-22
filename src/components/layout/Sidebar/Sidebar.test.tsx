import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
// 1. Import MemoryRouter for testing.
import { MemoryRouter } from 'react-router-dom';

import Sidebar from './Sidebar';
import styles from './Sidebar.module.css';

// Remove all the vi.mock() and vi.spyOn() calls.
// We no longer need them.

describe('Sidebar', () => {
  it('should render the sidebar and its hardcoded navigation links', () => {
    // 2. Render the component within a MemoryRouter.
    render(<MemoryRouter><Sidebar /></MemoryRouter>);

    expect(screen.getByText('Inicio')).toBeInTheDocument();
    expect(screen.getByText('About')).toBeInTheDocument();
  });

  it('should apply the "active" class to the "Inicio" link on the root path', () => {
    // 3. Use initialEntries to set the starting path to the root.
    render(<MemoryRouter initialEntries={['/']}><Sidebar /></MemoryRouter>);
    
    const inicioLink = screen.getByText('Inicio').closest('a');
    const aboutLink = screen.getByText('About').closest('a');

    expect(inicioLink).toHaveClass(styles.active);
    expect(aboutLink).not.toHaveClass(styles.active);
  });

  it('should apply the "active" class to the "About" link on its corresponding path', () => {
    // 4. Use initialEntries to set the starting path to "/about".
    render(<MemoryRouter initialEntries={['/about']}><Sidebar /></MemoryRouter>);
    
    const aboutLink = screen.getByText('About').closest('a');
    const inicioLink = screen.getByText('Inicio').closest('a');

    expect(aboutLink).toHaveClass(styles.active);
    expect(inicioLink).not.toHaveClass(styles.active);
  });

  it('should not apply the "active" class to any link on a non-matching path', () => {
    // 5. Use initialEntries to set a path that doesn't match any link.
    render(<MemoryRouter initialEntries={['/dashboard']}><Sidebar /></MemoryRouter>);
    
    const inicioLink = screen.getByText('Inicio').closest('a');
    const aboutLink = screen.getByText('About').closest('a');

    expect(inicioLink).not.toHaveClass(styles.active);
    expect(aboutLink).not.toHaveClass(styles.active);
  });
});