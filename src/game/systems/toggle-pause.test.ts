import { describe, it, expect } from "vitest";
import { App } from "../../engine/app";
import { corePlugin } from "../../engine/plugins/core.plugin";
import { Schedule } from "../../engine/schedule";
import { GameState } from "../state";
import { createTogglePause, _setPKeyDown } from "./toggle-pause";

describe("togglePause", () => {
  function setup() {
    const app = new App();
    app.addPlugin(corePlugin);
    app.addState(GameState.Playing);
    const togglePause = createTogglePause(app);
    app.addSystem(Schedule.PreUpdate, togglePause);
    return app;
  }

  it("pauses the game when P is pressed", () => {
    const app = setup();
    _setPKeyDown(true);
    // Frame 1: togglePause queues transition to Paused
    app.runFrame(1 / 60, 1 / 60);
    // Frame 2: processStateTransitions applies the transition
    app.runFrame(1 / 60, 2 / 60);
    expect(app.state).toBe(GameState.Paused);
    _setPKeyDown(false);
  });

  it("unpauses the game when P is pressed while paused", () => {
    const app = setup();
    // Press P to pause
    _setPKeyDown(true);
    app.runFrame(1 / 60, 1 / 60);
    _setPKeyDown(false);
    app.runFrame(1 / 60, 2 / 60);
    expect(app.state).toBe(GameState.Paused);

    // Press P to unpause
    _setPKeyDown(true);
    app.runFrame(1 / 60, 3 / 60);
    _setPKeyDown(false);
    app.runFrame(1 / 60, 4 / 60);
    expect(app.state).toBe(GameState.Playing);
  });

  it("does not toggle repeatedly when P is held down", () => {
    const app = setup();
    _setPKeyDown(true);
    app.runFrame(1 / 60, 1 / 60);
    app.runFrame(1 / 60, 2 / 60);
    expect(app.state).toBe(GameState.Paused);
    // Still held — should NOT toggle back
    app.runFrame(1 / 60, 3 / 60);
    expect(app.state).toBe(GameState.Paused);
    _setPKeyDown(false);
  });
});
