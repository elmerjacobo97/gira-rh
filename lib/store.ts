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
  '#FFA726',
];

export interface Player {
  id: string;
  name: string;
  color: string;
  avatar: string;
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
  { id: 'p1',  name: 'Elmer',   color: PLAYER_COLORS[0],  avatar: '/avatars/elmer.png'   },
  { id: 'p2',  name: 'Ehúd',    color: PLAYER_COLORS[1],  avatar: '/avatars/ehud.png'    },
  { id: 'p3',  name: 'Esdras',  color: PLAYER_COLORS[2],  avatar: '/avatars/esdras.png'  },
  { id: 'p4',  name: 'Abdiel',  color: PLAYER_COLORS[3],  avatar: '/avatars/abdiel.png'  },
  { id: 'p5',  name: 'Joss',    color: PLAYER_COLORS[4],  avatar: '/avatars/joss.png'    },
  { id: 'p6',  name: 'Jess',    color: PLAYER_COLORS[5],  avatar: '/avatars/jess.png'    },
  { id: 'p7',  name: 'Lu',      color: PLAYER_COLORS[6],  avatar: '/avatars/lu.png'      },
  { id: 'p8',  name: 'Harum',   color: PLAYER_COLORS[7],  avatar: '/avatars/harum.png'   },
  { id: 'p9',  name: 'Lalito',  color: PLAYER_COLORS[8],  avatar: '/avatars/lao.png'     },
  { id: 'p10', name: 'Esmir',   color: PLAYER_COLORS[9],  avatar: '/avatars/esmir.png'   },
  { id: 'p11', name: 'Xiomara', color: PLAYER_COLORS[10], avatar: '/avatars/xime.png'    },
];

const INITIAL_PLAYERS: Player[] = BASE_PLAYERS.map((p) => ({ ...p, points: 0, played: false }));

// Retos para junta semanal — aptos para RH, Diseño y Dev
const INITIAL_CHALLENGES: Challenge[] = [
  // =========================
  // 🎉 FUN (3)
  // =========================
  { id: 'f1', text: 'Imita a un famoso durante 15 segundos. El equipo adivina quién es.', type: 'fun', used: false },
  { id: 'f2', text: 'Escribe en el chat el nombre de una película o serie usando solo emojis. El equipo adivina.', type: 'fun', used: false },
  { id: 'f3', text: 'Cuenta el chiste más malo que sepas, sin reírte mientras lo dices.', type: 'fun', used: false },

  // =========================
  // 💼 PRO (3) – reflexión ligera
  // =========================
  { id: 'p1', text: 'Comparte el logro más interesante de tu semana (además de lo que ya contaste).', type: 'pro', used: false },
  { id: 'p2', text: '¿Qué parte de tu trabajo disfrutas más y por qué?', type: 'pro', used: false },
  { id: 'p3', text: 'Comparte un aprendizaje o consejo que tuvieras esta semana.', type: 'pro', used: false },

  // =========================
  // 🎨 CREATIVE (3)
  // =========================
  { id: 'c1', text: 'Explica tu trabajo como si se lo contaras a un niño de 5 años.', type: 'creative', used: false },
  { id: 'c2', text: 'Crea un eslogan para el equipo en este momento.', type: 'creative', used: false },
  { id: 'c3', text: 'Inventa un beneficio loco que la empresa debería ofrecer.', type: 'creative', used: false },

  // =========================
  // 🎁 SURPRISE (3)
  // =========================
  { id: 's1', text: 'Haz una celebración exagerada de victoria durante 10 segundos.', type: 'surprise', used: false },
  { id: 's2', text: 'Haz un reconocimiento creativo y divertido a alguien del equipo.', type: 'surprise', used: false },
  { id: 's3', text: 'Da un mini discurso motivacional al equipo de máximo 30 segundos.', type: 'surprise', used: false },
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
