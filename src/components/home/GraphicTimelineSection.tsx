import { useMemo, useState } from 'react';
import type { AestheticsExperienceItem } from '../../types';
import './graphic-timeline.css';

export interface GraphicTimelineSectionProps {
  experiences?: AestheticsExperienceItem[];
}

interface CreativeMilestone {
  id: string;
  indexLabel: string;
  spanLabel: string;
  title: string;
  role: string;
  description: string;
}

const DEFAULT_CREATIVE_MILESTONES: readonly CreativeMilestone[] = [
  {
    id: '2016',
    indexLabel: '001',
    spanLabel: '2016 - 2019',
    title: 'Web Team MCG',
    role: 'Crew Member · School Club',
    description:
      'Created Photoshop edits and visual assets for school events, supported live cricket match broadcasts, and operated camera rigs.',
  },
  {
    id: '2020',
    indexLabel: '002',
    spanLabel: '2020 - 2023',
    title: 'Fiverr',
    role: 'Level 2 Seller · Graphic Designer',
    description:
      'Delivered high-impact brand identities, photo manipulations, and print media designs for diverse global clients.',
  },
  {
    id: '2023',
    indexLabel: '003',
    spanLabel: '2023',
    title: 'Rotaract IIT',
    role: 'PR Team · Graphic Designer',
    description:
      'Crafted event flyers, social campaigns, and visual branding aligned with Rotaract identity guidelines.',
  },
  {
    id: '2025',
    indexLabel: '004',
    spanLabel: '2025 - 2026',
    title: 'Sentered Media',
    role: 'Video Editor · Social Media Ads',
    description:
      'Edited fast-paced, high-retention social media ad campaigns using Premiere Pro and After Effects.',
  },
  {
    id: 'freelance',
    indexLabel: '005',
    spanLabel: '2020 - Present',
    title: 'Freelance Designer',
    role: 'Independent · Brand & Visual Design',
    description:
      'Crafting end-to-end visual identities, posters, and digital artwork alongside software engineering.',
  },
];

function mapAestheticsToMilestones(
  experiences?: AestheticsExperienceItem[]
): readonly CreativeMilestone[] {
  const visible = (experiences ?? []).filter((e) => !e.hidden);
  if (visible.length === 0) return DEFAULT_CREATIVE_MILESTONES;

  const chronological = [...visible].reverse();
  return chronological.map((exp, idx) => ({
    id: exp.id,
    indexLabel: String(idx + 1).padStart(3, '0'),
    spanLabel: exp.duration,
    title: exp.company === 'Independent / Freelance' ? exp.title : exp.company,
    role: `${exp.role} · ${exp.title}`,
    description:
      exp.accomplishments.slice(0, 2).join(' ') ||
      `${exp.title} at ${exp.company}.`,
  }));
}

/**
 * Evaluates a point on the sweeping cubic bezier curve:
 * M 60 220 C 260 220, 400 45, 580 55 C 740 65, 840 165, 940 205
 * across normalized t in [0, 1].
 */
function sampleCurvePoint(t: number): { x: number; y: number } {
  const clamped = Math.max(0, Math.min(1, t));
  if (clamped <= 0.55) {
    const u = clamped / 0.55;
    const inv = 1 - u;
    const p0 = { x: 60, y: 215 };
    const p1 = { x: 250, y: 215 };
    const p2 = { x: 390, y: 45 };
    const p3 = { x: 575, y: 52 };
    return {
      x:
        inv * inv * inv * p0.x +
        3 * inv * inv * u * p1.x +
        3 * inv * u * u * p2.x +
        u * u * u * p3.x,
      y:
        inv * inv * inv * p0.y +
        3 * inv * inv * u * p1.y +
        3 * inv * u * u * p2.y +
        u * u * u * p3.y,
    };
  }
  const u = (clamped - 0.55) / 0.45;
  const inv = 1 - u;
  const p0 = { x: 575, y: 52 };
  const p1 = { x: 745, y: 60 };
  const p2 = { x: 840, y: 155 };
  const p3 = { x: 940, y: 198 };
  return {
    x:
      inv * inv * inv * p0.x +
      3 * inv * inv * u * p1.x +
      3 * inv * u * u * p2.x +
      u * u * u * p3.x,
    y:
      inv * inv * inv * p0.y +
      3 * inv * inv * u * p1.y +
      3 * inv * u * u * p2.y +
      u * u * u * p3.y,
  };
}

const CURVE_PATH =
  'M 60 215 C 250 215, 390 45, 575 52 C 745 60, 840 155, 940 198';

export default function GraphicTimelineSection({
  experiences,
}: GraphicTimelineSectionProps) {
  const milestones = useMemo(
    () => mapAestheticsToMilestones(experiences),
    [experiences]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = Math.min(activeIndex, Math.max(0, milestones.length - 1));

  // Distribute nodes evenly along [0.06 .. 0.78] of the curve so they sit beneath the rising & peaking arc
  const nodePositions = useMemo(() => {
    const count = milestones.length;
    return milestones.map((_, idx) => {
      const t = count > 1 ? 0.06 + (idx / (count - 1)) * 0.7 : 0.4;
      const pt = sampleCurvePoint(t);
      return { t, x: pt.x, y: pt.y };
    });
  }, [milestones]);

  const activeNode = nodePositions[safeIndex] ?? { t: 0.06, x: 60, y: 215 };
  // Highlight a ~14% arc segment centered on the active milestone
  const segStart = Math.max(0, activeNode.t - 0.06);
  const segLen = 0.12;

  return (
    <section
      className="designer-curve-section"
      aria-label="Creative Design Timeline"
    >
      <div className="designer-curve__container">
        {/* Top Editorial Intro + Display Heading */}
        <header className="designer-curve__header">
          <div className="designer-curve__intro">
            <p className="designer-curve__lead">
              Design is evolving from static pixels to living systems. Every
              chapter shaped how I craft visual stories.
            </p>
            <div className="designer-curve__columns">
              <p>
                Starting with school-club photo edits and live broadcast rigs,
                visual craft quickly grew into global freelance brand identity
                work, campus design leadership, and high-retention motion
                editing.
              </p>
              <p>
                Select any milestone along the curve below to inspect each stage
                of my creative evolution—balancing typography, composition, and
                brand clarity alongside full-stack engineering.
              </p>
            </div>
          </div>

          <h2 className="designer-curve__heading">
            <span className="designer-curve__heading-serif">The</span>
            <span className="designer-curve__heading-bold">Creative</span>
            <span className="designer-curve__heading-bold">Curve</span>
          </h2>
        </header>

        {/* Sweeping SVG Curve + Vertical Stems */}
        <div className="designer-curve__graph">
          <svg
            className="designer-curve__svg"
            viewBox="0 0 1000 285"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            {/* Base Dark Curve */}
            <path d={CURVE_PATH} className="designer-curve__track" />

            {/* Visited / Completed Portion up to Active Node */}
            <path
              d={CURVE_PATH}
              pathLength={1}
              strokeDasharray={`${Math.max(0.02, activeNode.t)} 1`}
              className="designer-curve__visited"
            />

            {/* Highlighted Vermilion Segment for Active Milestone */}
            <path
              d={CURVE_PATH}
              pathLength={1}
              strokeDasharray={`${segLen} 1`}
              strokeDashoffset={-segStart}
              className="designer-curve__active-seg"
            />

            {/* Vertical Drop Stems + Nodes */}
            {nodePositions.map((pos, idx) => {
              const isActive = idx === safeIndex;
              const stemTop = pos.y + 18;
              const stemBottom = 278;

              return (
                <g
                  key={milestones[idx]?.id ?? idx}
                  className={`designer-curve__stem-group ${
                    isActive ? 'is-active' : ''
                  }`}
                >
                  <line
                    x1={pos.x}
                    y1={stemTop}
                    x2={pos.x}
                    y2={stemBottom}
                    className="designer-curve__stem"
                  />
                  <circle
                    cx={pos.x}
                    cy={stemTop}
                    r={4}
                    className="designer-curve__stem-dot"
                  />
                  {isActive && (
                    <g transform={`translate(${pos.x}, ${stemTop + 26})`}>
                      <circle r={8} className="designer-curve__reticle-ring" />
                      <circle r={2} className="designer-curve__reticle-core" />
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Bottom Interactive Milestone Columns */}
        <div
          className="designer-curve__milestones"
          role="tablist"
          aria-label="Design career milestones"
        >
          {milestones.map((m, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`designer-curve__item ${isActive ? 'is-active' : ''}`}
                onClick={() => setActiveIndex(idx)}
                onMouseEnter={() => setActiveIndex(idx)}
              >
                <span className="designer-curve__num">{m.indexLabel}</span>
                <span className="designer-curve__item-title">{m.title}</span>
                <span className="designer-curve__item-meta">
                  {m.spanLabel} · {m.role}
                </span>
                <p className="designer-curve__item-desc">{m.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
