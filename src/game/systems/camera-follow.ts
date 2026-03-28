import type { World } from "koota";
import { Vector3 } from "three";
import { Transform } from "../../engine/traits/transform";
import { Time } from "../../engine/traits/time";
import { IsPlayer } from "../traits/player";
import { IsCamera } from "../traits/camera";

const OFFSET = new Vector3(0, 3, 6);
const SMOOTHING = 5;
const _targetPos = new Vector3();

export function cameraFollow(world: World): void {
  const time = world.get(Time);
  if (!time) return;

  const player = world.queryFirst(IsPlayer, Transform);
  if (!player) return;

  const playerTransform = player.get(Transform)!;

  world.query(IsCamera, Transform).updateEach(([camTransform]) => {
    _targetPos.copy(playerTransform.position).add(OFFSET);

    const factor = 1 - Math.exp(-SMOOTHING * time.delta);
    camTransform.position.lerp(_targetPos, factor);

    camTransform.rotation.set(
      Math.atan2(
        -(playerTransform.position.y - camTransform.position.y),
        camTransform.position.distanceTo(playerTransform.position),
      ),
      0,
      0,
    );
  });
}
