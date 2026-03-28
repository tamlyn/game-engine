import type { App } from "../../engine/app";
import { Schedule } from "../../engine/schedule";
import { inState } from "../../engine/state";
import { Transform } from "../../engine/traits/transform";
import { Ref } from "../../engine/traits/ref";
import { IsCamera } from "../traits/camera";
import { cameraFollow } from "../systems/camera-follow";
import { GameState } from "../state";

export function cameraPlugin(app: App): void {
  app.addSystem(Schedule.Startup, (world) => {
    const cam = world.spawn(IsCamera, Transform(), Ref());
    cam.get(Transform)!.position.set(0, 3, 6);
  });
  app.addSystem(Schedule.Update, cameraFollow, {
    runIf: inState(app, GameState.Playing),
  });
}
