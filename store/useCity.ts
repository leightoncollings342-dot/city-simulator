import { create } from "zustand";

export type Tile = "road" | "house" | "shop" | "park";
export const COST: Record<Tile, number> = { road: 10, house: 100, shop: 250, park: 50 };
export const SOLID: Tile[] = ["house", "shop"]; // blocks walking

type CityState = {
  mode: "build" | "walk";
  selected: Tile;
  tiles: Record<string, Tile>; // key "x,z"
  money: number;
  setMode: (m: "build" | "walk") => void;
  select: (t: Tile) => void;
  place: (x: number, z: number) => void;
  remove: (x: number, z: number) => void;
};

export const useCity = create<CityState>((set, get) => ({
  mode: "build",
  selected: "road",
  tiles: {},
  money: 5000,
  setMode: (mode) => set({ mode }),
  select: (selected) => set({ selected }),
  place: (x, z) => {
    const { tiles, selected, money } = get();
    const key = `${x},${z}`;
    if (tiles[key] || money < COST[selected]) return;
    set({ tiles: { ...tiles, [key]: selected }, money: money - COST[selected] });
  },
  remove: (x, z) => {
    const key = `${x},${z}`;
    const { tiles, money } = get();
    if (!tiles[key]) return;
    const { [key]: removed, ...rest } = tiles;
    set({ tiles: rest, money: money + Math.floor(COST[removed] / 2) });
  },
}));
