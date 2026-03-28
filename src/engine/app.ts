import { createWorld, type World } from "koota";
import { Schedule, type SystemFn, type SystemEntry, type RunCondition } from "./schedule";
import { type Plugin, getPluginId, buildPlugin } from "./plugin";

export class App {
  readonly world: World;

  private schedules = new Map<Schedule, SystemEntry[]>();
  private plugins = new Set<string | Plugin>();
  private startupRan = false;
  private fixedAccumulator = 0;
  readonly fixedTimestep = 1 / 60;
  frameDelta = 0;
  frameElapsed = 0;

  constructor() {
    this.world = createWorld();
    for (const schedule of Object.values(Schedule)) {
      this.schedules.set(schedule, []);
    }
  }

  addPlugin(plugin: Plugin): this {
    const id = getPluginId(plugin);
    if (this.plugins.has(id)) return this;
    this.plugins.add(id);
    buildPlugin(plugin, this);
    return this;
  }

  addSystem(
    schedule: Schedule,
    fn: SystemFn,
    options?: { runIf?: RunCondition },
  ): this {
    const entry: SystemEntry = { fn, runIf: options?.runIf };
    this.schedules.get(schedule)!.push(entry);
    return this;
  }

  runFrame(delta: number, elapsed: number): void {
    this.frameDelta = delta;
    this.frameElapsed = elapsed;

    if (!this.startupRan) {
      this.runSchedule(Schedule.Startup);
      this.startupRan = true;
    }

    this.runSchedule(Schedule.PreUpdate);

    this.fixedAccumulator += delta;
    while (this.fixedAccumulator >= this.fixedTimestep) {
      this.runSchedule(Schedule.FixedUpdate);
      this.fixedAccumulator -= this.fixedTimestep;
    }

    this.runSchedule(Schedule.Update);
    this.runSchedule(Schedule.PostUpdate);
  }

  private runSchedule(schedule: Schedule): void {
    const entries = this.schedules.get(schedule)!;
    for (const entry of entries) {
      if (entry.runIf && !entry.runIf(this.world)) continue;
      entry.fn(this.world);
    }
  }
}
