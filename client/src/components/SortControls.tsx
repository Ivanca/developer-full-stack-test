import React from 'react';
import { SortOrder } from '../types';

interface SortControlsProps {
  sortOrder: SortOrder;
  onChange: (order: SortOrder) => void;
}

const SortControls: React.FC<SortControlsProps> = ({ sortOrder, onChange }) => {
  const isAsc = sortOrder === 'DESC';
  return (
    <div className="flex items-center" data-testid="sort-controls">
      <button
        onClick={() => onChange(isAsc ? 'DESC' : 'ASC')}
        className="px-2.5 py-1 rounded-md text-xxs font-medium transition-colors bg-gray-100 text-gray-600"
        data-testid={isAsc ? 'sort-asc' : 'sort-desc'}
      >
        {isAsc ? <>A &rarr; Z</> : <>Z &rarr; A</>}
      </button>
    </div>
  );
};

export default SortControls;

