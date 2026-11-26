import { useState } from 'react';
import { ArrowRight, Clapperboard, Film, Play } from 'lucide-react';
import type { PageType, ThemeMode } from '../../types';
import { defaultVideoReels } from '../../services/contentStore';
import './video-editing-section.css';

export interface VideoEditingSectionProps {
  theme: ThemeMode;
  onNavigate?: (page: PageType) => void;
}

const EDITING_TOOLS = [
  { code: 'PR', label: 'Adobe Premiere Pro' },
  { code: 'AE', label: 'Adobe After Effects' },
  { code: 'DR', label: 'DaVinci Resolve' },
  { code: 'VFX', label: 'Motion & Compositing' },
] as const;

export default function VideoEditingSection({
  theme,
  onNavigate,
}: VideoEditingSectionProps) {
  const reels = defaultVideoReels;
  const [activeIndex, setActiveIndex] = useState(0);

  const safeIndex = reels.length > 0 ? activeIndex % reels.length : 0;
  const activeReel = reels[safeIndex];
  const nextIndex = reels.length > 0 ? (safeIndex + 1) % reels.length : 0;
  const nextReel = reels[nextIndex];

  const handleNext = () => {
    if (reels.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % reels.length);
  };

  const handleExploreInside = () => {
    onNavigate?.('aesthetics');
  };

  return (
    <section
      id="video-editing"
      className="video-cinema"
      data-theme={theme}
      aria-label="Video Editing and Motion Reels"
    >
      {/* Full-Bleed Dark Cinematic Stage */}
      <div className="video-cinema__frame">
        {/* Atmospheric Backdrop Still */}
        {activeReel && (
          <div className="video-cinema__backdrop" aria-hidden="true">
            <img
              key={activeReel.id}
              src={activeReel.thumbnail}
              alt=""
              className="video-cinema__backdrop-img"
              loading="lazy"
            />
            <div className="video-cinema__vignette" />
            <div className="video-cinema__scanline" />
          </div>
        )}

        {/* Top Chrome Bar */}
        <header className="video-cinema__topbar">
          <div className="video-cinema__brand">
            <span className="video-cinema__rec-dot" aria-hidden="true" />
            <span>CUT &middot; VFX</span>
          </div>

          <div className="video-cinema__topbar-center">
            <span className="video-cinema__topbar-line" aria-hidden="true" />
            <span>POST-PRODUCTION</span>
            <span className="video-cinema__topbar-line" aria-hidden="true" />
          </div>

          <button
            type="button"
            className="video-cinema__top-btn"
            onClick={handleExploreInside}
            aria-label="Open video reels in Aesthetics"
            title="Explore Video Reels"
          >
            <Film size={14} />
          </button>
        </header>

        {/* Left Vertical Rail */}
        <aside className="video-cinema__rail" aria-hidden="true">
          <div className="video-cinema__rail-hex">
            <Play size={11} fill="currentColor" />
          </div>
          <div className="video-cinema__rail-bottom">
            <span className="video-cinema__rail-text">REELS</span>
            <span className="video-cinema__rail-tick" />
          </div>
        </aside>

        {/* Main Editorial Stage */}
        <div className="video-cinema__body">
          <div className="video-cinema__left">
            <div className="video-cinema__headline-wrap">
              <h2 className="video-cinema__headline">VIDEO EDITING</h2>
              <span className="video-cinema__sub-kicker">
                {activeReel
                  ? `${String(safeIndex + 1).padStart(2, '0')} // ${activeReel.role} · ${activeReel.year}`
                  : 'MOTION GRAPHICS · VFX · COLOR'}
              </span>
            </div>

            <p className="video-cinema__copy">
              Rhythm-driven post-production across motion graphics, VFX
              compositing, event teasers, and SaaS product films.{' '}
              {activeReel ? activeReel.description : ''}
            </p>

            {/* Reel Index Selector (01 .. 05) */}
            {reels.length > 0 && (
              <div
                className="video-cinema__selector"
                role="tablist"
                aria-label="Select featured video discipline"
              >
                {reels.map((reel, idx) => (
                  <button
                    key={reel.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === safeIndex}
                    className={`video-cinema__num-btn ${
                      idx === safeIndex ? 'is-active' : ''
                    }`}
                    onClick={() => setActiveIndex(idx)}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </button>
                ))}
              </div>
            )}

            <div className="video-cinema__actions">
              <button
                type="button"
                className="video-cinema__explore-btn"
                onClick={handleExploreInside}
              >
                <span>EXPLORE</span>
                <ArrowRight size={13} />
              </button>
              <span className="video-cinema__active-title">
                <Clapperboard size={13} aria-hidden="true" />
                <span>{activeReel?.title ?? 'Showreel Archive'}</span>
              </span>
            </div>

            <div className="video-cinema__rule" aria-hidden="true" />
          </div>

          {/* Right Peeking Next Frame */}
          {nextReel && (
            <button
              type="button"
              className="video-cinema__next"
              onClick={handleNext}
              aria-label={`Preview next reel: ${nextReel.title}`}
            >
              <div className="video-cinema__next-head">
                <span className="video-cinema__next-label">NEXT</span>
                <span className="video-cinema__next-arrow" aria-hidden="true">
                  &rarr;
                </span>
              </div>
              <div className="video-cinema__next-thumb">
                <img
                  src={nextReel.thumbnail}
                  alt={nextReel.title}
                  loading="lazy"
                />
                <span className="video-cinema__next-badge">
                  {String(nextIndex + 1).padStart(2, '0')}
                </span>
              </div>
              <span className="video-cinema__next-title">{nextReel.title}</span>
            </button>
          )}
        </div>

        {/* Bottom-Right Tool Strip */}
        <footer className="video-cinema__footer">
          <span className="video-cinema__disciplines">
            Motion Graphics &middot; VFX Compositing &middot; Color Grading
          </span>

          <div className="video-cinema__tools" aria-label="Editing tools">
            {EDITING_TOOLS.map((tool) => (
              <span
                key={tool.code}
                className="video-cinema__tool-box"
                title={tool.label}
              >
                {tool.code}
              </span>
            ))}
          </div>
        </footer>
      </div>
    </section>
  );
}
