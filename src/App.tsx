import { Canvas } from "@react-three/fiber";
import { GameProvider, GameLoop } from "./engine";
import { CubeRenderer } from "./game/renderers/CubeRenderer";
import { createApp } from "./game/setup";

const app = createApp();

export default function App() {
  return (
    <GameProvider app={app}>
      <Canvas>
        <GameLoop />
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        <CubeRenderer />
      </Canvas>
    </GameProvider>
  );
}
