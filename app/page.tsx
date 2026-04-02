'use client';

import { useRef, useState, type WheelEvent } from 'react';
import ChaosGameCanvas from '@/components/ChaosGameCanvas';
import ControlPanel from '@/components/ControlPanel';

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [iterations, setIterations] = useState(25000);
  const [speed, setSpeed] = useState(70);
  const [isRunning, setIsRunning] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pointSize, setPointSize] = useState(1);
  const [colorMode, setColorMode] = useState<'single' | 'gradient' | 'random' | 'nebula'>('gradient');
  const [sides, setSides] = useState(3);
  const [ratio, setRatio] = useState(0.5);
  const [lockRepeats, setLockRepeats] = useState(false);
  const [showVertices, setShowVertices] = useState(true);

  const resetAndRun = () => {
    setIsRunning(false);
    window.setTimeout(() => setIsRunning(true), 60);
  };

  const handleWheelZoom = (event: WheelEvent<HTMLDivElement>) => {
    if (event.deltaY === 0) return;
    event.preventDefault();

    const delta = event.deltaY > 0 ? -0.06 : 0.06;
    const nextZoom = Math.min(2.2, Math.max(0.6, Number((zoom + delta).toFixed(2))));
    setZoom(nextZoom);
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#07111d] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_34%),radial-gradient(circle_at_80%_20%,_rgba(167,139,250,0.12),_transparent_30%),radial-gradient(circle_at_50%_100%,_rgba(14,165,233,0.12),_transparent_32%)]" />
      <div className="absolute inset-0 opacity-[0.06] bg-grid-radial bg-[size:54px_54px]" />

      <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-5 sm:px-6 lg:px-8">
        <header className="mb-5 flex flex-col gap-3 rounded-[1.75rem] border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-xl sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center rounded-full border border-cyan-300/20 bg-cyan-400/10 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.35em] text-cyan-100">
              Chaos Game
            </div>
            <h1 className="mt-3 font-display text-4xl leading-none text-white sm:text-5xl">
              A clearer view of the fractal
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Zoom in and out, keep the triangle readable, and focus on the structure instead of the UI noise.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              ['Sides', `${sides}`],
              ['Ratio', `${Math.round(ratio * 100)}%`],
              ['Zoom', `${Math.round(zoom * 100)}%`],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
                <div className="text-[0.62rem] uppercase tracking-[0.3em] text-slate-400">{label}</div>
                <div className="mt-2 font-display text-xl text-white">{value}</div>
              </div>
            ))}
          </div>
        </header>

        <div className="grid gap-5 lg:grid-cols-[1.45fr_0.92fr]">
          <section className="rounded-[1.75rem] border border-white/10 bg-white/5 p-3 shadow-aurora backdrop-blur-xl sm:p-4">
            <ChaosGameCanvas
              canvasRef={canvasRef}
              iterations={iterations}
              speed={speed}
              isRunning={isRunning}
              zoom={zoom}
              pointSize={pointSize}
              colorMode={colorMode}
              sides={sides}
              ratio={ratio}
              lockRepeats={lockRepeats}
              showVertices={showVertices}
              onWheel={handleWheelZoom}
              onComplete={() => setIsRunning(false)}
            />
          </section>

          <aside className="rounded-[1.75rem] border border-white/10 bg-white/5 p-4 shadow-aurora backdrop-blur-xl sm:p-5">
            <ControlPanel
              canvasRef={canvasRef}
              iterations={iterations}
              setIterations={setIterations}
              speed={speed}
              setSpeed={setSpeed}
              isRunning={isRunning}
              setIsRunning={setIsRunning}
              zoom={zoom}
              setZoom={setZoom}
              pointSize={pointSize}
              setPointSize={setPointSize}
              colorMode={colorMode}
              setColorMode={setColorMode}
              sides={sides}
              setSides={setSides}
              ratio={ratio}
              setRatio={setRatio}
              lockRepeats={lockRepeats}
              setLockRepeats={setLockRepeats}
              showVertices={showVertices}
              setShowVertices={setShowVertices}
              onReset={resetAndRun}
            />
          </aside>
        </div>
      </div>
    </main>
  );
}
