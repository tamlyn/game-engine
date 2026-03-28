import { useCallback } from "react";
import { useQueryFirst, useTrait } from "koota/react";
import type { Entity } from "koota";
import { PerspectiveCamera } from "@react-three/drei";
import type { PerspectiveCamera as PerspectiveCameraType } from "three";
import { Transform } from "../../engine/traits/transform";
import { Ref } from "../../engine/traits/ref";
import { IsCamera } from "../traits/camera";

export function CameraRenderer() {
  const entity = useQueryFirst(IsCamera, Transform);
  if (!entity) return null;
  return <CameraView entity={entity} />;
}

function CameraView({ entity }: { entity: Entity }) {
  const transform = useTrait(entity, Transform);

  const bindRef = useCallback(
    (cam: PerspectiveCameraType | null) => {
      if (!cam) return;
      entity.set(Ref, { object: cam });
    },
    [entity],
  );

  return (
    <PerspectiveCamera
      ref={bindRef}
      makeDefault
      position={transform ? [transform.position.x, transform.position.y, transform.position.z] : [0, 2, 5]}
    />
  );
}
