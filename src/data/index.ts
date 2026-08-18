import movies from './movies.json';
import actors from './actors.json';
import type { GameCard } from '../types';

export const getMovies = (): GameCard[] => movies as GameCard[];
export const getActors = (): GameCard[] => actors as GameCard[];

export const getAllCards = (): GameCard[] => [...getMovies(), ...getActors()];
