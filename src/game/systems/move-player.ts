import type { World } from "koota";
import { Vector3 } from "three";
import { Transform } from "../../engine/traits/transform";
import { Time } from "../../engine/traits/time";
import { Input } from "../../engine/traits/input";
import { IsPlayer, Movement } from "../traits/player";

const _forward = new Vector3();
const _right = new Vector3();

export function movePlayer(world: World): void {
  const time = world.get(Time);
  if (!time) return;

  world
    .query(IsPlayer, Transform, Movement, Input)
    .updateEach(([transform, movement, input]) => {
      _forward.set(0, 0, -1).applyEuler(transform.rotation);
      _right.set(1, 0, 0).applyEuler(transform.rotation);

      const dt = time.fixedDelta;
      const acceleration = movement.speed * dt;
      movement.velocity.addScaledVector(_forward, input.forward * acceleration);
      movement.velocity.addScaledVector(_right, input.strafe * acceleration);

      transform.position.addScaledVector(movement.velocity, dt);

      movement.velocity.multiplyScalar(movement.damping);
    });
}
