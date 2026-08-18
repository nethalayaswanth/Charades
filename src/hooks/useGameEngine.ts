import { useState, useCallback, useRef, useEffect } from 'react';
import type { GameCard, GameMode } from '../types';
import { getAllCards } from '../data';

export type GameSetup = {
  deckIds: string[];
  mode: GameMode;
  durationSeconds: number;
  countScore: boolean;
  players: { id: string; name: string }[];
};

export type GameSessionStatus = 'ready' | 'countdown' | 'playing' | 'handoff' | 'finished';

export function useGameEngine(setup: GameSetup) {
  const [status, setStatus] = useState<GameSessionStatus>('ready');
  const [queue, setQueue] = useState<GameCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(setup.durationSeconds);
  const [countdownLeft, setCountdownLeft] = useState(3);
  
  // Single-player global score
  const [score, setScore] = useState({ correct: 0, skipped: 0 });
  // Multi-player scores mapped by player id
  const [playerScores, setPlayerScores] = useState<Record<string, { correct: 0, skipped: 0 }>>({});
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);

  const [results, setResults] = useState<{ card: GameCard, result: 'correct' | 'skipped', playerId?: string }[]>([]);
  
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Initialize deck and player scores
    const allCards = getAllCards();
    const shuffled = [...allCards].sort(() => Math.random() - 0.5).slice(0, 50); // limit to 50 for demo
    setQueue(shuffled);
    
    if (setup.countScore && (setup.players?.length || 0) > 0) {
      const initialScores: Record<string, { correct: 0, skipped: 0 }> = {};
      setup.players.forEach(p => {
        initialScores[p.id] = { correct: 0, skipped: 0 };
      });
      setPlayerScores(initialScores);
    }
  }, [setup.countScore, setup.players]);

  const startGame = useCallback(() => {
    setCountdownLeft(3);
    setStatus('countdown');
  }, []);

  useEffect(() => {
    if (status === 'countdown') {
      if (countdownLeft > 0) {
        timerRef.current = setTimeout(() => setCountdownLeft(c => c - 1), 1000);
      } else {
        setStatus('playing');
        setTimeLeft(setup.durationSeconds);
      }
      return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
      };
    }
  }, [status, countdownLeft, setup.durationSeconds]);

  useEffect(() => {
    if (status === 'playing' && timeLeft > 0) {
      timerRef.current = setTimeout(() => setTimeLeft(t => t - 1), 1000);
      return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
      };
    } else if (status === 'playing' && timeLeft <= 0) {
      // time's up for current turn
      if (setup.countScore && (setup.players?.length || 0) > 0 && setup.mode === 'hold-and-guess') {
        if (currentPlayerIndex < setup.players.length - 1) {
          setStatus('handoff'); // pass to next player
        } else {
          setStatus('finished');
        }
      } else {
        setStatus('finished');
      }
    }
  }, [status, timeLeft, setup.countScore, setup.players?.length, setup.mode, currentPlayerIndex]);

  const handleAction = useCallback((action: 'correct' | 'skipped') => {
    if (status !== 'playing') return;

    const currentCard = queue[currentIndex];
    const currentPlayer = setup.countScore && (setup.players?.length || 0) > 0 ? setup.players[currentPlayerIndex] : null;

    if (currentCard) {
      setResults(prev => [...prev, { card: currentCard, result: action, playerId: currentPlayer?.id }]);
      setScore(prev => ({ ...prev, [action]: prev[action] + 1 }));
      
      if (currentPlayer) {
        setPlayerScores(prev => ({
          ...prev,
          [currentPlayer.id]: {
            ...prev[currentPlayer.id],
            [action]: (prev[currentPlayer.id]?.[action] || 0) + 1
          }
        }));
      }
    }

    if (setup.mode === 'pass-and-play') {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (currentIndex >= queue.length - 1) {
        setStatus('finished');
      } else {
        setStatus('handoff');
      }
    } else {
      // hold-and-guess: instantly move to next card
      if (currentIndex >= queue.length - 1) {
        setStatus('finished'); // out of cards!
      } else {
        setCurrentIndex(prev => prev + 1);
      }
    }
  }, [status, queue, currentIndex, setup.mode, setup.countScore, setup.players, currentPlayerIndex]);

  const confirmReady = useCallback(() => {
    setCurrentIndex(prev => prev + 1);
    
    if (setup.countScore && (setup.players?.length || 0) > 0) {
      if (setup.mode === 'hold-and-guess') {
        setCurrentPlayerIndex(prev => prev + 1);
      } else if (setup.mode === 'pass-and-play') {
        setCurrentPlayerIndex(prev => (prev + 1) % setup.players.length);
      }
    }
    
    setCountdownLeft(3);
    setStatus('countdown');
  }, [setup.countScore, setup.players?.length, setup.mode]);

  const currentCard = queue[currentIndex];
  const activePlayer = setup.countScore && (setup.players?.length || 0) > 0 ? setup.players[currentPlayerIndex] : null;

  return {
    status,
    setup,
    timeLeft,
    countdownLeft,
    currentCard,
    score,
    playerScores,
    activePlayer,
    results,
    startGame,
    handleAction,
    confirmReady
  };
}
