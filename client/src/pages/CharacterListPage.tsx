import React, { useState, useCallback } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_CHARACTERS, GET_FAVORITES, ADD_FAVORITE, REMOVE_FAVORITE } from '../graphql/operations';
import { CharacterFilter, SortOrder, Character } from '../types';
import CharacterCard from '../components/CharacterCard';
import SearchFilters from '../components/SearchFilters';
import SortControls from '../components/SortControls';
import { useSessionId } from '../hooks/useSessionId';
import { Link } from 'react-router-dom';

const PAGE_SIZE = 20;

const CharacterListPage: React.FC = () => {
  const sessionId = useSessionId();
  const [filter, setFilter] = useState<CharacterFilter>({});
  const [sortOrder, setSortOrder] = useState<SortOrder>('ASC');
  const [favSortOrder, setFavSortOrder] = useState<SortOrder>('ASC');
  const [page, setPage] = useState(1);

  const { data, loading, error } = useQuery(GET_CHARACTERS, {
    variables: {
      filter,
      page,
      pageSize: PAGE_SIZE,
      sortBy: 'name',
      sortOrder,
    },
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

  const favoriteIds = new Set<string>(
    (favData?.favorites ?? []).map((c: Character) => c.id)
  );

  const allFavorites: Character[] = favData?.favorites ?? [];
  const filteredFavorites = allFavorites.filter((c: Character) => {
    if (filter.name && !c.name.toLowerCase().includes(filter.name.toLowerCase())) return false;
    if (filter.status && c.status.toLowerCase() !== filter.status.toLowerCase()) return false;
    if (filter.species && c.species.toLowerCase() !== filter.species.toLowerCase()) return false;
    if (filter.gender && c.gender.toLowerCase() !== filter.gender.toLowerCase()) return false;
    if (filter.origin && !c.origin.toLowerCase().includes(filter.origin.toLowerCase())) return false;
    return true;
  });

  const handleToggleFavorite = useCallback(
    async (characterId: string) => {
      if (favoriteIds.has(characterId)) {
        await removeFavorite({ variables: { characterId, sessionId } });
      } else {
        await addFavorite({ variables: { characterId, sessionId } });
      }
    },
    [favoriteIds, addFavorite, removeFavorite, sessionId]
  );

  const handleFilterChange = (newFilter: CharacterFilter) => {
    setFilter(newFilter);
    setPage(1);
  };

  const handleSortChange = (order: SortOrder) => {
    setSortOrder(order);
    setPage(1);
  };

  const characters: Character[] = data?.characters?.characters ?? [];
  const total: number = data?.characters?.total ?? 0;
  const pages: number = data?.characters?.pages ?? 1;

  return (
    <div className="flex flex-col h-full">
      <Link to="/" className="flex items-center gap-2">
        <span className="font-bold text-blackish text-2xl hidden sm:block px-6 pt-7">
          Rick &amp; Morty list
        </span>
      </Link>
      {/* Sticky top controls */}
      <div className="sticky top-0 z-10 px-4 pt-3 pb-2 space-y-2">
        <SearchFilters filter={filter} onChange={handleFilterChange} />
      </div>
      {/* Starred characters section */}
      <div className="flex px-8 pt-6 pb-3 justify-between">
        <h2 className="text-xs text-gray-500 uppercase tracking-widest">Starred characters ({filteredFavorites.length})</h2>
        <SortControls sortOrder={favSortOrder} onChange={setFavSortOrder} />
      </div>
      {filteredFavorites.length > 0 && (
        <div className="flex flex-col">
          {[...filteredFavorites].sort((a: Character, b: Character) =>
            favSortOrder === 'ASC'
              ? a.name.localeCompare(b.name)
              : b.name.localeCompare(a.name)
          ).map((character: Character) => (
            <CharacterCard
              key={character.id}
              character={character}
              isFavorite={true}
              onToggleFavorite={handleToggleFavorite}
              variant="sidebar"
            />
          ))}
        </div>
      )}

      <div className="flex px-8 pt-6 pb-3 justify-between">
        <h2 className="text-xs text-gray-500 uppercase tracking-widest">Characters ({total})</h2>
        <SortControls sortOrder={sortOrder} onChange={handleSortChange} />
      </div>

      {/* Error */}
      {error && (
        <div className="mx-3 mt-3 bg-red-900/30 border border-red-700 rounded-lg p-3 text-red-400 text-xs">
          Failed to load characters. Make sure the server is running.
        </div>
      )}

      {/* Loading placeholder */}
      {loading && characters.length === 0 && (
        <div className="flex flex-col py-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-5 py-4 mx-4 rounded-lg animate-pulse">
              <div className="w-9 h-9 rounded-full bg-primary-100 flex-shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3 bg-primary-100 rounded w-3/4" />
                <div className="h-2.5 bg-primary-100 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && characters.length === 0 && !error && (
        <div className="text-center py-12 text-gray-500">
          <span className="text-3xl block mb-2">🔍</span>
          <p className="text-sm">No characters found.</p>
        </div>
      )}

      {/* Character list */}
      <div className="flex-1 overflow-y-auto">
        {characters.map((character) => (
          <CharacterCard
            key={character.id}
            character={character}
            isFavorite={favoriteIds.has(character.id)}
            onToggleFavorite={handleToggleFavorite}
            variant="sidebar"
          />
        ))}
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="sticky bottom-0 bg-white border-t border-gray-700 flex justify-between items-center px-3 py-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="text-xs px-3 py-1.5 rounded-lg bg-primary-100 text-gray-200 hover:bg-primary-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            ← Prev
          </button>
          <span className="text-xs text-gray-400">
            {page} / {pages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(pages, p + 1))}
            disabled={page === pages}
            className="text-xs px-3 py-1.5 rounded-lg bg-primary-100 text-gray-200 hover:bg-primary-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

export default CharacterListPage;

