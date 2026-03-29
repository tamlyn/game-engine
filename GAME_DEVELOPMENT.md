# Game Development Guide

This document explains how to build a game with this engine. It covers the architecture, the key concepts, and a step-by-step walkthrough for adding new features.

## Architecture overview

The engine is split into two directories:

- **`src/engine/`** — The framework core. Provides the plugin system, schedules, ECS integration, state machine, events, and React components. You rarely need to edit this.
- **`src/game/`** — Your game code. Traits, systems, renderers, plugins, and state definitions. This is where you work.

The architecture is inspired by Bevy (Rust game engine), adapted for React Three Fibre and the JS ecosystem. The core ideas:

1. **Entity Component System (ECS)** via Koota — data (traits) is separated from behaviour (systems).
2. **Plugins** compose features — each plugin registers its traits, systems, and hooks.
3. **Schedules** control execution order — systems run in named phases each frame.
4. **Game states** gate which systems run — e.g. movement stops when paused.
5. **Events** decouple systems — one system emits, another reads, no direct dependency.

## Key concepts

### Traits (ECS components)

Traits are data containers attached to entities. Defined with Koota's `trait()`:

```ts
// Tag trait — no data, just a marker for queries
export const IsEnemy = trait();

// Schema trait — SoA storage, good for numbers/booleans
export const Health = trait({ current: 100, max: 100 });

// Factory trait — AoS storage, for complex objects (THREE vectors, etc.)
export const Movement = trait(() => ({
  velocity: new Vector3(),
  speed: 5,
}));
```

**When to use which:**
- Schema traits (plain object): numeric/boolean data that benefits from SoA layout.
- Factory traits (function): when properties need new instances per entity (Vector3, Euler, etc.).
- Tag traits (no argument): for marking entities so systems can query them.

### Entities

Entities are created by spawning traits onto them:

```ts
const enemy = world.spawn(IsEnemy, Transform(), Health({ current: 50, max: 50 }), Ref());
```

Access and modify trait data:

```ts
const health = enemy.get(Health)!;
health.current -= 10;

enemy.set(Health, { current: 0 });
enemy.has(IsEnemy); // true
enemy.destroy();
```

### Systems

Systems are functions that take a `World` and query/update entities:

```ts
export function damageOverTime(world: World): void {
  const time = world.get(Time);
  if (!time) return;

  world.query(Health, Poisoned).updateEach(([health, poisoned]) => {
    health.current -= poisoned.damagePerSecond * time.delta;
  });
}
```

Systems run in a specific schedule and can be gated by run conditions:

```ts
app.addSystem(Schedule.FixedUpdate, damageOverTime, {
  runIf: inState(app, GameState.Playing),
});
```

**Key query methods:**
- `world.query(A, B).updateEach(([a, b], entity) => { ... })` — iterate and mutate.
- `world.query(A, B).readEach(([a, b], entity) => { ... })` — iterate read-only.
- `world.queryFirst(A, B)` — get the first matching entity (or undefined).
- `world.get(Trait)` — get a world-level trait (singleton data like Time).

### Schedules

Each frame runs these phases in order:

| Schedule | Runs | Use for |
|---|---|---|
| `Startup` | Once (first frame) | Spawning initial entities, loading resources |
| `PreUpdate` | Every frame | Input polling, state transitions |
| `FixedUpdate` | 0–N times at 60Hz | Physics, core gameplay, networking |
| `Update` | Every frame | Camera, animation, frame-rate-dependent logic |
| `PostUpdate` | Every frame | Sync ECS state to Three.js, flush events |

**FixedUpdate** uses a fixed timestep accumulator. It runs at exactly 60Hz regardless of frame rate — a ball falls at the same speed on a 30Hz monitor and a 144Hz monitor. Use `time.fixedDelta` (always 1/60) in FixedUpdate systems, and `time.delta` (variable) in Update systems.

### Plugins

Plugins bundle related functionality. A plugin is a function that receives the `App` and registers everything it needs:

```ts
export function enemyPlugin(app: App): void {
  // Spawn enemies at startup
  app.addSystem(Schedule.Startup, spawnEnemies);

  // AI runs during gameplay
  app.addSystem(Schedule.FixedUpdate, enemyAI, {
    runIf: inState(app, GameState.Playing),
  });

  // Clean up dead enemies
  app.addSystem(Schedule.Update, despawnDead);
}
```

Register plugins in `src/game/setup.ts`:

```ts
export function createApp(): App {
  return new App()
    .addPlugin(corePlugin)
    .addPlugin(inputPlugin)
    .addPlugin(physicsPlugin())
    .addPlugin(playerPlugin)
    .addPlugin(enemyPlugin)   // your new plugin
    .addPlugin(cameraPlugin);
}
```

Plugins are deduplicated — calling `addPlugin` twice with the same function or the same `name` property is safe.

### Game states

States control which systems are active. Define them as an enum:

```ts
export enum GameState {
  MainMenu = "MainMenu",
  Playing = "Playing",
  Paused = "Paused",
  GameOver = "GameOver",
}
```

Register the initial state and gate systems:

```ts
app.addState(GameState.MainMenu);

app.addSystem(Schedule.Update, movePlayer, {
  runIf: inState(app, GameState.Playing),
});
```

Transition between states:

```ts
app.setState(GameState.Playing);
```

State transitions are queued and processed at the start of the next frame. You can run code on enter/exit:

```ts
app.onEnter(GameState.Playing, (world) => {
  // spawn level entities
});

app.onExit(GameState.Playing, (world) => {
  // despawn level entities
});
```

Run conditions:
- `inState(app, value)` — true when current state matches.
- `stateChanged(app)` — true only on the frame a transition occurred.

### Events

The `EventBus` allows systems to communicate without direct dependencies:

```ts
// System A: emit an event
const events = world.get(Events)!;
events.bus.emit("enemy-died", { entity: enemy, position: pos });

// System B: read events
for (const e of events.bus.read<EnemyDiedEvent>("enemy-died")) {
  spawnExplosion(world, e.position);
}
```

Events are double-buffered — they survive one `flush()` cycle, so a reader that runs before the emitter in the same frame will still see events from the previous frame. Events are flushed automatically each frame in PostUpdate.

### Renderers (bridging ECS and Three.js)

Renderers are React components that query the ECS and render Three.js objects. The pattern:

1. Query for entities with specific traits.
2. Render Three.js geometry/models for each entity.
3. Bind the Three.js object to the entity's `Ref` trait so `syncView` can update its transform each frame.

```tsx
export function EnemyRenderer() {
  const enemies = useQuery(IsEnemy, Transform);
  return (
    <>
      {enemies.map((entity) => (
        <EnemyView key={entity.id()} entity={entity} />
      ))}
    </>
  );
}

function EnemyView({ entity }: { entity: Entity }) {
  const bindRef = useCallback(
    (obj: Object3D | null) => {
      if (!obj) return;
      entity.set(Ref, { object: obj });
    },
    [entity],
  );

  return (
    <mesh ref={bindRef}>
      <sphereGeometry args={[0.5]} />
      <meshStandardMaterial color="red" />
    </mesh>
  );
}
```

Place renderers inside the `<Canvas>` in `src/App.tsx`. If they need physics, place them inside `<PhysicsProvider>`.

### Engine traits reference

These are provided by the engine and available to all game code:

| Trait | Storage | Purpose |
|---|---|---|
| `Time` | World-level | `delta`, `elapsed`, `fixedDelta` |
| `Transform` | Entity (factory) | `position: Vector3`, `rotation: Euler`, `scale: Vector3` |
| `Ref` | Entity (factory) | `object: Object3D \| null` — binds ECS entity to Three.js object |
| `Input` | Entity (schema) | `forward`, `strafe`, `jump`, `sprint`, `mouseDeltaX`, `mouseDeltaY`, `pointerLocked` |
| `Events` | World-level (factory) | `bus: EventBus` — the event system |

### Physics

Physics uses `@react-three/rapier`. Rapier bodies are declared in JSX inside renderers:

```tsx
import { RigidBody } from "@react-three/rapier";

function Crate() {
  return (
    <RigidBody colliders="cuboid">
      <mesh>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="brown" />
      </mesh>
    </RigidBody>
  );
}
```

Static geometry (ground, walls) uses `type="fixed"`. Dynamic objects use the default `type="dynamic"`.

All physics bodies must be children of `<PhysicsProvider>` in `App.tsx`.

## Step-by-step: adding a new feature

Here's a concrete example — adding enemies that patrol back and forth.

### 1. Define traits

Create `src/game/traits/enemy.ts`:

```ts
import { trait } from "koota";
import { Vector3 } from "three";

export const IsEnemy = trait();

export const Patrol = trait(() => ({
  origin: new Vector3(),
  range: 5,
  speed: 2,
  direction: 1,
}));
```

### 2. Write a system (with tests)

Create `src/game/systems/patrol.test.ts` first:

```ts
import { describe, it, expect } from "vitest";
import { App } from "../../engine/app";
import { corePlugin } from "../../engine/plugins/core.plugin";
import { Schedule } from "../../engine/schedule";
import { Transform } from "../../engine/traits/transform";
import { IsEnemy, Patrol } from "../traits/enemy";
import { patrol } from "./patrol";

describe("patrol", () => {
  it("moves enemies along their patrol path", () => {
    const app = new App();
    app.addPlugin(corePlugin);
    app.addSystem(Schedule.FixedUpdate, patrol);

    const enemy = app.world.spawn(IsEnemy, Transform(), Patrol());

    app.runFrame(1 / 60, 1 / 60);

    const pos = enemy.get(Transform)!.position;
    expect(pos.x).not.toBe(0);

    enemy.destroy();
  });
});
```

Then create `src/game/systems/patrol.ts`:

```ts
import type { World } from "koota";
import { Transform } from "../../engine/traits/transform";
import { Time } from "../../engine/traits/time";
import { IsEnemy, Patrol } from "../traits/enemy";

export function patrol(world: World): void {
  const time = world.get(Time);
  if (!time) return;

  world.query(IsEnemy, Transform, Patrol).updateEach(([transform, p]) => {
    transform.position.x += p.speed * p.direction * time.fixedDelta;

    if (Math.abs(transform.position.x - p.origin.x) > p.range) {
      p.direction *= -1;
    }
  });
}
```

### 3. Create a renderer

Create `src/game/renderers/EnemyRenderer.tsx`:

```tsx
import { useCallback } from "react";
import { useQuery } from "koota/react";
import type { Entity } from "koota";
import type { Object3D } from "three";
import { Transform } from "../../engine/traits/transform";
import { Ref } from "../../engine/traits/ref";
import { IsEnemy } from "../traits/enemy";

export function EnemyRenderer() {
  const enemies = useQuery(IsEnemy, Transform);
  return (
    <>
      {enemies.map((entity) => (
        <EnemyView key={entity.id()} entity={entity} />
      ))}
    </>
  );
}

function EnemyView({ entity }: { entity: Entity }) {
  const bindRef = useCallback(
    (obj: Object3D | null) => {
      if (!obj) return;
      entity.set(Ref, { object: obj });
    },
    [entity],
  );

  return (
    <mesh ref={bindRef}>
      <sphereGeometry args={[0.5]} />
      <meshStandardMaterial color="#cc4444" />
    </mesh>
  );
}
```

### 4. Create a plugin

Create `src/game/plugins/enemy.plugin.ts`:

```ts
import type { App } from "../../engine/app";
import { Schedule } from "../../engine/schedule";
import { inState } from "../../engine/state";
import { Transform } from "../../engine/traits/transform";
import { Ref } from "../../engine/traits/ref";
import { IsEnemy, Patrol } from "../traits/enemy";
import { patrol } from "../systems/patrol";
import { GameState } from "../state";

export function enemyPlugin(app: App): void {
  app.addSystem(Schedule.Startup, (world) => {
    for (let i = 0; i < 3; i++) {
      const enemy = world.spawn(IsEnemy, Transform(), Patrol(), Ref());
      enemy.get(Transform)!.position.set(i * 4 - 4, 0.5, -5);
      enemy.get(Patrol)!.origin.set(i * 4 - 4, 0.5, -5);
    }
  });

  app.addSystem(Schedule.FixedUpdate, patrol, {
    runIf: inState(app, GameState.Playing),
  });
}
```

### 5. Wire it up

In `src/game/setup.ts`, add:
```ts
import { enemyPlugin } from "./plugins/enemy.plugin";

// in createApp():
.addPlugin(enemyPlugin)
```

In `src/App.tsx`, add the renderer inside `<PhysicsProvider>` (or outside if no physics needed):
```tsx
import { EnemyRenderer } from "./game/renderers/EnemyRenderer";

// inside Canvas:
<EnemyRenderer />
```

### 6. Run tests and verify

```bash
npm test          # all tests pass
npm run dev       # enemies patrol back and forth
```

## File naming conventions

| Type | Location | Naming |
|---|---|---|
| Traits | `src/game/traits/` | `kebab-case.ts` — one file per entity type or concept |
| Systems | `src/game/systems/` | `kebab-case.ts` — one file per system function |
| Tests | Next to the file they test | `kebab-case.test.ts` |
| Renderers | `src/game/renderers/` | `PascalCase.tsx` — React component per entity type |
| Plugins | `src/game/plugins/` | `kebab-case.plugin.ts` — one plugin per feature |

## Tips

- **One system, one job.** Keep systems small and focused. A system that does movement shouldn't also do collision.
- **Use traits for composition.** Don't create deep inheritance hierarchies. An entity is just a bag of traits — add `Flammable` and `Health` to make something that burns and dies.
- **Use FixedUpdate for gameplay logic.** Frame-rate-dependent code causes bugs. Camera and visual effects can use Update; everything else should be in FixedUpdate.
- **Gate systems with states.** Don't check `if (paused) return` inside every system — use `runIf: inState(app, GameState.Playing)` when registering.
- **Use events for cross-system communication.** If system A needs to tell system B something happened, emit an event rather than reading A's internal state.
- **Write tests for systems.** Systems are pure functions of the world — no DOM, no rendering. They're fast to test: create an App, add corePlugin, spawn entities, run a frame, check the result.
- **Reuse temporary vectors.** Declare scratch vectors at module scope (e.g. `const _tmp = new Vector3()`) to avoid allocating inside hot loops.
