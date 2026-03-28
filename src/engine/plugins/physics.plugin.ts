import type { App } from "../app";

export type PhysicsConfig = {
  gravity?: [number, number, number];
  timestep?: "vary" | number;
};

const DEFAULT_CONFIG: PhysicsConfig = {
  gravity: [0, -9.81, 0],
  timestep: "vary",
};

let _config = DEFAULT_CONFIG;

export function getPhysicsConfig(): PhysicsConfig {
  return _config;
}

export function physicsPlugin(config: Partial<PhysicsConfig> = {}) {
  return function physicsPluginBuild(_app: App): void {
    _config = { ...DEFAULT_CONFIG, ...config };
  };
}
