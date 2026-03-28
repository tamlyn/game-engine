import { describe, it, expect, beforeEach } from "vitest";
import { createWorld } from "koota";
import { Input } from "../traits/input";
import { pollInput, _keyState } from "./poll-input";

describe("pollInput", () => {
  beforeEach(() => {
    _keyState.forward = 0;
    _keyState.strafe = 0;
    _keyState.jump = false;
    _keyState.sprint = false;
  });

  it("copies key state to Input trait on entities", () => {
    const world = createWorld();
    const entity = world.spawn(Input);

    _keyState.forward = 1;
    _keyState.strafe = -1;
    _keyState.jump = true;

    pollInput(world);

    const input = entity.get(Input)!;
    expect(input.forward).toBe(1);
    expect(input.strafe).toBe(-1);
    expect(input.jump).toBe(true);

    entity.destroy();
    world.destroy();
  });

  it("leaves entities without Input unaffected", () => {
    const world = createWorld();
    _keyState.forward = 1;
    pollInput(world);
    world.destroy();
  });
});
