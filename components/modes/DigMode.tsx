// FILE PATH: components/modes/DigMode.tsx
// (project root; if your project has a src/ folder, put it at src/components/modes/DigMode.tsx)
"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import { useCity, SOLID } from "../../store/useCity";
import Excavator from "../world/Excavator";
import { spawnCubes } from "../world/Dirt";
import { useOrbitInput } from "./useOrbitInput";

const DIG_DIST = 2.3; // how far in front of the machine the bucket bites
const DIG_SECONDS = 2.6;

// dig cycle keyframes: [time 0..1, boom, stick, bucket]
const KEYS: [number, number, number, number][] = [
  [0.0, -0.45, 0.6, 0.5], // rest / carry
  [0.25, 0.05, -0.15, -0.25], // reach out, bucket open, teeth down
  [0.55, -0.1, 0.7, 1.0], // drag toward the machine and curl (scoop)
  [0.75, -0.45, 0.6, 1.0], // lift, full of dirt
  [0.9, -0.45, 0.6, -0.1], // dump: uncurl, dirt falls out
  [1.0, -0.45, 0.6, 0.5], // back to rest
];

function pose(t: number): [number, number, number] {
  for (let i = 0; i < KEYS.length - 1; i++) {
    const a = KEYS[i];
    const b = KEYS[i + 1];
    if (t <= b[0]) {
      const u = (t - a[0]) / (b[0] - a[0]);
      const e = u * u * (3 - 2 * u);
      return [a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e, a[3] + (b[3] - a[3]) * e];
    }
  }
  const l = KEYS[KEYS.length - 1];
  return [l[1], l[2], l[3]];
}

export default function DigMode() {
  const root = useRef<THREE.Group>(null!);
  const boom = useRef<THREE.Group>(null!);
  const stick = useRef<THREE.Group>(null!);
  const bucket = useRef<THREE.Group>(null!);
  const [, getKeys] = useKeyboardControls();
  const yaw = useRef(0);
  const dig = useRef(-1); // -1 = idle, otherwise progress 0..1
  const bitten = useRef(false);
  const dumped = useRef(false);
  const dugType = useRef<string>("dirt");
  const orbit = useOrbitInput(6.5, 0.55, 3, 24);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  // a focused HUD button would otherwise swallow Space; also stop Space scrolling the page
  useEffect(() => {
    (document.activeElement as HTMLElement | null)?.blur();
    const stop = (e: KeyboardEvent) => { if (e.code === "Space") e.preventDefault(); };
    window.addEventListener("keydown", stop);
    return () => window.removeEventListener("keydown", stop);
  }, []);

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
    const p = root.current;

    yaw.current += ((k.left ? 1 : 0) - (k.right ? 1 : 0)) * 1.4 * dt;
    p.rotation.y = yaw.current;
    const fx = Math.sin(yaw.current);
    const fz = Math.cos(yaw.current);

    // drive (can't be driven through buildings: dig them first)
    const move = (k.forward ? 1 : 0) - (k.back ? 1 : 0);
    const step = move * 2.2 * dt;
    const nx = p.position.x + fx * step;
    const nz = p.position.z + fz * step;
    if (!blocked(nx + fx * 0.8 * Math.sign(move), nz + fz * 0.8 * Math.sign(move))) {
      p.position.x = nx;
      p.position.z = nz;
    }

    // dig cycle: reach, scoop, lift, dump
    if (k.dig && dig.current < 0) {
      dig.current = 0;
      bitten.current = false;
      dumped.current = false;
    }
    if (dig.current >= 0) {
      dig.current += dt / DIG_SECONDS;
      const t = Math.min(dig.current, 1);
      if (!bitten.current && t >= 0.3) {
        bitten.current = true; // the bucket bites: remove the tile / open a pit
        dugType.current = useCity.getState().dig(
          Math.round(p.position.x + fx * DIG_DIST),
          Math.round(p.position.z + fz * DIG_DIST)
        );
      }
      if (!dumped.current && t >= 0.88) {
        dumped.current = true; // dump: cubes pour out of the bucket
        bucket.current.getWorldPosition(tmp);
        const kind = dugType.current;
        spawnCubes(tmp.x, tmp.y - 0.05, tmp.z, kind, kind === "dirt" || kind === "pit" ? 14 : 26, fx, fz);
      }
      if (dig.current >= 1) dig.current = -1;
    }
    const [bm, st, bk] = pose(dig.current < 0 ? 0 : dig.current);
    boom.current.rotation.x = bm;
    stick.current.rotation.x = st;
    bucket.current.rotation.x = bk;

    // mouse-orbit camera: drag to rotate, wheel to zoom
    const o = orbit.current;
    if (move !== 0 || k.left || k.right) o.yaw = THREE.MathUtils.lerp(o.yaw, 0, 1 - Math.pow(0.05, dt));
    const ang = yaw.current + o.yaw;
    const horiz = o.dist * Math.cos(o.pitch);
    const off = new THREE.Vector3(-Math.sin(ang) * horiz, o.dist * Math.sin(o.pitch), -Math.cos(ang) * horiz);
    camera.position.lerp(p.position.clone().add(off), 1 - Math.pow(0.001, dt));
    camera.lookAt(p.position.x, p.position.y + 0.6, p.position.z);
  });

  return (
    <group ref={root} position={[spawn[0], 0, spawn[1]]}>
      <Excavator boom={boom} stick={stick} bucket={bucket} />
    </group>
  );
}