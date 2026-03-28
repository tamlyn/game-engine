import { describe, it, expect } from "vitest";
import { Vector3 } from "three";
import { App } from "../../engine/app";
import { corePlugin } from "../../engine/plugins/core.plugin";
import { Schedule } from "../../engine/schedule";
import { Transform } from "../../engine/traits/transform";
import { IsPlayer } from "../traits/player";
import { IsCamera } from "../traits/camera";
import { cameraFollow } from "./camera-follow";

describe("cameraFollow", () => {
  function setup(playerPos = new Vector3(0, 0, 0)) {
    const app = new App();
    app.addPlugin(corePlugin);
    app.addSystem(Schedule.Update, cameraFollow);

    const player = app.world.spawn(IsPlayer, Transform());
    player.get(Transform)!.position.copy(playerPos);

    const camera = app.world.spawn(IsCamera, Transform());
    camera.get(Transform)!.position.set(0, 2, 5);

    return { app, player, camera };
  }

  it("moves the camera towards the player over time", () => {
    const { app, camera } = setup(new Vector3(10, 0, 0));

    const initialDist = camera.get(Transform)!.position.distanceTo(
      new Vector3(10, 0, 0),
    );

    for (let i = 0; i < 60; i++) {
      app.runFrame(1 / 60, (i + 1) / 60);
    }

    const finalDist = camera.get(Transform)!.position.distanceTo(
      new Vector3(10, 0, 0),
    );

    expect(finalDist).toBeLessThan(initialDist);
  });

  it("maintains an offset from the player", () => {
    const { app, camera } = setup();

    for (let i = 0; i < 120; i++) {
      app.runFrame(1 / 60, (i + 1) / 60);
    }

    const camPos = camera.get(Transform)!.position;
    // Camera should be behind and above the player at origin
    expect(camPos.y).toBeGreaterThan(0);
    expect(camPos.z).toBeGreaterThan(0);
  });

  it("does nothing when there is no player", () => {
    const app = new App();
    app.addPlugin(corePlugin);
    app.addSystem(Schedule.Update, cameraFollow);
    const camera = app.world.spawn(IsCamera, Transform());
    camera.get(Transform)!.position.set(0, 2, 5);

    app.runFrame(1 / 60, 1 / 60);

    const pos = camera.get(Transform)!.position;
    expect(pos.y).toBeCloseTo(2);
    expect(pos.z).toBeCloseTo(5);
  });
});
