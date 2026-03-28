import { useFrame } from "@react-three/fiber";
import { useApp } from "./GameProvider";

export function GameLoop() {
  const app = useApp();
  useFrame((state, delta) => {
    app.runFrame(delta, state.clock.elapsedTime);
  });
  return null;
}
