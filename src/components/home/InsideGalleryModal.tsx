import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Expand, Mouse, X } from 'lucide-react';
import type { GalleryImage } from '../showcase/Lightbox';
import Lightbox from '../showcase/Lightbox';
import './inside-gallery-modal.css';

export interface InsideGalleryCategory {
  board: string;
  title: string;
  images: GalleryImage[];
}

export interface InsideGalleryModalProps {
  isOpen: boolean;
  categories: InsideGalleryCategory[];
  activeBoard: string;
  onSelectBoard: (board: string) => void;
  onClose: () => void;
}

interface ImageEditorialMeta {
  leadPhrases: string[];
  accentPhrases: string[];
  categoryLabel: string;
  tools: string[];
  concepts: string[];
  descriptions: string[];
  fallbackColors: string[];
}

const BOARD_EDITORIAL_META: Record<string, ImageEditorialMeta> = {
  manipulations: {
    leadPhrases: [
      'Layered light in',
      'Surreal worlds built with',
      'Atmospheric depth &',
      'Visual storytelling in',
    ],
    accentPhrases: [
      'composite craft.',
      'tonal precision.',
      'cinematic mood.',
      'seamless blending.',
    ],
    categoryLabel: 'Photo Manipulation',
    tools: ['Adobe Photoshop', 'Photoshop + Lightroom', 'Photoshop CC'],
    concepts: [
      'Atmospheric Lighting & Depth',
      'Surreal Environmental Blending',
      'Cinematic Color Grading',
      'Mood & Contrast Storytelling',
    ],
    descriptions: [
      'Multi-layered photo composite balancing directional rim lighting, atmospheric haze, and seamless edge masking.',
      'Surreal visual narrative built by merging isolated photography, custom shadows, and tonal color harmony.',
      'High-contrast editorial composite focused on depth-of-field separation and dramatic mood.',
    ],
    fallbackColors: ['#1e3a5f', '#4a2545', '#1b4332', '#5c2d16'],
  },
  flyers: {
    leadPhrases: [
      'Bold layouts in',
      'Print-ready energy &',
      'Key visuals shaped by',
      'Editorial posters with',
    ],
    accentPhrases: [
      'sharp hierarchy.',
      'vivid contrast.',
      'event presence.',
      'clean balance.',
    ],
    categoryLabel: 'Flyers & Print',
    tools: ['Adobe Photoshop', 'Photoshop + Illustrator', 'Illustrator CC'],
    concepts: [
      'Typographic Hierarchy',
      'High-Impact Key Visual',
      'Grid-Driven Editorial Layout',
      'Event Brand Storytelling',
    ],
    descriptions: [
      'Bold event key visual structured around sharp typographic contrast, focal framing, and print-ready balance.',
      'Editorial poster composition combining layered textures with clear visual hierarchy for instant readability.',
      'Promotional flyer design engineered to anchor attention with strong subject framing and clean spacing.',
    ],
    fallbackColors: ['#7c2d12', '#1e3a8a', '#3f2e56', '#14532d'],
  },
  logos: {
    leadPhrases: [
      'Brands in pursuit of',
      'Identity marks crafted with',
      'Geometric clarity &',
      'Timeless symbols built on',
    ],
    accentPhrases: [
      'good ideas.',
      'vector precision.',
      'negative space.',
      'minimal form.',
    ],
    categoryLabel: 'Brand & Logos',
    tools: ['Adobe Illustrator', 'Illustrator + Figma', 'Adobe Illustrator CC'],
    concepts: [
      'Geometric Minimalism',
      'Scalable Monogram Craft',
      'Negative Space Balance',
      'Timeless Brand Recognition',
    ],
    descriptions: [
      'Minimalist vector identity constructed on a disciplined geometric grid for crisp legibility at any scale.',
      'Custom wordmark and symbol pairing designed to communicate brand character with clean negative space.',
      'Scalable brand mark balancing sharp vector geometry with memorable visual proportion.',
    ],
    fallbackColors: ['#0f4c5c', '#3b2f63', '#2d4739', '#6b2737'],
  },
  social: {
    leadPhrases: [
      'Campaigns designed for',
      'Scroll-stopping',
      'Digital stories built with',
      'Brand engagement through',
    ],
    accentPhrases: [
      'real impact.',
      'social craft.',
      'bold framing.',
      'visual rhythm.',
    ],
    categoryLabel: 'Social Media',
    tools: ['Adobe Photoshop', 'Photoshop + After Effects', 'Figma + Photoshop'],
    concepts: [
      'Scroll-Stopping Visual Hook',
      'Modular Campaign System',
      'Digital Brand Consistency',
      'Bold Product Framing',
    ],
    descriptions: [
      'Digital campaign creative crafted for instant feed clarity, bold contrast, and clean mobile framing.',
      'Social-first visual layout pairing punchy focal imagery with structured typographic callouts.',
      'Cohesive social media artwork designed to elevate brand presence across digital channels.',
    ],
    fallbackColors: ['#164e63', '#701a75', '#1e40af', '#713f12'],
  },
};

const colorCache = new Map<string, string>();

function getEditorialDetails(board: string | undefined, index: number) {
  const key = (board || 'manipulations').toLowerCase();
  const meta = BOARD_EDITORIAL_META[key] || BOARD_EDITORIAL_META.manipulations;
  return {
    lead: meta.leadPhrases[index % meta.leadPhrases.length],
    accent: meta.accentPhrases[index % meta.accentPhrases.length],
    category: meta.categoryLabel,
    tool: meta.tools[index % meta.tools.length],
    concept: meta.concepts[index % meta.concepts.length],
    description: meta.descriptions[index % meta.descriptions.length],
    fallbackColor: meta.fallbackColors[index % meta.fallbackColors.length],
  };
}

function sampleDominantColor(src: string, fallback: string): Promise<string> {
  const cached = colorCache.get(src);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(fallback);
          return;
        }
        ctx.drawImage(img, 0, 0, 16, 16);
        const { data } = ctx.getImageData(0, 0, 16, 16);
        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let weightSum = 0;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const sat = max === 0 ? 0 : (max - min) / max;
          const weight = 0.4 + sat * 1.6;
          rSum += r * weight;
          gSum += g * weight;
          bSum += b * weight;
          weightSum += weight;
        }

        if (weightSum === 0) {
          resolve(fallback);
          return;
        }

        // Keep text legible on light studio canvas (clamp brightness)
        let r = Math.round(rSum / weightSum);
        let g = Math.round(gSum / weightSum);
        let b = Math.round(bSum / weightSum);
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (lum > 125) {
          const scale = 115 / lum;
          r = Math.round(r * scale);
          g = Math.round(g * scale);
          b = Math.round(b * scale);
        }

        const color = `rgb(${r}, ${g}, ${b})`;
        colorCache.set(src, color);
        resolve(color);
      } catch {
        resolve(fallback);
      }
    };
    img.onerror = () => resolve(fallback);
    img.src = src;
  });
}

export default function InsideGalleryModal({
  isOpen,
  categories,
  activeBoard,
  onSelectBoard,
  onClose,
}: InsideGalleryModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [visualPos, setVisualPos] = useState(0);
  const [accentColor, setAccentColor] = useState('#1e3a5f');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedSrcs, setFailedSrcs] = useState<Set<string>>(() => new Set());
  const targetPosRef = useRef(0);
  const visualPosRef = useRef(0);
  const snapTimerRef = useRef<number | undefined>(undefined);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const currentCatIdx = Math.max(
    0,
    categories.findIndex((c) => c.board === activeBoard)
  );
  const currentCat = categories[currentCatIdx] || categories[0];
  const rawImages = currentCat?.images;
  const images = useMemo(() => {
    const list = rawImages ?? [];
    const valid = list.filter((img) => !failedSrcs.has(img.src));
    return valid.length > 0 ? valid : list;
  }, [rawImages, failedSrcs]);
  const total = images.length;
  const safeIndex = total > 0 ? ((activeIndex % total) + total) % total : 0;
  const currentImage = images[safeIndex];
  const details = getEditorialDetails(
    currentImage?.board || currentCat?.board,
    safeIndex
  );

  useEffect(() => {
    setActiveIndex(0);
    targetPosRef.current = 0;
    visualPosRef.current = 0;
    setVisualPos(0);
    setLightboxIndex(null);
  }, [activeBoard, isOpen]);

  // Support browser/Android hardware back button & lock background Home scroll while gallery is open
  useEffect(() => {
    if (!isOpen) return;
    const scrollContainer = document.querySelector<HTMLElement>('.scroll-container');
    const prevOverflow = scrollContainer?.style.overflowY ?? '';
    const savedScrollTop = scrollContainer?.scrollTop ?? 0;
    if (scrollContainer) scrollContainer.style.overflowY = 'hidden';

    window.history.pushState({ ...(window.history.state || {}), modal: 'inside-gallery' }, '');
    const handlePop = () => {
      onCloseRef.current();
    };
    window.addEventListener('popstate', handlePop);
    return () => {
      if (scrollContainer) {
        scrollContainer.style.overflowY = prevOverflow;
        if (scrollContainer.scrollTop !== savedScrollTop) {
          scrollContainer.scrollTop = savedScrollTop;
        }
      }
      window.removeEventListener('popstate', handlePop);
      if (window.history.state?.modal === 'inside-gallery') {
        window.history.back();
      }
    };
  }, [isOpen]);

  // Continuous 60fps spring-lerp loop for buttery-smooth fan scrolling
  useEffect(() => {
    if (!isOpen || total === 0) return;
    let rafId = 0;

    const tick = () => {
      const diff = targetPosRef.current - visualPosRef.current;
      if (Math.abs(diff) > 0.0008) {
        visualPosRef.current += diff * 0.14;
        setVisualPos(visualPosRef.current);
        const rounded = ((Math.round(visualPosRef.current) % total) + total) % total;
        setActiveIndex((prev) => (prev !== rounded ? rounded : prev));
      } else if (visualPosRef.current !== targetPosRef.current) {
        visualPosRef.current = targetPosRef.current;
        setVisualPos(visualPosRef.current);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (snapTimerRef.current !== undefined) {
        window.clearTimeout(snapTimerRef.current);
      }
    };
  }, [isOpen, total]);

  const scheduleSnap = useCallback(() => {
    if (snapTimerRef.current !== undefined) {
      window.clearTimeout(snapTimerRef.current);
    }
    snapTimerRef.current = window.setTimeout(() => {
      targetPosRef.current = Math.round(targetPosRef.current);
    }, 110);
  }, []);

  const stepImage = useCallback(
    (dir: 1 | -1) => {
      if (total === 0) return;
      const curRounded = ((Math.round(targetPosRef.current) % total) + total) % total;
      if (dir === 1 && curRounded === total - 1 && categories.length > 1) {
        const nextCat = categories[(currentCatIdx + 1) % categories.length];
        onSelectBoard(nextCat.board);
        return;
      }
      if (dir === -1 && curRounded === 0 && categories.length > 1) {
        const prevCat =
          categories[(currentCatIdx - 1 + categories.length) % categories.length];
        onSelectBoard(prevCat.board);
        return;
      }
      targetPosRef.current = Math.round(targetPosRef.current) + dir;
    },
    [total, categories, currentCatIdx, onSelectBoard]
  );

  // Sample dominant color from current image so headline & accents match the photo
  useEffect(() => {
    if (!isOpen || !currentImage) return;
    let cancelled = false;
    sampleDominantColor(currentImage.src, details.fallbackColor).then((col) => {
      if (!cancelled) setAccentColor(col);
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, currentImage, details.fallbackColor]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex !== null) return;
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        stepImage(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        stepImage(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, lightboxIndex, stepImage, onClose]);

  if (!isOpen || !currentCat) return null;

  if (total === 0 || !currentImage) {
    return createPortal(
      <div
        className="fan-gallery-overlay"
        data-lenis-prevent="true"
        role="dialog"
        aria-modal="true"
        aria-label={`${currentCat.title} Showcase`}
        onWheel={(e) => e.stopPropagation()}
      >
        <header className="fan-gallery__header">
          <span className="fan-gallery__eyebrow">SHAPE YOUR VALUES</span>
          <nav className="fan-gallery__tabs" role="tablist" aria-label="Gallery categories">
            {categories.map((cat) => (
              <button
                key={cat.board}
                type="button"
                role="tab"
                aria-selected={cat.board === currentCat.board}
                className={`fan-gallery__tab ${
                  cat.board === currentCat.board ? 'is-active' : ''
                }`}
                onClick={() => onSelectBoard(cat.board)}
              >
                {cat.title}
              </button>
            ))}
          </nav>
          <button
            type="button"
            className="fan-gallery__close"
            onClick={onClose}
            aria-label="Close gallery"
          >
            <X size={15} strokeWidth={2.3} />
            <span>Close</span>
          </button>
        </header>
        <main className="fan-gallery__stage">
          <p className="fan-gallery__desc">No images available in this category yet.</p>
        </main>
      </div>,
      document.body
    );
  }

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (lightboxIndex !== null || total <= 1) return;
    targetPosRef.current += e.deltaY / 260;
    scheduleSnap();
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current) return;
    const touch = e.changedTouches[0];
    const endX = touch?.clientX ?? touchStartRef.current.x;
    const endY = touch?.clientY ?? touchStartRef.current.y;
    const deltaX = touchStartRef.current.x - endX;
    const deltaY = touchStartRef.current.y - endY;
    touchStartRef.current = null;

    if (Math.abs(deltaX) >= Math.abs(deltaY) && Math.abs(deltaX) > 32) {
      stepImage(deltaX > 0 ? 1 : -1);
    } else if (Math.abs(deltaY) > 36) {
      stepImage(deltaY > 0 ? 1 : -1);
    }
  };

  const itemNum = String(safeIndex + 1).padStart(2, '0');
  const totalNum = String(total).padStart(2, '0');

  // Continuous fractional offset around nearest rounded index for silky 60fps card glide
  const baseIndex = Math.round(visualPos);
  const frac = visualPos - baseIndex;
  const maxShow = Math.min(7, total);
  const rawOffsets: number[] = [0];
  for (let step = 1; rawOffsets.length < maxShow; step++) {
    if (rawOffsets.length < maxShow) rawOffsets.push(step);
    if (rawOffsets.length < maxShow) rawOffsets.unshift(-step);
  }
  const fanOffsets = rawOffsets.sort(
    (a, b) => Math.abs(b - frac) - Math.abs(a - frac)
  );
  const progressPct = total > 1 ? ((safeIndex + 1) / total) * 100 : 100;

  return createPortal(
    <div
      className="fan-gallery-overlay"
      data-lenis-prevent="true"
      style={{ '--fan-accent': accentColor } as React.CSSProperties}
      role="dialog"
      aria-modal="true"
      aria-label={`${currentCat.title} Showcase`}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Category Tabs & Close */}
      <header className="fan-gallery__header">
        <span className="fan-gallery__eyebrow">SHAPE YOUR VALUES</span>

        <nav className="fan-gallery__tabs" role="tablist" aria-label="Gallery categories">
          {categories.map((cat) => (
            <button
              key={cat.board}
              type="button"
              role="tab"
              aria-selected={cat.board === currentCat.board}
              className={`fan-gallery__tab ${
                cat.board === currentCat.board ? 'is-active' : ''
              }`}
              onClick={() => onSelectBoard(cat.board)}
            >
              {cat.title}
            </button>
          ))}
        </nav>

        <button
          type="button"
          className="fan-gallery__close"
          onClick={onClose}
          aria-label="Close gallery"
        >
          <X size={15} strokeWidth={2.3} />
          <span>Close</span>
        </button>
      </header>

      {/* Main Centered Fan Stage */}
      <main className="fan-gallery__stage">
        {/* Giant Subtle Watermark */}
        <div className="fan-gallery__watermark" aria-hidden="true">
          {currentCat.title.toUpperCase()}
        </div>

        {/* Scroll-Synced Dynamic Title & Description (colored from active photo) */}
        <div className="fan-gallery__copy" key={`${currentCat.board}-${safeIndex}`}>
          <h2 className="fan-gallery__title">
            <span>{details.lead}</span>{' '}
            <span className="fan-gallery__title-muted">{details.accent}</span>
          </h2>
          <p className="fan-gallery__desc">{details.description}</p>
        </div>

        {/* Curved 3D Fan Deck (single centered card when total <= 1) */}
        <div className="fan-gallery__deck-wrap">
          {total > 1 && (
            <button
              type="button"
              className="fan-gallery__deck-arrow fan-gallery__deck-arrow--left"
              onClick={() => stepImage(-1)}
              aria-label="Previous image"
            >
              <ChevronLeft size={22} />
            </button>
          )}

          <div className="fan-gallery__deck">
            {fanOffsets.map((slotOffset) => {
              const idx = ((baseIndex + slotOffset) % total + total) % total;
              const img = images[idx];
              const contOffset = total <= 1 ? 0 : slotOffset - frac;
              const absOffset = Math.abs(contOffset);
              const isCenter = absOffset < 0.35;

              const x = contOffset * 174;
              const y = Math.pow(absOffset, 1.55) * 18;
              const rot = contOffset * 8.5;
              const scale = total <= 1 ? 1.08 : Math.max(0.5, 1.14 - absOffset * 0.24);
              const opacity = Math.max(0.16, 1 - Math.pow(absOffset, 1.5) * 0.22);
              const blurPx =
                absOffset < 0.2 ? 0 : Math.pow(absOffset - 0.2, 1.45) * 3.1;
              const zIndex = Math.round(30 - absOffset * 6);

              return (
                <button
                  key={`${img.src}-${idx}`}
                  type="button"
                  className={`fan-gallery__card ${isCenter ? 'is-center' : ''}`}
                  style={{
                    zIndex,
                    opacity,
                    filter: blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : 'none',
                    transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                  }}
                  onClick={() => {
                    if (isCenter) {
                      setLightboxIndex(idx);
                    } else {
                      targetPosRef.current = baseIndex + slotOffset;
                    }
                  }}
                  aria-label={
                    isCenter
                      ? `Open image ${idx + 1} fullscreen`
                      : `Focus image ${idx + 1}`
                  }
                >
                  <img
                    src={img.src}
                    alt={`${details.category} ${idx + 1}`}
                    loading="lazy"
                    onError={() => {
                      setFailedSrcs((prev) => {
                        if (prev.has(img.src)) return prev;
                        const next = new Set(prev);
                        next.add(img.src);
                        return next;
                      });
                    }}
                  />
                  {isCenter && (
                    <span className="fan-gallery__card-expand" aria-hidden="true">
                      <Expand size={14} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {total > 1 && (
            <button
              type="button"
              className="fan-gallery__deck-arrow fan-gallery__deck-arrow--right"
              onClick={() => stepImage(1)}
              aria-label="Next image"
            >
              <ChevronRight size={22} />
            </button>
          )}
        </div>

        {/* Bottom Details Capsule (locked position across image changes) */}
        <div className="fan-gallery__details-pill">
          <span className="fan-gallery__pill-badge">{details.category}</span>
          <span className="fan-gallery__pill-text">
            {details.tool} &nbsp;|&nbsp; {details.concept}
          </span>
          <span className="fan-gallery__pill-num">{itemNum}</span>
        </div>

        {/* Clear Scroll / Explore UX Cue */}
        <div className="fan-gallery__scroll-ux" aria-hidden="true">
          <Mouse size={13} className="fan-gallery__mouse-icon" />
          <span>
            {total <= 1
              ? 'Click card to inspect fullscreen'
              : `Scroll wheel or click side cards to explore ${total} visuals`}
          </span>
          <span className="fan-gallery__progress-mini">
            <span style={{ width: `${progressPct}%` }} />
          </span>
        </div>
      </main>

      {/* Bottom Footer */}
      <footer className="fan-gallery__footer">
        <span className="fan-gallery__domain">PRAMUDITHA.DEV</span>

        <div className="fan-gallery__nav">
          <button
            type="button"
            className="fan-gallery__arrow"
            onClick={() => stepImage(-1)}
            aria-label="Previous image"
          >
            <ArrowLeft size={15} />
          </button>
          <span className="fan-gallery__counter">
            {itemNum} / {totalNum}
          </span>
          <button
            type="button"
            className="fan-gallery__arrow"
            onClick={() => stepImage(1)}
            aria-label="Next image"
          >
            <ArrowRight size={15} />
          </button>
        </div>
      </footer>

      {lightboxIndex !== null && (
        <Lightbox
          images={images}
          startIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </div>,
    document.body
  );
}
