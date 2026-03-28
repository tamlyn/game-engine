import { App, corePlugin } from "../engine";
import { inputPlugin } from "../engine/plugins/input.plugin";
import { playerPlugin } from "./plugins/player.plugin";
import { cameraPlugin } from "./plugins/camera.plugin";

export function createApp(): App {
  return new App()
    .addPlugin(corePlugin)
    .addPlugin(inputPlugin)
    .addPlugin(playerPlugin)
    .addPlugin(cameraPlugin);
}
