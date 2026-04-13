# React Coin Game

React Coin Game is a small 3D arcade game built with React, Vite, TypeScript, Three.js, React Three Fiber, Drei, and Zustand.

Collect every coin before the timer runs out. Avoid obstacles and patrol enemies, clear stages, and move through progressively tighter levels.

## Features

- 3D player, coin, obstacle, enemy, lighting, and camera scene built with React Three Fiber.
- Level-based coin counts, timers, obstacle layouts, and patrol enemies.
- Keyboard and touch controls.
- Pause screen with settings for coin collection sound.
- Debug panel controlled through Zustand.
- Reusable collision helpers for box overlap, distance checks, map bounds, and vertical clearance.
- Logic hooks for scene state, HUD state, coin spawning, and player control.
- Vitest unit tests for core gameplay logic.

## Getting Started

Install dependencies:

```bash
npm install
```

Start the local dev server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

Run lint:

```bash
npm run lint
```

Run unit tests:

```bash
npm test
```

## How to Play

- Move with `WASD`.
- Jump with `Space`.
- Dash with `Shift`.
- Pause and resume with `Esc`.
- On touch devices, use the on-screen joystick, Jump button, and Dash button.
- Collect all coins before time runs out.
- Avoid obstacles and patrol enemies.

## Assets

The game expects these files in `public/`:

```text
public/
  coin-collect-sound.mp3
  models/
    coin.glb
    player.glb
```

If a model is missing, the related scene object will not load correctly. If the sound file is missing, the coin collect sound will not play.

## Project Structure

```text
src/
  components/
    debug/      Debug-only scene markers
    game/       3D scene objects and render components
    ui/         HUD, loading screen, touch controls, debug panel
  config/       Gameplay, map, player, enemy, and asset constants
  data/         Level obstacle layouts
  hooks/        State/controller hooks used by render components
  store/        Zustand stores
  types/        Shared gameplay types
  utils/        Pure gameplay helpers and unit-tested logic
```

## Architecture Notes

Render components are kept as thin as possible:

- `Player.tsx` renders the player model while `usePlayerController` owns movement, dash, jump, gravity, and collision response.
- `HUD.tsx` renders HUD and overlay panels while `useHudState` owns timer state, pause shortcut handling, and derived labels.
- `App.tsx` renders the scene while `useGameSceneState` gathers scene-level state.
- `useCoinSpawner` prepares render-ready coin data from store state.
- `utils/collision.ts`, `generateRandomCoins.ts`, and `playerSpawn.ts` hold reusable logic covered by unit tests.

## Tests

Current unit test coverage focuses on gameplay logic:

- Collision helpers: overlap, edge-touching behavior, distance, map bounds, and vertical clearance.
- Coin generation: spacing and obstacle padding filters.
- Player spawn selection: default spawn, obstacle fallback, and enemy route avoidance.

Test files live next to the logic they cover:

```text
src/utils/collision.test.ts
src/utils/generateRandomCoins.test.ts
src/utils/playerSpawn.test.ts
```

## Model Sources

- Player model: [Simple Low Poly Character](https://sketchfab.com/3d-models/simple-low-poly-character-57aede3d1f204369a6a47b8815701082)
- Coin model: [Stylized Coin](https://sketchfab.com/3d-models/stylized-coin-8cd6f95c44994ed5944a42892d0ffc10)

## Tech Stack

- React 19
- Vite
- TypeScript
- Three.js
- React Three Fiber
- Drei
- Zustand
- Vitest
