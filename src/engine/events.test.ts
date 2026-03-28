import { describe, it, expect } from "vitest";
import { EventBus } from "./events";

describe("EventBus", () => {
  it("emits and reads events in the same frame", () => {
    const bus = new EventBus();
    bus.emit("hit", { damage: 10 });
    const events = bus.read<{ damage: number }>("hit");
    expect(events).toEqual([{ damage: 10 }]);
  });

  it("returns empty array for unknown event types", () => {
    const bus = new EventBus();
    expect(bus.read("nothing")).toEqual([]);
  });

  it("accumulates multiple events of the same type", () => {
    const bus = new EventBus();
    bus.emit("hit", { damage: 10 });
    bus.emit("hit", { damage: 20 });
    const events = bus.read<{ damage: number }>("hit");
    expect(events).toHaveLength(2);
    expect(events[0].damage).toBe(10);
    expect(events[1].damage).toBe(20);
  });

  it("double-buffers: events survive one flush then clear", () => {
    const bus = new EventBus();
    bus.emit("hit", { damage: 10 });
    bus.flush();
    expect(bus.read("hit")).toEqual([{ damage: 10 }]);
    bus.flush();
    expect(bus.read("hit")).toEqual([]);
  });

  it("has() returns true when events exist", () => {
    const bus = new EventBus();
    expect(bus.has("hit")).toBe(false);
    bus.emit("hit", { damage: 10 });
    expect(bus.has("hit")).toBe(true);
  });
});
