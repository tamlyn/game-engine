import { useCallback } from "react";
import { useQueryFirst } from "koota/react";
import type { Entity } from "koota";
import type { Object3D } from "three";
import { Transform } from "../../engine/traits/transform";
import { Ref } from "../../engine/traits/ref";
import { Spinning } from "../traits/spinning";

export function CubeRenderer() {
  const entity = useQueryFirst(Transform, Spinning);
  if (!entity) return null;
  return <CubeView entity={entity} />;
}

function CubeView({ entity }: { entity: Entity }) {
  const bindRef = useCallback(
    (obj: Object3D | null) => {
      if (!obj) return;
      entity.set(Ref, { object: obj });
    },
    [entity],
  );

  return (
    <mesh ref={bindRef}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#e06050" />
    </mesh>
  );
}
