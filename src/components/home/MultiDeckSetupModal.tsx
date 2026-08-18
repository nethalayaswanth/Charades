import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Play, Trophy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DECKS } from '../../data/decks';
import { Button } from '../ui/Button';
import { RadioGroup, RadioGroupItem } from '../ui/RadioGroup';
import { Switch } from '../ui/Switch';
import { PlayerDrawer, type MinimalPlayer } from '../PlayerDrawer';
import type { GameMode } from '../../types';

type MultiDeckSetupModalProps = {
  selectedDecks: string[];
  onClose: () => void;
};

export function MultiDeckSetupModal({ selectedDecks, onClose }: MultiDeckSetupModalProps) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<GameMode>('hold-and-guess');
  const [duration, setDuration] = useState(60);
  const [countScore, setCountScore] = useState(false);
  const [players, setPlayers] = useState<MinimalPlayer[]>([]);

  const handleStart = () => {
    navigate('/game', { 
      state: { 
        setup: { 
          deckIds: selectedDecks, 
          mode, 
          durationSeconds: duration,
          countScore,
          players: countScore ? players : []
        } 
      } 
    });
  };

  const decksToPlay = selectedDecks.map(id => DECKS.find(d => d.id === id)).filter(Boolean);

  return (
    <motion.div 
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="fixed inset-0 z-50 bg-[var(--background)] flex flex-col overflow-hidden"
    >
      <div className="absolute top-0 inset-x-0 flex items-center justify-between p-6 pb-6 bg-gradient-to-b from-[var(--background)] via-[var(--background)]/90 to-transparent backdrop-blur-md z-10 pointer-events-none">
        <h2 className="text-2xl font-bold pointer-events-auto">Play {selectedDecks.length} Decks</h2>
        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full bg-[var(--secondary)] text-[var(--foreground)] pointer-events-auto" onClick={onClose}>
          <X size={20} />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pt-24 pb-6 hide-scrollbar">
        
        {/* Selected Decks Carousel */}
        <div className="-mx-6 px-6 mb-8 overflow-x-auto snap-x snap-mandatory hide-scrollbar flex gap-4 pb-2">
          {decksToPlay.map((deck) => (
            <div 
              key={deck!.id} 
              className="flex-shrink-0 w-[28vw] max-w-[110px] aspect-[1/1.4] rounded-[14px] bg-cover bg-center snap-center shadow-sm relative overflow-hidden"
              style={{ backgroundImage: deck!.artwork }}
            />
          ))}
        </div>

        {/* Settings from DeckPage */}
        <div className="mb-6">
          <h2 className="text-sm font-bold text-[var(--muted-foreground)] tracking-widest uppercase mb-3">Game Mode</h2>
          <RadioGroup value={mode} onValueChange={(val) => setMode(val as GameMode)}>
            <RadioGroupItem value="hold-and-guess">
              <div className="font-bold text-lg mb-1">Hold & Guess</div>
              <div className="text-sm text-[var(--muted-foreground)]">Classic forehead mode. Everyone else gives clues.</div>
            </RadioGroupItem>
            <RadioGroupItem value="pass-and-play">
              <div className="font-bold text-lg mb-1">Pass & Play</div>
              <div className="text-sm text-[var(--muted-foreground)]">New guesser every turn. Pass the phone after.</div>
            </RadioGroupItem>
          </RadioGroup>
        </div>

        <div className="mb-6 flex items-center justify-between bg-[var(--card)] p-4 rounded-[20px] border border-[var(--border)] shadow-sm">
          <span className="font-bold text-lg">Round duration</span>
          <div className="flex items-center gap-4">
            <Button variant="secondary" size="icon" className="h-10 w-10 rounded-full" onClick={() => setDuration(Math.max(30, duration - 15))}>-</Button>
            <span className="font-bold w-12 text-center text-xl">{duration}s</span>
            <Button variant="secondary" size="icon" className="h-10 w-10 rounded-full" onClick={() => setDuration(Math.min(120, duration + 15))}>+</Button>
          </div>
        </div>

        <div className="mb-8 bg-[var(--card)] rounded-[20px] border border-[var(--border)] overflow-hidden shadow-sm">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Trophy size={20} className="text-[var(--primary)]" />
              <span className="font-bold text-lg">Count Score</span>
            </div>
            <Switch checked={countScore} onCheckedChange={setCountScore} />
          </div>
          
          {countScore && (
            <div className="p-4 pt-0 border-t border-[var(--border)] mt-2">
              <div className="mt-4">
                <PlayerDrawer players={players} setPlayers={setPlayers} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom Footer */}
      <div className="p-6 pt-2 shrink-0 bg-[var(--background)] z-10">
        <Button className="w-full h-16 text-xl shadow-[0_4px_20px_rgba(255,176,32,0.3)]" onClick={handleStart}>
          <Play className="mr-2" fill="currentColor" size={24} /> START
        </Button>
      </div>
    </motion.div>
  );
}
