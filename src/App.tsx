import { Canvas } from "@react-three/fiber";
import { GameProvider, GameLoop } from "./engine";
import { PlayerRenderer } from "./game/renderers/PlayerRenderer";
import { CameraRenderer } from "./game/renderers/CameraRenderer";
import { createApp } from "./game/setup";

const app = createApp();

export default function App() {
  return (
    <GameProvider app={app}>
      <Canvas>
        <GameLoop />
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        <gridHelper args={[20, 20, "#888888", "#444444"]} />
        <PlayerRenderer />
        <CameraRenderer />
      </Canvas>
    </GameProvider>
  );
}
