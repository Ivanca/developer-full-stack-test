import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import SortControls from '../components/sort-controls';

describe('SortControls', () => {
  it('renders both sort buttons', () => {
    render(<SortControls sortOrder="ASC" onChange={vi.fn()} />);
    expect(screen.getByTestId('sort-asc')).toBeInTheDocument();
    expect(screen.getByTestId('sort-desc')).toBeInTheDocument();
  });

  it('applies active style to ASC button when sortOrder is ASC', () => {
    render(<SortControls sortOrder="ASC" onChange={vi.fn()} />);
    expect(screen.getByTestId('sort-asc').className).toContain('bg-blackish');
    expect(screen.getByTestId('sort-desc').className).not.toContain('bg-blackish');
  });

  it('applies active style to DESC button when sortOrder is DESC', () => {
    render(<SortControls sortOrder="DESC" onChange={vi.fn()} />);
    expect(screen.getByTestId('sort-desc').className).toContain('bg-blackish');
    expect(screen.getByTestId('sort-asc').className).not.toContain('bg-blackish');
  });

  it('calls onChange with ASC when A to Z button is clicked', () => {
    const handleChange = vi.fn();
    render(<SortControls sortOrder="DESC" onChange={handleChange} />);

    fireEvent.click(screen.getByTestId('sort-asc'));
    expect(handleChange).toHaveBeenCalledWith('ASC');
  });

  it('calls onChange with DESC when Z to A button is clicked', () => {
    const handleChange = vi.fn();
    render(<SortControls sortOrder="ASC" onChange={handleChange} />);

    fireEvent.click(screen.getByTestId('sort-desc'));
    expect(handleChange).toHaveBeenCalledWith('DESC');
  });
});
