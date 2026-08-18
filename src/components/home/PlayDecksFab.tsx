import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { DECKS } from '../../data/decks';
import { useFlightTarget } from '../flight/FlightProvider';

type PlayDecksFabProps = {
  selectedDecks: string[];
  arrivedDecks: string[];
  onClick: () => void;
};

export function PlayDecksFab({ selectedDecks, arrivedDecks, onClick }: PlayDecksFabProps) {
  const { ref, receiveKey } = useFlightTarget();
  const [fabPulse, setFabPulse] = useState(false);

  // Trigger pulse whenever receiveKey increments (a ghost lands)
  useEffect(() => {
    if (receiveKey > 0) {
      setFabPulse(true);
      const timer = window.setTimeout(() => setFabPulse(false), 180);
      return () => window.clearTimeout(timer);
    }
  }, [receiveKey]);

  return (
    <motion.button
      layout
      initial={false}
      animate={{ 
        opacity: selectedDecks.length ? 1 : 0,
        scale: selectedDecks.length ? (fabPulse ? 1.06 : 1) : 0.9,
        y: selectedDecks.length ? 0 : 50,
        x: '-50%'
      }}
      transition={{
        duration: fabPulse ? 0.18 : 0.4,
        ease: "easeOut"
      }}
      style={{
        pointerEvents: selectedDecks.length ? "auto" : "none",
      }}
      className="fixed bottom-6 left-1/2 bg-[var(--primary)] text-[var(--primary-foreground)] pl-6 pr-4 py-3 rounded-full flex items-center shadow-lg z-40 cursor-pointer font-bold border border-black/10"
      onClick={onClick}
    >
      <motion.span layout className="mr-4 whitespace-nowrap">Play Decks ({Math.max(1, arrivedDecks.length)})</motion.span>
      <motion.div ref={ref as any} layout className="flex -space-x-2 mr-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {selectedDecks.filter(id => arrivedDecks.includes(id)).slice(-3).map((id, index) => {
            const d = DECKS.find(x => x.id === id);
            if (!d) return null;
            return (
              <motion.div 
                layout
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 28, mass: 0.5 }}
                key={id} 
                className="w-8 h-8 rounded-full border-2 border-[var(--primary)] bg-center bg-cover shadow-sm relative" 
                style={{ backgroundImage: d.artwork, zIndex: 10 - index }} 
              />
            );
          })}
        </AnimatePresence>
      </motion.div>
      <motion.div layout>
        <ArrowRight size={20} />
      </motion.div>
    </motion.button>
  );
}
