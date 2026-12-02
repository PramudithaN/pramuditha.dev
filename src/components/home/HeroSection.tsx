import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { EXTERNAL_LINKS } from '../../constants/links';
import type { PageType, ThemeMode } from '../../types';
import './hero-section.css';

export interface HeroSectionProps {
  theme: ThemeMode;
  onNavigate?: (page: PageType) => void;
  onNotFoundSearch?: (query: string) => void;
  onManifestoRevealChange?: (revealed: boolean) => void;
}

export default function HeroSection({
  theme,
  onNavigate,
  onManifestoRevealChange,
}: HeroSectionProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isScrollActive, setIsScrollActive] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setIsVisible(true);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Scroll-driven choreography: fade poster hero smoothly to reveal ManifestoSection
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const scrollContainer =
      sectionEl.closest<HTMLElement>('.scroll-container') ??
      document.querySelector<HTMLElement>('.scroll-container');
    let rafId = 0;

    const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

    const updateScrollProgress = () => {
      rafId = 0;
      const stageEl = sectionEl.parentElement;
      const viewportH = scrollContainer?.clientHeight || window.innerHeight || 1;
      const totalTravel = stageEl
        ? Math.max(1, stageEl.offsetHeight - viewportH)
        : Math.max(1, viewportH * 0.75);
      const scrolled = scrollContainer
        ? Math.max(0, scrollContainer.scrollTop)
        : Math.max(0, -(stageEl?.getBoundingClientRect().top ?? 0));
      const progress = clamp01(scrolled / totalTravel);

      const active = progress > 0.002;
      setIsScrollActive((prev) => (prev !== active ? active : prev));

      const fadeProgress = clamp01((progress - 0.14) / 0.54);
      const stageOpacity = 1 - fadeProgress;

      onManifestoRevealChange?.(progress >= 0.54);

      sectionEl.style.setProperty('--hero-stage-opacity', stageOpacity.toFixed(4));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollProgress);
      }
    };

    updateScrollProgress();
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    scrollContainer?.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('scroll', onScroll);
      scrollContainer?.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [onManifestoRevealChange]);

  return (
    <section
      ref={sectionRef}
      className={`hero-minimal ${isScrollActive ? 'is-scroll-active' : ''}`}
      data-theme={theme}
      aria-label="Pramuditha Nadun, Software Engineer and Visual Designer"
    >
      <div className="hero-sticky-viewport">
        <div className={`hero-poster-stage ${isVisible ? 'is-visible' : ''}`}>
          {/* Backlit Recreated Silhouette Portrait */}
          <div className="hero-poster-backdrop" aria-hidden="true">
            <img
              src="/images/hero-silhouette.jpg"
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
                <span>Logic</span>
                <ArrowUpRight size={13} strokeWidth={2.5} />
              </button>
              <button
                type="button"
                className="hero-poster-btn hero-poster-btn--dark"
                onClick={() => onNavigate?.('aesthetics')}
              >
                <span>Aesthetics</span>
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
              <strong>PRAMUDITHA</strong>.Studio
            </span>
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
