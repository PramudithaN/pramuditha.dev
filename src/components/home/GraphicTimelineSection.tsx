import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FALLBACK_PIN_IMAGES } from '../../constants/pinterestFallback';
import './graphic-timeline.css';

interface CreativeMilestone {
  id: string;
  displayYear: string;
  spanLabel: string;
  title: string;
  role: string;
  description: string;
  thumb: string;
  collage: readonly string[];
}

const getBoardImages = (board: string, fallback: string): string[] => {
  const matches = FALLBACK_PIN_IMAGES.filter((p) => p.board === board).map(
    (p) => p.src
  );
  return matches.length > 0 ? matches : [fallback];
};

const flyers = getBoardImages('flyers', '/images/about/AboutSection.webp');
const logos = getBoardImages('logos', '/images/about/UOW.webp');
const manipulations = getBoardImages(
  'manipulations',
  '/images/about/pramuditha-suit.avif'
);

const CREATIVE_MILESTONES: readonly CreativeMilestone[] = [
  {
    id: '2016',
    displayYear: '2016',
    spanLabel: '2016 - 2022',
    title: 'Web Team MCG',
    role: 'Editor · School Club',
    description:
      'Created extensive Photoshop edits and visual assets for school events, managed Big Match live broadcasts, and mentored junior creators.',
    thumb: flyers[0] ?? '/images/about/AboutSection.webp',
    collage: [
      flyers[0] ?? '/images/about/AboutSection.webp',
      flyers[1] ?? '/images/about/UOW.webp',
      manipulations[0] ?? '/images/about/AboutSection.webp',
      '/images/about/AboutSection.webp',
    ],
  },
  {
    id: '2020',
    displayYear: '2020',
    spanLabel: '2020 - 2024',
    title: 'Fiverr Level 2',
    role: 'Graphic Designer · 4.9★',
    description:
      'Delivered high-impact brand identities, digital assets, and print media designs for diverse global clients.',
    thumb: logos[0] ?? '/images/about/UOW.webp',
    collage: [
      logos[0] ?? '/images/about/UOW.webp',
      logos[1] ?? flyers[0] ?? '/images/about/AboutSection.webp',
      logos[2] ?? flyers[2] ?? '/images/about/UOW.webp',
      flyers[1] ?? '/images/about/AboutSection.webp',
    ],
  },
  {
    id: '2022',
    displayYear: '2022',
    spanLabel: '2022 - 2023',
    title: 'UI/UX & Figma',
    role: 'LOLC Fusion Team',
    description:
      'Designed interactive Figma prototypes and enterprise UI layouts, bridging visual craft with frontend implementation.',
    thumb: flyers[1] ?? '/images/about/AboutSection.webp',
    collage: [
      flyers[1] ?? '/images/about/AboutSection.webp',
      logos[1] ?? '/images/about/UOW.webp',
      '/images/about/AboutSection.webp',
      '/images/about/UOW.webp',
    ],
  },
  {
    id: '2023',
    displayYear: '2023',
    spanLabel: '2023 - 2024',
    title: 'Rotaract IIT',
    role: 'Graphic Designer',
    description:
      'Crafted visual campaigns and promotional materials aligned with Rotaract branding to boost student engagement.',
    thumb: flyers[2] ?? '/images/about/UOW.webp',
    collage: [
      flyers[2] ?? '/images/about/UOW.webp',
      flyers[0] ?? '/images/about/AboutSection.webp',
      logos[2] ?? '/images/about/UOW.webp',
      manipulations[1] ?? '/images/about/AboutSection.webp',
    ],
  },
  {
    id: '2024',
    displayYear: '2024',
    spanLabel: '2023 - 2025',
    title: 'Sentered Media',
    role: 'Video Editor',
    description:
      'Edited fast-paced, high-retention ad campaigns with marketing teams, focusing on creative pacing and brand consistency.',
    thumb: manipulations[0] ?? '/images/about/AboutSection.webp',
    collage: [
      manipulations[0] ?? '/images/about/AboutSection.webp',
      manipulations[1] ?? '/images/about/pramuditha-suit.avif',
      flyers[2] ?? '/images/about/UOW.webp',
      logos[0] ?? '/images/about/AboutSection.webp',
    ],
  },
  {
    id: '2025',
    displayYear: '2025',
    spanLabel: '2024 - 2025',
    title: 'VFX & Motion',
    role: 'Creative Direction',
    description:
      'Explored CGI compositing, color grading, and motion graphics alongside interactive 3D web experiences.',
    thumb: manipulations[1] ?? '/images/about/AboutSection.webp',
    collage: [
      manipulations[1] ?? '/images/about/AboutSection.webp',
      manipulations[2] ?? '/images/about/pramuditha-suit.avif',
      manipulations[0] ?? '/images/about/AboutSection.webp',
      '/images/hero-silhouette.avif',
    ],
  },
  {
    id: '2026',
    displayYear: '2026',
    spanLabel: '2026',
    title: 'Editorial Craft',
    role: 'pramuditha.dev',
    description:
      'Unified graphic design sensibilities, typography, and motion systems into an editorial software engineering flagship.',
    thumb: '/images/hero-silhouette.avif',
    collage: [
      '/images/hero-silhouette.avif',
      manipulations[2] ?? '/images/about/pramuditha-suit.avif',
      logos[0] ?? '/images/about/UOW.webp',
      '/images/about/AboutSection.webp',
    ],
  },
];

export default function GraphicTimelineSection() {
  const [activeIndex, setActiveIndex] = useState<number>(
    CREATIVE_MILESTONES.length - 1
  );
  const [focusedShot, setFocusedShot] = useState<number | null>(null);

  const current = CREATIVE_MILESTONES[activeIndex];

  const selectMilestone = (idx: number) => {
    setActiveIndex(idx);
    setFocusedShot(null);
  };

  const goPrev = () => {
    selectMilestone(
      (activeIndex - 1 + CREATIVE_MILESTONES.length) % CREATIVE_MILESTONES.length
    );
  };

  const goNext = () => {
    selectMilestone((activeIndex + 1) % CREATIVE_MILESTONES.length);
  };

  return (
    <section
      className="designer-spread"
      aria-label="Graphic Designer Timeline"
    >
      <div className="designer-spread__book">
        {/* Top Header Row: Label + Oversized Editorial Year */}
        <div className="designer-spread__top">
          <span className="designer-spread__eyebrow">DESIGNER TIMELINE</span>
          <h2 className="designer-spread__year" key={current.id}>
            {current.displayYear}
          </h2>
          <span className="designer-spread__span">{current.spanLabel}</span>
        </div>

        {/* Two-Page Magazine Spread */}
        <div className="designer-spread__pages">
          {/* Left Page: Centered Italic Serif Title, Divider & Copy */}
          <div className="designer-spread__left">
            <h3 className="designer-spread__title">{current.title}</h3>
            <span className="designer-spread__rule" aria-hidden="true" />
            <p className="designer-spread__role">{current.role}</p>
            <p className="designer-spread__desc">{current.description}</p>

            <div className="designer-spread__nav">
              <button
                type="button"
                className="designer-spread__nav-btn"
                onClick={goPrev}
                aria-label="Previous milestone"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="designer-spread__counter">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(CREATIVE_MILESTONES.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="designer-spread__nav-btn"
                onClick={goNext}
                aria-label="Next milestone"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Right Page: Overlapping 4-Photo B&W Collage with Numbered Badges */}
          <div className="designer-spread__right">
            <div className="designer-spread__collage">
              {current.collage.map((src, idx) => {
                const isFront = focusedShot === idx;
                return (
                  <button
                    key={`${current.id}-shot-${idx}`}
                    type="button"
                    className={`designer-spread__shot designer-spread__shot--${idx + 1} ${
                      isFront ? 'is-front' : ''
                    }`}
                    onClick={() => setFocusedShot(isFront ? null : idx)}
                    aria-label={`${current.title} visual ${idx + 1}`}
                  >
                    <span className="designer-spread__badge" aria-hidden="true">
                      {idx + 1}
                    </span>
                    <img src={src} alt={`${current.title} ${idx + 1}`} loading="lazy" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Dotted Horizontal Axis + Circular Thumbnail Scrubber */}
        <div className="designer-spread__scrubber-wrap">
          <div className="designer-spread__axis" aria-hidden="true" />
          <div
            className="designer-spread__scrubber"
            role="tablist"
            aria-label="Designer timeline years"
          >
            {CREATIVE_MILESTONES.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`${item.displayYear}: ${item.title}`}
                  className={`designer-spread__node ${isActive ? 'is-active' : ''}`}
                  onClick={() => selectMilestone(idx)}
                >
                  <span className="designer-spread__thumb">
                    <img src={item.thumb} alt="" loading="lazy" />
                  </span>
                  <span className="designer-spread__node-year">
                    {item.displayYear}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
