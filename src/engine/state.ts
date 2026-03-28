import type { App } from "./app";
import type { RunCondition } from "./schedule";

export function inState(app: App, value: string): RunCondition {
  return () => app.state === value;
}

export function stateChanged(app: App): RunCondition {
  return () => app.stateJustChanged;
}
