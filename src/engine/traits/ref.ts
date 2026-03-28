import { trait } from "koota";
import type { Object3D } from "three";

export const Ref = trait(() => ({
  object: null as Object3D | null,
}));
