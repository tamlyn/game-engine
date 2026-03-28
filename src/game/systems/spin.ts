import type { World } from "koota";
import { Transform } from "../../engine/traits/transform";
import { Time } from "../../engine/traits/time";
import { Spinning } from "../traits/spinning";

export function spin(world: World): void {
  const time = world.get(Time);
  if (!time) return;
  world.query(Transform, Spinning).updateEach(([transform, spinning]) => {
    transform.rotation.y += spinning.speed * time.delta;
  });
}
