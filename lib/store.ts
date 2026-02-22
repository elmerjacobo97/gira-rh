import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type ChallengeType = 'fun' | 'pro' | 'creative' | 'surprise';

export const PLAYER_COLORS = [
  '#FF6B6B',
  '#4FC3F7',
  '#81C784',
  '#FFD54F',
  '#CE93D8',
  '#FF8A65',
  '#4DB6AC',
  '#F48FB1',
  '#AED581',
  '#E879F9',
];

export interface Player {
  id: string;
  name: string;
  color: string;
  points: number;
  played: boolean;
}

export interface Challenge {
  id: string;
  text: string;
  type: ChallengeType;
  used: boolean;
}

export interface GameState {
  players: Player[];
  challenges: Challenge[];
  currentPlayerId: string | null;
  pendingPlayerIndex: number | null;
  currentChallenge: Challenge | null;
  spinning: boolean;
  prize: string;
  spinWheel: () => void;
  assignPoints: (points: number) => void;
  // Preserva nombres; solo resetea puntos, retos y estado de turno
  resetGame: () => void;
  editPlayerName: (id: string, name: string) => void;
  setPrize: (prize: string) => void;
  getWinners: () => Player[];
  playedCount: () => number;
  unplayedPlayers: () => Player[];
}

const BASE_PLAYERS = [
  { id: 'p1', name: 'Elmer', color: PLAYER_COLORS[0] },
  { id: 'p2', name: 'Ehúd', color: PLAYER_COLORS[1] },
  { id: 'p3', name: 'Esdras', color: PLAYER_COLORS[2] },
  { id: 'p4', name: 'Abdiel', color: PLAYER_COLORS[3] },
  { id: 'p5', name: 'Joss', color: PLAYER_COLORS[4] },
  { id: 'p6', name: 'Jess', color: PLAYER_COLORS[5] },
  { id: 'p7', name: 'Lu', color: PLAYER_COLORS[6] },
  { id: 'p8', name: 'Harum', color: PLAYER_COLORS[7] },
  { id: 'p9', name: 'Lalito', color: PLAYER_COLORS[8] },
  { id: 'p10', name: 'Esmir', color: PLAYER_COLORS[9] },
];

const INITIAL_PLAYERS: Player[] = BASE_PLAYERS.map((p) => ({ ...p, points: 0, played: false }));

// Pool grande de retos — 100% aptos para reuniones remotas
const INITIAL_CHALLENGES: Challenge[] = [
  { id: 'f1', text: 'Imita a un famoso durante 20 segundos. El equipo adivina quién es.', type: 'fun', used: false },
  { id: 'f2', text: 'Cuenta el chiste más malo que sepas, sin reírte mientras lo dices.', type: 'fun', used: false },
  { id: 'f3', text: 'Baila 15 segundos frente a la cámara al ritmo que el equipo elija.', type: 'fun', used: false },
  { id: 'f4', text: 'Muestra la foto más graciosa de tu galería y explica el contexto.', type: 'fun', used: false },
  {
    id: 'f5',
    text: 'Lee el último mensaje que enviaste en el chat del equipo con voz de presentador de noticias.',
    type: 'fun',
    used: false,
  },
  { id: 'f6', text: 'Canta el coro de tu canción favorita. Sin vergüenza.', type: 'fun', used: false },
  { id: 'f7', text: 'Haz una mímica de una película o serie sin hablar. El equipo adivina.', type: 'fun', used: false },
  {
    id: 'f8',
    text: 'Actúa como si fuera tu primer día de trabajo y te están presentando a todos.',
    type: 'fun',
    used: false,
  },
  {
    id: 'f9',
    text: 'Describe tu semana usando solo 5 emojis (dilos en voz alta, uno por uno).',
    type: 'fun',
    used: false,
  },
  { id: 'p1', text: 'Menciona 3 valores de la empresa y da un ejemplo real de cada uno.', type: 'pro', used: false },
  {
    id: 'p2',
    text: '¿Qué es lo más complicado de tu rol que nadie ve desde afuera? Cuéntanos en 30 segundos.',
    type: 'pro',
    used: false,
  },
  { id: 'p3', text: '¿Cuál fue el logro más importante del equipo en los últimos 3 meses?', type: 'pro', used: false },
  {
    id: 'p4',
    text: 'Explica la misión de la empresa con tus propias palabras en máximo 30 segundos.',
    type: 'pro',
    used: false,
  },
  { id: 'p5', text: 'Nombra 2 proyectos activos del equipo y en qué etapa están.', type: 'pro', used: false },
  {
    id: 'c1',
    text: 'Improvisa un poema de 4 líneas sobre el trabajo remoto. ¡30 segundos!',
    type: 'creative',
    used: false,
  },
  { id: 'c2', text: 'Crea un eslogan para el equipo de RH en este momento.', type: 'creative', used: false },
  {
    id: 'c3',
    text: 'Describe tu trabajo como si se lo explicaras a un niño de 5 años.',
    type: 'creative',
    used: false,
  },
  {
    id: 'c4',
    text: 'Inventa un nuevo beneficio que la empresa debería ofrecer a todos.',
    type: 'creative',
    used: false,
  },
  {
    id: 'c5',
    text: 'Escribe mentalmente un tweet de 280 caracteres sobre tu semana y léelo en voz alta.',
    type: 'creative',
    used: false,
  },
  {
    id: 'c6',
    text: 'Inventa el nombre y slogan de una startup basada en tu trabajo actual.',
    type: 'creative',
    used: false,
  },
  {
    id: 's1',
    text: 'Muestra algo de tu espacio de trabajo que te represente y explica por qué.',
    type: 'surprise',
    used: false,
  },
  {
    id: 's2',
    text: 'Levántate, haz una pose épica frente a la cámara y aguanta 10 segundos sin reírte.',
    type: 'surprise',
    used: false,
  },
  {
    id: 's3',
    text: 'Regala un halago genuino y específico a alguien del equipo. Dilo en voz alta.',
    type: 'surprise',
    used: false,
  },
  {
    id: 's4',
    text: 'Comparte algo que aprendiste fuera del trabajo esta semana (cualquier cosa).',
    type: 'surprise',
    used: false,
  },
  {
    id: 's5',
    text: '¡Turno salvaje! El grupo vota en el chat qué harás: 🎤 cantas 10 seg · 💪 pose épica 10 seg · 🤦 confiesas tu mayor metida de pata laboral. Lo que gane, lo haces.',
    type: 'surprise',
    used: false,
  },
];

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      players: INITIAL_PLAYERS,
      challenges: INITIAL_CHALLENGES,
      currentPlayerId: null,
      pendingPlayerIndex: null,
      currentChallenge: null,
      spinning: false,
      prize: '10 puntos de Slack',

      spinWheel: () => {
        const { challenges, players } = get();
        const available = challenges.filter((c) => !c.used);
        if (available.length === 0) return;

        const unplayed = players.filter((p) => !p.played);
        const pool = unplayed.length > 0 ? unplayed : players;
        const picked = pool[Math.floor(Math.random() * pool.length)];
        const playerIndex = players.findIndex((p) => p.id === picked.id);
        const challenge = available[Math.floor(Math.random() * available.length)];

        set({ spinning: true, currentChallenge: null, currentPlayerId: null, pendingPlayerIndex: playerIndex });

        setTimeout(() => {
          set((state) => ({
            spinning: false,
            currentPlayerId: picked.id,
            pendingPlayerIndex: null,
            currentChallenge: challenge,
            challenges: state.challenges.map((c) => (c.id === challenge.id ? { ...c, used: true } : c)),
          }));
        }, 6200);
      },

      assignPoints: (points) =>
        set((state) => {
          if (!state.currentPlayerId) return state;
          return {
            players: state.players.map((p) =>
              p.id === state.currentPlayerId ? { ...p, points: p.points + points, played: true } : p
            ),
            currentChallenge: null,
            currentPlayerId: null,
          };
        }),

      editPlayerName: (id, name) =>
        set((state) => ({ players: state.players.map((p) => (p.id === id ? { ...p, name } : p)) })),

      setPrize: (prize) => set({ prize }),

      // Los nombres se preservan entre rondas — solo resetea puntos y retos
      resetGame: () =>
        set((state) => ({
          players: state.players.map((p) => ({ ...p, points: 0, played: false })),
          challenges: INITIAL_CHALLENGES.map((c) => ({ ...c, used: false })),
          currentPlayerId: null,
          pendingPlayerIndex: null,
          currentChallenge: null,
          spinning: false,
        })),

      getWinners: () => {
        const { players } = get();
        if (!players.every((p) => p.played)) return [];
        const max = Math.max(...players.map((p) => p.points));
        if (max === 0) return [];
        return players.filter((p) => p.points === max);
      },

      playedCount: () => get().players.filter((p) => p.played).length,
      unplayedPlayers: () => get().players.filter((p) => !p.played),
    }),
    {
      name: 'gira-rh-v1', // clave en localStorage
      storage: createJSONStorage(() => localStorage),
      // skipHydration: el cliente arranca con estado inicial (igual que el servidor)
      // y rehydrata desde localStorage solo después del primer render, evitando mismatch.
      skipHydration: true,
      // Solo persistir el estado relevante del juego
      // spinning y pendingPlayerIndex son transitorios — siempre arrancan en false/null
      partialize: (state) => ({
        players: state.players,
        challenges: state.challenges,
        currentChallenge: state.currentChallenge,
        currentPlayerId: state.currentPlayerId,
        prize: state.prize,
      }),
    }
  )
);
