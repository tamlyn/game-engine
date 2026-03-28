import { App, corePlugin, Schedule } from "../engine";
import { spin } from "./systems/spin";
import { Spinning } from "./traits/spinning";
import { Transform } from "../engine/traits/transform";
import { Ref } from "../engine/traits/ref";

function demoPlugin(app: App): void {
  app.addSystem(Schedule.Startup, (world) => {
    world.spawn(Transform(), Spinning({ speed: 1 }), Ref());
  });
  app.addSystem(Schedule.Update, spin);
}

export function createApp(): App {
  return new App().addPlugin(corePlugin).addPlugin(demoPlugin);
}
