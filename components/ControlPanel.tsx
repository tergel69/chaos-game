'use client';

import type { ReactNode, RefObject } from 'react';

type ColorMode = 'single' | 'gradient' | 'random' | 'nebula';

interface ControlPanelProps {
  canvasRef: RefObject<HTMLCanvasElement>;
  iterations: number;
  setIterations: (value: number) => void;
  speed: number;
  setSpeed: (value: number) => void;
  isRunning: boolean;
  setIsRunning: (value: boolean) => void;
  zoom: number;
  setZoom: (value: number) => void;
  pointSize: number;
  setPointSize: (value: number) => void;
  colorMode: ColorMode;
  setColorMode: (value: ColorMode) => void;
  sides: number;
  setSides: (value: number) => void;
  ratio: number;
  setRatio: (value: number) => void;
  lockRepeats: boolean;
  setLockRepeats: (value: boolean) => void;
  showVertices: boolean;
  setShowVertices: (value: boolean) => void;
  onReset: () => void;
}

const Button = ({
  active,
  children,
  onClick,
  className = '',
  disabled = false,
  ariaLabel,
}: {
  active?: boolean;
  children: ReactNode;
  onClick: () => void;
  className?: string;
  disabled?: boolean;
  ariaLabel?: string;
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    aria-label={ariaLabel}
    className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-300/50 ${
      active
        ? 'border-cyan-300/30 bg-cyan-400/15 text-cyan-50 shadow-[0_0_30px_rgba(34,211,238,0.14)]'
        : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
    } ${disabled ? 'cursor-not-allowed opacity-50' : ''} ${className}`}
  >
    {children}
  </button>
);

export default function ControlPanel({
  canvasRef,
  iterations,
  setIterations,
  speed,
  setSpeed,
  isRunning,
  setIsRunning,
  zoom,
  setZoom,
  pointSize,
  setPointSize,
  colorMode,
  setColorMode,
  sides,
  setSides,
  ratio,
  setRatio,
  lockRepeats,
  setLockRepeats,
  showVertices,
  setShowVertices,
  onReset,
}: ControlPanelProps) {
  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = `chaos-game-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-3xl text-white">Controls</h2>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          Keep the canvas focused, zoom in when the structure gets dense, and only show the essentials.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button
          active={isRunning}
          onClick={() => setIsRunning(!isRunning)}
          className="col-span-2"
          ariaLabel={isRunning ? 'Pause the fractal generation' : 'Start the fractal generation'}
        >
          {isRunning ? 'Pause the bloom' : 'Start the bloom'}
        </Button>
        <Button onClick={onReset} ariaLabel="Reset and restart the fractal">Reset and relaunch</Button>
        <Button onClick={handleDownload} ariaLabel="Download the current fract as PNG">Download render</Button>
      </div>

      <div className="space-y-4 rounded-[1.5rem] border border-white/10 bg-black/20 p-4">
        <Slider
          label={`Zoom ${Math.round(zoom * 100)}%`}
          value={zoom * 100}
          min={60}
          max={220}
          step={1}
          onChange={(value) => setZoom(value / 100)}
        />

        <div className="grid grid-cols-3 gap-2">
          <Button onClick={() => setZoom(Math.max(0.6, Math.round((zoom - 0.1) * 100) / 100))} ariaLabel="Zoom out">
            Zoom -
          </Button>
          <Button onClick={() => setZoom(1)} ariaLabel="Reset zoom to fit">Fit</Button>
          <Button onClick={() => setZoom(Math.min(2.2, Math.round((zoom + 0.1) * 100) / 100))} ariaLabel="Zoom in">
            Zoom +
          </Button>
        </div>

        <Slider
          label={`Iterations ${iterations.toLocaleString()}`}
          value={iterations}
          min={2000}
          max={100000}
          step={1000}
          disabled={isRunning}
          onChange={(value) => setIterations(value)}
        />

        <Slider
          label={`Render speed ${speed}`}
          value={speed}
          min={10}
          max={100}
          onChange={(value) => setSpeed(value)}
        />

        <Slider
          label={`Point size ${pointSize.toFixed(1)}px`}
          value={pointSize}
          min={0.5}
          max={3.5}
          step={0.5}
          disabled={isRunning}
          onChange={(value) => setPointSize(value)}
        />

        <Slider
          label={`Midpoint ratio ${Math.round(ratio * 100)}%`}
          value={ratio * 100}
          min={20}
          max={80}
          step={1}
          disabled={isRunning}
          onChange={(value) => setRatio(value / 100)}
        />
      </div>

      <div className="space-y-3 rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
        <div className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-400">
          Visual mode
        </div>
        <div className="grid grid-cols-2 gap-2">
          {(['single', 'gradient', 'random', 'nebula'] as const).map((mode) => (
            <Button key={mode} active={colorMode === mode} onClick={() => setColorMode(mode)} disabled={isRunning} ariaLabel={`Set color mode to ${mode}`}>
              {mode}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-3 rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
        <div className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-400">
          Rule modifiers
        </div>
        <Toggle
          label="Lock consecutive vertices"
          checked={lockRepeats}
          onChange={setLockRepeats}
          disabled={isRunning}
        />
        <Toggle
          label="Show vertex markers"
          checked={showVertices}
          onChange={setShowVertices}
          disabled={isRunning}
        />
      </div>

      <div className="rounded-[1.5rem] border border-white/10 bg-black/20 p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-400">Pattern</span>
          <span className="font-display text-2xl text-white">
            {sides === 3 ? 'Sierpinski triangle' : `${sides}-gon fractal`}
          </span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Stat label="Vertices" value={sides.toString()} />
          <Stat label="Rule" value={`${Math.round(ratio * 100)}% move`} />
          <Stat label="Mode" value={colorMode} />
        </div>
      </div>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  disabled = false,
  onChange,
  id,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
  onChange: (value: number) => void;
  id?: string;
}) {
  return (
    <div className="block space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span id={id} className="text-slate-300">{label}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-labelledby={id}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full cursor-pointer"
      />
    </div>
  );
}

function Toggle({
  label,
  checked,
  disabled = false,
  onChange,
  id,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
  id?: string;
}) {
  return (
    <button
      disabled={disabled}
      onClick={() => onChange(!checked)}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      id={id}
      className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition focus:outline-none focus:ring-2 focus:ring-cyan-300/50 ${
        checked
          ? 'border-cyan-300/30 bg-cyan-400/10 text-cyan-50'
          : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
      } ${disabled ? 'opacity-50' : ''}`}
    >
      <span className="text-sm">{label}</span>
      <span
        className={`h-6 w-11 rounded-full border p-0.5 transition ${
          checked ? 'border-cyan-300/40 bg-cyan-300/20' : 'border-white/10 bg-black/20'
        }`}
      >
        <span
          className={`block h-5 w-5 rounded-full bg-white shadow transition ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </span>
    </button>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
      <div className="text-[0.62rem] uppercase tracking-[0.3em] text-slate-500">{label}</div>
      <div className="mt-2 font-display text-xl text-white">{value}</div>
    </div>
  );
}
