import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation } from '@apollo/client';
import {
  GET_CHARACTER,
  GET_FAVORITES,
  ADD_FAVORITE,
  REMOVE_FAVORITE,
  SOFT_DELETE_CHARACTER,
  RESTORE_CHARACTER,
} from '../graphql/operations';
import { useSessionId } from '../hooks/useSessionId';
import CommentSection from '../components/CommentSection';
import favoriteIconOff from '../assets/images/icons/heart-empty.png';
import favoriteIconOn from '../assets/images/icons/heart-filled.png';

const StatusColors: Record<string, string> = {
  Alive: 'text-blackish',
  Dead: 'text-red-400',
  unknown: 'text-gray-400',
};

const CharacterDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const sessionId = useSessionId();

  const { data, loading, error } = useQuery(GET_CHARACTER, {
    variables: { id },
    skip: !id,
  });

  const { data: favData } = useQuery(GET_FAVORITES, {
    variables: { sessionId },
  });

  const [addFavorite] = useMutation(ADD_FAVORITE, {
    refetchQueries: [{ query: GET_FAVORITES, variables: { sessionId } }],
  });

  const [removeFavorite] = useMutation(REMOVE_FAVORITE, {
    refetchQueries: [{ query: GET_FAVORITES, variables: { sessionId } }],
  });

  const [softDelete] = useMutation(SOFT_DELETE_CHARACTER, {
    refetchQueries: [{ query: GET_CHARACTER, variables: { id } }],
  });

  const [restore] = useMutation(RESTORE_CHARACTER, {
    refetchQueries: [{ query: GET_CHARACTER, variables: { id } }],
  });

  if (loading) {
    return (
      <div className="p-6 animate-pulse">
        <div className="flex items-start gap-5 mb-6">
          <div className="w-[83px] h-[83px] bg-primary-600 rounded-xl flex-shrink-0" />
          <div className="flex-1 space-y-3">
            <div className="h-7 bg-primary-600 rounded w-1/2" />
            <div className="h-4 bg-primary-600 rounded w-1/3" />
            <div className="h-4 bg-primary-600 rounded w-1/4" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !data?.character) {
    return (
      <div className="p-6 text-center">
        <p className="text-red-400 text-lg">Character not found.</p>
      </div>
    );
  }

  const character = data.character;
  const isFavorite = (favData?.favorites ?? []).some((c: { id: string }) => c.id === id);

  const handleToggleFavorite = async () => {
    if (isFavorite) {
      await removeFavorite({ variables: { characterId: id, sessionId } });
    } else {
      await addFavorite({ variables: { characterId: id, sessionId } });
    }
  };

  return (
    <div className="p-6 md:px-24 pt-10 max-w-3xl">
      {/* Top section: image (83×83) at left + info on right */}
      <div className="pb-1">
        <div className="relative inline-block">
          <img
            src={character.image}
            alt={character.name}
            style={{ width: 83, height: 83 }}
            className={`rounded-full object-cover ${character.isDeleted ? 'grayscale opacity-60' : ''}`}
          />
          <button
            onClick={handleToggleFavorite}
            className="p-2 rounded-full bg-white hover:bg-primary-50 transition-colors flex-shrink-0 absolute -bottom-1 -right-1"
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <img src={isFavorite ? favoriteIconOn : favoriteIconOff} alt={isFavorite ? 'Remove from favorites' : 'Add to favorites'} className="w-4" />
          </button>
        </div>
      </div>
      <div className="flex items-start gap-5 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-2xl font-bold text-gray-900 truncate">{character.name}</h1>
            </div>

          </div>

          <dl className="text-sm mt-3">
            <InfoRow label="Specie">{character.species}</InfoRow>
            <InfoRow label="Status">
              <span className={StatusColors[character.status] ?? 'text-gray-500'}>
                {character.status}
              </span>
            </InfoRow>
            <InfoRow label="Gender">{character.gender}</InfoRow>
            <InfoRow label="Origin">{character.origin}</InfoRow>
            <InfoRow label="Location">{character.location}</InfoRow>
            {character.type && <InfoRow label="Type">{character.type}</InfoRow>}
          </dl>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 mb-3 justify-end">
        {character.isDeleted ? (
          <button
            onClick={() => restore({ variables: { id } })}
            className="btn-secondary text-sm"
          >
            Restore Character
          </button>
        ) : (
          <button
            onClick={() => softDelete({ variables: { id } })}
            className="text-red-400 font-semibold px-4 py-2 rounded-lg hover:bg-red-900 transition-colors text-sm"
          >
            Delete Character
          </button>
        )}
        {character.isDeleted && (
          <span className="ml-2 text-red-400 text-sm italic self-center">This character has been deleted</span>
        )}
      </div>

      {/* Comments */}
      <div>
        <CommentSection characterId={id!} />
      </div>
    </div>
  );
};

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-1 mb-1 [&:not(:last-child)]:border-b-2 border-gray-100 py-3">
      <dt className="text-blackish text-sm tracking-wide">{label}</dt>
      <dd className="text-gray-500 mt-0.5">{children}</dd>
    </div>
  );
}

export default CharacterDetailPage;

