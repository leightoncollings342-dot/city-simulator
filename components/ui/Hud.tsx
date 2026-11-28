"use client";

import { Tile, useCity, COST } from "@/store/useCity";


const TILES: { id: Tile; label: string; emoji: string }[] = [
  { id: "road", label: "Road", emoji: "🛣️" },
  { id: "house", label: "House", emoji: "🏠" },
  { id: "shop", label: "Shop", emoji: "🏪" },
  { id: "park", label: "Park", emoji: "🌳" },
];

export default function Hud() {
  const { mode, setMode, selected, select, money } = useCity();
  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4 text-white">
      <div className="flex items-start justify-between">
        <div className="pointer-events-auto rounded-xl bg-black/60 px-4 py-2 text-lg font-semibold backdrop-blur">
          💰 ${money.toLocaleString()}
        </div>
        <button
          onClick={() => setMode(mode === "build" ? "walk" : "build")}
          className="pointer-events-auto rounded-xl bg-indigo-600 px-4 py-2 font-semibold shadow hover:bg-indigo-500"
        >
          {mode === "build" ? "🚶 Walk the city" : "🏗️ Back to building"}
        </button>
      </div>

      {mode === "build" ? (
        <div className="pointer-events-auto mx-auto flex gap-2 rounded-2xl bg-black/60 p-2 backdrop-blur">
          {TILES.map((t) => (
            <button
              key={t.id}
              onClick={() => select(t.id)}
              className={`flex w-24 flex-col items-center rounded-xl px-3 py-2 transition ${
                selected === t.id ? "bg-white text-black" : "hover:bg-white/20"
              }`}
            >
              <span className="text-2xl">{t.emoji}</span>
              <span className="text-sm font-medium">{t.label}</span>
              <span className="text-xs opacity-70">${COST[t.id]}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="mx-auto rounded-xl bg-black/60 px-4 py-2 text-sm backdrop-blur">
          W/S move · A/D turn · Shift run
        </div>
      )}
    </div>
  );
}
