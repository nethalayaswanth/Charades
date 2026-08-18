import React, { useState, useEffect, useRef } from 'react';
import { Reorder } from 'framer-motion';
import { GripVertical, X, Plus, Users, Check } from 'lucide-react';
import { Button } from './ui/Button';
import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
  DrawerClose,
} from './ui/Drawer';

export type MinimalPlayer = { id: string; name: string };

interface PlayerDrawerProps {
  players: MinimalPlayer[];
  setPlayers: (players: MinimalPlayer[]) => void;
}

export function PlayerDrawer({ players, setPlayers }: PlayerDrawerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingId]);

  const handleAddPlayer = () => {
    const newId = Date.now().toString();
    setPlayers([...players, { id: newId, name: `Player ${players.length + 1}` }]);
    setEditingId(newId);
  };

  const handleRemove = (id: string) => {
    setPlayers(players.filter(p => p.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const handleNameChange = (id: string, newName: string) => {
    setPlayers(players.map(p => p.id === id ? { ...p, name: newName } : p));
  };

  const handleKeyDown = (e: React.KeyboardEvent, id: string) => {
    if (e.key === 'Enter') {
      setEditingId(null);
      // Clean up empty names
      const player = players.find(p => p.id === id);
      if (player && !player.name.trim()) handleRemove(id);
    }
  };

  const handleBlur = (id: string) => {
    setEditingId(null);
    const player = players.find(p => p.id === id);
    if (player && !player.name.trim()) handleRemove(id);
  };

  const [open, setOpen] = useState(false);

  return (
    <Drawer
      open={open}
      onOpenChange={(newOpen, details) => {
        if (newOpen) {
          setOpen(true);
        } else {
          if (details?.reason === 'close-press' || details?.reason === 'trigger-press') {
            setOpen(false);
          }
        }
      }}
    >
      <DrawerTrigger render={<Button variant="secondary" className="w-full justify-between" />}>
        <div className="flex items-center gap-2">
          <Users size={20} className="text-[var(--primary)]" />
          <span>Manage Players ({players.length})</span>
        </div>
        <span className="text-[var(--primary)] font-bold">Edit</span>
      </DrawerTrigger>
      
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Manage Players</DrawerTitle>
        </DrawerHeader>

        <div className="px-6 flex flex-col max-h-[60vh] overflow-hidden">
          <div className="flex-1 overflow-y-auto pr-2 pb-2 scrollbar-hide mt-4">
            <Reorder.Group
              axis="y"
              values={players}
              onReorder={setPlayers}
              className="flex flex-col gap-3"
            >
              {players.map((player) => (
                <Reorder.Item
                  key={player.id}
                  value={player}
                  className="flex items-center justify-between bg-[var(--card)] p-3 rounded-xl border border-[var(--border)] active:cursor-grabbing cursor-grab"
                  whileDrag={{ scale: 1.02, boxShadow: "0 10px 30px rgba(0,0,0,0.5)", borderColor: 'var(--primary)', zIndex: 50 }}
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="text-[var(--muted-foreground)] hover:text-white p-1 shrink-0">
                      <GripVertical size={20} />
                    </div>
                    
                    {editingId === player.id ? (
                      <input
                        ref={inputRef}
                        type="text"
                        value={player.name}
                        onChange={(e) => handleNameChange(player.id, e.target.value)}
                        onBlur={() => handleBlur(player.id)}
                        onKeyDown={(e) => handleKeyDown(e, player.id)}
                        className="flex-1 bg-black/50 text-white px-3 py-1.5 rounded-lg border border-[var(--primary)] focus:outline-none w-full min-w-0"
                      />
                    ) : (
                      <span 
                        className="font-bold text-lg cursor-text flex-1 truncate py-1.5"
                        onClick={() => setEditingId(player.id)}
                        onPointerDown={(e) => e.stopPropagation()} // Prevent dragging when clicking text
                      >
                        {player.name}
                      </span>
                    )}
                  </div>
                  
                  {editingId === player.id ? (
                    <button
                      onClick={() => setEditingId(null)}
                      className="text-[var(--primary)] p-2 rounded-full transition-colors ml-2 shrink-0"
                      onPointerDown={(e) => e.stopPropagation()}
                    >
                      <Check size={20} />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleRemove(player.id)}
                      className="text-[var(--muted-foreground)] hover:text-red-500 p-2 rounded-full transition-colors ml-2 shrink-0"
                      onPointerDown={(e) => e.stopPropagation()}
                    >
                      <X size={20} />
                    </button>
                  )}
                </Reorder.Item>
              ))}
            </Reorder.Group>

            {/* Add Player Item */}
            <button
              onClick={handleAddPlayer}
              className="flex w-full items-center gap-3 bg-[var(--secondary)]/50 hover:bg-[var(--secondary)] p-4 rounded-xl border border-dashed border-[var(--border)] mt-3 transition-colors text-[var(--muted-foreground)] hover:text-white group"
            >
              <div className="p-1 rounded-full bg-[var(--background)] group-hover:bg-[var(--primary)] group-hover:text-black transition-colors shrink-0">
                <Plus size={20} />
              </div>
              <span className="font-bold text-lg">Add Player</span>
            </button>
          </div>
        </div>

        <DrawerFooter>
          <DrawerClose render={<Button className="w-full text-lg h-14" />}>
            Done
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
