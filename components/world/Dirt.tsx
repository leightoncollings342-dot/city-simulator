// FILE PATH: components/world/dirt.ts
// (project root; if your project has a src/ folder, put it at src/components/world/dirt.ts)
// Dirt cubes that spill out of the bucket. Plain module state (not React state) so it stays fast.

export type Cube = {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  s: number; r: number; color: string; settled: boolean;
};

export const MAX_CUBES = 900;
export const cubes: Cube[] = [];

const CELL = 0.1; // pile grid: cubes stack on each other per cell
const heights = new Map<string, number>();
const keyOf = (x: number, z: number) => `${Math.round(x / CELL)},${Math.round(z / CELL)}`;

const DIRT = ["#7a5a3a", "#6b4a2b", "#8a6a45", "#5c4028"];
const PALETTE: Record<string, string[]> = {
  dirt: DIRT,
  pit: DIRT,
  road: ["#3b3b40", "#4a4a50", "#2e2e33"],
  park: ["#4c9a3f", "#2f7a2f", "#7a5a3a"],
  house: ["#e8d5b5", "#b5483a", "#d9c3a0"],
  shop: ["#5b8dd6", "#4a78bd", "#9fb8e0"],
};

export function spawnCubes(
  x: number, y: number, z: number, kind: string, count: number, fx: number, fz: number
) {
  const colors = PALETTE[kind] ?? DIRT;
  for (let i = 0; i < count; i++) {
    if (cubes.length >= MAX_CUBES) {
      const old = cubes.shift()!;
      if (old.settled) {
        const k = keyOf(old.x, old.z);
        heights.set(k, Math.max(0, (heights.get(k) ?? 0) - old.s));
      }
    }
    cubes.push({
      x: x + (Math.random() - 0.5) * 0.2,
      y: y + Math.random() * 0.1,
      z: z + (Math.random() - 0.5) * 0.2,
      vx: fx * (0.3 + Math.random() * 1.2) + (Math.random() - 0.5),
      vy: 0.5 + Math.random() * 1.5,
      vz: fz * (0.3 + Math.random() * 1.2) + (Math.random() - 0.5),
      s: 0.05 + Math.random() * 0.06,
      r: Math.random() * Math.PI,
      color: colors[Math.floor(Math.random() * colors.length)],
      settled: false,
    });
  }
}

export function stepCubes(dt: number) {
  for (const c of cubes) {
    if (c.settled) continue;
    c.vy -= 14 * dt;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.z += c.vz * dt;
    const k = keyOf(c.x, c.z);
    const h = heights.get(k) ?? 0;
    if (c.y - c.s / 2 <= h && c.vy < 0) {
      c.y = h + c.s / 2;
      c.vx = 0; c.vy = 0; c.vz = 0;
      c.settled = true;
      heights.set(k, h + c.s);
    }
  }
}