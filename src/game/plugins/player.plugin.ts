import type { App } from "../../engine/app";
import { Schedule } from "../../engine/schedule";
import { inState } from "../../engine/state";
import { Transform } from "../../engine/traits/transform";
import { Ref } from "../../engine/traits/ref";
import { Input } from "../../engine/traits/input";
import { IsPlayer, Movement } from "../traits/player";
import { movePlayer } from "../systems/move-player";
import { mouseLook } from "../systems/mouse-look";
import { GameState } from "../state";

export function playerPlugin(app: App): void {
  app.addSystem(Schedule.Startup, (world) => {
    world.spawn(IsPlayer, Transform(), Movement(), Input, Ref());
  });
  app.addSystem(Schedule.Update, mouseLook, {
    runIf: inState(app, GameState.Playing),
  });
  app.addSystem(Schedule.FixedUpdate, movePlayer, {
    runIf: inState(app, GameState.Playing),
  });
}
