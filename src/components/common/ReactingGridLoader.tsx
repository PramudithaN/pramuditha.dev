import { useEffect, useRef } from 'react';
import './reacting-grid-loader.css';

export interface ReactingGridLoaderProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  fullscreen?: boolean;
  className?: string;
}

const GRID_SIZE = 10;
const CELL_COUNT = GRID_SIZE * GRID_SIZE;

export default function ReactingGridLoader({
  size = 'md',
  label,
  fullscreen = false,
  className = '',
}: ReactingGridLoaderProps) {
  const cellRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const start = performance.now();

    const animate = (now: number) => {
      const t = (now - start) * 0.001; // seconds

      // Organic roaming focal point sweeping across 0..9 grid
      const focusX = 4.5 + Math.sin(t * 1.15) * 3.6 + Math.cos(t * 0.65) * 0.9;
      const focusY = 4.5 + Math.cos(t * 0.95) * 3.6 + Math.sin(t * 0.55) * 0.9;

      // Breathing influence radius + periodic full-grid climax pulse every ~5.5s
      const cycle = (t % 5.5) / 5.5;
      const pulseBoost = cycle > 0.82 ? Math.sin(((cycle - 0.82) / 0.18) * Math.PI) : 0;
      const radius = 2.6 + Math.sin(t * 1.6) * 0.8 + pulseBoost * 12;

      for (let i = 0; i < CELL_COUNT; i++) {
        const el = cellRefs.current[i];
        if (!el) continue;

        const row = Math.floor(i / GRID_SIZE);
        const col = i % GRID_SIZE;
        const dx = col - focusX;
        const dy = row - focusY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        const influence = Math.max(0, 1 - dist / radius);
        const eased = influence * influence * (3 - 2 * influence);
        const scale = 0.22 + eased * 0.62;

        el.style.transform = `scale(${scale.toFixed(3)})`;
        el.style.backgroundColor =
          eased > 0.55 ? '#c8ff00' : eased > 0.25 ? '#e4f79a' : '#f4f4f2';
      }

      rafId = window.requestAnimationFrame(animate);
    };

    rafId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const gridEl = (
    <div
      className={`rgl-loader rgl-loader--${size} ${className}`}
      role="status"
      aria-label={label || 'Loading'}
    >
      <div className="rgl-grid" aria-hidden="true">
        {Array.from({ length: CELL_COUNT }, (_, idx) => (
          <span
            key={idx}
            ref={(el) => {
              cellRefs.current[idx] = el;
            }}
            className="rgl-cell"
          />
        ))}
      </div>
      {label && <span className="rgl-label">{label}</span>}
    </div>
  );

  if (fullscreen) {
    return <div className="rgl-fullscreen">{gridEl}</div>;
  }

  return gridEl;
}
