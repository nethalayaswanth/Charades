import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { DeckPage } from './pages/DeckPage';
import { GamePage } from './pages/GamePage';
import { ResultsPage } from './pages/ResultsPage';
import { useTheme } from './hooks/useTheme';

function App() {
  useTheme(); // Initialize theme globally

  return (
    <div className="min-h-[100dvh] w-full max-w-[480px] mx-auto bg-[var(--background)] text-[var(--foreground)] overflow-x-hidden flex flex-col relative font-sans">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/deck/:id" element={<DeckPage />} />
        <Route path="/game" element={<GamePage />} />
        <Route path="/results" element={<ResultsPage />} />
      </Routes>
    </div>
  );
}

export default App;
