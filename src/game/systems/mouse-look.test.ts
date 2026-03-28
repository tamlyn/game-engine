import { describe, it, expect } from "vitest";
import { App } from "../../engine/app";
import { corePlugin } from "../../engine/plugins/core.plugin";
import { Schedule } from "../../engine/schedule";
import { Transform } from "../../engine/traits/transform";
import { Input } from "../../engine/traits/input";
import { IsPlayer } from "../traits/player";
import { mouseLook } from "./mouse-look";

describe("mouseLook", () => {
  function setup() {
    const app = new App();
    app.addPlugin(corePlugin);
    app.addSystem(Schedule.Update, mouseLook);
    const entity = app.world.spawn(IsPlayer, Transform(), Input);
    return { app, entity };
  }

  it("rotates Y axis (yaw) from mouseDeltaX", () => {
    const { app, entity } = setup();
    entity.set(Input, { mouseDeltaX: 100, pointerLocked: true });

    app.runFrame(1 / 60, 1 / 60);

    const transform = entity.get(Transform)!;
    expect(transform.rotation.y).not.toBe(0);
    entity.destroy();
  });

  it("rotates X axis (pitch) from mouseDeltaY", () => {
    const { app, entity } = setup();
    entity.set(Input, { mouseDeltaY: 100, pointerLocked: true });

    app.runFrame(1 / 60, 1 / 60);

    const transform = entity.get(Transform)!;
    expect(transform.rotation.x).not.toBe(0);
    entity.destroy();
  });

  it("does not rotate when pointer is not locked", () => {
    const { app, entity } = setup();
    entity.set(Input, { mouseDeltaX: 100, pointerLocked: false });

    app.runFrame(1 / 60, 1 / 60);

    const transform = entity.get(Transform)!;
    expect(transform.rotation.y).toBe(0);
    entity.destroy();
  });

  it("clamps pitch to prevent flipping", () => {
    const { app, entity } = setup();
    entity.set(Input, { mouseDeltaY: -100000, pointerLocked: true });

    app.runFrame(1 / 60, 1 / 60);

    const transform = entity.get(Transform)!;
    expect(transform.rotation.x).toBeGreaterThanOrEqual(-Math.PI / 2);
    expect(transform.rotation.x).toBeLessThanOrEqual(Math.PI / 2);
    entity.destroy();
  });
});
