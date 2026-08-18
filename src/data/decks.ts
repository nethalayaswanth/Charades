import type { Deck } from '../types';
import deckData from './decks.json';
import tollywoodImg from '../assets/DeckImages/tollywood_movies.png';

const imageMap: Record<string, string> = {
  '../assets/DeckImages/tollywood_movies.png': tollywoodImg,
};

export const DECKS: Deck[] = (deckData as any[]).map(d => {
  let artwork = d.artwork;
  if (artwork && artwork.startsWith('../assets/')) {
    const resolvedUrl = imageMap[artwork];
    artwork = resolvedUrl ? `url(${resolvedUrl})` : artwork;
  }
  return { ...d, artwork } as Deck;
});
