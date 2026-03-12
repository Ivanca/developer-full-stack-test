import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import CharacterCard from '../components/CharacterCard';
import { Character } from '../types';

const mockCharacter: Character = {
  id: '1',
  externalId: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  gender: 'Male',
  origin: 'Earth (C-137)',
  location: 'Citadel of Ricks',
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
  isDeleted: false,
};

const renderCard = (overrides = {}, isFavorite = false, onToggle?: (id: string) => void) => {
  return render(
    <MemoryRouter>
      <CharacterCard
        character={{ ...mockCharacter, ...overrides }}
        isFavorite={isFavorite}
        onToggleFavorite={onToggle}
      />
    </MemoryRouter>
  );
};

describe('CharacterCard', () => {
  it('renders character name and species', () => {
    renderCard();
    expect(screen.getByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.getByText('Human')).toBeInTheDocument();
  });

  it('renders character image with alt text', () => {
    renderCard();
    const img = screen.getByAltText('Rick Sanchez');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('src', mockCharacter.image);
  });

  it('shows status text', () => {
    renderCard();
    expect(screen.getByText('Alive')).toBeInTheDocument();
  });

  it('shows heart icon when character is a favorite', () => {
    renderCard({}, true, vi.fn());
    expect(screen.getByText('❤️')).toBeInTheDocument();
  });

  it('shows empty heart when not a favorite', () => {
    renderCard({}, false, vi.fn());
    expect(screen.getByText('🤍')).toBeInTheDocument();
  });

  it('calls onToggleFavorite with character id when favorite button clicked', () => {
    const mockToggle = vi.fn();
    renderCard({}, false, mockToggle);
    fireEvent.click(screen.getByTestId('favorite-button'));
    expect(mockToggle).toHaveBeenCalledWith('1');
  });

  it('applies grayscale style when character is deleted', () => {
    renderCard({ isDeleted: true });
    const card = screen.getByTestId('character-card');
    expect(card.className).toContain('grayscale');
  });

  it('links to character detail page', () => {
    renderCard();
    const link = screen.getByTestId('character-card');
    expect(link).toHaveAttribute('href', '/character/1');
  });
});
