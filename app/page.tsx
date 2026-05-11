import { SimulationCanvas } from "../src/components/SimulationCanvas";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-0 bg-black overflow-hidden">
      <SimulationCanvas />
    </main>
  );
}
