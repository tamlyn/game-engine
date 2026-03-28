import { trait } from "koota";
import { Vector3, Euler } from "three";

export const Transform = trait(() => ({
  position: new Vector3(),
  rotation: new Euler(),
  scale: new Vector3(1, 1, 1),
}));
