"use client";
import { Canvas } from "@react-three/fiber";
import { KeyboardControls, Sky } from "@react-three/drei";
import { useCity } from "../store/useCity";
import Hud from "./ui/Hud";
import Buildings from "./world/Buildings";
import BuildMode from "./modes/BuildMode";
import WalkMode2 from "./modes/WalkMode2";

const keys = [
  { name: "forward", keys: ["KeyW", "ArrowUp"] },
  { name: "back", keys: ["KeyS", "ArrowDown"] },
  { name: "left", keys: ["KeyA", "ArrowLeft"] },
  { name: "right", keys: ["KeyD", "ArrowRight"] },
  { name: "run", keys: ["ShiftLeft"] },
];

export default function Game() {
  const mode = useCity((s) => s.mode);
  return (
    <div className="relative h-screen w-screen overflow-hidden bg-sky-200">
      <KeyboardControls map={keys}>
        <Canvas shadows camera={{ fov: 50, position: [0, 20, 12] }}>
          <Sky sunPosition={[50, 40, 20]} />
          <ambientLight intensity={0.6} />
          <directionalLight position={[30, 40, 20]} intensity={1.2} castShadow />
          <mesh rotation-x={-Math.PI / 2} position-y={-0.01} receiveShadow>
            <planeGeometry args={[400, 400]} />
            <meshStandardMaterial color="#6fae5b" />
          </mesh>
          <Buildings />
          {mode === "build" ? <BuildMode /> : <WalkMode2 />}
        </Canvas>
      </KeyboardControls>
      <Hud />
    </div>
  );
}