import React, { useEffect } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameEngine, type GameSetup } from '../hooks/useGameEngine';
import { Button } from '../components/ui/Button';

export function GamePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const setup = location.state?.setup as GameSetup | undefined;

  if (!setup) return <Navigate to="/" replace />;

  const engine = useGameEngine(setup);

  useEffect(() => {
    if (engine.status === 'finished') {
      navigate('/results', { state: { score: engine.score, results: engine.results, setup: engine.setup, playerScores: engine.playerScores }, replace: true });
    }
  }, [engine.status, engine.score, engine.results, engine.setup, engine.playerScores, navigate]);

  useEffect(() => {
    // Attempt to lock orientation to landscape natively
    const lockOrientation = async () => {
      try {
        if (screen.orientation && 'lock' in screen.orientation) {
          await (screen.orientation as any).lock('landscape');
        }
      } catch (err) {
        console.warn('Orientation lock failed:', err);
      }
    };

    lockOrientation();

    return () => {
      if (screen.orientation && 'unlock' in screen.orientation) {
        screen.orientation.unlock();
      }
    };
  }, []);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Determine dynamic background
  const isPlaying = engine.status === 'playing' || engine.status === 'countdown';
  const bgColor = isPlaying ? 'bg-[var(--card)]' : 'bg-[var(--background)]';
  const textColor = 'text-[var(--foreground)]';

  return (
    <div className={`fixed inset-0 ${bgColor} ${textColor} overflow-hidden flex items-center justify-center select-none transition-colors duration-300`}>

      {/* Finish button placed in the outer container to guarantee edge placement */}
      {engine.status === 'playing' && (
        <div className="absolute z-[70] landscape:top-6 landscape:right-4 portrait:bottom-6 portrait:right-4 portrait:rotate-90 portrait:origin-center">
          <button
            onClick={() => navigate('/results', { state: { score: engine.score, results: engine.results, setup: engine.setup, playerScores: engine.playerScores }, replace: true })}
            className="text-lg font-bold text-[var(--foreground)] bg-[#fafafa] hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/20 px-4 py-2 rounded-full transition-colors backdrop-blur-md"
          >
            Finish
          </button>
        </div>
      )}

      {/* Timer placed in outer container to guarantee edge placement */}
      {engine.status === 'playing' && (
        <div className="absolute z-[70] landscape:bottom-6 landscape:left-1/2 landscape:-translate-x-1/2 portrait:left-6 portrait:top-1/2 portrait:-translate-y-1/2 portrait:rotate-90 portrait:origin-center">
          <div className="text-4xl font-bold tabular-nums drop-shadow-sm text-[var(--foreground)]">
            {formatTime(engine.timeLeft)}
          </div>
        </div>
      )}

      <div className="w-full h-full portrait:w-[100dvh] portrait:h-[100dvw] portrait:origin-center portrait:rotate-90 flex flex-col relative overflow-hidden items-center justify-center">

        {engine.status === 'ready' && (() => {
          const nextPlayer = setup.countScore && (setup.players?.length || 0) > 0 ? setup.players[0] : null;
          return (
            <div className="flex flex-col items-center justify-center p-6 text-center w-full h-full max-w-2xl mx-auto">
              {nextPlayer && (
                <div className="mb-6">
                  <div className="text-xl text-[var(--muted-foreground)] uppercase tracking-widest mb-1">Get ready</div>
                  <div className="text-4xl font-black text-[var(--primary)]">{nextPlayer.name}</div>
                </div>
              )}
              {!nextPlayer && <h2 className="text-4xl font-bold mb-4">Get Ready!</h2>}

              <p className="text-xl text-[var(--muted-foreground)] mb-10">
                {setup.mode === 'hold-and-guess'
                  ? 'Place the phone on your forehead facing your friends.'
                  : 'Pass the phone to the next player. They will guess the word.'}
              </p>
              <Button size="lg" className="w-full max-w-sm rounded-full shadow-[0_4px_20px_rgba(255,176,32,0.3)] h-16 text-xl" onClick={engine.startGame}>
                I'm Ready
              </Button>
            </div>
          );
        })()}

        {engine.status === 'handoff' && (() => {
          const currentScore = engine.activePlayer ? engine.playerScores[engine.activePlayer.id]?.correct || 0 : engine.score.correct;

          let nextPlayer = null;
          if (setup.countScore && (setup.players?.length || 0) > 0) {
            const currentIndex = setup.players.findIndex(p => p.id === engine.activePlayer?.id);
            if (setup.mode === 'hold-and-guess') {
              nextPlayer = setup.players[currentIndex + 1];
            } else {
              nextPlayer = setup.players[(currentIndex + 1) % setup.players.length];
            }
          }

          return (
            <div
              className="flex flex-col items-center justify-center p-6 text-center w-full h-full max-w-2xl mx-auto cursor-pointer"
              onClick={engine.confirmReady}
            >
              {setup.countScore && (
                <div className="mb-8">
                  <div className="text-2xl font-bold text-[var(--muted-foreground)] uppercase tracking-widest mb-1">Score</div>
                  <div className="text-4xl"><span className="text-[var(--primary)] font-black">{currentScore}</span></div>
                </div>
              )}

              {nextPlayer ? (
                <>
                  <h1 className="text-4xl font-bold mb-2 text-white drop-shadow-md">PASS TO</h1>
                  <h1 className="text-6xl font-black mb-10 text-[var(--primary)] drop-shadow-lg">{nextPlayer.name}</h1>
                </>
              ) : (
                <>
                  <h1 className="text-5xl font-bold mb-6 drop-shadow-md">PASS THE PHONE</h1>
                  <p className="text-xl text-[var(--muted-foreground)] mb-10">
                    Give the phone to the next person.
                  </p>
                </>
              )}

              <Button size="lg" className="w-full max-w-sm rounded-full h-16 text-xl" onClick={engine.confirmReady}>
                Ready for Next Card
              </Button>
            </div>
          );
        })()}

        {engine.status === 'countdown' && (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={engine.countdownLeft}
                initial={{ opacity: 0, y: 30, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -30, scale: 1.2 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="text-[120px] sm:text-[150px] font-black text-[var(--foreground)] drop-shadow-2xl"
              >
                {engine.countdownLeft}
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {engine.status === 'playing' && (
          <>
            {/* Answer Card */}
            <div className="flex-1 flex flex-col items-center justify-center p-8 z-0 w-full h-full">
              <AnimatePresence mode="wait">
                <motion.div
                  key={engine.currentCard?.id || 'empty'}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -40 }}
                  transition={{ duration: 0.5, type: 'spring', bounce: 0.4 }}
                  className="text-center px-4"
                >
                  <h2 className="text-[80px] sm:text-[120px] font-black leading-none drop-shadow-lg tracking-tight">
                    {engine.currentCard?.title || 'Done!'}
                  </h2>
                  {engine.currentCard?.subtitle && (
                    <p className="text-4xl text-[var(--muted-foreground)] mt-6 font-bold">{engine.currentCard.subtitle}</p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Interactive tap zones since tilt is not easily testable on desktop web */}
            <div className="absolute inset-0 flex z-50">
              <div
                className="flex-1 h-full bg-red-500/0 active:bg-red-500/20 transition-colors cursor-pointer"
                onClick={() => engine.handleAction('skipped')}
              />
              <div
                className="flex-1 h-full bg-green-500/0 active:bg-green-500/20 transition-colors cursor-pointer"
                onClick={() => engine.handleAction('correct')}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
