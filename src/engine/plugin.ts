import type { App } from "./app";

export type PluginFn = (app: App) => void;

export type PluginObject = {
  name: string;
  build: (app: App) => void;
};

export type Plugin = PluginFn | PluginObject;

export function getPluginId(plugin: Plugin): string | Plugin {
  if (typeof plugin === "function") return plugin;
  return plugin.name;
}

export function buildPlugin(plugin: Plugin, app: App): void {
  if (typeof plugin === "function") {
    plugin(app);
  } else {
    plugin.build(app);
  }
}
