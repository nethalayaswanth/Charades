import React from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { Check, X, RotateCcw, Home, Trophy, User } from 'lucide-react';
import { Button } from '../components/ui/Button';
import type { GameCard } from '../types';
import type { GameSetup } from '../hooks/useGameEngine';

export function ResultsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  
  const score = location.state?.score as { correct: number, skipped: number } | undefined;
  const results = location.state?.results as { card: GameCard, result: 'correct' | 'skipped', playerId?: string }[] | undefined;
  const setup = location.state?.setup as GameSetup | undefined;
  const playerScores = location.state?.playerScores as Record<string, { correct: number, skipped: number }> | undefined;

  if (!score || !results || !setup) {
    return <Navigate to="/" replace />;
  }

  const isMultiplayer = setup.countScore && setup.players.length > 0;
  
  // Sort players by score
  const sortedPlayers = isMultiplayer && playerScores 
    ? [...setup.players].sort((a, b) => (playerScores[b.id]?.correct || 0) - (playerScores[a.id]?.correct || 0))
    : [];

  return (
    <div className={`flex flex-col min-h-[100dvh] bg-[var(--background)] p-6 ${!setup.countScore ? 'justify-center' : ''}`}>
      
      {/* Header logic */}
      <div className={`text-center mb-8 ${setup.countScore ? 'mt-10' : ''}`}>
        {setup.countScore ? (
          <>
            {isMultiplayer ? (
              <h1 className="text-4xl font-bold text-white mb-2">Leaderboard</h1>
            ) : (
              <h1 className="text-4xl font-bold text-white mb-2">You got <span className="text-[var(--primary)]">{score.correct}</span> cards!</h1>
            )}
            <p className="text-xl text-[var(--muted-foreground)]">Great job!</p>
          </>
        ) : (
          <>
            <h1 className="text-4xl font-bold text-[var(--primary)] mb-2">Game Complete!</h1>
            <p className="text-xl text-[var(--muted-foreground)]">Hope you had fun!</p>
          </>
        )}
      </div>

      {/* Leaderboard or Recap */}
      {setup.countScore && (
        <div className="flex-1 overflow-y-auto mb-6 bg-[var(--card)] rounded-[20px] border border-[var(--border)] p-4 shadow-lg shadow-black/20">
          
          {isMultiplayer ? (
            // MULTIPLAYER LEADERBOARD
            <div className="flex flex-col gap-3">
              {sortedPlayers.map((player, idx) => {
                const pScore = playerScores?.[player.id]?.correct || 0;
                const isWinner = idx === 0 && pScore > 0;
                return (
                  <div key={player.id} className="flex items-center gap-4 p-4 rounded-xl bg-[var(--background)] border border-[var(--border)]">
                    <div className={`text-2xl font-black w-8 text-center ${isWinner ? 'text-[var(--primary)]' : 'text-[var(--muted-foreground)]'}`}>
                      {idx + 1}
                    </div>
                    <div className="h-12 w-12 rounded-full bg-[var(--secondary)] flex items-center justify-center shrink-0">
                      {isWinner ? <Trophy className="text-[var(--primary)]" /> : <User className="text-[var(--muted-foreground)]" />}
                    </div>
                    <div className="flex-1 font-bold text-xl">{player.name}</div>
                    <div className="text-3xl font-black text-[var(--primary)]">{pScore}</div>
                  </div>
                );
              })}
            </div>
          ) : (
            // CARDS RECAP (Scores hidden if !setup.countScore)
            <div className="flex flex-col gap-3">
              {results.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-[var(--background)] border border-[var(--border)]">
                  {item.result === 'correct' ? (
                    <div className="h-8 w-8 rounded-full bg-[#22c55e]/20 text-[#22c55e] flex items-center justify-center shrink-0">
                      <Check size={18} />
                    </div>
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-[#ef4444]/20 text-[#ef4444] flex items-center justify-center shrink-0">
                      <X size={18} />
                    </div>
                  )}
                  <div className="font-semibold text-lg text-[var(--foreground)] line-clamp-1">{item.card.title}</div>
                </div>
              ))}
              {results.length === 0 && (
                <div className="text-center text-[var(--muted-foreground)] py-10">No cards played.</div>
              )}
            </div>
          )}
          
        </div>
      )}

      <div className={`flex flex-col gap-3 ${setup.countScore ? 'mt-auto' : ''}`}>
        <Button className="w-full h-14 shadow-[0_4px_20px_rgba(255,176,32,0.3)]" onClick={() => navigate('/game', { state: { setup }, replace: true })}>
          <RotateCcw className="mr-2" size={20} /> Play This Deck Again
        </Button>
        <Button variant="secondary" className="w-full h-14" onClick={() => navigate('/', { replace: true })}>
          <Home className="mr-2" size={20} /> Back to Home
        </Button>
      </div>
    </div>
  );
}
