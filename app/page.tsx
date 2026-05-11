"use client";
import { useState } from "react";
import { SimulationCanvas } from "../src/components/SimulationCanvas";

export default function Home() {
  const [started, setStarted] = useState(false);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-0 bg-black overflow-hidden">
      {!started ? (
        <button
          onClick={() => setStarted(true)}
          className="px-8 py-3 bg-white text-black font-semibold rounded-full hover:bg-gray-200 transition-colors duration-300 tracking-wider uppercase text-sm"
        >
          Play Simulation
        </button>
      ) : (
        <SimulationCanvas />
      )}
    </main>
  );
}
