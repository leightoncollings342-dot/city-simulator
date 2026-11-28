"use client";

import { Tile, useCity } from "@/store/useCity";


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
