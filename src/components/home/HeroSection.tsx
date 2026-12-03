import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { EXTERNAL_LINKS } from '../../constants/links';
import type { PageType, ThemeMode } from '../../types';
import './hero-section.css';

interface DeviceOrientationEventWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export interface HeroSectionProps {
  theme: ThemeMode;
  onNavigate?: (page: PageType) => void;
  onNotFoundSearch?: (query: string) => void;
}

export default function HeroSection({
  theme,
  onNavigate,
}: HeroSectionProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [needsGyroPermission, setNeedsGyroPermission] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return false;
    const DeviceOrientCtor = window.DeviceOrientationEvent as unknown as
      | DeviceOrientationEventWithPermission
      | undefined;
    return typeof DeviceOrientCtor?.requestPermission === 'function';
  });
  const sectionRef = useRef<HTMLElement>(null);
  const requestGyroRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setIsVisible(true);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Multi-layer Hero Parallax: Desktop cursor + automatic mobile gyroscope (iOS 13+ permission-safe)
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;
    let baseBeta: number | null = null;
    let baseGamma: number | null = null;

    const clamp = (val: number, min: number, max: number) =>
      Math.max(min, Math.min(max, val));

    const tick = () => {
      currentX += (targetX - currentX) * 0.085;
      currentY += (targetY - currentY) * 0.085;

      sectionEl.style.setProperty('--hero-px', currentX.toFixed(4));
      sectionEl.style.setProperty('--hero-py', currentY.toFixed(4));

      if (
        Math.abs(targetX - currentX) > 0.0005 ||
        Math.abs(targetY - currentY) > 0.0005
      ) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = sectionEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetX = clamp(nx, -1, 1);
      targetY = clamp(ny, -1, 1);
      scheduleTick();
    };

    const handlePointerLeave = () => {
      targetX = 0;
      targetY = 0;
      scheduleTick();
    };

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.beta === null && e.gamma === null) return;
      const gamma = e.gamma ?? 0;
      const beta = e.beta ?? 45;
      if (baseGamma === null) baseGamma = gamma;
      if (baseBeta === null) baseBeta = beta;

      const dx = clamp((gamma - baseGamma) / 22, -1, 1);
      const dy = clamp((beta - baseBeta) / 22, -1, 1);
      targetX = dx;
      targetY = dy;
      scheduleTick();
    };

    const attachGyro = () => {
      window.removeEventListener('deviceorientation', handleOrientation, true);
      baseBeta = null;
      baseGamma = null;
      window.addEventListener('deviceorientation', handleOrientation, true);
    };

    const DeviceOrientCtor = window.DeviceOrientationEvent as unknown as
      | DeviceOrientationEventWithPermission
      | undefined;
    const requiresPermission = typeof DeviceOrientCtor?.requestPermission === 'function';

    if (!requiresPermission) {
      // Attach immediately on Android & standard mobile browsers
      attachGyro();
    }

    let isRequesting = false;
    const removeGestureListeners = () => {
      window.removeEventListener('touchend', requestGyroPermission);
      window.removeEventListener('click', requestGyroPermission);
    };

    const requestGyroPermission = () => {
      if (!requiresPermission || isRequesting || !DeviceOrientCtor?.requestPermission) return;
      isRequesting = true;
      try {
        DeviceOrientCtor.requestPermission()
          .then((res) => {
            if (res === 'granted') {
              attachGyro();
            }
            setNeedsGyroPermission(false);
            removeGestureListeners();
          })
          .catch(() => {
            // Keep listeners active if WebKit rejected a non-gesture event,
            // so a direct tap on "Enable Motion" or next click can still succeed.
            isRequesting = false;
          });
      } catch {
        isRequesting = false;
      }
    };

    requestGyroRef.current = requestGyroPermission;

    sectionEl.addEventListener('pointermove', handlePointerMove, { passive: true });
    sectionEl.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    if (requiresPermission) {
      window.addEventListener('touchend', requestGyroPermission, { passive: true });
      window.addEventListener('click', requestGyroPermission, { passive: true });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      requestGyroRef.current = null;
      sectionEl.removeEventListener('pointermove', handlePointerMove);
      sectionEl.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('deviceorientation', handleOrientation, true);
      removeGestureListeners();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="hero-minimal"
      data-theme={theme}
      aria-label="Pramuditha Nadun, Software Engineer and Visual Designer"
    >
      <div className="hero-sticky-viewport">
        <div className={`hero-poster-stage ${isVisible ? 'is-visible' : ''}`}>
          {/* Backlit Recreated Silhouette Portrait */}
          <div className="hero-poster-backdrop" aria-hidden="true">
            <img
              src="/images/hero-silhouette.avif"
              alt="Pramuditha Nadun backlit silhouette portrait"
              className="hero-poster-backdrop__img"
              decoding="async"
              fetchPriority="high"
            />
            <div className="hero-poster-backdrop__tint" />
            <div className="hero-poster-backdrop__grain" />
          </div>

          {/* Giant Vertical Condensed "26" on Right */}
          <div className="hero-poster-numeral" aria-hidden="true">
            26
          </div>

          {/* Architectural Hairline Gridlines & Intersection Dots */}
          <div className="hero-poster-grid" aria-hidden="true">
            <span className="hero-grid-line hero-grid-line--v1" />
            <span className="hero-grid-line hero-grid-line--v2" />
            <span className="hero-grid-line hero-grid-line--h1" />
            <span className="hero-grid-line hero-grid-line--h2" />
            <span className="hero-grid-dot hero-grid-dot--tl" />
            <span className="hero-grid-dot hero-grid-dot--tr" />
            <span className="hero-grid-dot hero-grid-dot--bl" />
            <span className="hero-grid-dot hero-grid-dot--br" />
          </div>

          {/* Top-Left Editorial Serif Bio */}
          <aside className="hero-poster-bio">
            <p>
              Pramuditha Nadun is a Colombo-based Software Engineer and Visual
              Designer.
            </p>
            <p>
              Building resilient enterprise systems and crafting intentional
              digital experiences.
            </p>
          </aside>

          {/* Top-Right Triple Chevrons (>>>) */}
          <button
            type="button"
            className="hero-poster-chevrons"
            onClick={() => onNavigate?.('logic')}
            aria-label="Explore Logic and Systems"
          >
            <span className="hero-chevron hero-chevron--1" aria-hidden="true" />
            <span className="hero-chevron hero-chevron--2" aria-hidden="true" />
            <span className="hero-chevron hero-chevron--3" aria-hidden="true" />
          </button>

          {/* Centerpiece Brand Wordmark Across Silhouette Chest */}
          <div className="hero-poster-center">
            <h1 className="hero-poster-brand">
              Pramuditha<sup className="hero-poster-brand__reg">&copy;</sup>
            </h1>

            <div className="hero-poster-actions">
              <button
                type="button"
                className="hero-poster-btn hero-poster-btn--lime"
                onClick={() => onNavigate?.('logic')}
              >
                <span>Code</span>
                <ArrowUpRight size={13} strokeWidth={2.5} />
              </button>
              <button
                type="button"
                className="hero-poster-btn hero-poster-btn--dark"
                onClick={() => onNavigate?.('aesthetics')}
              >
                <span>Graphics</span>
                <ArrowUpRight size={13} strokeWidth={2.3} />
              </button>
              <a
                href={EXTERNAL_LINKS.EMAIL}
                className="hero-poster-btn hero-poster-btn--dark"
              >
                <span>Contact</span>
              </a>
            </div>
          </div>

          {/* Bottom Editorial Corner Marks */}
          <div className="hero-poster-footer">
            <span className="hero-poster-footer__brand">
              <strong>PRAMUDITHA</strong>.dev
            </span>
            {needsGyroPermission && (
              <button
                type="button"
                className="hero-poster-btn hero-poster-btn--dark"
                onClick={() => requestGyroRef.current?.()}
                aria-label="Enable motion parallax"
              >
                Enable Motion
              </button>
            )}
            <span className="hero-poster-footer__tag">Engineering</span>
          </div>
        </div>

        <div
          className={`hero-swipe-cue ${isVisible ? 'is-visible' : ''}`}
          aria-hidden="true"
        >
          <span className="hero-swipe-cue__text">Scroll</span>
          <ChevronDown size={14} className="hero-swipe-cue__icon" />
        </div>
      </div>
    </section>
  );
}
