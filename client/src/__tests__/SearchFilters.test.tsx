import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import SearchFilters from '../components/SearchFilters';
import { CharacterFilter } from '../types';

describe('SearchFilters', () => {
  const emptyFilter: CharacterFilter = {};

  it('renders name input', () => {
    render(<SearchFilters filter={emptyFilter} onChange={vi.fn()} />);
    expect(screen.getByTestId('name-input')).toBeInTheDocument();
  });

  it('renders status, species and gender selects', () => {
    render(<SearchFilters filter={emptyFilter} onChange={vi.fn()} />);
    expect(screen.getByLabelText('Filter by status')).toBeInTheDocument();
    expect(screen.getByLabelText('Filter by species')).toBeInTheDocument();
    expect(screen.getByLabelText('Filter by gender')).toBeInTheDocument();
  });

  it('calls onChange with updated name filter when user types', () => {
    const handleChange = vi.fn();
    render(<SearchFilters filter={emptyFilter} onChange={handleChange} />);

    fireEvent.change(screen.getByTestId('name-input'), {
      target: { value: 'Rick' },
    });

    expect(handleChange).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Rick' })
    );
  });

  it('calls onChange with status filter when status selected', () => {
    const handleChange = vi.fn();
    render(<SearchFilters filter={emptyFilter} onChange={handleChange} />);

    fireEvent.change(screen.getByLabelText('Filter by status'), {
      target: { value: 'Alive' },
    });

    expect(handleChange).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'Alive' })
    );
  });

  it('clears status filter when empty option is selected', () => {
    const handleChange = vi.fn();
    render(<SearchFilters filter={{ status: 'Alive' }} onChange={handleChange} />);

    fireEvent.change(screen.getByLabelText('Filter by status'), {
      target: { value: '' },
    });

    // when value is empty, filter field should be undefined
    const call = handleChange.mock.calls[0][0] as CharacterFilter;
    expect(call.status).toBeUndefined();
  });

  it('shows current filter values in inputs', () => {
    render(
      <SearchFilters
        filter={{ name: 'Morty', gender: 'Male' }}
        onChange={vi.fn()}
      />
    );

    expect(screen.getByTestId('name-input')).toHaveValue('Morty');
    expect(screen.getByLabelText('Filter by gender')).toHaveValue('Male');
  });
});
