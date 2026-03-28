import { Canvas } from "@react-three/fiber";
import { GameProvider, GameLoop } from "./engine";
import { PhysicsProvider } from "./engine/components/PhysicsProvider";
import { PlayerRenderer } from "./game/renderers/PlayerRenderer";
import { CameraRenderer } from "./game/renderers/CameraRenderer";
import { FallingCubes } from "./game/renderers/FallingCubes";
import { Ground } from "./game/renderers/Ground";
import { HUD } from "./game/renderers/HUD";
import { createApp } from "./game/setup";

const app = createApp();

export default function App() {
  return (
    <GameProvider app={app}>
      <Canvas shadows>
        <GameLoop />
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 5, 5]} intensity={1} castShadow />
        <PhysicsProvider>
          <Ground />
          <FallingCubes />
          <PlayerRenderer />
        </PhysicsProvider>
        <CameraRenderer />
      </Canvas>
      <HUD />
    </GameProvider>
  );
}
