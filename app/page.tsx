'use client';

import { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Scale, Gift, RotateCcw, Loader2 } from 'lucide-react';
import { useGameStore } from '@/lib/store';
import type { Player } from '@/lib/store';
import { PlayerList } from '@/components/game/player-list';
import { Wheel } from '@/components/game/wheel';
import { ChallengeModal } from '@/components/game/challenge-modal';

export default function Home() {
  const { players, resetGame, getWinners, playedCount, prize, setPrize } = useGameStore();

  // Rehydrate from localStorage after first render to avoid SSR/client mismatch
  useEffect(() => { useGameStore.persist.rehydrate(); }, []);

  const [showResult, setShowResult] = useState(false);
  const [tiebreakerWinner, setTiebreakerWinner] = useState<Player | null>(null);
  const [isBreaking, setIsBreaking] = useState(false);
  const [editingPrize, setEditingPrize] = useState(false);
  const [prizeInput, setPrizeInput] = useState(prize);
  const prizeRef = useRef<HTMLInputElement>(null);

  const total = players.length;
  const done = playedCount();
  const winners = getWinners();
  const isTie = winners.length > 1;
  const finalWinner = tiebreakerWinner ?? (winners.length === 1 ? winners[0] : null);
  const ranking = [...players].filter((p) => p.played).sort((a, b) => b.points - a.points);

  // Show results when all played
  useEffect(() => {
    if (done === total && total > 0 && !showResult) {
      setTimeout(() => setShowResult(true), 700);
    }
  }, [done, total, showResult]);

  // Confetti when a definitive winner is known
  useEffect(() => {
    if (showResult && finalWinner && !isTie) {
      const end = Date.now() + 5000;
      const rng = (a: number, b: number) => Math.random() * (b - a) + a;
      const burst = () => {
        if (Date.now() > end) return;
        confetti({ particleCount: 60, spread: 360, startVelocity: 28, ticks: 60, zIndex: 100, origin: { x: rng(0.1, 0.4), y: rng(0.1, 0.5) } });
        confetti({ particleCount: 60, spread: 360, startVelocity: 28, ticks: 60, zIndex: 100, origin: { x: rng(0.6, 0.9), y: rng(0.1, 0.5) } });
        setTimeout(burst, 300);
      };
      burst();
    }
  }, [showResult, finalWinner, isTie]);

  const doTiebreaker = () => {
    setIsBreaking(true);
    setTiebreakerWinner(null);
    let count = 0;
    const maxCycles = 20 + Math.floor(Math.random() * 10);
    const cycle = () => {
      const idx = Math.floor(Math.random() * winners.length);
      setTiebreakerWinner(winners[idx]);
      count++;
      if (count < maxCycles) {
        setTimeout(cycle, 80 + count * 8); // slows down gradually
      } else {
        const final = winners[Math.floor(Math.random() * winners.length)];
        setTiebreakerWinner(final);
        setIsBreaking(false);
        // Confetti for tiebreaker winner
        const end = Date.now() + 4000;
        const rng = (a: number, b: number) => Math.random() * (b - a) + a;
        const burst = () => {
          if (Date.now() > end) return;
          confetti({ particleCount: 50, spread: 360, startVelocity: 28, ticks: 60, zIndex: 100, origin: { x: rng(0.2, 0.5), y: rng(0.1, 0.5) } });
          setTimeout(burst, 300);
        };
        burst();
      }
    };
    cycle();
  };

  const savePrize = () => { setPrize(prizeInput.trim() || '10 puntos de Slack'); setEditingPrize(false); };
  useEffect(() => { if (editingPrize) prizeRef.current?.focus(); }, [editingPrize]);

  const handleReset = () => { resetGame(); setShowResult(false); setTiebreakerWinner(null); setIsBreaking(false); };

  return (
    <div className="min-h-screen text-white flex flex-col overflow-hidden relative" style={{ background: '#07041a' }}>

      {/* Ambient orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden>
        <div className="absolute -top-[20%] -left-[10%] w-[55%] h-[55%] rounded-full opacity-40"
          style={{ background: 'radial-gradient(circle, #6b21a8 0%, transparent 70%)', filter: 'blur(80px)' }} />
        <div className="absolute -bottom-[20%] -right-[10%] w-[55%] h-[55%] rounded-full opacity-30"
          style={{ background: 'radial-gradient(circle, #1e40af 0%, transparent 70%)', filter: 'blur(80px)' }} />
        <div className="absolute top-[35%] right-[15%] w-[35%] h-[35%] rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #be185d 0%, transparent 70%)', filter: 'blur(60px)' }} />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen p-5 md:p-8 gap-6">

        {/* Header */}
        <header className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              <span className="bg-clip-text text-transparent"
                style={{ backgroundImage: 'linear-gradient(90deg, #f472b6, #a855f7, #60a5fa)' }}>
                🎡 Ruleta de Retos RH
              </span>
            </h1>
            <p className="text-white/40 text-xs mt-1 font-semibold">
              {done === 0 ? `${total} participantes · ¡Gira para empezar!`
                : done < total ? `${done}/${total} han jugado · Faltan ${total - done} personas`
                : '🎊 ¡Todos participaron!'}
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Editable prize */}
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-yellow-400/20 bg-yellow-400/5">
              <Trophy size={14} className="text-yellow-400 shrink-0" />
              {editingPrize ? (
                <input ref={prizeRef}
                  className="bg-transparent text-yellow-300 font-bold text-sm outline-none w-36 border-b border-yellow-400/40 pb-0.5"
                  value={prizeInput}
                  onChange={(e) => setPrizeInput(e.target.value)}
                  onBlur={savePrize}
                  onKeyDown={(e) => e.key === 'Enter' && savePrize()}
                  maxLength={30}
                />
              ) : (
                <button className="text-yellow-300 font-bold text-sm hover:text-yellow-200 transition-colors"
                  onClick={() => { setPrizeInput(prize); setEditingPrize(true); }}
                  title="Toca para editar el premio">
                  Premio: {prize}
                </button>
              )}
            </div>
            <button onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white/60 border border-white/15
                bg-white/5 hover:bg-white/10 hover:text-white hover:border-white/30 transition-all">
              <RotateCcw size={14} /> Nueva ronda
            </button>
          </div>
        </header>

        {/* Main */}
        <main className="flex-1 flex flex-col lg:flex-row gap-8 items-center justify-center">
          <section className="flex items-center justify-center lg:flex-1"><Wheel /></section>
          <section className="w-full lg:w-72 xl:w-80 shrink-0"><PlayerList /></section>
        </main>
      </div>

      <ChallengeModal />

      {/* Results overlay */}
      <AnimatePresence>
        {showResult && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.80)', backdropFilter: 'blur(14px)' }}
          >
            <motion.div
              initial={{ scale: 0.5, y: 80 }} animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: 'spring', bounce: 0.42 }}
              className="flex flex-col items-center gap-5 text-center w-full max-w-sm p-8 rounded-3xl"
              style={{
                background: 'linear-gradient(160deg, #1a0f3a, #0d0722)',
                border: isTie && !finalWinner
                  ? '1px solid rgba(251,191,36,0.25)'
                  : '1px solid rgba(255,215,0,0.2)',
                boxShadow: '0 0 80px rgba(168,85,247,0.25), 0 30px 60px rgba(0,0,0,0.7)',
              }}
            >

              {/* ── TIE: no tiebreaker done yet ── */}
              {isTie && !tiebreakerWinner && !isBreaking && (
                <>
                  <motion.div animate={{ rotate: [0, -8, 8, 0] }} transition={{ repeat: Infinity, duration: 1.8 }}>
                    <Scale size={64} className="text-amber-400" />
                  </motion.div>
                  <div>
                    <p className="text-amber-400/70 text-xs uppercase tracking-widest font-bold mb-1">¡Empate!</p>
                    <h2 className="text-3xl font-black text-white">
                      {winners.length} personas con {winners[0].points} pts
                    </h2>
                  </div>
                  {/* Tied players */}
                  <div className="flex justify-center gap-3 flex-wrap">
                    {winners.map((w) => (
                      <div key={w.id} className="flex flex-col items-center gap-1.5">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-black text-white"
                          style={{ backgroundColor: w.color, boxShadow: `0 0 20px ${w.color}70` }}>
                          {w.name[0]}
                        </div>
                        <span className="text-white/70 text-xs font-bold">{w.name}</span>
                      </div>
                    ))}
                  </div>
                  <button onClick={doTiebreaker}
                    className="w-full py-4 rounded-2xl text-lg font-black text-white hover:scale-105 active:scale-95 transition-all"
                    style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', boxShadow: '0 8px 28px rgba(245,158,11,0.4)' }}>
                    🎡 ¡Desempate!
                  </button>
                </>
              )}

              {/* ── TIE: tiebreaker spinning ── */}
              {isBreaking && tiebreakerWinner && (
                <>
                  <Loader2 size={48} className="animate-spin text-white/60" />
                  <p className="text-white/50 font-bold uppercase tracking-widest text-sm">Decidiendo…</p>
                  <div className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-black text-white"
                    style={{ backgroundColor: tiebreakerWinner.color, boxShadow: `0 0 30px ${tiebreakerWinner.color}90` }}>
                    {tiebreakerWinner.name[0]}
                  </div>
                  <p className="text-2xl font-black text-white">{tiebreakerWinner.name}</p>
                </>
              )}

              {/* ── WINNER (single or after tiebreaker) ── */}
              {finalWinner && !isBreaking && (
                <>
                  {isTie && (
                    <p className="text-amber-400/60 text-xs uppercase tracking-widest font-bold -mb-2">
                      Ganador del desempate
                    </p>
                  )}
                  <motion.div animate={{ y: [0, -10, 0], rotate: [0, -5, 5, 0] }}
                    transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}>
                    <Trophy size={72} className="text-yellow-400" style={{ filter: 'drop-shadow(0 0 24px rgba(250,204,21,0.6))' }} />
                  </motion.div>
                  <div>
                    <p className="text-yellow-400/60 text-xs uppercase tracking-widest font-bold mb-1">¡Ganador!</p>
                    <h2 className="text-4xl font-black text-white">{finalWinner.name}</h2>
                    <p className="text-yellow-400/80 font-bold mt-1">{finalWinner.points} puntos</p>
                  </div>
                  <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-black text-white"
                    style={{ backgroundColor: finalWinner.color, boxShadow: `0 0 30px ${finalWinner.color}80` }}>
                    {finalWinner.name[0]}
                  </div>
                  {/* Prize */}
                  <div className="w-full rounded-2xl p-4 text-center"
                    style={{ background: 'rgba(234,179,8,0.08)', border: '1px solid rgba(234,179,8,0.2)' }}>
                    <p className="text-white/40 text-xs uppercase tracking-widest font-bold mb-1">Premio</p>
                    <p className="text-yellow-300 font-black text-xl flex items-center justify-center gap-2">
                      <Gift size={18} /> {prize}
                    </p>
                  </div>
                  {/* Mini ranking */}
                  <div className="w-full space-y-1.5">
                    <p className="text-white/25 text-xs uppercase tracking-widest font-bold text-left">Resultados</p>
                    {ranking.map((p, i) => (
                      <div key={p.id} className="flex items-center gap-3 px-3 py-2 rounded-xl"
                        style={{ background: p.id === finalWinner.id ? `${p.color}18` : 'rgba(255,255,255,0.04)' }}>
                        <span className="text-white/30 text-xs w-4 text-right">{i + 1}</span>
                        <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                        <span className={`flex-1 text-sm font-bold text-left ${p.id === finalWinner.id ? 'text-white' : 'text-white/50'}`}>
                          {p.name}
                        </span>
                        <span className={`text-sm font-black ${p.id === finalWinner.id ? 'text-yellow-400' : 'text-white/30'}`}>
                          {p.points} pts
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-3 w-full">
                    <button onClick={handleReset}
                      className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-2xl text-base font-black text-white hover:scale-105 active:scale-95 transition-all"
                      style={{ background: 'linear-gradient(135deg, #ec4899, #a855f7)', boxShadow: '0 8px 32px rgba(168,85,247,0.4)' }}>
                      <RotateCcw size={16} /> ¡Nueva Ronda!
                    </button>
                    <button onClick={() => setShowResult(false)}
                      className="px-5 py-3.5 rounded-2xl text-sm font-bold text-white/50 border border-white/10
                        hover:bg-white/5 hover:text-white/80 transition-all">
                      Ver tabla
                    </button>
                  </div>
                </>
              )}

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
