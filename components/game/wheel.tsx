'use client';

import { useEffect, useRef } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { Loader2, Target, PartyPopper } from 'lucide-react';
import { useGameStore } from '@/lib/store';

const SIZE = 480;
const CX = SIZE / 2;
const CY = SIZE / 2;
const R = 210;

const r6 = (n: number) => Math.round(n * 1e6) / 1e6;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: r6(cx + r * Math.cos(rad)), y: r6(cy + r * Math.sin(rad)) };
}

function describeArc(startAngle: number, endAngle: number) {
  const s = polarToCartesian(CX, CY, R, endAngle);
  const e = polarToCartesian(CX, CY, R, startAngle);
  const large = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${CX},${CY} L ${s.x},${s.y} A ${R},${R} 0 ${large} 0 ${e.x},${e.y} Z`;
}

function getTextRotation(midAngle: number): number {
  const mid = midAngle % 360;
  if (mid > 90 && mid <= 270) return mid - 180;
  if (mid > 270) return mid - 360;
  return mid;
}

export function Wheel() {
  const { spinning, pendingPlayerIndex, players, spinWheel, unplayedPlayers } = useGameStore();
  const controls = useAnimation();
  const pointerControls = useAnimation();
  const rotationRef = useRef(0);
  const wasSpinning = useRef(false);

  const segmentAngle = 360 / players.length;
  const remaining = unplayedPlayers().length;
  const canSpin = !spinning && remaining > 0;

  // Pointer bounces fast while spinning; does a dramatic landing bounce on stop
  useEffect(() => {
    if (spinning) {
      wasSpinning.current = true;
      pointerControls.start({
        y: [0, -9, 0],
        transition: { duration: 0.12, repeat: Infinity, ease: 'easeInOut' },
      });
    } else if (wasSpinning.current) {
      wasSpinning.current = false;
      pointerControls.start({
        y: [0, -16, 5, -8, 2, 0],
        transition: { duration: 0.6, ease: 'easeOut' },
      });
    }
  }, [spinning, pointerControls]);

  useEffect(() => {
    if (spinning && pendingPlayerIndex !== null) {
      const midAngle = pendingPlayerIndex * segmentAngle + segmentAngle / 2;
      const targetEffective = (360 - midAngle + 360) % 360;
      const currentEffective = rotationRef.current % 360;
      let delta = (targetEffective - currentEffective + 360) % 360;
      if (delta < 36) delta += 360;
      // 9 full rotations: fast burst, then creeps to a stop at the end
      const targetRotation = rotationRef.current + 9 * 360 + delta;
      rotationRef.current = targetRotation;
      controls.start({
        rotate: targetRotation,
        transition: {
          duration: 6,
          ease: [0.08, 0.9, 0.08, 1.0], // slams fast, almost stalls at the end
        },
      });
    }
  }, [spinning, pendingPlayerIndex, controls, segmentAngle]);

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="relative flex flex-col items-center">

        {/* Pointer — bounces while spinning */}
        <motion.div animate={pointerControls} className="relative z-20 -mb-1.5">
          <svg width="36" height="28" viewBox="0 0 36 28">
            <defs>
              <filter id="ptr-glow">
                <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
                <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>
            <polygon points="18,28 0,0 36,0" fill="white" filter="url(#ptr-glow)" />
          </svg>
        </motion.div>

        {/* Wheel */}
        <motion.div animate={controls} initial={{ rotate: 0 }} style={{ width: SIZE, height: SIZE }}>
          <svg
            width={SIZE}
            height={SIZE}
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            style={{ filter: 'drop-shadow(0 0 24px rgba(150, 100, 255, 0.5))' }}
          >
            <defs>
              <filter id="text-drop" x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow dx="0" dy="1" stdDeviation="2.5" floodColor="black" floodOpacity="0.9" />
              </filter>
              <radialGradient id="hub-grad" cx="50%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#4a2080" />
                <stop offset="100%" stopColor="#1a0a40" />
              </radialGradient>
              <pattern id="played-pattern" patternUnits="userSpaceOnUse" width="10" height="10" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="10" stroke="rgba(0,0,0,0.25)" strokeWidth="6" />
              </pattern>
            </defs>

            {/* Outer glow ring — pulses while spinning */}
            <motion.circle
              cx={CX} cy={CY} r={R + 14}
              fill="none"
              strokeWidth="22"
              animate={spinning ? {
                stroke: [
                  'rgba(160,100,255,0.35)',
                  'rgba(220,130,255,0.65)',
                  'rgba(160,100,255,0.35)',
                ],
              } : { stroke: 'rgba(160,100,255,0.3)' }}
              transition={{ duration: 0.7, repeat: Infinity, ease: 'easeInOut' }}
            />

            {/* Segments */}
            {players.map((player, i) => {
              const startAngle = i * segmentAngle;
              const endAngle = (i + 1) * segmentAngle;
              const midAngle = startAngle + segmentAngle / 2;
              const textRad = R * 0.63;
              const tAngle = (midAngle - 90) * (Math.PI / 180);
              const tx = r6(CX + textRad * Math.cos(tAngle));
              const ty = r6(CY + textRad * Math.sin(tAngle));
              const textRot = getTextRotation(midAngle);
              const isPlayed = player.played;
              const checkRad = R * 0.82;
              const cx2 = r6(CX + checkRad * Math.cos(tAngle));
              const cy2 = r6(CY + checkRad * Math.sin(tAngle));

              return (
                <g key={player.id}>
                  <path
                    d={describeArc(startAngle, endAngle)}
                    fill={isPlayed ? '#1a1a2e' : player.color}
                    stroke="rgba(0,0,0,0.3)"
                    strokeWidth="2"
                    opacity={isPlayed ? 0.7 : 1}
                  />
                  {isPlayed && (
                    <path d={describeArc(startAngle, endAngle)} fill="url(#played-pattern)" opacity="0.4" />
                  )}
                  <text
                    x={tx} y={ty}
                    textAnchor="middle" dominantBaseline="middle"
                    fill={isPlayed ? 'rgba(255,255,255,0.35)' : 'white'}
                    fontSize="13" fontWeight="800"
                    fontFamily="'Nunito', system-ui, sans-serif"
                    letterSpacing="0.5"
                    filter="url(#text-drop)"
                    transform={`rotate(${textRot}, ${tx}, ${ty})`}
                  >
                    {player.name.length > 8 ? player.name.slice(0, 7) + '…' : player.name}
                  </text>
                  {isPlayed && (
                    <text x={cx2} y={cy2} textAnchor="middle" dominantBaseline="middle"
                      fill="rgba(255,255,255,0.5)" fontSize="14" fontWeight="900"
                      transform={`rotate(${textRot}, ${cx2}, ${cy2})`}>
                      ✓
                    </text>
                  )}
                </g>
              );
            })}

            {/* Dividers */}
            {players.map((_, i) => {
              const angle = i * segmentAngle;
              const inner = polarToCartesian(CX, CY, 38, angle);
              const outer = polarToCartesian(CX, CY, R, angle);
              return <line key={i} x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} stroke="rgba(0,0,0,0.3)" strokeWidth="2" />;
            })}

            <circle cx={CX} cy={CY} r={R} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="3" />

            {players.map((_, i) => {
              const dot = polarToCartesian(CX, CY, R + 5, i * segmentAngle);
              return <circle key={i} cx={dot.x} cy={dot.y} r="5" fill="white" opacity="0.85" />;
            })}

            {/* Hub */}
            <circle cx={CX} cy={CY} r={42} fill="url(#hub-grad)" />
            <circle cx={CX} cy={CY} r={38} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
            <text x={CX} y={CY} textAnchor="middle" dominantBaseline="middle" fontSize="22" fill="white" opacity="0.9">🎡</text>
          </svg>
        </motion.div>
      </div>

      {/* Spin button */}
      <div className="flex flex-col items-center gap-2">
        <button
          disabled={!canSpin}
          onClick={spinWheel}
          className={`w-56 h-16 rounded-2xl text-xl font-black uppercase tracking-widest text-white
            flex items-center justify-center gap-2.5
            transition-all duration-200
            ${!canSpin ? 'opacity-50 cursor-not-allowed bg-white/10 border border-white/20' : 'hover:scale-105 active:scale-95'}`}
          style={canSpin ? {
            background: 'linear-gradient(135deg, #e91e8c, #9c27b0, #3f51b5)',
            boxShadow: '0 8px 32px rgba(180, 80, 220, 0.5)',
          } : {}}
        >
          {spinning ? (
            <><Loader2 size={18} className="animate-spin" /> Girando…</>
          ) : remaining === 0 ? (
            <><PartyPopper size={18} /> ¡Todos jugaron!</>
          ) : (
            <><Target size={18} /> ¡Girar! ({remaining})</>
          )}
        </button>
      </div>
    </div>
  );
}
