// FILE PATH: components/world/Excavator.tsx
// (project root; if your project has a src/ folder, put it at src/components/world/Excavator.tsx)
"use client";
import { RefObject, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

type V3 = [number, number, number];

function makeLabel(text: string) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f2b705";
  g.fillRect(0, 0, 512, 128);
  g.fillStyle = "#111";
  g.font = "bold 84px Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 256, 68);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeMats() {
  return {
    yellow: new THREE.MeshStandardMaterial({ color: "#f2b705", roughness: 0.45, metalness: 0.25 }),
    dark: new THREE.MeshStandardMaterial({ color: "#2b2b2b", roughness: 0.7, metalness: 0.4 }),
    black: new THREE.MeshStandardMaterial({ color: "#161616", roughness: 0.6, metalness: 0.3 }),
    rubber: new THREE.MeshStandardMaterial({ color: "#151515", roughness: 0.95, metalness: 0 }),
    steel: new THREE.MeshStandardMaterial({ color: "#6b6b6b", roughness: 0.4, metalness: 0.8 }),
    chrome: new THREE.MeshStandardMaterial({ color: "#d4d4d4", roughness: 0.2, metalness: 1 }),
    bucket: new THREE.MeshStandardMaterial({ color: "#4a4a45", roughness: 0.55, metalness: 0.6 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: "#aee0ff", transparent: true, opacity: 0.35, roughness: 0.05, side: THREE.DoubleSide,
    }),
    label: new THREE.MeshStandardMaterial({ map: makeLabel("DIGGER 490"), roughness: 0.6 }),
  };
}
type Mats = ReturnType<typeof makeMats>;

// box (rounded if r > 0)
function B({ s, p, m, r = 0, rot }: { s: V3; p: V3; m: THREE.Material; r?: number; rot?: V3 }) {
  return r > 0 ? (
    <RoundedBox args={s} radius={r} smoothness={3} position={p} rotation={rot} castShadow material={m} />
  ) : (
    <mesh position={p} rotation={rot} castShadow material={m}>
      <boxGeometry args={s} />
    </mesh>
  );
}

function Cyl({ r, h, p, m, rot }: { r: number; h: number; p: V3; m: THREE.Material; rot?: V3 }) {
  return (
    <mesh position={p} rotation={rot} castShadow material={m}>
      <cylinderGeometry args={[r, r, h, 14]} />
    </mesh>
  );
}

const SIDE: V3 = [0, 0, Math.PI / 2];

function Track({ x, m }: { x: number; m: Mats }) {
  const side = Math.sign(x);
  const pads = Array.from({ length: 18 }, (_, i) => -0.68 + i * 0.08);
  const rollers = [-0.4, -0.15, 0.1, 0.35];
  return (
    <group position={[x, 0, 0]}>
      <B s={[0.22, 0.24, 1.4]} p={[0, 0.12, 0]} m={m.rubber} r={0.1} />
      {pads.map((z) => (
        <B key={z} s={[0.24, 0.02, 0.05]} p={[0, 0.245, z]} m={m.dark} />
      ))}
      <B s={[0.05, 0.14, 1.0]} p={[side * 0.12, 0.14, 0]} m={m.yellow} r={0.015} />
      {rollers.map((z) => (
        <Cyl key={z} r={0.05} h={0.03} p={[side * 0.15, 0.06, z]} m={m.chrome} rot={SIDE} />
      ))}
      <Cyl r={0.1} h={0.04} p={[side * 0.14, 0.14, -0.62]} m={m.steel} rot={SIDE} />
      <Cyl r={0.09} h={0.04} p={[side * 0.14, 0.14, 0.62]} m={m.steel} rot={SIDE} />
    </group>
  );
}

const Z = new THREE.Vector3(0, 0, 1);

// Hydraulic ram stretched between two anchor points, updated every frame
function Ram({ a, b, root, r, m }: {
  a: RefObject<THREE.Object3D>; b: RefObject<THREE.Object3D>; root: RefObject<THREE.Object3D>;
  r: number; m: Mats;
}) {
  const g = useRef<THREE.Group>(null!);
  const barrel = useRef<THREE.Group>(null!);
  const rod = useRef<THREE.Group>(null!);
  const t = useMemo(() => ({ p1: new THREE.Vector3(), p2: new THREE.Vector3(), d: new THREE.Vector3() }), []);

  useFrame(() => {
    if (!a.current || !b.current || !root.current || !g.current) return;
    a.current.getWorldPosition(t.p1);
    b.current.getWorldPosition(t.p2);
    root.current.worldToLocal(t.p1);
    root.current.worldToLocal(t.p2);
    t.d.subVectors(t.p2, t.p1);
    const len = t.d.length();
    if (len < 1e-4) return;
    g.current.position.copy(t.p1);
    g.current.quaternion.setFromUnitVectors(Z, t.d.normalize());
    barrel.current.position.z = len * 0.28;
    barrel.current.scale.z = len * 0.56;
    rod.current.position.z = len * 0.78;
    rod.current.scale.z = len * 0.44;
  });

  return (
    <group ref={g}>
      <group ref={barrel}>
        <mesh rotation-x={Math.PI / 2} castShadow material={m.dark}>
          <cylinderGeometry args={[r, r, 1, 10]} />
        </mesh>
      </group>
      <group ref={rod}>
        <mesh rotation-x={Math.PI / 2} castShadow material={m.chrome}>
          <cylinderGeometry args={[r * 0.6, r * 0.6, 1, 10]} />
        </mesh>
      </group>
    </group>
  );
}

// Modelled on a large crawler excavator: long tracks, big rear counterweight, cab at front-left,
// banana-bend boom, long stick, backhoe bucket that opens TOWARD the machine.
export default function Excavator({ boom, stick, bucket }: {
  boom: RefObject<THREE.Group>; stick: RefObject<THREE.Group>; bucket: RefObject<THREE.Group>;
}) {
  const m = useMemo(makeMats, []);
  const self = useRef<THREE.Group>(null!);
  const beacon = useRef<THREE.MeshStandardMaterial>(null!);

  const boomCylBase = useRef<THREE.Group>(null!);
  const boomCylTop = useRef<THREE.Group>(null!);
  const stickCylBase = useRef<THREE.Group>(null!);
  const stickCylTop = useRef<THREE.Group>(null!);
  const bucketCylBase = useRef<THREE.Group>(null!);
  const bucketCylTop = useRef<THREE.Group>(null!);

  useFrame(({ clock }) => {
    if (beacon.current) beacon.current.emissiveIntensity = 1.2 + Math.sin(clock.elapsedTime * 7);
  });

  return (
    <group ref={self}>
      {/* undercarriage */}
      <Track x={-0.34} m={m} />
      <Track x={0.34} m={m} />
      <B s={[0.6, 0.18, 0.95]} p={[0, 0.3, 0]} m={m.yellow} r={0.03} />
      <Cyl r={0.34} h={0.05} p={[0, 0.41, 0]} m={m.steel} />

      {/* house deck */}
      <B s={[0.92, 0.1, 1.2]} p={[0, 0.48, 0]} m={m.yellow} r={0.03} />

      {/* engine hood with black top panel and hand rails */}
      <B s={[0.84, 0.3, 0.55]} p={[0, 0.68, -0.25]} m={m.yellow} r={0.05} />
      <B s={[0.7, 0.03, 0.45]} p={[0, 0.845, -0.25]} m={m.black} />
      {([[-0.3, -0.45], [0.3, -0.45], [-0.3, -0.05], [0.3, -0.05]] as [number, number][]).map(([x, z]) => (
        <Cyl key={`${x},${z}`} r={0.012} h={0.16} p={[x, 0.92, z]} m={m.yellow} />
      ))}
      <Cyl r={0.012} h={0.4} p={[-0.3, 1.0, -0.25]} m={m.yellow} rot={[Math.PI / 2, 0, 0]} />
      <Cyl r={0.012} h={0.4} p={[0.3, 1.0, -0.25]} m={m.yellow} rot={[Math.PI / 2, 0, 0]} />
      <Cyl r={0.025} h={0.3} p={[0.3, 1.0, -0.42]} m={m.dark} />

      {/* big rear counterweight */}
      <B s={[0.88, 0.4, 0.22]} p={[0, 0.73, -0.62]} m={m.yellow} r={0.06} />
      <B s={[0.8, 0.03, 0.2]} p={[0, 0.945, -0.62]} m={m.black} />

      {/* cab, front-left */}
      <B s={[0.44, 0.14, 0.5]} p={[-0.22, 0.6, 0.22]} m={m.yellow} r={0.02} />
      {([[-0.43, -0.02], [-0.01, -0.02], [-0.43, 0.46], [-0.01, 0.46]] as [number, number][]).map(([x, z]) => (
        <B key={`${x},${z}`} s={[0.03, 0.5, 0.03]} p={[x, 0.92, z]} m={m.black} />
      ))}
      <mesh position={[-0.22, 0.92, 0.22]} material={m.glass}>
        <boxGeometry args={[0.42, 0.5, 0.48]} />
      </mesh>
      <B s={[0.5, 0.05, 0.56]} p={[-0.22, 1.2, 0.22]} m={m.yellow} r={0.015} />
      <B s={[0.5, 0.03, 0.14]} p={[-0.22, 1.17, 0.56]} m={m.dark} rot={[0.25, 0, 0]} />
      <B s={[0.18, 0.22, 0.18]} p={[-0.22, 0.8, 0.14]} m={m.dark} r={0.03} />
      <B s={[0.18, 0.26, 0.04]} p={[-0.22, 0.92, 0.04]} m={m.dark} r={0.015} />
      <mesh position={[-0.22, 1.25, 0.1]}>
        <cylinderGeometry args={[0.025, 0.03, 0.04, 10]} />
        <meshStandardMaterial ref={beacon} color="#ff7a00" emissive="#ff7a00" emissiveIntensity={1.5} />
      </mesh>

      {/* ram anchor on the body + boom hub */}
      <group ref={boomCylBase} position={[0.24, 0.5, 0.25]} />
      <Cyl r={0.07} h={0.24} p={[0.24, 0.62, 0.45]} m={m.dark} rot={SIDE} />

      {/* boom -> stick -> bucket (rotated by DigMode) */}
      <group ref={boom} position={[0.24, 0.62, 0.45]}>
        <B s={[0.16, 0.2, 0.62]} p={[0, 0, 0.31]} m={m.yellow} r={0.03} />
        <mesh position={[0.082, 0, 0.31]} rotation-y={Math.PI / 2} material={m.label}>
          <planeGeometry args={[0.5, 0.11]} />
        </mesh>
        <mesh position={[-0.082, 0, 0.31]} rotation-y={-Math.PI / 2} material={m.label}>
          <planeGeometry args={[0.5, 0.11]} />
        </mesh>
        <group ref={boomCylTop} position={[0, -0.11, 0.3]} />

        {/* the bend in the boom */}
        <group position={[0, 0, 0.62]} rotation={[0.45, 0, 0]}>
          <B s={[0.14, 0.17, 0.55]} p={[0, 0, 0.275]} m={m.yellow} r={0.03} />
          <group ref={stickCylBase} position={[0, 0.12, 0.05]} />

          <group ref={stick} position={[0, 0, 0.55]}>
            <B s={[0.11, 0.12, 0.7]} p={[0, 0, 0.35]} m={m.yellow} r={0.025} />
            <group ref={stickCylTop} position={[0, 0.1, 0.06]} />
            <group ref={bucketCylBase} position={[0, 0.1, 0.22]} />

            {/* bucket: back plate is on the far side, the opening and teeth face the machine (-z) */}
            <group ref={bucket} position={[0, 0, 0.7]}>
              <B s={[0.3, 0.24, 0.025]} p={[0, -0.11, 0.08]} m={m.bucket} />
              <B s={[0.3, 0.025, 0.26]} p={[0, -0.23, -0.045]} m={m.bucket} />
              {[-0.15, 0.15].map((x) => (
                <B key={x} s={[0.025, 0.25, 0.27]} p={[x, -0.115, -0.04]} m={m.bucket} />
              ))}
              <B s={[0.3, 0.03, 0.04]} p={[0, -0.235, -0.19]} m={m.bucket} />
              {[0, 1, 2, 3, 4].map((i) => (
                <B key={i} s={[0.03, 0.03, 0.08]} p={[-0.12 + i * 0.06, -0.235, -0.23]} m={m.chrome} rot={[-0.3, 0, 0]} />
              ))}
              <group ref={bucketCylTop} position={[0, 0.06, 0.1]} />
            </group>
          </group>
        </group>
      </group>

      {/* hydraulic rams */}
      <Ram a={boomCylBase} b={boomCylTop} root={self} r={0.035} m={m} />
      <Ram a={stickCylBase} b={stickCylTop} root={self} r={0.03} m={m} />
      <Ram a={bucketCylBase} b={bucketCylTop} root={self} r={0.025} m={m} />
    </group>
  );
}