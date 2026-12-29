import { useEffect, useRef } from "react";

export const SILK_PALETTES = [
  { name: "极光靛青", colors: ["#0B1026", "#2563EB", "#06B6D4", "#818CF8", "#EC4899"] },
  { name: "熔岩落日", colors: ["#1C0B16", "#EA580C", "#F59E0B", "#E11D48", "#A855F7"] },
  { name: "深海极光", colors: ["#041A1A", "#059669", "#0EA5E9", "#34D399", "#38BDF8"] },
] as const;

type Rgb = [number, number, number];

function hexRgb(hex: string): Rgb {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const PAL_RGB: Rgb[][] = SILK_PALETTES.map((p) => p.colors.map(hexRgb));

function clamp(v: number, a = 0, b = 1): number {
  return Math.max(a, Math.min(b, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function samplePalette(pos: number): string[] {
  const p = clamp(pos, 0, SILK_PALETTES.length - 1);
  const i0 = Math.min(SILK_PALETTES.length - 2, Math.floor(p));
  const u = p - i0;
  const a = PAL_RGB[i0];
  const b = PAL_RGB[i0 + 1];
  return [0, 1, 2, 3, 4].map((idx) => {
    const r = Math.round(lerp(a[idx][0], b[idx][0], u));
    const g = Math.round(lerp(a[idx][1], b[idx][1], u));
    const bl = Math.round(lerp(a[idx][2], b[idx][2], u));
    return `rgb(${r},${g},${bl})`;
  });
}

function renderSilkFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  activePos: number,
  ptrX: number,
  ptrY: number,
  pulseAmp: number
) {
  const pal = samplePalette(activePos);
  ctx.fillStyle = pal[0];
  ctx.fillRect(0, 0, w, h);

  const scale = Math.max(w, h) / 1440;
  const mx = (ptrX / Math.max(1, w) - 0.5) * 0.22;
  const my = (ptrY / Math.max(1, h) - 0.5) * 0.2;

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const blobs = [
    {
      cx: 0.25 + 0.18 * Math.sin(t * 1.1) + mx,
      cy: 0.34 + 0.14 * Math.cos(t * 0.8) + my,
      r: (720 + pulseAmp * 110) * scale,
      col: pal[1],
    },
    {
      cx: 0.76 + 0.16 * Math.cos(t * 0.9) - mx * 0.7,
      cy: 0.36 + 0.15 * Math.sin(t * 1.2) + my * 0.6,
      r: (680 + pulseAmp * 90) * scale,
      col: pal[2],
    },
    {
      cx: 0.5 + 0.19 * Math.sin(t * 0.8 + 2) + mx * 0.8,
      cy: 0.74 + 0.12 * Math.cos(t * 1.0) - my * 0.6,
      r: (760 + pulseAmp * 120) * scale,
      col: pal[3],
    },
    {
      cx: 0.2 + 0.15 * Math.cos(t * 1.3 + 1) - mx * 0.5,
      cy: 0.76 + 0.12 * Math.sin(t * 0.9) + my * 0.7,
      r: (580 + pulseAmp * 80) * scale,
      col: pal[4],
    },
  ];

  for (const b of blobs) {
    const bx = b.cx * w;
    const by = b.cy * h;
    const grad = ctx.createRadialGradient(bx, by, 20 * scale, bx, by, b.r);
    grad.addColorStop(0, b.col);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();

  // 七条受鼠标引力扰动的丝绸等高线
  ctx.save();
  ctx.strokeStyle = `rgba(255,255,255,${(0.2 + pulseAmp * 0.16).toFixed(3)})`;
  ctx.lineWidth = Math.max(1.1, 1.45 * scale);
  const stepX = Math.max(16, Math.round(w / 60));
  const pullSpread = 280 * scale;

  for (let k = 0; k < 7; k++) {
    const baseY = h * (0.18 + k * 0.105);
    ctx.beginPath();
    for (let x = 0; x <= w + stepX; x += stepX) {
      const clampedX = Math.min(x, w);
      const pull = Math.exp(-Math.pow((clampedX - ptrX) / pullSpread, 2)) * (ptrY - baseY) * 0.12;
      const wave =
        Math.sin(clampedX * (0.0042 / Math.max(0.65, scale)) + t * 1.05 + k * 0.8) *
        (48 + pulseAmp * 30) *
        Math.max(0.65, scale);
      const y = baseY + wave + pull;
      if (x === 0) ctx.moveTo(clampedX, y);
      else ctx.lineTo(clampedX, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

interface SilkShaderCanvasProps {
  paletteIndex: number;
  pulseKey: number;
}

export function SilkShaderCanvas({ paletteIndex, pulseKey }: SilkShaderCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetPosRef = useRef(paletteIndex);
  const pulseRef = useRef(0);

  useEffect(() => {
    targetPosRef.current = clamp(paletteIndex, 0, SILK_PALETTES.length - 1);
  }, [paletteIndex]);

  useEffect(() => {
    if (pulseKey > 0) {
      pulseRef.current = 0.9;
    }
  }, [pulseKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const host = canvas.parentElement;
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = host ? host.clientWidth : window.innerWidth;
    let height = host ? host.clientHeight : window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const state = {
      t: 0.4,
      activePos: targetPosRef.current,
      ptrX: width / 2,
      ptrY: height / 2,
      targetPtrX: width / 2,
      targetPtrY: height / 2,
    };

    const resize = () => {
      if (!host) return;
      width = Math.max(1, host.clientWidth);
      height = Math.max(1, host.clientHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduceMotion) {
        renderSilkFrame(ctx, width, height, state.t, targetPosRef.current, width / 2, height / 2, 0);
      }
    };

    resize();

    const resizeObserver = new ResizeObserver(resize);
    if (host) resizeObserver.observe(host);

    const onPointerMove = (e: PointerEvent) => {
      if (!host) return;
      const rect = host.getBoundingClientRect();
      state.targetPtrX = clamp(e.clientX - rect.left, 0, width);
      state.targetPtrY = clamp(e.clientY - rect.top, 0, height);
    };

    if (host && !reduceMotion) {
      host.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.01 }
    );
    if (host) io.observe(host);

    let rafId = 0;
    let lastNow = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      if (inView) {
        state.t += dt;
        const k = 1 - Math.pow(0.86, dt * 60);
        const pk = 1 - Math.pow(0.88, dt * 60);
        state.activePos += (targetPosRef.current - state.activePos) * k;
        state.ptrX += (state.targetPtrX - state.ptrX) * pk;
        state.ptrY += (state.targetPtrY - state.ptrY) * pk;
        pulseRef.current *= Math.pow(0.92, dt * 60);

        renderSilkFrame(
          ctx,
          width,
          height,
          state.t,
          state.activePos,
          state.ptrX,
          state.ptrY,
          pulseRef.current
        );
      }

      rafId = window.requestAnimationFrame(frame);
    };

    if (reduceMotion) {
      renderSilkFrame(ctx, width, height, state.t, targetPosRef.current, width / 2, height / 2, 0);
    } else {
      rafId = window.requestAnimationFrame(frame);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      io.disconnect();
      if (host && !reduceMotion) {
        host.removeEventListener("pointermove", onPointerMove);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
