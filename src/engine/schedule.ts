import type { World } from "koota";

export enum Schedule {
  Startup = "Startup",
  PreUpdate = "PreUpdate",
  FixedUpdate = "FixedUpdate",
  Update = "Update",
  PostUpdate = "PostUpdate",
}

export type SystemFn = (world: World) => void;

export type RunCondition = (world: World) => boolean;

export type SystemEntry = {
  fn: SystemFn;
  runIf?: RunCondition;
};
