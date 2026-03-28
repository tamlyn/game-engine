import { trait } from "koota";
import { Vector3 } from "three";

export const IsPlayer = trait();

export const Movement = trait(() => ({
  velocity: new Vector3(),
  speed: 5,
  damping: 0.9,
}));
