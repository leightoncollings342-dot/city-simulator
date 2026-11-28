// FILE PATH: components/Game.tsx
// (project root; if your project has a src/ folder, put it at src/components/Game.tsx)
"use client";
import { Canvas } from "@react-three/fiber";
import { Environment, KeyboardControls, Sky } from "@react-three/drei";
import { Bloom, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useCity } from "../store/useCity";
import Hud from "./ui/Hud";
import Buildings from "./world/Buildings";
import DirtCubes from "./world/DirtCubes";
import BuildMode from "./modes/BuildMode";
import WalkMode2 from "./modes/WalkMode2";
import DigMode from "./modes/DigMode";

const keys = [
  { name: "forward", keys: ["KeyW", "ArrowUp"] },
  { name: "back", keys: ["KeyS", "ArrowDown"] },
  { name: "left", keys: ["KeyA", "ArrowLeft"] },
  { name: "right", keys: ["KeyD", "ArrowRight"] },
  { name: "run", keys: ["ShiftLeft"] },
  { name: "dig", keys: ["Space", "KeyE"] },
];

export default function Game() {
  const mode = useCity((s) => s.mode);
  return (
    <div className="relative h-screen w-screen overflow-hidden bg-sky-200">
      <KeyboardControls map={keys}>
        {/* flat = no built-in tone mapping; the ToneMapping effect below handles it */}
        <Canvas flat shadows="soft" dpr={[1, 2]} gl={{ antialias: false }} camera={{ fov: 50, position: [0, 20, 12] }}>
          <fog attach="fog" args={["#cfe0ee", 35, 150]} />
          <Sky sunPosition={[60, 35, 25]} turbidity={6} rayleigh={1.2} />
          {/* image-based lighting: soft sky light + reflections on the materials */}
          <Environment preset="city" environmentIntensity={0.5} />
          <ambientLight intensity={0.15} />
          <directionalLight
            position={[40, 35, 25]}
            intensity={2.4}
            color="#fff1dc"
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-bias={-0.0004}
            shadow-camera-left={-35}
            shadow-camera-right={35}
            shadow-camera-top={35}
            shadow-camera-bottom={-35}
            shadow-camera-near={1}
            shadow-camera-far={140}
          />

          <mesh rotation-x={-Math.PI / 2} position-y={-0.01} receiveShadow>
            <planeGeometry args={[400, 400]} />
            <meshStandardMaterial color="#5f9a4d" roughness={1} metalness={0} />
          </mesh>

          <Buildings />
          <DirtCubes />
          {mode === "build" && <BuildMode />}
          {mode === "walk" && <WalkMode2 />}
          {mode === "dig" && <DigMode />}

          <EffectComposer multisampling={4}>
            <Bloom intensity={0.25} luminanceThreshold={0.9} mipmapBlur />
            <Vignette offset={0.3} darkness={0.55} />
            <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          </EffectComposer>
        </Canvas>
      </KeyboardControls>
      <Hud />
    </div>
  );
}