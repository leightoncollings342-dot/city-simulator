// FILE PATH: store/useCity.ts
// (project root; if your project has a src/ folder, put it at src/store/useCity.ts)
import { create } from "zustand";

export type Tile = "road" | "house" | "shop" | "park" | "pit";
export const COST: Record<Tile, number> = { road: 10, house: 100, shop: 250, park: 50, pit: 0 };
export const SOLID: Tile[] = ["house", "shop"]; // blocks walking
export const DIGGER_COST = 500;

type CityState = {
  mode: "build" | "walk" | "dig";
  selected: Tile;
  tiles: Record<string, Tile>; // key "x,z"
  money: number;
  hasDigger: boolean;
  buyDigger: () => boolean; // true if owned (or just bought)
  setMode: (m: "build" | "walk" | "dig") => void;
  select: (t: Tile) => void;
  place: (x: number, z: number) => void;
  remove: (x: number, z: number) => void;
  dig: (x: number, z: number) => Tile | "dirt"; // returns what was dug up
};

export const useCity = create<CityState>((set, get) => ({
  mode: "build",
  selected: "road",
  tiles: {},
  money: 5000,
  hasDigger: false,
  setMode: (mode) => set({ mode }),
  select: (selected) => set({ selected }),
  buyDigger: () => {
    const { hasDigger, money } = get();
    if (hasDigger) return true;
    if (money < DIGGER_COST) return false;
    set({ hasDigger: true, money: money - DIGGER_COST });
    return true;
  },
  place: (x, z) => {
    const { tiles, selected, money } = get();
    const key = `${x},${z}`;
    if (tiles[key] || money < COST[selected]) return;
    set({ tiles: { ...tiles, [key]: selected }, money: money - COST[selected] });
  },
  dig: (x, z) => {
    const key = `${x},${z}`;
    const { tiles } = get();
    const t = tiles[key];
    if (t) {
      get().remove(x, z);
      return t;
    }
    set({ tiles: { ...tiles, [key]: "pit" } });
    return "dirt";
  },
  remove: (x, z) => {
    const key = `${x},${z}`;
    const { tiles, money } = get();
    if (!tiles[key]) return;
    const { [key]: removed, ...rest } = tiles;
    set({ tiles: rest, money: money + Math.floor(COST[removed] / 2) });
  },
}));