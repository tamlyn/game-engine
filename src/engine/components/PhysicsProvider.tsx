import { Physics } from "@react-three/rapier";
import { getPhysicsConfig } from "../plugins/physics.plugin";

export function PhysicsProvider({ children }: { children: React.ReactNode }) {
  const config = getPhysicsConfig();
  return (
    <Physics gravity={config.gravity} timeStep={config.timestep}>
      {children}
    </Physics>
  );
}
