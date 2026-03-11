import React, { useState, useRef, useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { CharacterFilter } from '../types';
import filterIcon from '../assets/images/icons/filters.png';
import { GET_FILTER_OPTIONS } from '../graphql/operations';

interface FilterOptionsData {
  filterOptions: {
    species: string[];
    genders: string[];
    origins: string[];
  };
}

interface SearchFiltersProps {
  filter: CharacterFilter;
  onChange: (filter: CharacterFilter) => void;
}

const STATUSES = ['', 'Alive', 'Dead', 'unknown'];

const FilterIcon: React.FC<{ active?: boolean }> = ({ active }) => (
  <img src={filterIcon} alt="Filter" className={`${active ? 'filter-green' : 'filter-gray'}`} />
);

const SearchFilters: React.FC<SearchFiltersProps> = ({ filter, onChange }) => {
  const { data: filterOptionsData } = useQuery<FilterOptionsData>(GET_FILTER_OPTIONS);

  const SPECIES = ['', ...(filterOptionsData?.filterOptions.species ?? [])];
  const GENDERS = ['', ...(filterOptionsData?.filterOptions.genders ?? [])];
  const ORIGINS = ['', ...(filterOptionsData?.filterOptions.origins ?? [])];

  const [showAdvanced, setShowAdvanced] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const activeFilterCount = [filter.status, filter.species, filter.gender, filter.origin].filter(Boolean).length;

  const handleChange = (field: keyof CharacterFilter, value: string) => {
    onChange({ ...filter, [field]: value || undefined });
  };

  // Close floating panel on outside click (desktop)
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowAdvanced(false);
      }
    };
    if (showAdvanced) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showAdvanced]);

  // Prevent body scroll when mobile panel is open
  useEffect(() => {
    document.body.style.overflow = showAdvanced ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [showAdvanced]);

  const RadioGroup = ({
    label,
    field,
    options,
    allLabel,
  }: {
    label: string;
    field: keyof CharacterFilter;
    options: string[];
    allLabel: string;
  }) => {
    const current = (filter[field] as string | undefined) ?? '';
    return (
      <div>
        <p className="text-sm text-gray-500 mb-2">{label}</p>
        <div className="flex flex-wrap gap-1.5">
          {options.map((opt) => {
            const isSelected = current === opt;
            const id = `radio-${field}-${opt || 'all'}`;
            return (
              <label
                key={opt}
                htmlFor={id}
                className={`cursor-pointer px-5 py-3 rounded-lg text-sm font-medium transition-colors select-none grow text-center
                  ${isSelected
                    ? 'bg-primary-100 text-gray-900 text-primary-600'
                    : 'bg-transparent border border-gray-200 text-blackish hover:border-gray-300 hover:bg-primary-50'
                  }`}
              >
                <input
                  type="radio"
                  id={id}
                  name={field}
                  value={opt}
                  checked={isSelected}
                  onChange={() => handleChange(field, opt)}
                  style={{ opacity: 0, position: 'absolute', pointerEvents: 'none' }}
                />
                {opt || allLabel}
              </label>
            );
          })}
        </div>
      </div>
    );
  };

  const filterPanelContent = (
    <div className="space-y-4 p-4">
      <RadioGroup label="Status" field="status" options={STATUSES} allLabel="All Statuses" />
      <RadioGroup label="Species" field="species" options={SPECIES} allLabel="All Species" />
      <RadioGroup label="Gender" field="gender" options={GENDERS} allLabel="All Genders" />
      <RadioGroup label="Origin" field="origin" options={ORIGINS} allLabel="All Origins" />
      {activeFilterCount > 0 && (
        <button
          onClick={() => onChange({ name: filter.name })}
          className="w-full text-sm text-gray-400 hover:text-red-400 transition-colors mt-1"
        >
          Clear filters
        </button>
      )}
    </div>
  );

  return (
    <div className="relative" ref={wrapperRef} data-testid="search-filters">
      {/* Search input with inline filter toggle */}
      <div className="relative flex items-center">
        <input
          type="text"
          placeholder="Search or filter results"
          value={filter.name ?? ''}
          onChange={(e) => handleChange('name', e.target.value)}
          className="w-full bg-gray-100 text-gray-900 font-light placeholder-gray-400 rounded-lg pl-3 pr-9 py-4
          focus:outline-none transition-colors text-sm"
          data-testid="name-input"
        />
        <button
          onClick={() => setShowAdvanced((v) => !v)}
          className={`absolute right-2 rounded-md transition-colors p-2
            ${showAdvanced ? 'bg-primary-100' : 'hover:bg-primary-50'}`}
          aria-label="Toggle advanced filters"
          title="Advanced filters"
        >
          <FilterIcon active={activeFilterCount > 0} />
          {activeFilterCount > 0 && (
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-primary-600 text-primary-100 text-xxs font-bold flex items-center justify-center leading-none">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Desktop: floating panel */}
      {showAdvanced && (
        <>
          {/* Mobile backdrop */}
          <div
            className="fixed inset-0 bg-black/60 z-40 md:hidden"
            onClick={() => setShowAdvanced(false)}
          />

          {/* Mobile: full-screen panel */}
          <div className="fixed inset-0 z-50 flex flex-col bg-white md:hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700">
              <span className="font-semibold text-gray-900">Filters</span>
              <button
                onClick={() => setShowAdvanced(false)}
                className="text-gray-400 hover:text-gray-900 transition-colors p-1"
                aria-label="Close filters"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                  <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {filterPanelContent}
            </div>
            <div className="px-4 py-4 border-t border-gray-700">
              <button
                onClick={() => setShowAdvanced(false)}
                className="w-full btn-primary py-3 text-sm font-semibold rounded-xl"
              >
                Filter
              </button>
            </div>
          </div>

          {/* Desktop: floating dropdown */}
          <div className="hidden md:block absolute top-full left-0 mt-1.5 bg-white border border-gray-200 border-1 rounded-xl shadow-lg z-50 w-full p-4">
            {filterPanelContent}
          </div>
        </>
      )}
    </div>
  );
};

export default SearchFilters;

