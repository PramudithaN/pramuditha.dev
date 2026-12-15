import { useEffect, useRef, useState } from 'react';

export interface PixelPortraitCanvasProps {
  /** Normalized scroll/journey progress in [0, 1] (0 = earliest, 1 = present). */
  progress: number;
  label: string;
}

interface ContourPath {
  pts: number[]; // flat [x0, y0, x1, y1, ...]
  revealAt: number;
}

const PORTRAIT_SRC = '/images/logic/dev-wireframe.avif';

// 8-neighbor offsets [dx, dy]
const NEIGHBORS: readonly [number, number][] = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
];

/**
 * Traces connected bright wireframe contours from the source image into polylines
 * so they can be drawn progressively along their actual geometry.
 */
function traceWireframeContours(
  data: Uint8ClampedArray,
  w: number,
  h: number
): ContourPath[] {
  const size = w * h;
  const visited = new Uint8Array(size);
  const isBright = new Uint8Array(size);

  for (let i = 0; i < size; i += 1) {
    const p = i * 4;
    const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
    if (lum > 34) isBright[i] = 1;
  }

  const paths: ContourPath[] = [];

  for (let sy = 0; sy < h; sy += 1) {
    for (let sx = 0; sx < w; sx += 1) {
      const startIdx = sy * w + sx;
      if (!isBright[startIdx] || visited[startIdx]) continue;

      const pts: number[] = [sx, sy];
      visited[startIdx] = 1;
      let cx = sx;
      let cy = sy;
      let prevDx = 1;
      let prevDy = 0;

      // Walk connected contour pixels, preferring straight continuation
      while (pts.length < 700) {
        let bestX = -1;
        let bestY = -1;
        let bestScore = -99;

        for (let n = 0; n < NEIGHBORS.length; n += 1) {
          const [dx, dy] = NEIGHBORS[n];
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
          const nIdx = ny * w + nx;
          if (!isBright[nIdx] || visited[nIdx]) continue;

          // Score alignment with previous direction so lines stay smooth
          const score = dx * prevDx + dy * prevDy;
          if (score > bestScore) {
            bestScore = score;
            bestX = nx;
            bestY = ny;
          }
        }

        if (bestX === -1) break;
        prevDx = bestX - cx;
        prevDy = bestY - cy;
        cx = bestX;
        cy = bestY;
        visited[cy * w + cx] = 1;
        pts.push(cx, cy);
      }

      if (pts.length >= 6) {
        // Order reveal by vertical + spatial hash so lines generate organically from foundation up
        const avgY = (sy + cy) * 0.5;
        const normY = 1 - avgY / Math.max(1, h);
        const jitter = ((sx * 73 + sy * 137) % 100) / 100;
        const revealAt = Math.min(0.88, Math.max(0, normY * 0.62 + jitter * 0.28));
        paths.push({ pts, revealAt });
      }
    }
  }

  return paths;
}

export default function PixelPortraitCanvas({
  progress,
  label,
}: PixelPortraitCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const cacheRef = useRef<{
    w: number;
    h: number;
    dpr: number;
    off: HTMLCanvasElement;
    paths: ContourPath[];
  } | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.src = PORTRAIT_SRC;
    img.onload = () => {
      imgRef.current = img;
      cacheRef.current = null;
      setIsLoaded(true);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !isLoaded) return;

    const buildCache = (w: number, h: number, dpr: number) => {
      const traceCanvas = document.createElement('canvas');
      traceCanvas.width = w;
      traceCanvas.height = h;
      const tctx = traceCanvas.getContext('2d');
      if (!tctx) return null;

      const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight) * 1.12;
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const drawX = (w - drawW) * 0.5;
      const drawY = (h - drawH) * 0.5;

      tctx.fillStyle = '#030406';
      tctx.fillRect(0, 0, w, h);
      tctx.imageSmoothingEnabled = true;
      tctx.imageSmoothingQuality = 'high';
      tctx.drawImage(img, drawX, drawY, drawW, drawH);

      const imgData = tctx.getImageData(0, 0, w, h).data;
      const paths = traceWireframeContours(imgData, w, h);

      // Render high-DPI offscreen artwork for crisp Retina output
      const off = document.createElement('canvas');
      off.width = Math.round(w * dpr);
      off.height = Math.round(h * dpr);
      const octx = off.getContext('2d');
      if (!octx) return null;
      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
      octx.fillStyle = '#030406';
      octx.fillRect(0, 0, w, h);
      octx.imageSmoothingEnabled = true;
      octx.imageSmoothingQuality = 'high';
      octx.drawImage(img, drawX, drawY, drawW, drawH);

      return { w, h, dpr, off, paths };
    };

    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(260, Math.round(rect.width));
      const h = Math.max(180, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      if (
        !cacheRef.current ||
        cacheRef.current.w !== w ||
        cacheRef.current.h !== h ||
        cacheRef.current.dpr !== dpr
      ) {
        cacheRef.current = buildCache(w, h, dpr);
      }

      const ctx = canvas.getContext('2d');
      const cache = cacheRef.current;
      if (!ctx || !cache) return;

      const p = Math.max(0, Math.min(1, progress));
      // At step 0 (~24%), initial foundation contours trace in; at 1.0, 100% of lines complete
      const drawP = 0.24 + p * 0.76;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // 1. Stroke traced contour paths to create a pixel-exact mask of the real image
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = '#ffffff';

      const { paths, off } = cache;
      ctx.beginPath();
      for (let i = 0; i < paths.length; i += 1) {
        const path = paths[i];
        const rawT = (drawP - path.revealAt * 0.7) / 0.3;
        if (rawT <= 0) continue;

        const t = Math.min(1, rawT);
        const pointCount = path.pts.length / 2;
        const limit = Math.max(2, Math.floor(pointCount * t));

        ctx.moveTo(path.pts[0], path.pts[1]);
        for (let k = 1; k < limit; k += 1) {
          ctx.lineTo(path.pts[k * 2], path.pts[k * 2 + 1]);
        }
      }
      ctx.stroke();

      // 2. Composite the real wireframe artwork inside the traced line mask
      ctx.globalCompositeOperation = 'source-in';
      ctx.drawImage(off, 0, 0, w, h);

      // 3. Fill dark canvas behind the revealed lines
      ctx.globalCompositeOperation = 'destination-over';
      ctx.fillStyle = '#030406';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';

      // 4. At final completion, blend in full-resolution original for 100% micro-detail
      if (p > 0.88) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, (p - 0.88) / 0.12);
        ctx.drawImage(off, 0, 0, w, h);
        ctx.restore();
      }
    };

    render();
    const ro = new ResizeObserver(render);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [progress, isLoaded]);

  return (
    <canvas
      ref={canvasRef}
      className="vsc-pixel-canvas"
      role="img"
      aria-label={label}
    />
  );
}
