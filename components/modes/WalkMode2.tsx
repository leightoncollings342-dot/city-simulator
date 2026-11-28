// FILE PATH: components/modes/WalkMode2.tsx
// (project root; if your project has a src/ folder, put it at src/components/modes/WalkMode2.tsx)
"use client";
import { useMemo, useRef, type Ref } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import { useCity, SOLID } from "../../store/useCity";
import { useOrbitInput } from "./useOrbitInput";

const SKIN = "#f1c27d";
const JACKET = "#1fa2ff";
const PANTS = "#2b3a67";
const SHOES = "#f5f5f5";
const HAIR = "#2a1d16";
const BAG = "#ff7a00";

function Limb({ g, pos, w, h, color, end }: {
  g: Ref<THREE.Group>; pos: [number, number, number];
  w: number; h: number; color: string; end: "shoe" | "hand";
}) {
  return (
    <group ref={g} position={pos}>
      <mesh position-y={-h / 2} castShadow>
        <boxGeometry args={[w, h, w]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {end === "shoe" ? (
        <mesh position={[0, -h - 0.02, 0.04]} castShadow>
          <boxGeometry args={[w + 0.02, 0.08, 0.22]} />
          <meshStandardMaterial color={SHOES} />
        </mesh>
      ) : (
        <mesh position-y={-h - 0.03} castShadow>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshStandardMaterial color={SKIN} />
        </mesh>
      )}
    </group>
  );
}

function Person({ speed }: { speed: React.MutableRefObject<number> }) {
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
    const a = Math.min(amt.current, 1.5);
    const s = Math.sin(phase.current) * 0.8 * a;
    lLeg.current.rotation.x = s;
    rLeg.current.rotation.x = -s;
    lArm.current.rotation.x = -s;
    rArm.current.rotation.x = s;
    body.current.position.y = Math.abs(Math.sin(phase.current)) * 0.04 * a;
    body.current.rotation.x = 0.12 * a; // lean into the run
  });

  return (
    <group scale={0.9}>
      {/* "you are here" ring so the player is unmistakable */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.03}>
        <ringGeometry args={[0.38, 0.48, 32]} />
        <meshBasicMaterial color="#ffd400" side={THREE.DoubleSide} />
      </mesh>

      <group ref={body}>
        <Limb g={lLeg} pos={[-0.09, 0.5, 0]} w={0.14} h={0.5} color={PANTS} end="shoe" />
        <Limb g={rLeg} pos={[0.09, 0.5, 0]} w={0.14} h={0.5} color={PANTS} end="shoe" />

        {/* jacket torso + backpack */}
        <mesh position-y={0.76} castShadow>
          <boxGeometry args={[0.4, 0.5, 0.22]} />
          <meshStandardMaterial color={JACKET} />
        </mesh>
        <mesh position={[0, 0.78, -0.18]} castShadow>
          <boxGeometry args={[0.28, 0.34, 0.14]} />
          <meshStandardMaterial color={BAG} />
        </mesh>

        <Limb g={lArm} pos={[-0.27, 0.98, 0]} w={0.1} h={0.4} color={JACKET} end="hand" />
        <Limb g={rArm} pos={[0.27, 0.98, 0]} w={0.1} h={0.4} color={JACKET} end="hand" />

        {/* neck, head, hair, eyes */}
        <mesh position-y={1.04} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 0.08, 8]} />
          <meshStandardMaterial color={SKIN} />
        </mesh>
        <mesh position-y={1.22} castShadow>
          <sphereGeometry args={[0.16, 18, 18]} />
          <meshStandardMaterial color={SKIN} />
        </mesh>
        <mesh position={[0, 1.245, -0.02]} castShadow>
          <sphereGeometry args={[0.17, 18, 18, 0, Math.PI * 2, 0, Math.PI / 1.9]} />
          <meshStandardMaterial color={HAIR} />
        </mesh>
        {[-0.06, 0.06].map((x) => (
          <mesh key={x} position={[x, 1.23, 0.14]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshStandardMaterial color="#111" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function WalkMode2() {
  const player = useRef<THREE.Group>(null!);
  const [, getKeys] = useKeyboardControls();
  const yaw = useRef(0);
  const speedRef = useRef(0);
  const model = useRef<THREE.Group>(null!); // the visible person, turns independently
  const turn = useRef(0);
  const target = useRef(0);
  const orbit = useOrbitInput(3.1, 0.5, 1.5, 14);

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
    const step = (k.run ? 7 : 3.5) * dt;

    yaw.current += ((k.left ? 1 : 0) - (k.right ? 1 : 0)) * 2.4 * dt;
    p.rotation.y = yaw.current;

    const move = (k.forward ? 1 : 0) - (k.back ? 1 : 0);
    speedRef.current = move === 0 ? 0 : k.run ? 2 : 1;

    // face the way you're moving: turn around when walking backwards, keep facing that way when you stop
    if (move > 0) target.current = 0;
    if (move < 0) target.current = Math.PI;
    turn.current = THREE.MathUtils.lerp(turn.current, target.current, 1 - Math.pow(0.0001, dt));
    model.current.rotation.y = turn.current;

    const dx = Math.sin(yaw.current) * move * step;
    const dz = Math.cos(yaw.current) * move * step;
    if (!blocked(p.position.x + dx, p.position.z)) p.position.x += dx;
    if (!blocked(p.position.x, p.position.z + dz)) p.position.z += dz;

    // mouse-orbit camera: drag to rotate, wheel to zoom
    const o = orbit.current;
    if (move !== 0 || k.left || k.right) o.yaw = THREE.MathUtils.lerp(o.yaw, 0, 1 - Math.pow(0.05, dt));
    const ang = yaw.current + o.yaw;
    const horiz = o.dist * Math.cos(o.pitch);
    const off = new THREE.Vector3(-Math.sin(ang) * horiz, o.dist * Math.sin(o.pitch), -Math.cos(ang) * horiz);
    camera.position.lerp(p.position.clone().add(off), 1 - Math.pow(0.001, dt));
    camera.lookAt(p.position.x, p.position.y + 0.9, p.position.z);
  });

  return (
    <group ref={player} position={[spawn[0], 0, spawn[1]]}>
      <group ref={model}>
        <Person speed={speedRef} />
      </group>
    </group>
  );
}