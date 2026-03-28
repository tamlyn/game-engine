import { RigidBody } from "@react-three/rapier";

export function FallingCubes() {
  const cubes = [
    { position: [-2, 5, -2] as [number, number, number], color: "#e06050" },
    { position: [0, 7, 0] as [number, number, number], color: "#5060e0" },
    { position: [2, 9, 2] as [number, number, number], color: "#e0c050" },
  ];

  return (
    <>
      {cubes.map((cube, i) => (
        <RigidBody key={i} colliders="cuboid" position={cube.position}>
          <mesh castShadow>
            <boxGeometry args={[0.8, 0.8, 0.8]} />
            <meshStandardMaterial color={cube.color} />
          </mesh>
        </RigidBody>
      ))}
    </>
  );
}
