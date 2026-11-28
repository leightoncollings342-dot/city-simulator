// FILE PATH: components/ui/Hud.tsx
// (project root; if your project has a src/ folder, put it at src/components/ui/Hud.tsx)
"use client";
import { useCity, type Tile, COST, DIGGER_COST } from "../../store/useCity";

const TILES: { id: Tile; label: string; emoji: string }[] = [
  { id: "road", label: "Road", emoji: "🛣️" },
  { id: "house", label: "House", emoji: "🏠" },
  { id: "shop", label: "Shop", emoji: "🏪" },
  { id: "park", label: "Park", emoji: "🌳" },
];

const MODES = [
  { id: "build", label: "🏗️ Build" },
  { id: "walk", label: "🚶 Walk" },
  { id: "dig", label: "🚜 Dig" },
] as const;

export default function Hud() {
  const { mode, setMode, selected, select, money, hasDigger, buyDigger } = useCity();
  const canAffordDigger = money >= DIGGER_COST;

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4 text-white">
      <div className="flex items-start justify-between">
        <div className="pointer-events-auto rounded-xl bg-black/60 px-4 py-2 text-lg font-semibold backdrop-blur">
          💰 ${money.toLocaleString()}
        </div>
        <div className="pointer-events-auto flex gap-1 rounded-xl bg-black/60 p-1 backdrop-blur">
          {MODES.map((m) => {
            const locked = m.id === "dig" && !hasDigger;
            return (
              <button
                key={m.id}
                disabled={locked}
                title={locked ? "Buy the digger in the build bar first" : undefined}
                onClick={() => setMode(m.id)}
                className={`rounded-lg px-3 py-2 font-semibold transition ${
                  mode === m.id ? "bg-indigo-600" : "hover:bg-white/20"
                } ${locked ? "cursor-not-allowed opacity-40 hover:bg-transparent" : ""}`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {mode === "build" && (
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

          {/* digger: buy once, then click to jump in and drive it */}
          <div className="mx-1 w-px bg-white/20" />
          <button
            onClick={() => {
              if (buyDigger()) setMode("dig");
            }}
            disabled={!hasDigger && !canAffordDigger}
            className={`flex w-24 flex-col items-center rounded-xl px-3 py-2 transition ${
              !hasDigger && !canAffordDigger
                ? "cursor-not-allowed opacity-40"
                : "bg-yellow-500/90 text-black hover:bg-yellow-400"
            }`}
          >
            <span className="text-2xl">🚜</span>
            <span className="text-sm font-medium">Digger</span>
            <span className="text-xs opacity-80">
              {hasDigger ? "Owned · Drive" : `$${DIGGER_COST}`}
            </span>
          </button>
        </div>
      )}
      {mode === "walk" && (
        <div className="mx-auto rounded-xl bg-black/60 px-4 py-2 text-sm backdrop-blur">
          W/S move · A/D turn · Shift run · drag to look · scroll to zoom
        </div>
      )}
      {mode === "dig" && (
        <div className="mx-auto rounded-xl bg-black/60 px-4 py-2 text-sm backdrop-blur">
          W/S drive · A/D turn · Space or E to dig · drag to look · scroll to zoom
        </div>
      )}
    </div>
  );
}