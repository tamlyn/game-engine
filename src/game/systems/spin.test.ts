import { describe, it, expect } from "vitest";
import { App } from "../../engine/app";
import { corePlugin } from "../../engine/plugins/core.plugin";
import { Schedule } from "../../engine/schedule";
import { Transform } from "../../engine/traits/transform";
import { Spinning } from "../traits/spinning";
import { spin } from "./spin";

describe("spin system", () => {
  it("rotates entities with Transform and Spinning traits", () => {
    const app = new App();
    app.addPlugin(corePlugin);
    app.addSystem(Schedule.Update, spin);

    const entity = app.world.spawn(Transform(), Spinning({ speed: 2 }));

    app.runFrame(0.5, 0.5);

    const transform = entity.get(Transform)!;
    expect(transform.rotation.y).toBeCloseTo(1.0);

    entity.destroy();
  });

  it("does not affect entities without Spinning", () => {
    const app = new App();
    app.addPlugin(corePlugin);
    app.addSystem(Schedule.Update, spin);

    const entity = app.world.spawn(Transform());

    app.runFrame(0.5, 0.5);

    const transform = entity.get(Transform)!;
    expect(transform.rotation.y).toBe(0);

    entity.destroy();
  });
});
