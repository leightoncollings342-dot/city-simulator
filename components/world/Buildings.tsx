// FILE PATH: components/world/Buildings.tsx
// (project root; if your project has a src/ folder, put it at src/components/world/Buildings.tsx)
"use client";
import { useCity, Tile } from "../../store/useCity";

function TileMesh({ type }: { type: Tile }) {
  switch (type) {
    case "road":
      return (
        <mesh position-y={0.025} receiveShadow>
          <boxGeometry args={[1, 0.05, 1]} />
          <meshStandardMaterial color="#3b3b40" />
        </mesh>
      );
    case "house":
      return (
        <group>
          <mesh position-y={0.35} castShadow>
            <boxGeometry args={[0.8, 0.7, 0.8]} />
            <meshStandardMaterial color="#e8d5b5" />
          </mesh>
          <mesh position-y={0.85} rotation-y={Math.PI / 4} castShadow>
            <coneGeometry args={[0.65, 0.4, 4]} />
            <meshStandardMaterial color="#b5483a" />
          </mesh>
        </group>
      );
    case "shop":
      return (
        <mesh position-y={0.75} castShadow>
          <boxGeometry args={[0.9, 1.5, 0.9]} />
          <meshStandardMaterial color="#5b8dd6" />
        </mesh>
      );
    case "pit":
      return (
        <group>
          <mesh position-y={0.012} receiveShadow>
            <boxGeometry args={[0.96, 0.02, 0.96]} />
            <meshStandardMaterial color="#7a5a3a" roughness={1} />
          </mesh>
          <mesh position-y={0.024}>
            <boxGeometry args={[0.7, 0.02, 0.7]} />
            <meshStandardMaterial color="#3d2b1a" roughness={1} />
          </mesh>
          <mesh position={[0.34, 0.04, 0.34]} scale={[1, 0.5, 1]} castShadow>
            <sphereGeometry args={[0.16, 10, 8]} />
            <meshStandardMaterial color="#8a6a45" roughness={1} />
          </mesh>
        </group>
      );
    case "park":
      return (
        <group>
          <mesh position-y={0.02}>
            <boxGeometry args={[1, 0.04, 1]} />
            <meshStandardMaterial color="#4c9a3f" />
          </mesh>
          <mesh position-y={0.4} castShadow>
            <sphereGeometry args={[0.28, 12, 12]} />
            <meshStandardMaterial color="#2f7a2f" />
          </mesh>
        </group>
      );
  }
}

// Simple version: one group per tile. Swap to <Instances> once you have hundreds.
export default function Buildings() {
  const tiles = useCity((s) => s.tiles);
  return (
    <>
      {Object.entries(tiles).map(([key, type]) => {
        const [x, z] = key.split(",").map(Number);
        return (
          <group key={key} position={[x, 0, z]}>
            <TileMesh type={type} />
          </group>
        );
      })}
    </>
  );
}