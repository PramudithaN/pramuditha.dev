import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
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
  categoryLabel: string;
  tools: string[];
  concepts: string[];
  descriptions: string[];
}

const BOARD_EDITORIAL_META: Record<string, ImageEditorialMeta> = {
  manipulations: {
    categoryLabel: 'Photo Manipulation',
    tools: ['Adobe Photoshop', 'Photoshop + Lightroom', 'Photoshop CC'],
    concepts: [
      'Atmospheric Depth',
      'Surreal Blending',
      'Cinematic Grading',
      'Mood & Contrast',
    ],
    descriptions: [
      'Multi-layered photo composite balancing directional rim lighting, atmospheric haze, and seamless edge masking.',
      'Surreal visual narrative built by merging isolated photography, custom shadows, and tonal color harmony.',
      'High-contrast editorial composite focused on depth-of-field separation and dramatic mood.',
    ],
  },
  flyers: {
    categoryLabel: 'Flyers & Print',
    tools: ['Adobe Photoshop', 'Photoshop + Illustrator', 'Illustrator CC'],
    concepts: [
      'Typographic Hierarchy',
      'Key Visual',
      'Editorial Layout',
      'Event Storytelling',
    ],
    descriptions: [
      'Bold event key visual structured around sharp typographic contrast, focal framing, and print-ready balance.',
      'Editorial poster composition combining layered textures with clear visual hierarchy for instant readability.',
      'Promotional flyer design engineered to anchor attention with strong subject framing and clean spacing.',
    ],
  },
  logos: {
    categoryLabel: 'Brand & Logos',
    tools: ['Adobe Illustrator', 'Illustrator + Figma', 'Adobe Illustrator CC'],
    concepts: [
      'Geometric Minimalism',
      'Monogram Craft',
      'Negative Space',
      'Brand Identity',
    ],
    descriptions: [
      'Minimalist vector identity constructed on a disciplined geometric grid for crisp legibility at any scale.',
      'Custom wordmark and symbol pairing designed to communicate brand character with clean negative space.',
      'Scalable brand mark balancing sharp vector geometry with memorable visual proportion.',
    ],
  },
  social: {
    categoryLabel: 'Social Media',
    tools: ['Adobe Photoshop', 'Photoshop + After Effects', 'Figma + Photoshop'],
    concepts: [
      'Visual Hook',
      'Campaign System',
      'Digital Brand',
      'Bold Framing',
    ],
    descriptions: [
      'Digital campaign creative crafted for instant feed clarity, bold contrast, and clean mobile framing.',
      'Social-first visual layout pairing punchy focal imagery with structured typographic callouts.',
      'Cohesive social media artwork designed to elevate brand presence across digital channels.',
    ],
  },
};

function getEditorialDetails(board: string | undefined, index: number) {
  const key = (board || 'manipulations').toLowerCase();
  const meta = BOARD_EDITORIAL_META[key] || BOARD_EDITORIAL_META.manipulations;
  return {
    category: meta.categoryLabel,
    tool: meta.tools[index % meta.tools.length],
    concept: meta.concepts[index % meta.concepts.length],
    description: meta.descriptions[index % meta.descriptions.length],
  };
}

export default function InsideGalleryModal({
  isOpen,
  categories,
  activeBoard,
  onSelectBoard,
  onClose,
}: InsideGalleryModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedSrcs, setFailedSrcs] = useState<Set<string>>(() => new Set());
  const wheelAccumRef = useRef(0);
  const wheelCooldownRef = useRef<number | undefined>(undefined);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);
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
    setLightboxIndex(null);
    wheelAccumRef.current = 0;
  }, [activeBoard, isOpen]);

  // Keep active thumbnail centered in the bottom filmstrip
  useEffect(() => {
    if (!isOpen) return;
    const activeThumb = thumbRefs.current[safeIndex];
    activeThumb?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center',
    });
  }, [isOpen, safeIndex, activeBoard]);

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

  const stepImage = useCallback(
    (dir: 1 | -1) => {
      if (total === 0) return;
      setActiveIndex((prev) => {
        const current = ((prev % total) + total) % total;
        if (dir === 1 && current === total - 1 && categories.length > 1) {
          const nextCat = categories[(currentCatIdx + 1) % categories.length];
          onSelectBoard(nextCat.board);
          return 0;
        }
        if (dir === -1 && current === 0 && categories.length > 1) {
          const prevCat =
            categories[(currentCatIdx - 1 + categories.length) % categories.length];
          onSelectBoard(prevCat.board);
          return 0;
        }
        return (current + dir + total) % total;
      });
    },
    [total, categories, currentCatIdx, onSelectBoard]
  );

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
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (wheelCooldownRef.current !== undefined) {
        window.clearTimeout(wheelCooldownRef.current);
      }
    };
  }, [isOpen, lightboxIndex, stepImage, onClose]);

  if (!isOpen || !currentCat) return null;

  if (total === 0 || !currentImage) {
    return createPortal(
      <div
        className="poster-gallery-overlay"
        data-lenis-prevent="true"
        role="dialog"
        aria-modal="true"
        aria-label={`${currentCat.title} Showcase`}
        onWheel={(e) => e.stopPropagation()}
      >
        <header className="poster-gallery__header">
          <span className="poster-gallery__eyebrow">SHAPE YOUR VALUES</span>
          <nav className="poster-gallery__tabs" role="tablist" aria-label="Gallery categories">
            {categories.map((cat) => (
              <button
                key={cat.board}
                type="button"
                role="tab"
                aria-selected={cat.board === currentCat.board}
                className={`poster-gallery__tab ${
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
            className="poster-gallery__close"
            onClick={onClose}
            aria-label="Close gallery"
          >
            <X size={14} strokeWidth={2.2} />
            <span>Close</span>
          </button>
        </header>
        <main className="poster-gallery__stage poster-gallery__stage--empty">
          <p className="poster-gallery__quote">No images available in this category yet.</p>
        </main>
      </div>,
      document.body
    );
  }

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (lightboxIndex !== null || total <= 1) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    wheelAccumRef.current += delta;
    if (Math.abs(wheelAccumRef.current) >= 90) {
      stepImage(wheelAccumRef.current > 0 ? 1 : -1);
      wheelAccumRef.current = 0;
    }
    if (wheelCooldownRef.current !== undefined) {
      window.clearTimeout(wheelCooldownRef.current);
    }
    wheelCooldownRef.current = window.setTimeout(() => {
      wheelAccumRef.current = 0;
    }, 180);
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
    } else if (Math.abs(deltaY) > 40) {
      stepImage(deltaY > 0 ? 1 : -1);
    }
  };

  const itemNum = String(safeIndex + 1).padStart(2, '0');
  const totalNum = String(total).padStart(2, '0');

  return createPortal(
    <div
      className="poster-gallery-overlay"
      data-lenis-prevent="true"
      role="dialog"
      aria-modal="true"
      aria-label={`${currentCat.title} Showcase`}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Category Tabs & Close */}
      <header className="poster-gallery__header">
        <span className="poster-gallery__eyebrow">PRAMUDITHA.DEV · ARCHIVE</span>

        <nav className="poster-gallery__tabs" role="tablist" aria-label="Gallery categories">
          {categories.map((cat) => (
            <button
              key={cat.board}
              type="button"
              role="tab"
              aria-selected={cat.board === currentCat.board}
              className={`poster-gallery__tab ${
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
          className="poster-gallery__close"
          onClick={onClose}
          aria-label="Close gallery"
        >
          <X size={14} strokeWidth={2.2} />
          <span>Close</span>
        </button>
      </header>

      {/* Atmospheric Poster Stage */}
      <main className="poster-gallery__stage">
        {/* Blurred Atmospheric Ambient Backdrop */}
        <div className="poster-gallery__ambient" aria-hidden="true">
          <img
            key={`ambient-${currentImage.src}`}
            src={currentImage.src}
            alt=""
            className="poster-gallery__ambient-img"
          />
          <div className="poster-gallery__vignette" />
        </div>

        {/* Poetic / Editorial Caption Floating in Upper Atmosphere */}
        <p className="poster-gallery__quote" key={`quote-${currentCat.board}-${safeIndex}`}>
          {details.description}
        </p>

        {/* Center Hero Artwork */}
        <div className="poster-gallery__hero-wrap">
          {total > 1 && (
            <button
              type="button"
              className="poster-gallery__arrow poster-gallery__arrow--left"
              onClick={() => stepImage(-1)}
              aria-label="Previous image"
            >
              <ChevronLeft size={20} strokeWidth={1.75} />
            </button>
          )}

          <button
            type="button"
            className="poster-gallery__hero-frame"
            onClick={() => setLightboxIndex(safeIndex)}
            aria-label={`Inspect ${details.category} ${itemNum} fullscreen`}
          >
            <img
              key={`hero-${currentImage.src}`}
              src={currentImage.src}
              alt={`${details.category} ${safeIndex + 1}`}
              className="poster-gallery__hero-img"
              onError={() => {
                setFailedSrcs((prev) => {
                  if (prev.has(currentImage.src)) return prev;
                  const next = new Set(prev);
                  next.add(currentImage.src);
                  return next;
                });
              }}
            />
            <span className="poster-gallery__expand" aria-hidden="true">
              <Expand size={14} />
            </span>
          </button>

          {total > 1 && (
            <button
              type="button"
              className="poster-gallery__arrow poster-gallery__arrow--right"
              onClick={() => stepImage(1)}
              aria-label="Next image"
            >
              <ChevronRight size={20} strokeWidth={1.75} />
            </button>
          )}
        </div>

        {/* Lower-Center Wide-Tracked Title & Minimal Release Metadata */}
        <div className="poster-gallery__title-block" key={`title-${currentCat.board}-${safeIndex}`}>
          <h2 className="poster-gallery__title">{details.concept}</h2>
          <div className="poster-gallery__meta">
            <span className="poster-gallery__meta-primary">
              {details.category} &nbsp;·&nbsp; {itemNum} / {totalNum}
            </span>
            <span className="poster-gallery__meta-secondary">
              {details.tool} &nbsp;&nbsp; {currentCat.title}
            </span>
          </div>
        </div>
      </main>

      {/* Bottom Filmstrip Thumbnail Bar */}
      <footer className="poster-gallery__filmstrip-wrap">
        <div
          className="poster-gallery__filmstrip"
          role="listbox"
          aria-label="Artwork thumbnails"
        >
          {images.map((img, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={`${img.src}-${idx}`}
                ref={(el) => {
                  thumbRefs.current[idx] = el;
                }}
                type="button"
                role="option"
                aria-selected={isActive}
                className={`poster-gallery__thumb ${isActive ? 'is-active' : ''}`}
                onClick={() => setActiveIndex(idx)}
                aria-label={`View ${details.category} ${idx + 1}`}
              >
                <img
                  src={img.src}
                  alt=""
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
              </button>
            );
          })}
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
