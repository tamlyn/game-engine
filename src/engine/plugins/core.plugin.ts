import type { App } from "../app";
import { Schedule } from "../schedule";
import { Time } from "../traits/time";
import { syncView } from "../systems/sync-view";

function updateTime(app: App): void {
  app.addSystem(Schedule.PreUpdate, (world) => {
    world.set(Time, {
      delta: app.frameDelta,
      elapsed: app.frameElapsed,
      fixedDelta: app.fixedTimestep,
    });
  });
}

export function corePlugin(app: App): void {
  app.world.add(Time);
  updateTime(app);
  app.addSystem(Schedule.PostUpdate, syncView);
}
