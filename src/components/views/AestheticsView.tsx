import { useMemo, useState, type RefObject } from 'react';
import { Play, Sparkles } from 'lucide-react';
import type { PageType, ThemeMode, PortfolioContent } from '../../types';
import SubpageHeader from '../common/SubpageHeader';
import ScrollToTopButton from '../common/ScrollToTopButton';
import TestimonialsEditorialSection from '../home/TestimonialsEditorialSection';
import SignatureFooterSection from '../home/SignatureFooterSection';
import Lightbox, { type GalleryImage } from '../showcase/Lightbox';
import { FALLBACK_PIN_IMAGES } from '../../constants/pinterestFallback';
import { defaultVideoReels, getEmbedUrl } from '../../services/contentStore';
import { useScrollTop } from '../../hooks/useScrollTop';
import '../../styles/aesthetics-graphics.css';

interface AestheticsViewProps {
  theme: ThemeMode;
  onToggleTheme: (
    event?:
      | React.MouseEvent<HTMLElement>
      | MouseEvent
      | { clientX?: number; clientY?: number }
  ) => void;
  onNavigate: (page: PageType) => void;
  onBack?: () => void;
  portfolioContent: PortfolioContent;
  subpageRef: RefObject<HTMLDivElement | null>;
  onOpenSearch?: () => void;
}

interface DiscSeries {
  id: 'manipulations' | 'flyers' | 'logos' | 'social';
  title: string;
  discipline: string;
  year: string;
  medium: string;
  quote: string;
}

const DISC_SERIES: readonly DiscSeries[] = [
  {
    id: 'manipulations',
    title: 'SURREAL\nMANIPULATIONS',
    discipline: 'Photo Compositing',
    year: '2022 - 2026',
    medium: 'Photoshop · Atmospheric Light',
    quote: '"Seamless compositing where lighting tells the story."',
  },
  {
    id: 'flyers',
    title: 'EDITORIAL\nKEY FLYERS',
    discipline: 'Print & Key Art',
    year: '2021 - 2026',
    medium: 'Typography · Key Visuals',
    quote: '"Bold hierarchy built to command attention at first glance."',
  },
  {
    id: 'logos',
    title: 'GEOMETRIC\nBRAND MARKS',
    discipline: 'Visual Identity',
    year: '2022 - 2026',
    medium: 'Illustrator · Grid Systems',
    quote: '"Distilling complex identities into unmistakable marks."',
  },
  {
    id: 'social',
    title: 'CAMPAIGN\nSOCIAL KITS',
    discipline: 'Digital Campaigns',
    year: '2023 - 2026',
    medium: 'Multi-Format · Motion Ready',
    quote: '"Consistent, high-impact visuals across every screen ratio."',
  },
];

const COLLAGE_TILTS = [-8, 6, -5, 9, -7, 4] as const;

export default function AestheticsView({
  theme,
  onToggleTheme,
  onNavigate,
  onBack,
  portfolioContent,
  subpageRef,
  onOpenSearch,
}: AestheticsViewProps) {
  const { showScrollTop, scrollToTop } = useScrollTop('aesthetics', subpageRef);

  const [activeDiscIdx, setActiveDiscIdx] = useState<number>(0);
  const [activeBoard, setActiveBoard] = useState<
    'all-pins' | 'logos' | 'flyers' | 'manipulations' | 'social'
  >('all-pins');
  const [activeVideoIdx, setActiveVideoIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImages, setLightboxImages] = useState<GalleryImage[]>([]);
  const [lightboxStart, setLightboxStart] = useState(0);

  const videoReels =
    portfolioContent.videoReels && portfolioContent.videoReels.length > 0
      ? portfolioContent.videoReels
      : defaultVideoReels;
  const safeVideoIdx = Math.min(activeVideoIdx, Math.max(0, videoReels.length - 1));
  const activeVideo = videoReels[safeVideoIdx] ?? defaultVideoReels[0];
  const embedUrl = getEmbedUrl(activeVideo.videoUrl);

  const allPins = useMemo<GalleryImage[]>(() => FALLBACK_PIN_IMAGES, []);

  const collageItems = useMemo<GalleryImage[]>(() => {
    const boards = ['logos', 'flyers', 'manipulations', 'social'] as const;
    const picked: GalleryImage[] = [];
    for (const b of boards) {
      const matches = allPins.filter((p) => p.board === b).slice(0, 2);
      picked.push(...matches);
    }
    return (picked.length > 0 ? picked : allPins).slice(0, 6);
  }, [allPins]);

  const boardItems = useMemo<GalleryImage[]>(
    () =>
      activeBoard === 'all-pins'
        ? allPins
        : allPins.filter((p) => p.board === activeBoard),
    [allPins, activeBoard]
  );

  const openLightbox = (items: GalleryImage[], index: number) => {
    setLightboxImages(items);
    setLightboxStart(index);
    setLightboxOpen(true);
  };

  const activeDisc = DISC_SERIES[activeDiscIdx];

  return (
    <>
      <div
        ref={subpageRef as RefObject<HTMLDivElement>}
        className={`subpage-container graphics-subpage ${theme}-theme`}
      >
        <div className="subpage-scroll-content">
          <SubpageHeader
            theme={theme}
            onToggleTheme={onToggleTheme}
            onNavigateHome={() => onNavigate('home')}
            onBack={onBack ?? (() => onNavigate('home'))}
            currentPage="aesthetics"
            onNavigate={onNavigate}
            onOpenSearch={onOpenSearch}
          />

          <main className="gfx-page">
            {/* 1. Scattered Dark Editorial Poster Collage (Ref 2) */}
            <section className="gfx-collage" aria-label="Featured Graphics Collage">
              <div className="gfx-collage__inner">
                <div className="gfx-collage__pile">
                  {collageItems.map((item, idx) => (
                    <button
                      key={`${item.src}-${idx}`}
                      type="button"
                      className={`gfx-collage__card gfx-collage__card--${idx + 1}`}
                      style={
                        {
                          '--tilt': `${COLLAGE_TILTS[idx % COLLAGE_TILTS.length]}deg`,
                        } as React.CSSProperties
                      }
                      onClick={() => openLightbox(collageItems, idx)}
                      aria-label={`Inspect ${item.board} graphic ${idx + 1}`}
                    >
                      <img src={item.src} alt={`${item.board} graphic`} loading="lazy" />
                    </button>
                  ))}
                </div>

                <div className="gfx-collage__copy">
                  <span className="gfx-collage__kicker">
                    <Sparkles size={12} /> VISUAL ARCHIVE
                  </span>
                  <h1 className="gfx-collage__title">Graphics &amp; Direction</h1>
                  <p className="gfx-collage__desc">
                    The kind of visuals that make a mark. Posters, surreal
                    composites, brand marks, and motion edits crafted with
                    high-contrast precision.
                  </p>
                  <div className="gfx-collage__sig" aria-hidden="true">
                    <svg viewBox="0 0 220 76" className="gfx-collage__sig-svg">
                      <ellipse
                        cx="110"
                        cy="38"
                        rx="98"
                        ry="28"
                        fill="none"
                        stroke="#c8ff00"
                        strokeWidth="1.5"
                        transform="rotate(-5 110 38)"
                      />
                    </svg>
                    <span>Graphics</span>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Rotating Disc Series Showcase (Ref 1 — Light Editorial Strip) */}
            <section className="gfx-discs" aria-label="Design Series Discs">
              <div className="gfx-discs__inner">
                <div className="gfx-discs__meta">
                  <h2 className="gfx-discs__title">{activeDisc.title}</h2>
                  <dl className="gfx-discs__table">
                    <div>
                      <dt>DISCIPLINE</dt>
                      <dd>{activeDisc.discipline}</dd>
                    </div>
                    <div>
                      <dt>TIMELINE</dt>
                      <dd>{activeDisc.year}</dd>
                    </div>
                    <div>
                      <dt>MEDIUM</dt>
                      <dd>{activeDisc.medium}</dd>
                    </div>
                  </dl>
                  <p className="gfx-discs__quote">{activeDisc.quote}</p>
                </div>

                <div className="gfx-discs__rack" role="tablist" aria-label="Select series">
                  {DISC_SERIES.map((series, idx) => {
                    const isActive = idx === activeDiscIdx;
                    const coverUrl =
                      allPins.find((p) => p.board === series.id)?.src ??
                      allPins[idx]?.src ??
                      '';
                    return (
                      <button
                        key={series.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className={`gfx-disc ${isActive ? 'is-active' : ''}`}
                        onClick={() => {
                          setActiveDiscIdx(idx);
                          setActiveBoard(series.id);
                        }}
                        aria-label={`Select ${series.discipline}`}
                      >
                        <img
                          src={coverUrl}
                          alt={series.discipline}
                          className="gfx-disc__art"
                          loading="lazy"
                        />
                        <span className="gfx-disc__ring" aria-hidden="true" />
                        <span className="gfx-disc__label">{series.id}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 3. Technical Brand & Social Board (Ref 3) */}
            <section className="gfx-board" aria-label="Graphics & Social Kit Board">
              <div className="gfx-board__inner">
                <header className="gfx-board__head">
                  <div className="gfx-board__title-wrap">
                    <span className="gfx-board__num">01</span>
                    <div>
                      <h2 className="gfx-board__title">SOCIAL MEDIA &amp; GRAPHICS</h2>
                      <p className="gfx-board__sub">
                        CONSISTENT. IMPACTFUL. ICONIC. CLICK ANY ARTWORK TO EXPAND.
                      </p>
                    </div>
                  </div>

                  <div className="gfx-board__filters" role="tablist" aria-label="Filter graphics">
                    {(['all-pins', 'logos', 'flyers', 'manipulations', 'social'] as const).map(
                      (tab) => (
                        <button
                          key={tab}
                          type="button"
                          role="tab"
                          aria-selected={activeBoard === tab}
                          className={`gfx-board__tab ${activeBoard === tab ? 'is-active' : ''}`}
                          onClick={() => setActiveBoard(tab)}
                        >
                          {tab === 'all-pins' ? 'All' : tab}
                        </button>
                      )
                    )}
                  </div>
                </header>

                <div className="gfx-board__grid">
                  {boardItems.slice(0, 12).map((item, idx) => (
                    <button
                      key={`${activeBoard}-${idx}`}
                      type="button"
                      className={`gfx-board__cell ${
                        idx === 0 ? 'gfx-board__cell--wide' : ''
                      } ${idx === 4 ? 'gfx-board__cell--tall' : ''}`}
                      onClick={() => openLightbox(boardItems, idx)}
                      aria-label={`Open ${item.board} artwork ${idx + 1}`}
                    >
                      <img src={item.src} alt={`${item.board} artwork`} loading="lazy" />
                      <span className="gfx-board__cell-tag">
                        #{String(idx + 1).padStart(2, '0')}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* 4. Cinema Video Reels Player & Poster Strip (Ref 4) */}
            {videoReels.length > 0 && (
              <section className="gfx-cinema" aria-label="Motion & Video Showcase">
                <div className="gfx-cinema__stage">
                  <div className="gfx-cinema__backdrop">
                    {isPlaying ? (
                      embedUrl ? (
                        <iframe
                          key={activeVideo.id}
                          src={embedUrl}
                          title={activeVideo.title}
                          className="gfx-cinema__iframe"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          referrerPolicy="strict-origin-when-cross-origin"
                        />
                      ) : (
                        <video
                          key={activeVideo.id}
                          src={activeVideo.videoUrl}
                          className="gfx-cinema__iframe"
                          controls
                          autoPlay
                          playsInline
                          onEnded={() => setIsPlaying(false)}
                        />
                      )
                    ) : (
                      <>
                        <img
                          src={activeVideo.thumbnail}
                          alt={activeVideo.title}
                          className="gfx-cinema__poster-bg"
                        />
                        <div className="gfx-cinema__scrim" aria-hidden="true" />
                        <button
                          type="button"
                          className="gfx-cinema__play"
                          onClick={() => setIsPlaying(true)}
                          aria-label={`Play ${activeVideo.title}`}
                        >
                          <Play size={26} fill="currentColor" />
                        </button>
                      </>
                    )}
                  </div>

                  <div className="gfx-cinema__info">
                    <div className="gfx-cinema__thumb">
                      <img src={activeVideo.thumbnail} alt={activeVideo.title} />
                    </div>
                    <div className="gfx-cinema__meta">
                      <div className="gfx-cinema__badges">
                        <span className="gfx-cinema__badge is-lime">MOTION REEL</span>
                        <span className="gfx-cinema__badge">{activeVideo.role}</span>
                      </div>
                      <h2 className="gfx-cinema__title">{activeVideo.title}</h2>
                      <p className="gfx-cinema__desc">{activeVideo.description}</p>
                    </div>
                  </div>
                </div>

                {/* Bottom Horizontal Reel Strip */}
                <div className="gfx-cinema__strip-wrap">
                  <div className="gfx-cinema__strip-head">
                    <h3>More Reels</h3>
                    <span>{videoReels.length} productions</span>
                  </div>
                  <div className="gfx-cinema__strip">
                    {videoReels.map((reel, idx) => {
                      const isCurrent = idx === safeVideoIdx;
                      return (
                        <button
                          key={reel.id}
                          type="button"
                          className={`gfx-cinema__reel-card ${isCurrent ? 'is-active' : ''}`}
                          onClick={() => {
                            setActiveVideoIdx(idx);
                            setIsPlaying(true);
                          }}
                        >
                          <div className="gfx-cinema__reel-img">
                            <img src={reel.thumbnail} alt={reel.title} loading="lazy" />
                          </div>
                          <strong>{reel.title}</strong>
                          <span>{reel.role}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}
          </main>

          <TestimonialsEditorialSection
            theme={theme}
            testimonials={portfolioContent.aestheticsTestimonials}
          />

          <SignatureFooterSection theme={theme} onNavigate={onNavigate} />

          <ScrollToTopButton visible={showScrollTop} onClick={scrollToTop} />
        </div>
      </div>

      {lightboxOpen && (
        <Lightbox
          images={lightboxImages}
          startIndex={lightboxStart}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </>
  );
}
