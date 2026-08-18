import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Trophy } from 'lucide-react';
import { DECKS } from '../data/decks';
import { Button } from '../components/ui/Button';
import { RadioGroup, RadioGroupItem } from '../components/ui/RadioGroup';
import { Switch } from '../components/ui/Switch';
import { PlayerDrawer, type MinimalPlayer } from '../components/PlayerDrawer';
import type { GameMode } from '../types';

export function DeckPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const deck = DECKS.find(d => d.id === id);
  const [mode, setMode] = useState<GameMode>('hold-and-guess');
  const [duration, setDuration] = useState(60);
  const [countScore, setCountScore] = useState(false);
  const [players, setPlayers] = useState<MinimalPlayer[]>([]);

  if (!deck) {
    return <div className="p-6">Deck not found</div>;
  }

  const handleStart = () => {
    navigate('/game', { 
      state: { 
        setup: { 
          deckIds: [deck.id], 
          mode, 
          durationSeconds: duration,
          countScore,
          players: countScore ? players : []
        } 
      } 
    });
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-[var(--background)]">
      <div className="relative h-64 flex-shrink-0" style={{ background: deck.artwork }}>
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--background)] to-transparent" />
        <Button 
          variant="icon" 
          className="absolute top-6 left-4 text-white z-10 bg-black/20 hover:bg-black/40 backdrop-blur-sm"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={24} />
        </Button>
      </div>
      
      <div className="px-6 -mt-12 relative z-10 flex-1 flex flex-col">
        <h1 className="text-[32px] font-bold leading-tight mb-2">{deck.title}</h1>
        <p className="text-[var(--muted-foreground)] mb-6 text-lg">{deck.description}</p>
        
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

        <div className="mt-auto pb-6">
          <Button className="w-full h-16 text-xl shadow-[0_4px_20px_rgba(255,176,32,0.3)]" onClick={handleStart}>
            <Play className="mr-2" fill="currentColor" size={24} /> START
          </Button>
        </div>
      </div>
    </div>
  );
}
