// FILE PATH: components/modes/BuildMode.tsx
// (project root; if your project has a src/ folder, put it at src/components/modes/BuildMode.tsx)
"use client";
import { useEffect, useState } from "react";
import { useThree } from "@react-three/fiber";
import { MapControls } from "@react-three/drei";
import { useCity } from "../../store/useCity";

export default function BuildMode() {
  const { place, remove } = useCity();
  const camera = useThree((s) => s.camera);
  const [hover, setHover] = useState<[number, number] | null>(null);

  useEffect(() => {
    camera.position.set(0, 20, 12);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  return (
    <>
      {/* left-drag pans, click places, right-click removes, wheel zooms */}
      <MapControls enableRotate={false} minDistance={5} maxDistance={60} />
      <gridHelper args={[200, 200, "#00000033", "#00000022"]} position-y={0.005} />

      <mesh
        rotation-x={-Math.PI / 2}
        onPointerMove={(e) => setHover([Math.round(e.point.x), Math.round(e.point.z)])}
        onPointerLeave={() => setHover(null)}
        onClick={(e) => place(Math.round(e.point.x), Math.round(e.point.z))}
        onContextMenu={(e) => remove(Math.round(e.point.x), Math.round(e.point.z))}
      >
        <planeGeometry args={[200, 200]} />
        <meshBasicMaterial visible={false} />
      </mesh>

      {hover && (
        <mesh position={[hover[0], 0.05, hover[1]]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.5} />
        </mesh>
      )}
    </>
  );
}