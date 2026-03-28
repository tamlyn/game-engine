import { describe, it, expect, vi } from "vitest";
import { App } from "./app";
import { Schedule } from "./schedule";
import type { Plugin } from "./plugin";

describe("App", () => {
  describe("plugins", () => {
    it("builds a function plugin when added", () => {
      const app = new App();
      const plugin = vi.fn();
      app.addPlugin(plugin);
      expect(plugin).toHaveBeenCalledWith(app);
    });

    it("builds an object plugin when added", () => {
      const app = new App();
      const build = vi.fn();
      const plugin: Plugin = { name: "TestPlugin", build };
      app.addPlugin(plugin);
      expect(build).toHaveBeenCalledWith(app);
    });

    it("deduplicates function plugins by reference", () => {
      const app = new App();
      const plugin = vi.fn();
      app.addPlugin(plugin);
      app.addPlugin(plugin);
      expect(plugin).toHaveBeenCalledTimes(1);
    });

    it("deduplicates object plugins by name", () => {
      const app = new App();
      const build1 = vi.fn();
      const build2 = vi.fn();
      app.addPlugin({ name: "Same", build: build1 });
      app.addPlugin({ name: "Same", build: build2 });
      expect(build1).toHaveBeenCalledTimes(1);
      expect(build2).not.toHaveBeenCalled();
    });
  });

  describe("systems", () => {
    it("registers systems to a schedule", () => {
      const app = new App();
      const system = vi.fn();
      app.addSystem(Schedule.Update, system);
      app.runFrame(1 / 60, 1 / 60);
      expect(system).toHaveBeenCalledWith(app.world);
    });

    it("runs systems in registration order within a schedule", () => {
      const app = new App();
      const order: number[] = [];
      app.addSystem(Schedule.Update, () => order.push(1));
      app.addSystem(Schedule.Update, () => order.push(2));
      app.addSystem(Schedule.Update, () => order.push(3));
      app.runFrame(1 / 60, 1 / 60);
      expect(order).toEqual([1, 2, 3]);
    });

    it("runs schedules in correct order", () => {
      const app = new App();
      const order: string[] = [];
      app.addSystem(Schedule.PostUpdate, () => order.push("PostUpdate"));
      app.addSystem(Schedule.Update, () => order.push("Update"));
      app.addSystem(Schedule.PreUpdate, () => order.push("PreUpdate"));
      app.runFrame(1 / 60, 1 / 60);
      expect(order).toEqual(["PreUpdate", "Update", "PostUpdate"]);
    });

    it("runs Startup systems only on the first frame", () => {
      const app = new App();
      const startup = vi.fn();
      app.addSystem(Schedule.Startup, startup);
      app.runFrame(1 / 60, 1 / 60);
      app.runFrame(1 / 60, 2 / 60);
      expect(startup).toHaveBeenCalledTimes(1);
    });

    it("skips a system when its runIf condition returns false", () => {
      const app = new App();
      const system = vi.fn();
      app.addSystem(Schedule.Update, system, { runIf: () => false });
      app.runFrame(1 / 60, 1 / 60);
      expect(system).not.toHaveBeenCalled();
    });

    it("runs a system when its runIf condition returns true", () => {
      const app = new App();
      const system = vi.fn();
      app.addSystem(Schedule.Update, system, { runIf: () => true });
      app.runFrame(1 / 60, 1 / 60);
      expect(system).toHaveBeenCalled();
    });
  });
});
