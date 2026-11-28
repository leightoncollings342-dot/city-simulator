// FILE PATH: components/modes/useOrbitInput.ts
// (project root; if your project has a src/ folder, put it at src/components/modes/useOrbitInput.ts)
import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// Mouse camera control for walk/dig modes: drag to orbit, wheel to zoom.
export function useOrbitInput(dist: number, pitch: number, min = 2, max = 18) {
  const gl = useThree((s) => s.gl);
  const o = useRef({ dist, pitch, yaw: 0 });

  useEffect(() => {
    const el = gl.domElement;
    let drag = false;
    let lx = 0;
    let ly = 0;

    const down = (e: PointerEvent) => {
      drag = true;
      lx = e.clientX;
      ly = e.clientY;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      o.current.yaw -= (e.clientX - lx) * 0.006;
      o.current.pitch = clamp(o.current.pitch + (e.clientY - ly) * 0.005, 0.1, 1.45);
      lx = e.clientX;
      ly = e.clientY;
    };
    const up = (e: PointerEvent) => {
      drag = false;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      o.current.dist = clamp(o.current.dist * Math.exp(e.deltaY * 0.001), min, max);
    };

    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("wheel", wheel);
    };
  }, [gl, min, max]);

  return o;
}