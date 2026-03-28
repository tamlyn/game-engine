import { trait } from "koota";

export const Input = trait({
  forward: 0,
  strafe: 0,
  jump: false,
  sprint: false,
  mouseDeltaX: 0,
  mouseDeltaY: 0,
  pointerLocked: false,
});
