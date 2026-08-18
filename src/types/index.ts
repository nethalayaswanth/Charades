export type GameMode = 'hold-and-guess' | 'pass-and-play';

export type TurnResult = 'correct' | 'passed' | 'timeout';

export type GameCategory = 'movies' | 'actors' | 'mixed';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type Deck = {
  id: string;
  slug: string;
  title: string;
  description: string;
  artwork: string;
  category: string;
  language: "en" | "te";
  access: "free" | "premium";
  cardCount: number;
  tags: string[];
};

export type GameCard = {
  id: string;
  deckId?: string;
  type: 'movie' | 'actor' | 'actress' | 'character';
  title: string;
  subtitle?: string;
  image?: string;
  metadata?: Record<string, unknown>;
};

export type Player = {
  id: string;
  name: string;
  score: number;
  turnsPlayed: number;
};

export type Turn = {
  turnNumber: number;
  playerId: string; // current guesser
  cardId: string;
  result?: TurnResult;
  startedAt?: number;
  completedAt?: number;
};

export type GameSettings = {
  mode: GameMode;
  category: GameCategory;
  difficulty: Difficulty;
  timePerTurn: number; // in seconds
  roundsPerPlayer: number;
};

export type GameState = 
  | 'SETUP'
  | 'LOADING'
  | 'READY'
  | 'PLAYING'
  | 'TURN_COMPLETE'
  | 'PASS_PHONE'
  | 'GAME_COMPLETE';
