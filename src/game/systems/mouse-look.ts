import type { World } from "koota";
import { MathUtils } from "three";
import { Transform } from "../../engine/traits/transform";
import { Input } from "../../engine/traits/input";
import { IsPlayer } from "../traits/player";

const SENSITIVITY = 0.002;
const MAX_PITCH = Math.PI / 2 - 0.01;

export function mouseLook(world: World): void {
  world
    .query(IsPlayer, Transform, Input)
    .updateEach(([transform, input]) => {
      if (!input.pointerLocked) return;

      transform.rotation.y -= input.mouseDeltaX * SENSITIVITY;
      transform.rotation.x -= input.mouseDeltaY * SENSITIVITY;
      transform.rotation.x = MathUtils.clamp(
        transform.rotation.x,
        -MAX_PITCH,
        MAX_PITCH,
      );
    });
}
