import { describe, it, expect, vi } from "vitest";
import { App } from "./app";
import { Schedule } from "./schedule";
import { inState, stateChanged } from "./state";

enum TestState {
  Menu = "Menu",
  Playing = "Playing",
  Paused = "Paused",
}

describe("state machine", () => {
  it("starts in the initial state", () => {
    const app = new App();
    app.addState(TestState.Menu);
    expect(app.state).toBe(TestState.Menu);
  });

  it("transitions to the next state on the next frame", () => {
    const app = new App();
    app.addState(TestState.Menu);
    app.setState(TestState.Playing);
    expect(app.state).toBe(TestState.Menu);
    app.runFrame(1 / 60, 1 / 60);
    expect(app.state).toBe(TestState.Playing);
  });

  it("runs onEnter callbacks when entering a state", () => {
    const app = new App();
    app.addState(TestState.Menu);
    const onEnter = vi.fn();
    app.onEnter(TestState.Playing, onEnter);
    app.setState(TestState.Playing);
    app.runFrame(1 / 60, 1 / 60);
    expect(onEnter).toHaveBeenCalledWith(app.world);
  });

  it("runs onExit callbacks when leaving a state", () => {
    const app = new App();
    app.addState(TestState.Menu);
    const onExit = vi.fn();
    app.onExit(TestState.Menu, onExit);
    app.setState(TestState.Playing);
    app.runFrame(1 / 60, 1 / 60);
    expect(onExit).toHaveBeenCalledWith(app.world);
  });

  it("does not transition if next state equals current", () => {
    const app = new App();
    app.addState(TestState.Menu);
    const onEnter = vi.fn();
    app.onEnter(TestState.Menu, onEnter);
    app.setState(TestState.Menu);
    app.runFrame(1 / 60, 1 / 60);
    expect(onEnter).not.toHaveBeenCalled();
  });

  it("runs onExit before onEnter", () => {
    const app = new App();
    app.addState(TestState.Menu);
    const order: string[] = [];
    app.onExit(TestState.Menu, () => order.push("exit"));
    app.onEnter(TestState.Playing, () => order.push("enter"));
    app.setState(TestState.Playing);
    app.runFrame(1 / 60, 1 / 60);
    expect(order).toEqual(["exit", "enter"]);
  });
});

describe("inState", () => {
  it("returns true when the app is in the given state", () => {
    const app = new App();
    app.addState(TestState.Playing);
    const system = vi.fn();
    app.addSystem(Schedule.Update, system, { runIf: inState(app, TestState.Playing) });
    app.runFrame(1 / 60, 1 / 60);
    expect(system).toHaveBeenCalled();
  });

  it("returns false when the app is not in the given state", () => {
    const app = new App();
    app.addState(TestState.Menu);
    const system = vi.fn();
    app.addSystem(Schedule.Update, system, { runIf: inState(app, TestState.Playing) });
    app.runFrame(1 / 60, 1 / 60);
    expect(system).not.toHaveBeenCalled();
  });

  it("respects state transitions for gating", () => {
    const app = new App();
    app.addState(TestState.Menu);
    const system = vi.fn();
    app.addSystem(Schedule.Update, system, { runIf: inState(app, TestState.Playing) });

    app.runFrame(1 / 60, 1 / 60);
    expect(system).not.toHaveBeenCalled();

    app.setState(TestState.Playing);
    app.runFrame(1 / 60, 2 / 60);
    expect(system).toHaveBeenCalled();
  });
});

describe("stateChanged", () => {
  it("returns true only on the frame when state transitions", () => {
    const app = new App();
    app.addState(TestState.Menu);
    const system = vi.fn();
    app.addSystem(Schedule.Update, system, { runIf: stateChanged(app) });

    app.runFrame(1 / 60, 1 / 60);
    expect(system).not.toHaveBeenCalled();

    app.setState(TestState.Playing);
    app.runFrame(1 / 60, 2 / 60);
    expect(system).toHaveBeenCalledTimes(1);

    app.runFrame(1 / 60, 3 / 60);
    expect(system).toHaveBeenCalledTimes(1);
  });
});
