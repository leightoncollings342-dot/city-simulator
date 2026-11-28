// FILE PATH: app/page.tsx
// (project root; if your project has a src/ folder, put it at src/app/page.tsx)
"use client";
import dynamic from "next/dynamic";

const Game = dynamic(() => import("../components/Game"), { ssr: false });

export default function Page() {
  return <Game />;
}