import { describe, it, expect } from "vitest";
import { App } from "./app";
import { corePlugin } from "./plugins/core.plugin";
import { Time } from "./traits/time";
import { Transform } from "./traits/transform";
import { Ref } from "./traits/ref";
import { Object3D, Vector3, Euler } from "three";

describe("corePlugin", () => {
  it("registers Time as a world-level trait", () => {
    const app = new App();
    app.addPlugin(corePlugin);
    const time = app.world.get(Time);
    expect(time).toBeDefined();
    expect(time!.delta).toBe(0);
    expect(time!.elapsed).toBe(0);
  });

  it("updates Time each frame via runFrame", () => {
    const app = new App();
    app.addPlugin(corePlugin);
    app.runFrame(1 / 60, 1 / 60);
    const time = app.world.get(Time);
    expect(time!.delta).toBeCloseTo(1 / 60);
    expect(time!.elapsed).toBeCloseTo(1 / 60);
  });
});

describe("syncView", () => {
  it("copies Transform data to the Ref Object3D", () => {
    const app = new App();
    app.addPlugin(corePlugin);

    const obj = new Object3D();
    const entity = app.world.spawn(
      Transform({
        position: new Vector3(1, 2, 3),
        rotation: new Euler(0.1, 0.2, 0.3),
        scale: new Vector3(2, 2, 2),
      }),
      Ref({ object: obj }),
    );

    app.runFrame(1 / 60, 1 / 60);

    expect(obj.position.x).toBeCloseTo(1);
    expect(obj.position.y).toBeCloseTo(2);
    expect(obj.position.z).toBeCloseTo(3);
    expect(obj.rotation.x).toBeCloseTo(0.1);
    expect(obj.scale.x).toBeCloseTo(2);

    entity.destroy();
  });

  it("does nothing when Ref has no object", () => {
    const app = new App();
    app.addPlugin(corePlugin);

    const entity = app.world.spawn(Transform(), Ref());

    // Should not throw
    app.runFrame(1 / 60, 1 / 60);

    entity.destroy();
  });
});
