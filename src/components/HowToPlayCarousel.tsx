import React, { useState } from 'react';
import { Layers, Users, Smartphone, Timer } from 'lucide-react';
import { Button } from './ui/Button';
import { DrawerHeader, DrawerTitle, DrawerFooter, DrawerClose } from './ui/Drawer';

const SLIDES = [
  {
    title: 'Select a Deck',
    description: 'Choose a deck to play from a variety of themed options.',
    icon: <Layers size={80} className="text-[var(--primary)]" />,
  },
  {
    title: 'Hold & Guess',
    description: 'Place your phone on your forehead so friends can see the word. They\'ll act or give hints to help you guess.',
    icon: (
      <div className="flex items-center justify-center gap-4">
        <Smartphone size={60} className="text-green-500" />
        <Users size={80} className="text-blue-500" />
      </div>
    ),
  },
  {
    title: 'Tilt to Answer',
    description: 'Tilt down to mark as correct and move to the next word. Tilt up to pass.',
    icon: (
      <div className="flex flex-col gap-4 items-center w-full max-w-[200px]">
        <div className="bg-red-500 text-white w-full py-3 rounded-lg text-center font-bold text-lg transform -skew-x-6">SKIP (Tilt Up)</div>
        <div className="bg-green-500 text-white w-full py-3 rounded-lg text-center font-bold text-lg transform skew-x-6">CORRECT (Tilt Down)</div>
      </div>
    ),
  },
  {
    title: 'Be quick!',
    description: 'Adjust round duration in Settings. Guess as many as you can before time runs out! 🎉',
    icon: <Timer size={80} className="text-amber-500" />,
  },
];

export function HowToPlayCarousel() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const isLast = currentSlide === SLIDES.length - 1;

  const handleNext = () => {
    if (!isLast) setCurrentSlide(prev => prev + 1);
  };

  return (
    <>
      <DrawerHeader className="border-b border-[var(--border)]/50 pb-4">
        <DrawerTitle className="text-center text-2xl">{SLIDES[currentSlide].title}</DrawerTitle>
      </DrawerHeader>
      
      <div className="p-6 flex flex-col items-center justify-center min-h-[320px] text-center">
        <p className="text-[17px] text-[var(--muted-foreground)] mb-10 min-h-[60px]">
          {SLIDES[currentSlide].description}
        </p>
        
        <div className="flex-1 flex items-center justify-center w-full mb-10">
          {SLIDES[currentSlide].icon}
        </div>

        <div className="flex gap-2 justify-center mt-auto">
          {SLIDES.map((_, idx) => (
            <div 
              key={idx} 
              className={`h-2.5 rounded-full transition-all ${
                idx === currentSlide ? 'w-8 bg-[var(--primary)]' : 'w-2.5 bg-[var(--muted)]'
              }`} 
            />
          ))}
        </div>
      </div>

      <DrawerFooter className="pt-2 pb-8">
        {isLast ? (
          <DrawerClose render={<Button className="w-full text-lg h-14" />}>
            Close
          </DrawerClose>
        ) : (
          <Button className="w-full text-lg h-14" onClick={handleNext}>
            Next
          </Button>
        )}
      </DrawerFooter>
    </>
  );
}
