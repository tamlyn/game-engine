import type { App } from "../../engine/app";
import { GameState } from "../state";

export function createTogglePause(app: App) {
  let pWasDown = false;
  return function togglePause(): void {
    const pIsDown = pKeyDown;
    if (pIsDown && !pWasDown) {
      if (app.state === GameState.Playing) {
        app.setState(GameState.Paused);
      } else if (app.state === GameState.Paused) {
        app.setState(GameState.Playing);
      }
    }
    pWasDown = pIsDown;
  };
}

let pKeyDown = false;

if (typeof document !== "undefined") {
  document.addEventListener("keydown", (e) => {
    if (e.code === "KeyP") pKeyDown = true;
  });
  document.addEventListener("keyup", (e) => {
    if (e.code === "KeyP") pKeyDown = false;
  });
}

export { pKeyDown as _pKeyDown };
export function _setPKeyDown(value: boolean): void {
  pKeyDown = value;
}
