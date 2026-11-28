"use client";
import { MutableRefObject, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const SKIN = "#f1c27d";
const SHIRT = "#e4572e";
const PANTS = "#2b3a67";
const SHOES = "#1f1f1f";
const HAIR = "#3b2a20";

// speed: 0 = standing, 1 = walking, 2 = running (written by WalkMode each frame)
export default function Person({ speed }: { speed: MutableRefObject<number> }) {
  const body = useRef<THREE.Group>(null!);
  const lLeg = useRef<THREE.Group>(null!);
  const rLeg = useRef<THREE.Group>(null!);
  const lArm = useRef<THREE.Group>(null!);
  const rArm = useRef<THREE.Group>(null!);
  const phase = useRef(0);
  const amt = useRef(0);

  useFrame((_, dt) => {
    amt.current = THREE.MathUtils.lerp(amt.current, speed.current, 1 - Math.pow(0.0001, dt));
    phase.current += dt * (6 + 3 * amt.current);
    const swing = Math.sin(phase.current) * 0.7 * Math.min(amt.current, 1.5);
    lLeg.current.rotation.x = swing;
    rLeg.current.rotation.x = -swing;
    lArm.current.rotation.x = -swing;
    rArm.current.rotation.x = swing;
    body.current.position.y = Math.abs(Math.sin(phase.current)) * 0.03 * Math.min(amt.current, 1.5);
  });

  return (
    <group scale={0.8}>
      <group ref={body}>
        {/* legs (pivot at the hip) */}
        <group ref={lLeg} position={[-0.08, 0.5, 0]}>
          <mesh position-y={-0.25} castShadow>
            <boxGeometry args={[0.13, 0.5, 0.13]} />
            <meshStandardMaterial color={PANTS} />
          </mesh>
          <mesh position={[0, -0.48, 0.03]} castShadow>
            <boxGeometry args={[0.14, 0.06, 0.2]} />
            <meshStandardMaterial color={SHOES} />
          </mesh>
        </group>
        <group ref={rLeg} position={[0.08, 0.5, 0]}>
          <mesh position-y={-0.25} castShadow>
            <boxGeometry args={[0.13, 0.5, 0.13]} />
            <meshStandardMaterial color={PANTS} />
          </mesh>
          <mesh position={[0, -0.48, 0.03]} castShadow>
            <boxGeometry args={[0.14, 0.06, 0.2]} />
            <meshStandardMaterial color={SHOES} />
          </mesh>
        </group>

        {/* torso */}
        <mesh position-y={0.75} castShadow>
          <boxGeometry args={[0.36, 0.46, 0.2]} />
          <meshStandardMaterial color={SHIRT} />
        </mesh>

        {/* arms (pivot at the shoulder) */}
        <group ref={lArm} position={[-0.24, 0.95, 0]}>
          <mesh position-y={-0.2} castShadow>
            <boxGeometry args={[0.09, 0.4, 0.09]} />
            <meshStandardMaterial color={SHIRT} />
          </mesh>
          <mesh position-y={-0.43} castShadow>
            <sphereGeometry args={[0.05, 10, 10]} />
            <meshStandardMaterial color={SKIN} />
          </mesh>
        </group>
        <group ref={rArm} position={[0.24, 0.95, 0]}>
          <mesh position-y={-0.2} castShadow>
            <boxGeometry args={[0.09, 0.4, 0.09]} />
            <meshStandardMaterial color={SHIRT} />
          </mesh>
          <mesh position-y={-0.43} castShadow>
            <sphereGeometry args={[0.05, 10, 10]} />
            <meshStandardMaterial color={SKIN} />
          </mesh>
        </group>

        {/* neck + head */}
        <mesh position-y={1.0} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.06, 8]} />
          <meshStandardMaterial color={SKIN} />
        </mesh>
        <mesh position-y={1.16} castShadow>
          <sphereGeometry args={[0.13, 16, 16]} />
          <meshStandardMaterial color={SKIN} />
        </mesh>
        {/* hair */}
        <mesh position={[0, 1.18, -0.015]} castShadow>
          <sphereGeometry args={[0.14, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={HAIR} />
        </mesh>
        {/* eyes */}
        <mesh position={[-0.05, 1.17, 0.115]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshStandardMaterial color="#111" />
        </mesh>
        <mesh position={[0.05, 1.17, 0.115]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshStandardMaterial color="#111" />
        </mesh>
      </group>
    </group>
  );
}