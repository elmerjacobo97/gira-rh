# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server (localhost:3000)
npm run build    # Build for production
npm run start    # Run production server
npm run lint     # Run ESLint
```

No test framework is configured. Use `bun` or `npm` interchangeably (bun.lock is present).

## Architecture

**Gira RH** is a team challenge wheel game for remote meetings — a Spanish-language spinning wheel that assigns challenges to players and tracks scores.

### Tech Stack
- **Next.js 15** (App Router) + React 19 + TypeScript
- **Zustand 5** for global state with localStorage persistence (`gira-rh-v1`)
- **Framer Motion** for animations (wheel spin, modal entrance, pointer bounce)
- **Tailwind CSS 4** for styling
- **shadcn/ui** (New York style) for base UI primitives in `components/ui/`

### State (`lib/store.ts`)
The entire game state lives in a single Zustand store with `persist` middleware. Key state:
- `players[]` — 10 hardcoded players with id, name, color, points, and `played` flag
- `challenges[]` — 28 challenges across 4 categories (Fun, Pro, Creative, Surprise) with `used` flag
- `spinning` — excluded from persistence (not partialised)
- `prize` — customizable prize text, persisted

Key actions: `spinWheel()` picks a random unplayed player + unused challenge; `assignPoints(points)` marks the player played and the challenge used; `resetGame()` resets points/challenges while preserving player names.

### Component Structure
- `app/page.tsx` — Main orchestrator: handles the results/tiebreaker overlay, confetti, prize editing, and lays out the wheel + player list
- `components/game/wheel.tsx` — SVG-based spinning wheel (480×480px); reads `currentPlayerId` to compute rotation angle
- `components/game/player-list.tsx` — Scoreboard with inline name editing
- `components/game/challenge-modal.tsx` — Modal shown after spin; displays challenge and scoring buttons (5/3/1/0 pts)
- `components/ui/` — shadcn/ui base components (dialog, card, badge)

### Game Flow
1. Click "¡Girar!" → `spinWheel()` selects player + challenge, sets `spinning=true`
2. Wheel animates for ~6 seconds (9 full rotations + offset to land on player)
3. Challenge modal appears; user scores the player (0–5 pts)
4. `assignPoints()` updates state; player list re-sorts by points
5. When all players have played → results screen with confetti and optional tiebreaker animation
6. "Nueva ronda" → `resetGame()` preserves names, resets everything else

### Styling Conventions
- Dark background `#07041a` with purple/pink gradient orbs
- Category badge colors: green (Fun), blue (Pro), amber (Creative), pink (Surprise)
- Player colors are fixed hex values defined in the store
- Responsive breakpoints: `lg:flex-row` splits wheel and player list side by side

### Path Aliases
`@/*` resolves to the repository root (configured in `tsconfig.json`).
