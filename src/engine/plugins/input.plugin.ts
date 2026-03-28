import type { App } from "../app";
import { Schedule } from "../schedule";
import { pollInput, attachInputListeners } from "../systems/poll-input";

export function inputPlugin(app: App): void {
  if (typeof document !== "undefined") {
    attachInputListeners();
  }
  app.addSystem(Schedule.PreUpdate, pollInput);
}
