'use client';

import { useEffect, useMemo, useRef, type RefObject, type WheelEventHandler } from 'react';

type ColorMode = 'single' | 'gradient' | 'random' | 'nebula';

interface ChaosGameCanvasProps {
  canvasRef: RefObject<HTMLCanvasElement>;
  iterations: number;
  speed: number;
  isRunning: boolean;
  zoom: number;
  pointSize: number;
  colorMode: ColorMode;
  sides: number;
  ratio: number;
  lockRepeats: boolean;
  showVertices: boolean;
  onWheel?: WheelEventHandler<HTMLDivElement>;
  onComplete: () => void;
}

const CANVAS_RADIUS_FACTOR = 0.39;
const CANVAS_HEIGHT_OFFSET = 20;
const CANVAS_HEIGHT_FACTOR = 0.02;
const CANVAS_MAX_HEIGHT = 680;
const CANVAS_MIN_HEIGHT = 460;
const CANVAS_ASPECT_RATIO = 0.82;
const CANVAS_PADDING = 32;
const VERTEX_DOT_RADIUS = 4.5;
const VERTEX_GLOW_BLUR = 12;
const EDGE_LINE_WIDTH = 1.25;
const EDGE_OPACITY = 0.35;
const MIN_BATCH_SIZE = 50;
const SPEED_MULTIPLIER = 8;
const NEBULA_COLORS = ['#67e8f9', '#a78bfa', '#f472b6', '#facc15', '#34d399'];
const SINGLE_COLOR = '#67e8f9';
const VIGNETTE_INNER_RADIUS = 40;
const VIGNETTE_OUTER_FACTOR = 0.8;
const START_ANGLE = -Math.PI / 2;

interface Point {
  x: number;
  y: number;
}

function generateVertices(sides: number, width: number, height: number): Point[] {
  const radius = Math.min(width, height) * CANVAS_RADIUS_FACTOR;
  const centerX = width / 2;
  const centerY = height / 2 + Math.min(CANVAS_HEIGHT_OFFSET, height * CANVAS_HEIGHT_FACTOR);

  return Array.from({ length: sides }, (_, index) => {
    const angle = START_ANGLE + (index * Math.PI * 2) / sides;
    return {
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius,
    };
  });
}

function paintBackdrop(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, '#0b1220');
  gradient.addColorStop(0.55, '#0e1628');
  gradient.addColorStop(1, '#121b2f');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  const vignette = ctx.createRadialGradient(
    width / 2,
    height / 2,
    VIGNETTE_INNER_RADIUS,
    width / 2,
    height / 2,
    Math.max(width, height) * VIGNETTE_OUTER_FACTOR,
  );
  vignette.addColorStop(0, 'rgba(255,255,255,0.04)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

function drawGeometry(
  ctx: CanvasRenderingContext2D,
  vertices: Point[],
  zoom: number,
  showVertices: boolean,
  width: number,
  height: number,
) {
  const centerX = width / 2;
  const centerY = height / 2;

  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.scale(zoom, zoom);
  ctx.translate(-centerX, -centerY);

  ctx.strokeStyle = `rgba(226,232,240,${EDGE_OPACITY})`;
  ctx.lineWidth = EDGE_LINE_WIDTH;
  ctx.beginPath();
  vertices.forEach((vertex, index) => {
    if (index === 0) ctx.moveTo(vertex.x, vertex.y);
    else ctx.lineTo(vertex.x, vertex.y);
  });
  ctx.closePath();
  ctx.stroke();

  if (showVertices) {
    vertices.forEach((vertex, index) => {
      ctx.beginPath();
      ctx.arc(vertex.x, vertex.y, VERTEX_DOT_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = index === 0 ? SINGLE_COLOR : '#e2e8f0';
      ctx.shadowColor = index === 0 ? 'rgba(34,211,238,0.7)' : 'rgba(255,255,255,0.4)';
      ctx.shadowBlur = VERTEX_GLOW_BLUR;
      ctx.fill();
      ctx.shadowBlur = 0;
    });
  }

  ctx.restore();
}

function getPointColor(
  colorMode: string,
  iteration: number,
  total: number,
  palette: string[],
): string {
  if (colorMode === 'single') return SINGLE_COLOR;
  if (colorMode === 'random') {
    const hue = Math.floor(Math.random() * 360);
    return `hsl(${hue} 100% 70%)`;
  }
  if (colorMode === 'nebula') {
    const t = iteration / Math.max(total - 1, 1);
    const index = Math.floor(t * (palette.length - 1));
    return palette[index] ?? palette[0];
  }
  const hue = (iteration / Math.max(total, 1)) * 360;
  return `hsl(${hue} 100% 65%)`;
}

export default function ChaosGameCanvas({
  canvasRef,
  iterations,
  speed,
  isRunning,
  zoom,
  pointSize,
  colorMode,
  sides,
  ratio,
  lockRepeats,
  showVertices,
  onWheel,
  onComplete,
}: ChaosGameCanvasProps) {
  const animationRef = useRef<number | null>(null);
  const currentIterationRef = useRef(0);
  const currentPointRef = useRef<Point>({ x: 0, y: 0 });
  const lastVertexIndexRef = useRef<number>(-1);
  const verticesRef = useRef<Point[]>([]);
  const speedRef = useRef(speed);
  const zoomRef = useRef(zoom);
  const ratioRef = useRef(ratio);
  const lockRepeatsRef = useRef(lockRepeats);

  const palette = useMemo(() => {
    if (colorMode === 'nebula') {
      return [...NEBULA_COLORS];
    }
    return [SINGLE_COLOR];
  }, [colorMode]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    ratioRef.current = ratio;
  }, [ratio]);

  useEffect(() => {
    lockRepeatsRef.current = lockRepeats;
  }, [lockRepeats]);

  const initializeVertices = (width: number, height: number) => {
    verticesRef.current = generateVertices(sides, width, height);
  };

  const getCanvasContext = () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    return ctx;
  };

  const resizeCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const cssWidth = parent.clientWidth - CANVAS_PADDING;
    const cssHeight = Math.min(CANVAS_MAX_HEIGHT, Math.max(CANVAS_MIN_HEIGHT, Math.floor(cssWidth * CANVAS_ASPECT_RATIO)));
    const dpr = Math.max(1, window.devicePixelRatio || 1);

    canvas.style.width = `${cssWidth}px`;
    canvas.style.height = `${cssHeight}px`;
    canvas.width = Math.floor(cssWidth * dpr);
    canvas.height = Math.floor(cssHeight * dpr);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    initializeVertices(cssWidth, cssHeight);
    paintBackdrop(ctx, cssWidth, cssHeight);
  };

  const pickVertex = () => {
    if (verticesRef.current.length === 0) return { vertex: { x: 0, y: 0 }, index: 0 };

    let index = Math.floor(Math.random() * verticesRef.current.length);
    if (lockRepeatsRef.current && verticesRef.current.length > 1) {
      while (index === lastVertexIndexRef.current) {
        index = Math.floor(Math.random() * verticesRef.current.length);
      }
    }

    lastVertexIndexRef.current = index;
    return { vertex: verticesRef.current[index], index };
  };

  const midpoint = (p1: Point, p2: Point): Point => ({
    x: p1.x + (p2.x - p1.x) * ratioRef.current,
    y: p1.y + (p2.y - p1.y) * ratioRef.current,
  });

  const drawPoint = (ctx: CanvasRenderingContext2D, point: Point, iteration: number) => {
    ctx.beginPath();
    ctx.arc(point.x, point.y, pointSize, 0, Math.PI * 2);
    ctx.fillStyle = getPointColor(colorMode, iteration, iterations, palette);
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = colorMode === 'single' ? 4 : 10;
    ctx.fill();
    ctx.shadowBlur = 0;
  };

  const renderInitialState = () => {
    const canvas = canvasRef.current;
    const ctx = getCanvasContext();
    if (!canvas || !ctx) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    paintBackdrop(ctx, width, height);
    drawGeometry(ctx, verticesRef.current, zoom, showVertices, width, height);
  };

  const withZoomTransform = (ctx: CanvasRenderingContext2D, width: number, height: number, draw: () => void) => {
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(zoomRef.current, zoomRef.current);
    ctx.translate(-width / 2, -height / 2);
    draw();
    ctx.restore();
  };

  const animate = () => {
    const canvas = canvasRef.current;
    const ctx = getCanvasContext();
    if (!canvas || !ctx) return;

    const batchSize = Math.max(MIN_BATCH_SIZE, Math.floor(speedRef.current * SPEED_MULTIPLIER));

    const processBatch = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      let batchCount = 0;

      withZoomTransform(ctx, width, height, () => {
        while (batchCount < batchSize && currentIterationRef.current < iterations) {
          const { vertex } = pickVertex();
          const nextPoint = midpoint(currentPointRef.current, vertex);
          currentPointRef.current = nextPoint;
          drawPoint(ctx, nextPoint, currentIterationRef.current);
          currentIterationRef.current += 1;
          batchCount += 1;
        }
      });

      if (currentIterationRef.current < iterations) {
        animationRef.current = window.requestAnimationFrame(processBatch);
      } else {
        onComplete();
      }
    };

    animationRef.current = window.requestAnimationFrame(processBatch);
  };

  useEffect(() => {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [sides]);

  useEffect(() => {
    renderInitialState();
  }, [colorMode, pointSize, ratio, sides, showVertices, zoom]);

  useEffect(() => {
    if (animationRef.current) {
      window.cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    if (isRunning) {
      currentIterationRef.current = 0;
      lastVertexIndexRef.current = -1;

      if (verticesRef.current.length === 0) {
        resizeCanvas();
      }

      const canvas = canvasRef.current;
      const ctx = getCanvasContext();
      if (canvas && ctx) {
        paintBackdrop(ctx, canvas.clientWidth, canvas.clientHeight);
        currentPointRef.current = {
          x: canvas.clientWidth / 2,
          y: canvas.clientHeight / 2,
        };
        drawGeometry(ctx, verticesRef.current, zoom, showVertices, canvas.clientWidth, canvas.clientHeight);
        animate();
      }
    }

    return () => {
      if (animationRef.current) {
        window.cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };
  }, [isRunning]);

  return (
    <div className="relative" onWheel={onWheel} role="img" aria-label="Chaos game fractal visualization canvas">
      <canvas
        ref={canvasRef}
        className="block w-full rounded-[1.5rem]"
        style={{ aspectRatio: '1 / 0.82' }}
        aria-label="Fractal rendering canvas"
      />
      {!isRunning && currentIterationRef.current === 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-[1.5rem] border border-white/5 bg-black/20 backdrop-blur-sm">
          <div className="rounded-full border border-cyan-300/20 bg-cyan-400/10 px-5 py-3 text-sm tracking-[0.2em] text-cyan-100 uppercase">
            Press start to render
          </div>
        </div>
      )}
    </div>
  );
}
