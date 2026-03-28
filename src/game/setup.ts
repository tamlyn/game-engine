import { App, corePlugin, Schedule } from "../engine";
import { inputPlugin } from "../engine/plugins/input.plugin";
import { physicsPlugin } from "../engine/plugins/physics.plugin";
import { playerPlugin } from "./plugins/player.plugin";
import { cameraPlugin } from "./plugins/camera.plugin";
import { GameState } from "./state";
import { createTogglePause } from "./systems/toggle-pause";

export function createApp(): App {
  const app = new App()
    .addPlugin(corePlugin)
    .addPlugin(inputPlugin)
    .addPlugin(physicsPlugin())
    .addPlugin(playerPlugin)
    .addPlugin(cameraPlugin);

  app.addState(GameState.Playing);
  app.addSystem(Schedule.PreUpdate, createTogglePause(app));

  return app;
}
