# 3D Game Engine

A forkable 3D game engine for the browser, built on React Three Fibre and an entity component system. Fork this repo, delete the demo, and start building your game.

## What's included

- **Entity Component System** — Data-oriented architecture using Koota. Define small, composable data traits and attach them to entities. Systems are plain functions that query and update entities. Scales cleanly from prototypes to complex games.

- **Plugin system** — Each feature (player, camera, enemies, physics) is a self-contained plugin that registers its own data, logic, and lifecycle hooks. Add or remove features by adding or removing a single line.

- **Scheduled game loop** — Five named phases run each frame: Startup (once), PreUpdate, FixedUpdate (deterministic 60Hz), Update, and PostUpdate. Physics and gameplay run at a fixed rate independent of the display refresh rate.

- **Game state machine** — Define states like Playing, Paused, and GameOver. Systems are gated by state so you don't need conditionals scattered through your code. Enter/exit hooks let you spawn and despawn per-state content.

- **Event bus** — A double-buffered event queue for communication between systems without tight coupling.

- **Physics** — Rapier 3D physics via @react-three/rapier. Rigid bodies, colliders, and constraints declared in JSX alongside your rendering code.

- **Input handling** — Keyboard and mouse input polling with pointer lock support, mapped to a structured Input trait.

- **Testing infrastructure** — Vitest configured and ready. Systems are pure functions of the ECS world, so they're fast and easy to test without a browser.

## Quick start

```bash
npm install
npm run dev
```

WASD to move, mouse to look (click to capture), P to pause.

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm test` | Run all tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run build` | Type-check and build for production |
| `npm run lint` | Run ESLint |

## Making a game

See [GAME_DEVELOPMENT.md](GAME_DEVELOPMENT.md) for a thorough guide covering the architecture, all key concepts, and a step-by-step walkthrough of adding a new feature.

The short version: define **traits** (data), write **systems** (logic), create **renderers** (visuals), bundle them in a **plugin**, and register it.

## Built with

- [React](https://react.dev) + [TypeScript](https://www.typescriptlang.org) + [Vite](https://vite.dev)
- [Koota](https://github.com/pmndrs/koota) — Entity component system
- [React Three Fibre](https://r3f.docs.pmnd.rs) — React renderer for Three.js
- [@react-three/drei](https://drei.docs.pmnd.rs) — Useful helpers for R3F
- [@react-three/rapier](https://github.com/pmndrs/react-three-rapier) — Rapier 3D physics
- [Vitest](https://vitest.dev) — Test runner
