import type { World } from "koota";
import { Transform } from "../traits/transform";
import { Ref } from "../traits/ref";

export function syncView(world: World): void {
  world.query(Transform, Ref).updateEach(([transform, ref]) => {
    if (!ref.object) return;
    ref.object.position.copy(transform.position);
    ref.object.rotation.copy(transform.rotation);
    ref.object.scale.copy(transform.scale);
  });
}
