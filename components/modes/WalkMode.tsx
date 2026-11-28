"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import { useCity, SOLID } from "../../store/useCity";
import Person from "../world/Person";

export default function WalkMode() {
  const player = useRef<THREE.Group>(null!);
  const [, getKeys] = useKeyboardControls();
  const yaw = useRef(0);
  const speedRef = useRef(0); // read by <Person/> to animate

  // spawn on the road tile closest to the origin
  const spawn = useMemo(() => {
    const { tiles } = useCity.getState();
    let best: [number, number] = [0, 0];
    let bestD = Infinity;
    for (const [k, t] of Object.entries(tiles)) {
      if (t !== "road") continue;
      const [x, z] = k.split(",").map(Number);
      const d = x * x + z * z;
      if (d < bestD) { bestD = d; best = [x, z]; }
    }
    return best;
  }, []);

  const blocked = (x: number, z: number) => {
    const t = useCity.getState().tiles[`${Math.round(x)},${Math.round(z)}`];
    return !!t && SOLID.includes(t);
  };

  useFrame(({ camera }, dt) => {
    const k = getKeys();
    const p = player.current;
    const speed = (k.run ? 7 : 3.5) * dt;

    yaw.current += ((k.left ? 1 : 0) - (k.right ? 1 : 0)) * 2.2 * dt;
    p.rotation.y = yaw.current;

    const move = (k.forward ? 1 : 0) - (k.back ? 1 : 0);
    speedRef.current = move === 0 ? 0 : k.run ? 2 : 1;

    const dx = Math.sin(yaw.current) * move * speed;
    const dz = Math.cos(yaw.current) * move * speed;
    // axis-separated so you slide along building walls
    if (!blocked(p.position.x + dx, p.position.z)) p.position.x += dx;
    if (!blocked(p.position.x, p.position.z + dz)) p.position.z += dz;

    const back = new THREE.Vector3(-Math.sin(yaw.current) * 5, 3, -Math.cos(yaw.current) * 5);
    camera.position.lerp(p.position.clone().add(back), 1 - Math.pow(0.001, dt));
    camera.lookAt(p.position.x, p.position.y + 1, p.position.z);
  });

  return (
    <group ref={player} position={[spawn[0], 0, spawn[1]]}>
      <Person speed={speedRef} />
    </group>
  );
}