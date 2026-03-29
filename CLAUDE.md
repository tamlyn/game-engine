# Game Engine

A 3D game engine built on React Three Fibre, Koota ECS, and Rapier physics. Designed to be forked for each new game.

## Project structure

```
src/
  engine/    Framework core (plugin system, schedules, ECS, state, events)
  game/      Game-specific code (traits, systems, renderers, plugins)
  App.tsx    Root component (Canvas, renderers, HUD)
  main.tsx   Entry point
```

- `src/engine/` is the stable framework — rarely edited per game.
- `src/game/` is where game code lives. See [GAME_DEVELOPMENT.md](GAME_DEVELOPMENT.md) for thorough instructions on how to structure and add features.

## Commands

```bash
npm run dev        # Start Vite dev server
npm test           # Run all tests (vitest)
npm run test:watch # Run tests in watch mode
npm run build      # Type-check and production build
npm run lint       # ESLint
```

## Architecture

**ECS:** Koota. Traits are components, entities are numbers with methods, systems are plain functions of `(world: World) => void`.

**Plugin system:** Each feature is a plugin function that registers traits, systems, and state hooks with the `App` instance. Plugins are deduplicated.

**Schedules:** Startup (once) → PreUpdate → FixedUpdate (60Hz) → Update → PostUpdate. Systems run in registration order within each schedule.

**Game states:** String enum with `inState()` run conditions and `onEnter`/`onExit` hooks. Transitions are queued and processed at the start of the next frame.

**Events:** Double-buffered `EventBus` stored as a world-level trait. Flushed each frame in PostUpdate.

**Rendering:** React Three Fibre. Renderer components query ECS entities and render Three.js objects. The `syncView` system copies `Transform` trait data to Three.js objects via the `Ref` trait each PostUpdate.

**Physics:** `@react-three/rapier`. Declared in JSX inside renderers. Bodies must be children of `<PhysicsProvider>`.

## Key patterns

**Adding a feature:** Create traits → write systems (with tests) → create renderer → bundle in a plugin → register in `setup.ts` → add renderer to `App.tsx`.

**Testing systems:** Systems are pure functions — create an `App`, add `corePlugin`, spawn entities with the relevant traits, run frames, assert on trait values. No DOM needed.

**Fixed vs variable timestep:** Use `time.fixedDelta` in FixedUpdate systems, `time.delta` in Update systems.

## Tech stack

- React 19, TypeScript, Vite
- Koota (ECS)
- Three.js via @react-three/fiber and @react-three/drei
- @react-three/rapier (physics)
- Vitest (testing)
