import { useCallback } from "react";
import { useQueryFirst } from "koota/react";
import type { Entity } from "koota";
import type { Object3D } from "three";
import { Transform } from "../../engine/traits/transform";
import { Ref } from "../../engine/traits/ref";
import { IsPlayer } from "../traits/player";

export function PlayerRenderer() {
  const entity = useQueryFirst(IsPlayer, Transform);
  if (!entity) return null;
  return <PlayerView entity={entity} />;
}

function PlayerView({ entity }: { entity: Entity }) {
  const bindRef = useCallback(
    (obj: Object3D | null) => {
      if (!obj) return;
      entity.set(Ref, { object: obj });
    },
    [entity],
  );

  return (
    <mesh ref={bindRef}>
      <boxGeometry args={[1, 1.5, 1]} />
      <meshStandardMaterial color="#4488cc" />
    </mesh>
  );
}
