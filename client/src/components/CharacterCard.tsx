import React from 'react';
import { Link, useMatch } from 'react-router-dom';
import { Character } from '../types';
import favoriteIconOn from '../assets/images/icons/heart-filled.png';
import favoriteIconOff from '../assets/images/icons/heart-empty.png';
interface CharacterCardProps {
  character: Character;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
  variant?: 'card' | 'sidebar';
}

function StatusDot({ status }: { status: string }) {
  const colorMap: Record<string, string> = {
    Alive: 'bg-blackish',
    Dead: 'bg-red-500',
    unknown: 'bg-gray-400',
  };
  return (
    <span
      className={`status-dot mr-1 ${colorMap[status] ?? 'bg-gray-400'}`}
      aria-label={status}
    />
  );
}

const CharacterCard: React.FC<CharacterCardProps> = ({
  character,
  isFavorite = false,
  onToggleFavorite,
  variant = 'card',
}) => {
  const handleFavClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleFavorite?.(character.id);
  };

  const isActive = useMatch(`/character/${character.id}`);

  return (
    <Link
      to={`/character/${character.id}`}
      className={`flex group items-center gap-3 px-5 py-4 mx-4 rounded-lg transition-colors
        ${isActive ? 'bg-primary-100' : 'hover:bg-primary-50'}
        ${character.isDeleted ? 'opacity-50 grayscale' : ''}`}
      data-testid="character-card"
    >
      {/* Circular thumbnail */}
      <img
        src={character.image}
        alt={character.name}
        className="w-9 h-9 rounded-full object-cover flex-shrink-0"
        loading="lazy"
      />

      {/* Name + species */}
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium text-gray-900 truncate leading-tight`}
        >{character.name}</p>
        <div className="flex items-center text-xs text-gray-400 mt-0.5">
          <StatusDot status={character.status} />
          <span className="truncate">{character.species}</span>
        </div>
      </div>

      {/* Favorite button */}
      {onToggleFavorite && (
        <button
          onClick={handleFavClick}
          className="flex-shrink-0 p-1 rounded-full hover:bg-primary-50 transition-colors"
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          data-testid="favorite-button"
        >
          <img src={isFavorite ? favoriteIconOn : favoriteIconOff} alt={isFavorite ? 'Remove from favorites' : 'Add to favorites'} className="h-4" />
        </button>
      )}
    </Link>
  );
  

};

export default CharacterCard;

