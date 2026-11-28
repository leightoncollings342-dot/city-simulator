// FILE PATH: components/world/DirtCubes.tsx
// (project root; if your project has a src/ folder, put it at src/components/world/DirtCubes.tsx)
"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { cubes, MAX_CUBES, stepCubes } from "./Dirt";

// Renders every dirt cube as one InstancedMesh and runs their physics.
export default function DirtCubes() {
  const mesh = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);

  useFrame((_, dt) => {
    stepCubes(Math.min(dt, 0.05));
    const m = mesh.current;
    for (let i = 0; i < cubes.length; i++) {
      const c = cubes[i];
      dummy.position.set(c.x, c.y, c.z);
      dummy.rotation.set(0, c.r, 0);
      dummy.scale.setScalar(c.s);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, color.set(c.color));
    }
    m.count = cubes.length;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, MAX_CUBES]} castShadow receiveShadow frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={1} />
    </instancedMesh>
  );
}