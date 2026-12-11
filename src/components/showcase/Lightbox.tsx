import { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { springs } from '../../constants/motion';
import ReactingGridLoader from '../common/ReactingGridLoader';
import './lightbox.css';

export interface GalleryImage {
  src: string;
  rawSrc?: string;
  board: string;
}

interface LightboxProps {
  images: GalleryImage[];
  startIndex: number;
  onClose: () => void;
}

export default function Lightbox({ images, startIndex, onClose }: LightboxProps) {
  const [current, setCurrent] = useState(startIndex);
  const [imgLoaded, setImgLoaded] = useState(false);
  const initialSrc = images[startIndex]?.src || '';
  const [currentSrc, setCurrentSrc] = useState(initialSrc);
  const prevSrcRef = useRef<string>(initialSrc);
  const imgRef = useRef<HTMLImageElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const nextSrc = images[current]?.src || '';
    if (nextSrc !== prevSrcRef.current) {
      prevSrcRef.current = nextSrc;
      setImgLoaded(false);
      setCurrentSrc(nextSrc);
    }
  }, [current, images]);

  useEffect(() => {
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setImgLoaded(true);
    }
  }, [currentSrc]);

  const prev = useCallback(() => {
    setImgLoaded(false);
    setCurrent((i) => (i - 1 + images.length) % images.length);
  }, [images.length]);

  const next = useCallback(() => {
    setImgLoaded(false);
    setCurrent((i) => (i + 1) % images.length);
  }, [images.length]);

  // Progressive resolution step-down on error
  const handleImageError = () => {
    if (currentSrc.includes('/originals/')) {
      setCurrentSrc(currentSrc.replace('/originals/', '/736x/'));
      return;
    }
    if (currentSrc.includes('/736x/')) {
      setCurrentSrc(currentSrc.replace('/736x/', '/564x/'));
      return;
    }
    if (currentSrc.includes('/564x/')) {
      setCurrentSrc(currentSrc.replace('/564x/', '/474x/'));
      return;
    }
    if (currentSrc.includes('/474x/')) {
      setCurrentSrc(currentSrc.replace('/474x/', '/236x/'));
      return;
    }
    const raw = images[current]?.rawSrc;
    if (raw && currentSrc !== raw) {
      setCurrentSrc(raw);
      return;
    }
    setImgLoaded(true);
  };

  // Keyboard navigation + Escape to close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose, prev, next]);

  // Lock ALL scroll containers while lightbox is open, preserving scroll position
  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const subpage = document.querySelector<HTMLElement>('.subpage-container');
    const prevSubpageOverflow = subpage ? subpage.style.overflow : '';
    const savedScrollTop = subpage ? subpage.scrollTop : 0;

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    if (subpage) {
      subpage.style.overflow = 'hidden';
      subpage.scrollTop = savedScrollTop;
    }

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      if (subpage) {
        subpage.style.overflow = prevSubpageOverflow;
        subpage.scrollTop = savedScrollTop;
      }
    };
  }, []);

  const activeItem = images[current];
  const boardTitle = (activeItem?.board || 'Graphics').toUpperCase();
  const visibleDots = Math.min(images.length, 6);

  return createPortal(
    <motion.div
      className="gfx-lightbox-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      onClick={onClose}
      aria-modal="true"
      role="dialog"
      aria-label="Graphic Artwork Viewer"
    >
      <motion.div
        className="gfx-lightbox-card"
        initial={{ scale: 0.94, opacity: 0, y: 18 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.94, opacity: 0, y: 18 }}
        transition={springs.smooth}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.6}
        onDragEnd={(_e, info) => {
          if (Math.abs(info.offset.y) > 90 || Math.abs(info.velocity.y) > 400) {
            onClose();
          }
        }}
        onTouchStart={(e) => {
          const t = e.touches[0];
          if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          const start = touchStartRef.current;
          const t = e.changedTouches[0];
          touchStartRef.current = null;
          if (!start || !t || images.length <= 1) return;
          const dx = t.clientX - start.x;
          const dy = t.clientY - start.y;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
            if (dx < 0) next();
            else prev();
          }
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="gfx-lightbox-close"
          onClick={onClose}
          aria-label="Close artwork viewer"
        >
          <X size={16} />
        </button>

        <div className="gfx-lightbox-media">
          {!imgLoaded && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ReactingGridLoader size="md" />
            </div>
          )}
          <img
            ref={imgRef}
            key={currentSrc}
            src={currentSrc}
            alt={`${boardTitle} graphic artwork`}
            className={`gfx-lightbox-img ${imgLoaded ? 'is-ready' : ''}`}
            referrerPolicy="no-referrer"
            onLoad={() => setImgLoaded(true)}
            onError={handleImageError}
          />
        </div>

        {/* Bottom Glass Overlay matching Reference */}
        <div className="gfx-lightbox-overlay">
          {images.length > 1 && (
            <div className="gfx-lightbox-dots" aria-hidden="true">
              {Array.from({ length: visibleDots }, (_, idx) => {
                const activeDot = current % visibleDots === idx;
                return (
                  <span
                    key={idx}
                    className={`gfx-lightbox-dot ${activeDot ? 'is-active' : ''}`}
                  />
                );
              })}
            </div>
          )}

          <h2 className="gfx-lightbox-title">{boardTitle} ARCHIVE</h2>
          <p className="gfx-lightbox-meta">
            <span>Pramuditha Studio</span>
            <span className="gfx-lightbox-sep">|</span>
            <span>Series: {boardTitle}</span>
            <span className="gfx-lightbox-sep">|</span>
            <span>
              {current + 1} / {images.length}
            </span>
          </p>

          <div className="gfx-lightbox-actions">
            {images.length > 1 && (
              <div className="gfx-lightbox-nav-pill">
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous image"
                >
                  <ChevronLeft size={16} />
                </button>
                <span>
                  {String(current + 1).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next image"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}

            <button
              type="button"
              className="gfx-lightbox-cta"
              onClick={onClose}
            >
              Close Preview
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body
  );
}
