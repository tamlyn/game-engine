import type { App } from "../app";
import { Schedule } from "../schedule";
import { Time } from "../traits/time";
import { Events } from "../traits/events";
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

function flushEvents(app: App): void {
  app.addSystem(Schedule.PostUpdate, (world) => {
    world.get(Events)?.bus.flush();
  });
}

export function corePlugin(app: App): void {
  app.world.add(Time);
  app.world.add(Events);
  updateTime(app);
  app.addSystem(Schedule.PostUpdate, syncView);
  flushEvents(app);
}
