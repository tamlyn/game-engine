import { describe, it, expect } from "vitest";
import { App } from "../../engine/app";
import { corePlugin } from "../../engine/plugins/core.plugin";
import { Schedule } from "../../engine/schedule";
import { Transform } from "../../engine/traits/transform";
import { Input } from "../../engine/traits/input";
import { IsPlayer, Movement } from "../traits/player";
import { movePlayer } from "./move-player";

describe("movePlayer", () => {
  function setup() {
    const app = new App();
    app.addPlugin(corePlugin);
    app.addSystem(Schedule.Update, movePlayer);
    const entity = app.world.spawn(IsPlayer, Transform(), Movement(), Input);
    return { app, entity };
  }

  it("moves forward when forward input is positive", () => {
    const { app, entity } = setup();
    entity.set(Input, { forward: 1 });

    app.runFrame(1 / 60, 1 / 60);

    const transform = entity.get(Transform)!;
    expect(transform.position.z).toBeLessThan(0);
    entity.destroy();
  });

  it("moves backward when forward input is negative", () => {
    const { app, entity } = setup();
    entity.set(Input, { forward: -1 });

    app.runFrame(1 / 60, 1 / 60);

    const transform = entity.get(Transform)!;
    expect(transform.position.z).toBeGreaterThan(0);
    entity.destroy();
  });

  it("strafes right when strafe input is positive", () => {
    const { app, entity } = setup();
    entity.set(Input, { strafe: 1 });

    app.runFrame(1 / 60, 1 / 60);

    const transform = entity.get(Transform)!;
    expect(transform.position.x).toBeGreaterThan(0);
    entity.destroy();
  });

  it("applies damping to velocity each frame", () => {
    const { app, entity } = setup();
    const movement = entity.get(Movement)!;
    movement.velocity.set(0, 0, -10);

    entity.set(Input, { forward: 0, strafe: 0 });

    app.runFrame(1 / 60, 1 / 60);

    expect(Math.abs(movement.velocity.z)).toBeLessThan(10);
    entity.destroy();
  });

  it("does nothing when there is no input", () => {
    const { app, entity } = setup();

    app.runFrame(1 / 60, 1 / 60);

    const transform = entity.get(Transform)!;
    expect(transform.position.lengthSq()).toBe(0);
    entity.destroy();
  });
});
