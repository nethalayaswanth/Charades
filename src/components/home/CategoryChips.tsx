import React from 'react';
import { Chip } from '../ui/Chip';

export const CATEGORIES = ['All', 'Popular', 'Party', 'Telugu', 'Movies', 'Actors'];

type CategoryChipsProps = {
  activeCategory: string;
  onSelect: (cat: string) => void;
};

export function CategoryChips({ activeCategory, onSelect }: CategoryChipsProps) {
  return (
    <div className="mb-6 w-full">
      <div className="flex gap-3 overflow-x-auto px-6 pb-2 scrollbar-hide [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {CATEGORIES.map(cat => (
          <Chip
            key={cat}
            pressed={activeCategory === cat}
            onPressedChange={() => onSelect(cat)}
          >
            {cat}
          </Chip>
        ))}
      </div>
    </div>
  );
}
