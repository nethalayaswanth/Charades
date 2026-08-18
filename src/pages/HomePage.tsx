import React, { useState } from 'react';
import { Settings, HelpCircle, Moon, Sun, Grid2X2, Grid3X3 } from 'lucide-react';
import { DECKS } from '../data/decks';
import { Button } from '../components/ui/Button';
import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '../components/ui/Drawer';
import { HowToPlayCarousel } from '../components/HowToPlayCarousel';
import { useTheme } from '../hooks/useTheme';

// Extracted Components
import { FlightProvider } from '../components/flight/FlightProvider';
import { CategoryChips } from '../components/home/CategoryChips';
import { DeckCard } from '../components/home/DeckCard';
import { PlayDecksFab } from '../components/home/PlayDecksFab';
import { MultiDeckSetupModal } from '../components/home/MultiDeckSetupModal';
import { AnimatePresence } from 'framer-motion';

export function HomePage() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedDecks, setSelectedDecks] = useState<string[]>([]);
  const [arrivedDecks, setArrivedDecks] = useState<string[]>([]);
  const [columns, setColumns] = useState<2 | 3>(2);
  const [showMultiSetup, setShowMultiSetup] = useState(false);
  
  const { theme, toggleTheme } = useTheme();

  const filteredDecks = activeCategory === 'All'
    ? DECKS
    : DECKS.filter(d => d.category.toLowerCase().includes(activeCategory.toLowerCase()) || d.tags.includes(activeCategory.toLowerCase()));

  return (
    <FlightProvider>
      <div className="flex flex-col min-h-screen bg-[var(--background)] pb-10">
        <header className="flex items-start justify-end p-6 pb-4">
          {/* <h1 className="text-2xl font-bold text-[var(--foreground)] tracking-tight">Charades</h1> */}
          <div className="flex items-center gap-3">
            <Drawer>
              <DrawerTrigger render={<Button variant="secondary" size="icon" className="h-10 w-10 rounded-full bg-[var(--card)] shadow-sm hover:bg-[var(--secondary)]" />}>
                <HelpCircle size={16} className="text-[var(--foreground)]" />
                <span className="sr-only">How to Play</span>
              </DrawerTrigger>
              <DrawerContent>
                <HowToPlayCarousel />
              </DrawerContent>
            </Drawer>

            <Drawer>
              <DrawerTrigger render={<Button variant="secondary" size="icon" className="h-10 w-10 rounded-full bg-[var(--card)] shadow-sm hover:bg-[var(--secondary)]" />}>
                <Settings size={16} className="text-[var(--foreground)]" />
                <span className="sr-only">Settings</span>
              </DrawerTrigger>
              <DrawerContent>
                <DrawerHeader>
                  <DrawerTitle>Settings</DrawerTitle>
                </DrawerHeader>
                <div className="px-4 py-2 flex flex-col gap-2">
                  <Button variant="ghost" className="justify-start text-lg">Change Language</Button>
                  
                  <div className="flex items-center justify-between px-4 py-2 text-lg font-bold text-[var(--foreground)] hover:bg-[var(--secondary)] rounded-xl transition-colors cursor-pointer" onClick={toggleTheme}>
                    <span>Theme</span>
                    <div className="flex items-center gap-2">
                      {theme === 'dark' ? <Moon size={20} className="text-[var(--primary)]" /> : <Sun size={20} className="text-[var(--primary)]" />}
                    </div>
                  </div>

                  <Button variant="ghost" className="justify-start text-lg">Support</Button>
                </div>
              </DrawerContent>
            </Drawer>
          </div>
        </header>

        {/* <CategoryChips activeCategory={activeCategory} onSelect={setActiveCategory} /> */}

        <div className="px-6 flex-1">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-[18px] font-semibold">Choose Decks</h2>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 rounded-full hover:bg-[var(--secondary)] text-[var(--foreground)]" 
              onClick={() => setColumns(c => c === 2 ? 3 : 2)}
            >
              {columns === 2 ? <Grid3X3 size={18} /> : <Grid2X2 size={18} />}
            </Button>
          </div>

          <div className={`grid gap-3 sm:gap-4 ${columns === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
            {filteredDecks.length > 0 ? filteredDecks.map(deck => (
              <DeckCard 
                key={deck.id}
                deck={deck}
                isSelected={selectedDecks.includes(deck.id)}
                onSelect={() => setSelectedDecks(prev => [...prev, deck.id])}
                onDeselect={() => {
                  setSelectedDecks(prev => prev.filter(id => id !== deck.id));
                  setArrivedDecks(prev => prev.filter(id => id !== deck.id));
                }}
                onArrived={() => setArrivedDecks(prev => prev.includes(deck.id) ? prev : [...prev, deck.id])}
              />
            )) : (
              <div className="col-span-2 sm:col-span-3 text-center py-10 text-[var(--muted-foreground)]">
                No decks found for this category.
              </div>
            )}
          </div>
        </div>

        <AnimatePresence>
          {showMultiSetup ? (
            <MultiDeckSetupModal 
              key="modal"
              selectedDecks={selectedDecks} 
              onClose={() => setShowMultiSetup(false)} 
            />
          ) : (
            <PlayDecksFab 
              key="fab"
              selectedDecks={selectedDecks} 
              arrivedDecks={arrivedDecks} 
              onClick={() => setShowMultiSetup(true)}
            />
          )}
        </AnimatePresence>
      </div>
    </FlightProvider>
  );
}
