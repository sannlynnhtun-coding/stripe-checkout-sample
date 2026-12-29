'use client';

import { useEffect, useRef } from 'react';

const RAMP = [' ', '.', ':', '-', '+', '=', '*', '#'];
const COLORS = [
  'transparent',
  '#d7e0ee',
  '#b8cae6',
  '#8baee0',
  '#5d8ed6',
  '#3567c4',
  '#2350b2',
  '#1b4099',
];

export default function AsciiField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cellW = 8;
    const cellH = 16;
    let rafId = 0;
    let visible = true;
    let pointerX = -1000;
    let pointerY = -1000;

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(time: number) {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      const cols = Math.ceil(rect.width / cellW);
      const rows = Math.ceil(rect.height / cellH);

      ctx.clearRect(0, 0, rect.width, rect.height);
      ctx.font = '12px "JetBrains Mono", ui-monospace, monospace';
      ctx.textBaseline = 'top';

      const t = reduced ? 0 : time * 0.00055;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * cellW;
          const y = r * cellH;
          const nx = c / Math.max(cols, 1);
          const ny = r / Math.max(rows, 1);

          // Keep left side (headline area) airy and concentrate traffic on right
          const bias = Math.max(0, (nx - 0.32) * 1.45);
          if (bias <= 0.02) continue;

          const wave =
            Math.sin(c * 0.14 + t * 2.1) * 0.45 +
            Math.cos(r * 0.22 - t * 1.4) * 0.35 +
            Math.sin((c + r) * 0.09 + t) * 0.2;

          let intensity = (wave * 0.5 + 0.5) * bias;

          // Subtle pointer lens
          const dx = x - pointerX;
          const dy = y - pointerY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 110) {
            intensity += (1 - dist / 110) * 0.45;
          }

          const idx = Math.min(RAMP.length - 1, Math.max(0, Math.floor(intensity * RAMP.length)));
          if (idx === 0) continue;

          ctx.fillStyle = COLORS[idx];
          ctx.fillText(RAMP[idx], x, y);
        }
      }
    }

    resize();
    draw(0);

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const onResize = () => {
      resize();
      if (reduced) draw(0);
    };
    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMove);

    let last = 0;
    const loop = (now: number) => {
      if (!reduced && visible && now - last > 33) {
        last = now;
        draw(now);
      }
      if (!reduced) rafId = requestAnimationFrame(loop);
    };
    if (!reduced) rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
    />
  );
}
