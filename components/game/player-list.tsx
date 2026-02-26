'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Pencil } from 'lucide-react';
import { useGameStore } from '@/lib/store';

export function PlayerList() {
  const { players, currentPlayerId, editPlayerName, playedCount } = useGameStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const total = players.length;
  const done = playedCount();

  // Sort: played first (by points desc), then unplayed
  const sorted = [
    ...players.filter((p) => p.played).sort((a, b) => b.points - a.points),
    ...players.filter((p) => !p.played),
  ];

  const startEdit = (p: { id: string; name: string }) => {
    setEditingId(p.id);
    setEditValue(p.name);
  };
  const saveEdit = () => {
    if (editingId && editValue.trim()) editPlayerName(editingId, editValue.trim());
    setEditingId(null);
  };

  return (
    <div className="flex flex-col gap-3 w-full">
      {/* Header + progress */}
      <div className="flex items-center gap-2 mb-1">
        <h2 className="text-sm font-black text-white/60 uppercase tracking-widest shrink-0">Tabla</h2>
        <div className="flex-1 h-px bg-white/10" />
        <span className="text-sm font-black text-white/60 shrink-0">
          {done}/{total}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${(done / total) * 100}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          style={{ background: 'linear-gradient(90deg, #a855f7, #ec4899)' }}
        />
      </div>

      {/* List */}
      <div className="flex flex-col gap-2 mt-1">
        {sorted.map((player) => {
          const isCurrent = player.id === currentPlayerId;
          const isEditing = editingId === player.id;
          return (
            <motion.div key={player.id} layout transition={{ type: 'spring', stiffness: 300, damping: 28 }}>
              <div
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl border transition-all duration-300
                  ${isCurrent ? 'border-white/30' : player.played ? 'border-white/8' : 'border-white/10 hover:border-white/20'}`}
                style={
                  isCurrent
                    ? {
                        background: `linear-gradient(135deg, ${player.color}22, ${player.color}11)`,
                        boxShadow: `0 0 20px ${player.color}33`,
                      }
                    : player.played
                      ? { background: 'rgba(255,255,255,0.03)' }
                      : { background: 'rgba(255,255,255,0.05)' }
                }
              >
                {/* Avatar */}
                <div
                  className="w-8 h-8 rounded-full shrink-0 overflow-hidden border-2"
                  style={{
                    borderColor: player.played ? 'rgba(255,255,255,0.15)' : player.color,
                    boxShadow: player.played ? 'none' : `0 0 8px ${player.color}80`,
                    opacity: player.played ? 0.5 : 1,
                  }}
                >
                  <Image
                    src={player.avatar}
                    alt={player.name}
                    width={32}
                    height={32}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Name */}
                <div className="flex-1 min-w-0">
                  {isEditing ? (
                    <input
                      autoFocus
                      className="bg-transparent border-b border-white/40 text-white font-bold text-sm w-full outline-none pb-0.5"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onBlur={saveEdit}
                      onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
                      maxLength={12}
                    />
                  ) : (
                    <button
                      className={`text-left font-bold text-sm truncate block w-full transition-colors hover:opacity-70
                        ${isCurrent ? 'text-white' : player.played ? 'text-white/40 line-through' : 'text-white/80'}`}
                      onClick={() => startEdit(player)}
                      title="Toca para editar"
                    >
                      {player.name}
                    </button>
                  )}
                </div>

                {/* Points or pending */}
                {player.played ? (
                  <div
                    className={`shrink-0 min-w-10 text-center px-2.5 py-1 rounded-full text-sm font-black
                    ${player.points >= 3 ? 'bg-yellow-400/20 text-yellow-400' : 'bg-white/8 text-white/50'}`}
                  >
                    {player.points} pt{player.points !== 1 ? 's' : ''}
                  </div>
                ) : (
                  <div className="shrink-0 w-7 h-7 rounded-full border-2 border-dashed border-white/20" />
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      <p className="text-white/25 text-xs text-center mt-1 flex items-center justify-center gap-1.5">
        <Pencil size={11} /> Toca un nombre para editarlo
      </p>
    </div>
  );
}
