'use client';

import Image from 'next/image';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useGameStore } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, ThumbsUp, SkipForward, type LucideIcon } from 'lucide-react';

const CATEGORY_CONFIG = {
  fun:      { label: 'Diversión',    emoji: '🎉', from: '#22c55e', to: '#15803d', glow: 'rgba(34,197,94,0.35)',   bg: 'rgba(34,197,94,0.1)',   border: 'rgba(34,197,94,0.25)',   text: '#4ade80' },
  pro:      { label: 'Conocimiento', emoji: '💼', from: '#3b82f6', to: '#1d4ed8', glow: 'rgba(59,130,246,0.35)',  bg: 'rgba(59,130,246,0.1)',  border: 'rgba(59,130,246,0.25)',  text: '#60a5fa' },
  creative: { label: 'Creatividad',  emoji: '🎨', from: '#f59e0b', to: '#d97706', glow: 'rgba(245,158,11,0.35)',  bg: 'rgba(245,158,11,0.1)',  border: 'rgba(245,158,11,0.25)',  text: '#fcd34d' },
  surprise: { label: 'Sorpresa',     emoji: '🎁', from: '#ec4899', to: '#be185d', glow: 'rgba(236,72,153,0.35)',  bg: 'rgba(236,72,153,0.1)',  border: 'rgba(236,72,153,0.25)',  text: '#f9a8d4' },
};

interface PointOption {
  pts: number;
  Icon: LucideIcon;
  label: string;
  sublabel: string;
  from: string;
  to: string;
  glow: string;
}

const POINT_OPTIONS: PointOption[] = [
  { pts: 5, Icon: Trophy,      label: '¡Brillante!', sublabel: '5 pts', from: '#f59e0b', to: '#b45309', glow: 'rgba(245,158,11,0.5)'  },
  { pts: 3, Icon: Star,        label: '¡Muy bien!',  sublabel: '3 pts', from: '#22c55e', to: '#15803d', glow: 'rgba(34,197,94,0.45)'  },
  { pts: 1, Icon: ThumbsUp,    label: 'Lo hizo',     sublabel: '1 pt',  from: '#3b82f6', to: '#1d4ed8', glow: 'rgba(59,130,246,0.45)' },
  { pts: 0, Icon: SkipForward, label: 'Pasó',        sublabel: '0 pts', from: '#374151', to: '#1f2937', glow: 'rgba(100,100,100,0.2)' },
];

export function ChallengeModal() {
  const { currentChallenge, currentPlayerId, players, assignPoints } = useGameStore();
  const isOpen = !!currentChallenge;
  const player = players.find((p) => p.id === currentPlayerId);
  const cfg = currentChallenge ? CATEGORY_CONFIG[currentChallenge.type] : null;

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md border-0 bg-transparent shadow-none p-4" showCloseButton={false}>
        <DialogTitle className="sr-only">Reto del turno</DialogTitle>
        <AnimatePresence>
          {isOpen && currentChallenge && cfg && player && (
            <motion.div
              initial={{ scale: 0.75, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.75, opacity: 0, y: -40 }}
              transition={{ type: 'spring', damping: 18, stiffness: 280 }}
              className="rounded-3xl overflow-hidden"
              style={{
                background: 'linear-gradient(160deg, #1a0f3a 0%, #0d0722 100%)',
                border: '1px solid rgba(255,255,255,0.1)',
                boxShadow: `0 0 60px ${cfg.glow}, 0 25px 50px rgba(0,0,0,0.7)`,
              }}
            >
              <div className="h-1.5 w-full" style={{ background: `linear-gradient(90deg, ${cfg.from}, ${cfg.to})` }} />

              <div className="p-7 flex flex-col items-center gap-5">

                {/* Category badge */}
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                  className="flex items-center gap-2 px-5 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-widest"
                  style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.text }}>
                  <span>{cfg.emoji}</span>{cfg.label}
                </motion.div>

                {/* Player */}
                <div className="flex flex-col items-center gap-2">
                  <motion.div
                    initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.15, type: 'spring', bounce: 0.55 }}
                    className="rounded-full overflow-hidden"
                    style={{ width: 72, height: 72, boxShadow: `0 0 32px ${player.color}90`, border: `3px solid ${player.color}` }}
                  >
                    <Image src={player.avatar} alt={player.name} width={72} height={72} className="w-full h-full object-cover" />
                  </motion.div>
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.22 }} className="text-center">
                    <p className="text-white/40 text-xs uppercase tracking-widest font-bold mb-0.5">¡Le toca a…</p>
                    <h2 className="text-2xl font-black text-white">{player.name}</h2>
                  </motion.div>
                </div>

                {/* Challenge text */}
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}
                  className="w-full rounded-2xl p-5 text-center"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <p className="text-white text-lg font-bold leading-relaxed">{currentChallenge.text}</p>
                </motion.div>

                {/* Points */}
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.36 }} className="w-full">
                  <p className="text-center text-xs font-bold uppercase tracking-widest text-white/30 mb-3">
                    ¿Cómo lo califica el grupo?
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {POINT_OPTIONS.map(({ pts, Icon, label, sublabel, from, to, glow }) => (
                      <button
                        key={pts}
                        onClick={() => assignPoints(pts)}
                        className="flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-white text-left
                          hover:scale-105 active:scale-95 transition-all duration-150"
                        style={{ background: `linear-gradient(135deg, ${from}, ${to})`, boxShadow: `0 6px 20px ${glow}` }}
                      >
                        <Icon size={22} className="shrink-0" />
                        <div>
                          <div className="text-sm font-black leading-tight">{label}</div>
                          <div className="text-xs opacity-60">{sublabel}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
