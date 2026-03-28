import type { App } from "../../engine/app";
import { Schedule } from "../../engine/schedule";
import { Transform } from "../../engine/traits/transform";
import { Ref } from "../../engine/traits/ref";
import { Input } from "../../engine/traits/input";
import { IsPlayer, Movement } from "../traits/player";
import { movePlayer } from "../systems/move-player";
import { mouseLook } from "../systems/mouse-look";

export function playerPlugin(app: App): void {
  app.addSystem(Schedule.Startup, (world) => {
    world.spawn(IsPlayer, Transform(), Movement(), Input, Ref());
  });
  app.addSystem(Schedule.Update, mouseLook);
  app.addSystem(Schedule.Update, movePlayer);
}
