import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { AestheticsExperienceItem } from '../../types';
import './graphic-timeline.css';

export interface GraphicTimelineSectionProps {
  experiences?: AestheticsExperienceItem[];
}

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

const CREATIVE_MILESTONES: readonly CreativeMilestone[] = [
  {
    id: '2016',
    displayYear: '2016',
    spanLabel: '2016 - 2019',
    title: 'Web Team MCG',
    role: 'Crew Member · School Club',
    description:
      'Crew member creating Photoshop edits and visual assets for school events, supporting live cricket match broadcasts, and operating camera rigs.',
    thumb: '/images/timeline/web-team-mcg.avif',
    collage: [
      '/images/timeline/web-team-mcg.avif',
      '/images/timeline/webteam-cricket-1.avif',
      '/images/timeline/webteam-cricket-2.avif',
      '/images/timeline/webteam-cricket-3.avif',
    ],
  },
  {
    id: '2020',
    displayYear: '2020',
    spanLabel: '2020 - 2023',
    title: 'Fiverr',
    role: 'Level 2 Seller · Graphic Designer',
    description:
      'Level 2 Seller delivering high-impact brand identities, photo manipulations, and print media designs for diverse global clients.',
    thumb: '/images/timeline/fiverr.avif',
    collage: [
      '/images/timeline/fiverr.avif',
      '/images/timeline/fiverr-level2.avif',
      '/images/timeline/fiverr-process.avif',
      '/images/timeline/fiverr-global.avif',
    ],
  },
  {
    id: '2023',
    displayYear: '2023',
    spanLabel: '2023',
    title: 'Rotaract IIT',
    role: 'PR Team · Graphic Designer',
    description:
      'Served on the Rotaract PR team at IIT as a Graphic Designer, crafting event flyers, social campaigns, and visual branding.',
    thumb: '/images/timeline/rotaract-iit.avif',
    collage: [
      '/images/timeline/rotaract-iit.avif',
      '/images/timeline/rotaract-services.avif',
      '/images/timeline/rotaract-pin.avif',
      '/images/timeline/rotaract-suite.avif',
    ],
  },
  {
    id: '2025',
    displayYear: '2025',
    spanLabel: '2025 - 2026',
    title: 'Sentered Media',
    role: 'Video Editor · Social Media Ads',
    description:
      'Edited fast-paced, high-retention social media ad campaigns for Sentered Media using Premiere Pro and After Effects.',
    thumb: '/images/timeline/sentered-media.avif',
    collage: [
      '/images/timeline/sentered-media.avif',
      '/images/timeline/sentered-timeline.avif',
      '/images/timeline/sentered-double.avif',
      '/images/timeline/sentered-desk.avif',
    ],
  },
  {
    id: 'freelance',
    displayYear: '2020+',
    spanLabel: '2020 - Present',
    title: 'Freelance Designer',
    role: 'Independent · Brand & Visual Design',
    description:
      'Independent visual designer from 2020 to present — crafting brand identities, social campaigns, posters, and custom digital artwork.',
    thumb: '/images/timeline/freelance-designer.avif',
    collage: [
      '/images/timeline/freelance-designer.avif',
      '/images/timeline/fiverr-process.avif',
      '/images/timeline/rotaract-services.avif',
      '/images/timeline/sentered-double.avif',
    ],
  },
];

function resolveCreativeMedia(exp: AestheticsExperienceItem): {
  thumb: string;
  collage: readonly string[];
} {
  const hay = `${exp.company} ${exp.title} ${exp.role}`.toLowerCase();
  const matched = CREATIVE_MILESTONES.find((m) => {
    const key = m.title.toLowerCase();
    return (
      hay.includes(key) ||
      (key.includes('web team') && hay.includes('mahinda')) ||
      (key.includes('rotaract') && hay.includes('rotaract')) ||
      (key.includes('sentered') && hay.includes('sentered')) ||
      (key.includes('fiverr') && hay.includes('fiverr')) ||
      (key.includes('freelance') && hay.includes('freelance'))
    );
  });
  const fallback = CREATIVE_MILESTONES[CREATIVE_MILESTONES.length - 1];
  const src = matched ?? fallback;
  return { thumb: src.thumb, collage: src.collage };
}

function mapAestheticsToMilestones(
  experiences?: AestheticsExperienceItem[]
): readonly CreativeMilestone[] {
  const visible = (experiences ?? []).filter((e) => !e.hidden);
  if (visible.length === 0) return CREATIVE_MILESTONES;

  const chronological = [...visible].reverse();
  return chronological.map((exp) => {
    const yearMatch = exp.duration.match(/\d{4}/);
    const displayYear = /present/i.test(exp.duration) && yearMatch
      ? `${yearMatch[0]}+`
      : yearMatch?.[0] ?? exp.duration;
    const media = resolveCreativeMedia(exp);

    return {
      id: exp.id,
      displayYear,
      spanLabel: exp.duration,
      title: exp.company === 'Independent / Freelance' ? exp.title : exp.company,
      role: `${exp.role} · ${exp.title}`,
      description:
        exp.accomplishments.slice(0, 2).join(' ') ||
        `${exp.title} at ${exp.company}.`,
      thumb: media.thumb,
      collage: media.collage,
    };
  });
}

export default function GraphicTimelineSection({
  experiences,
}: GraphicTimelineSectionProps) {
  const milestones = useMemo(
    () => mapAestheticsToMilestones(experiences),
    [experiences]
  );
  const [activeIndex, setActiveIndex] = useState<number>(
    () => milestones.length - 1
  );
  const [focusedShot, setFocusedShot] = useState<number | null>(null);

  const safeIndex =
    activeIndex >= 0 && activeIndex < milestones.length
      ? activeIndex
      : milestones.length - 1;
  const current = milestones[safeIndex];

  const selectMilestone = (idx: number) => {
    setActiveIndex(idx);
    setFocusedShot(null);
  };

  const goPrev = () => {
    selectMilestone((safeIndex - 1 + milestones.length) % milestones.length);
  };

  const goNext = () => {
    selectMilestone((safeIndex + 1) % milestones.length);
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
                {String(safeIndex + 1).padStart(2, '0')} /{' '}
                {String(milestones.length).padStart(2, '0')}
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
            {milestones.map((item, idx) => {
              const isActive = idx === safeIndex;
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
                    {item.spanLabel}
                  </span>
                  <span className="designer-spread__node-role">
                    {item.title}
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
