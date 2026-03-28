import { describe, it, expect, vi } from "vitest";
import { App } from "./app";
import { Schedule } from "./schedule";

describe("fixed timestep", () => {
  it("runs FixedUpdate once when delta equals fixedTimestep", () => {
    const app = new App();
    const system = vi.fn();
    app.addSystem(Schedule.FixedUpdate, system);
    app.runFrame(1 / 60, 1 / 60);
    expect(system).toHaveBeenCalledTimes(1);
  });

  it("runs FixedUpdate multiple times when delta is large", () => {
    const app = new App();
    const system = vi.fn();
    app.addSystem(Schedule.FixedUpdate, system);
    // 3x the fixed timestep should trigger 3 fixed updates
    app.runFrame(3 / 60, 3 / 60);
    expect(system).toHaveBeenCalledTimes(3);
  });

  it("does not run FixedUpdate when delta is smaller than fixedTimestep", () => {
    const app = new App();
    const system = vi.fn();
    app.addSystem(Schedule.FixedUpdate, system);
    app.runFrame(1 / 120, 1 / 120);
    expect(system).not.toHaveBeenCalled();
  });

  it("accumulates remainder across frames", () => {
    const app = new App();
    const system = vi.fn();
    app.addSystem(Schedule.FixedUpdate, system);
    // Two half-timestep frames should produce one fixed update total
    app.runFrame(1 / 120, 1 / 120);
    expect(system).toHaveBeenCalledTimes(0);
    app.runFrame(1 / 120, 2 / 120);
    expect(system).toHaveBeenCalledTimes(1);
  });

  it("runs Update exactly once per frame regardless of fixed updates", () => {
    const app = new App();
    const update = vi.fn();
    app.addSystem(Schedule.Update, update);
    app.runFrame(3 / 60, 3 / 60);
    expect(update).toHaveBeenCalledTimes(1);
  });
});
