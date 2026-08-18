import React, { useRef, useState } from 'react';
import { CheckCircleIcon } from '../ui/CheckCircleIcon';
import { type Deck } from '../../types';
import { useFly } from '../flight/FlightProvider';

type DeckCardProps = {
  deck: Deck;
  isSelected: boolean;
  onSelect: () => void;
  onDeselect: () => void;
  onArrived: () => void;
};

export function DeckCard({ deck, isSelected, onSelect, onDeselect, onArrived }: DeckCardProps) {
  const fly = useFly();
  const ref = useRef<HTMLDivElement>(null);
  const [isFlying, setIsFlying] = useState(false);

  const handleClick = () => {
    if (isFlying) return;

    if (!isSelected) {
      setIsFlying(true);
      fly(ref.current, () => {
        setIsFlying(false);
        onArrived();
      });
      onSelect();
    } else {
      onDeselect();
    }
  };

  return (
    <div
      ref={ref}
      onClick={handleClick}
      className={`group cursor-pointer relative aspect-[1/1.4] rounded-[18px] overflow-hidden flex items-end p-4 transition-transform duration-300 shadow-sm border border-[var(--border)] bg-cover bg-center bg-no-repeat ${isSelected ? 'scale-90' : 'active:scale-95'}`}
      style={{ backgroundImage: deck.artwork, pointerEvents: isFlying ? 'none' : 'auto' }}
    >
      {/* Dark overlay at top for visibility */}
      {isSelected && (
        <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-black/80 to-transparent pointer-events-none" />
      )}

      {isSelected && (
        <div className="absolute top-3 right-3 z-20 drop-shadow-md">
          <CheckCircleIcon size={28} color="white" />
        </div>
      )}

      {/* <div className="relative z-10 w-full">
        <h3 className="font-medium text-white leading-tight text-md shadow-sm">{deck.title}</h3>
      </div> */}
    </div>
  );
}
