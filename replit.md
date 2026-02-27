# Triangle Puzzle Duel (因数三角)

## Overview
A two-player competitive triangle puzzle game with Best-of-1 and Best-of-3 modes, plus solo training mode. Players place numbers in a triangle to match target products. The game supports anonymous access without authentication.

## Recent Changes
- 2026-02-27: Added back-button interception (History API pushState) — double-press back to return to menu from any game screen
- 2026-02-27: Optimized DragTrail performance (transform: scale + radial-gradient instead of width/height + boxShadow)
- 2026-02-26: Added fullscreen toggle button to landing page (top-right corner, Fullscreen API)
- 2026-02-26: Redesigned SoloCorrectScreen to compact bottom bar (game board stays visible)
- 2026-02-26: Dark theme for RoundResultScreen (slate-800 background, matching game UI)
- 2026-02-26: Cross-color drag-over highlight (Player 1 shows P2 color, vice versa)
- 2026-02-26: Player 2 accent color changed to #10b981 (emerald green)
- 2026-02-26: Fixed submit button unresponsive in two-player mode (added onTouchEnd handler to bypass blocked click synthesis)
- 2026-02-26: Changed solo game accent color from blue (#2563eb) to warm purple (#7c3aed)
- 2026-02-26: Fixed mouse click-to-place double-call bug (onClick vs click tracking conflict in NumberPool/MultiplierPool/TriangleSVG)
- 2026-02-26: Fixed solo mode mouse interactions (drag, click-to-place, trail) by wiring mouse event handlers
- 2026-02-26: Updated Player 2 accent color from #0d9488 to #14b8a6 (brighter teal)
- 2026-02-26: Added drag trail animation effect (fading dots following dragged numbers/multipliers)
- 2026-02-21: Restructured index.html to root for Vercel compatibility (Vite root changed from client/ to .)
- 2026-02-21: Migrated from Bolt/Supabase to Replit fullstack-js architecture with Neon Postgres

## Project Architecture

### Tech Stack
- **Frontend**: React 18 + TypeScript + Tailwind CSS + Vite
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL (Neon) with Drizzle ORM
- **Runtime**: Node.js 20 with tsx

### Directory Structure
```
index.html           - Root HTML entry point (Vite root)
client/              - Frontend React application
  src/
    components/
      game/          - Game UI components (Triangle, NumberPool, etc.)
      screens/       - Screen components (Landing, Game, Results, etc.)
    hooks/           - React hooks (useGameState, useSoloGameState)
    lib/             - Utilities (puzzleEngine, gameDb API client)
    types/           - TypeScript types (game types)
server/              - Backend Express server
  index.ts           - Server entry point
  routes.ts          - API routes for game sessions/rounds/results
  storage.ts         - Database storage layer (IStorage interface)
  db.ts              - Drizzle ORM database connection
  vite.ts            - Vite dev server middleware
shared/              - Shared code between frontend and backend
  schema.ts          - Drizzle schema definitions
```

### Database Tables
- **game_sessions**: Stores game sessions with player names, mode, status
- **game_rounds**: Stores individual round data with puzzles, answers, timing
- **game_results**: Stores final results with scores and winner

### Key API Endpoints
- `POST /api/sessions` - Create a new game session
- `GET /api/sessions/:id` - Get a session by ID
- `PATCH /api/sessions/:id` - Update session status
- `POST /api/rounds` - Save a round result
- `POST /api/results` - Save match result

### Game Modes
- **Best-of-1 (bo1)**: Single round match
- **Best-of-3 (bo3)**: Three round match
- **Solo Training**: Unlimited practice rounds

### Running
- `npm run dev` - Start development server (Express + Vite on port 5000)
- `npm run db:push` - Push schema changes to database
- `npm run build` - Build for production

## User Preferences
- Game UI is in Chinese (因数三角 = Factor Triangle)
- No authentication required - anonymous access
