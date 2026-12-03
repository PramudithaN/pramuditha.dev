import { useMemo, useState } from 'react';
import type { ExperienceItem, ThemeMode } from '../../types';
import './developer-timeline.css';

export interface DeveloperTimelineSectionProps {
  theme: ThemeMode;
  experiences?: ExperienceItem[];
}

interface RibbonMilestone {
  id: string;
  year: string;
  shortTitle: string;
  role: string;
  org: string;
  description: string;
  stack: readonly string[];
  isPresent: boolean;
  x: number;
  y: number;
  labelPos: 'top' | 'bottom';
}

const RIBBON_MILESTONES: readonly RibbonMilestone[] = [
  {
    id: 'trainee-2022',
    year: '2022',
    shortTitle: 'Trainee SE',
    role: 'Joined LOLC Technologies as a Trainee',
    org: 'LOLC Technologies · Fusion',
    description:
      'Joined LOLC Technologies (Fusion Team) as a Trainee Software Engineer, building React & TypeScript UI components, Java modules, Oracle Forms, and Jasper Reports.',
    stack: ['Java', 'React', 'TypeScript', 'Oracle'],
    isPresent: false,
    x: 345,
    y: 334,
    labelPos: 'bottom',
  },
  {
    id: 'associate-2023',
    year: '2023',
    shortTitle: 'Associate SE',
    role: 'Associate Software Engineer',
    org: 'LOLC Technologies · Fusion X',
    description:
      'Promoted to Associate Software Engineer on the Fusion X Team, delivering modular enterprise banking interfaces with React, Redux, and Ant Design alongside Jenkins CI/CD.',
    stack: ['React', 'Redux', 'Ant Design', 'Jenkins'],
    isPresent: false,
    x: 615,
    y: 232,
    labelPos: 'top',
  },
  {
    id: 'freelance-2023',
    year: '2023 - Present',
    shortTitle: 'Freelance Dev',
    role: 'Freelance Full-Stack & Visual Developer',
    org: 'Independent · Global Clients',
    description:
      'Designing and engineering custom web platforms, AI/ML portals, 3D desktop experiences, and high-contrast editorial brand systems for clients.',
    stack: ['React', 'TypeScript', 'FastAPI', 'Supabase', 'Three.js'],
    isPresent: true,
    x: 615,
    y: 232,
    labelPos: 'bottom',
  },
  {
    id: 'se-2025',
    year: '2025 - Present',
    shortTitle: 'Software Eng',
    role: 'Software Engineer',
    org: 'LOLC Technologies · Fusion X',
    description:
      'Engineering resilient core banking and enterprise lending systems across React, TypeScript, Spring Boot APIs, RBAC security, and ArgoCD deployments.',
    stack: ['Spring Boot', 'React', 'TypeScript', 'RBAC', 'ArgoCD'],
    isPresent: true,
    x: 970,
    y: 92,
    labelPos: 'top',
  },
];

const FOCUS_PILLS = [
  { metric: '4+ yrs', label: 'Enterprise FinTech', accent: true },
  { metric: '2 Active', label: 'Current Roles', accent: false },
  { metric: 'Full-Stack', label: 'React · Spring Boot', accent: false },
  { metric: 'Freelance', label: 'Web · AI · Design', accent: false },
];

const RIBBON_ANCHORS: ReadonlyArray<{
  x: number;
  y: number;
  labelPos: 'top' | 'bottom';
}> = [
  { x: 345, y: 334, labelPos: 'bottom' },
  { x: 615, y: 232, labelPos: 'top' },
  { x: 770, y: 184, labelPos: 'bottom' },
  { x: 970, y: 92, labelPos: 'top' },
];

function getAnchorForIndex(idx: number, total: number) {
  if (total <= 1) return RIBBON_ANCHORS[RIBBON_ANCHORS.length - 1];
  const t = idx / (total - 1);
  const pos = t * (RIBBON_ANCHORS.length - 1);
  const low = Math.floor(pos);
  const high = Math.min(RIBBON_ANCHORS.length - 1, low + 1);
  const frac = pos - low;
  const a = RIBBON_ANCHORS[low];
  const b = RIBBON_ANCHORS[high];
  return {
    x: Math.round(a.x + (b.x - a.x) * frac),
    y: Math.round(a.y + (b.y - a.y) * frac),
    labelPos: (idx === total - 1 ? 'top' : idx % 2 === 0 ? 'bottom' : 'top') as 'top' | 'bottom',
  };
}

function mapExperiencesToMilestones(
  experiences?: ExperienceItem[]
): readonly RibbonMilestone[] {
  const visible = (experiences ?? []).filter((e) => !e.hidden);
  if (visible.length === 0) return RIBBON_MILESTONES;

  // Order oldest -> newest so the rising ribbon flows chronologically left-to-right
  const chronological = [...visible].reverse();
  return chronological.map((exp, idx) => {
    const anchor = getAnchorForIndex(idx, chronological.length);
    return {
      id: exp.id,
      year: exp.duration,
      shortTitle: exp.title,
      role: exp.title,
      org: `${exp.company} · ${exp.role}`,
      description:
        exp.accomplishments[0] ||
        `${exp.title} at ${exp.company} (${exp.role}).`,
      stack: exp.tech.slice(0, 5),
      isPresent: /present/i.test(exp.duration),
      x: anchor.x,
      y: anchor.y,
      labelPos: anchor.labelPos,
    };
  });
}

export default function DeveloperTimelineSection({
  theme,
  experiences,
}: DeveloperTimelineSectionProps) {
  const milestones = useMemo(
    () => mapExperiencesToMilestones(experiences),
    [experiences]
  );
  const [activeId, setActiveId] = useState<string>(
    () => milestones[milestones.length - 1]?.id ?? 'se-2025'
  );
  const activeMilestone =
    milestones.find((m) => m.id === activeId) ??
    milestones[milestones.length - 1];

  return (
    <section
      className="dev-ribbon-section"
      data-theme={theme}
      aria-label="Developer Journey Infographic"
    >
      <div className="dev-ribbon__stage">
        {/* Top Row: Editorial Header + Responsive Focus Pills */}
        <header className="dev-ribbon__top">
          <div className="dev-ribbon__header">
            <h2 className="dev-ribbon__title">
              Developer <em>Journey</em>
            </h2>
            <p className="dev-ribbon__subtitle">
              From joining LOLC Fusion as a Trainee in 2022 to Software Engineer
              at Fusion X and Freelance Developer today.
            </p>
          </div>

          <div className="dev-ribbon__focus-grid" aria-label="Core engineering focus">
            {FOCUS_PILLS.map((item) => (
              <div
                key={item.metric}
                className={`dev-ribbon__focus-item ${item.accent ? 'is-accent' : ''}`}
              >
                <span className="dev-ribbon__focus-metric">{item.metric}</span>
                <span className="dev-ribbon__focus-label">{item.label}</span>
              </div>
            ))}
          </div>
        </header>

        {/* Desktop / Tablet: Seamless Sculptural 3D Curved Ribbon */}
        <div className="dev-ribbon__graphic-wrap">
          <svg
            className="dev-ribbon__svg"
            viewBox="0 0 1120 475"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label="Rising 3D curved ribbon timeline from 2022 to Present"
          >
            <defs>
              <filter id="ribbonShadow" x="-12%" y="-15%" width="124%" height="145%">
                <feGaussianBlur stdDeviation="14" />
              </filter>
              <linearGradient id="ribbonFront" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#101216" />
                <stop offset="35%" stopColor="#1e222a" />
                <stop offset="70%" stopColor="#171a21" />
                <stop offset="100%" stopColor="#2a2f3a" />
              </linearGradient>
              <linearGradient id="ribbonRim" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
                <stop offset="55%" stopColor="rgba(32,68,255,0.55)" />
                <stop offset="100%" stopColor="rgba(200,255,0,0.85)" />
              </linearGradient>
            </defs>

            {/* Soft Directional Cast Shadow (Slimmer Start -> Wider End Pointer) */}
            <path
              d="M 16 326 L 228 326 C 272 326, 292 350, 335 350 C 415 350, 470 268, 550 268 C 635 268, 688 184, 770 184 C 855 184, 912 100, 990 98 L 1084 114 L 1048 160 C 984 150, 918 228, 770 228 C 688 228, 635 306, 550 306 C 470 306, 415 380, 335 380 C 292 380, 272 350, 228 350 L 16 350 Z"
              fill="rgba(10, 10, 11, 0.22)"
              filter="url(#ribbonShadow)"
            />

            {/* Main Seamless Sculptural 3D Ribbon Body (Slim 22px Start -> Wide 58px End Pointer) */}
            <path
              d="M 0 314 L 228 314 C 272 314, 292 336, 335 336 C 415 336, 470 254, 550 254 C 635 254, 688 170, 770 170 C 855 170, 912 86, 990 84 L 1094 102 L 1048 148 C 984 138, 918 214, 770 214 C 688 214, 635 292, 550 292 C 470 292, 415 364, 335 364 C 292 364, 272 336, 228 336 L 0 336 Z"
              fill="url(#ribbonFront)"
            />

            {/* Subtle 3D Bottom Bevel Edge */}
            <path
              d="M 0 335 L 228 335 C 272 335, 292 363, 335 363 C 415 363, 470 291, 550 291 C 635 291, 688 213, 770 213 C 918 213, 984 137, 1048 147"
              fill="none"
              stroke="rgba(0, 0, 0, 0.55)"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Crisp Luminous Top Rim Highlight */}
            <path
              d="M 0 315 L 228 315 C 272 315, 292 337, 335 337 C 415 337, 470 255, 550 255 C 635 255, 688 171, 770 171 C 855 171, 912 87, 990 85 L 1092 102"
              fill="none"
              stroke="url(#ribbonRim)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />

            {/* Sculpted Arrow Pointer Accent at End Tip */}
            <path
              d="M 1068 97 L 1094 102 L 1064 132"
              fill="none"
              stroke="#c8ff00"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Left Ribbon Brand Tag */}
            <text x="14" y="328" className="dev-ribbon__bar-name">
              PRAMUDITHA · 2022 - PRESENT
            </text>

            {/* Interactive Milestone Nodes */}
            {milestones.map((m) => {
              const isActive = m.id === activeMilestone.id;
              const isBottom = m.labelPos === 'bottom';
              const nodeY = m.y;
              const isShared2023 = false;
              const stemTop = isBottom ? nodeY + 26 : nodeY - 6;
              const stemBottom = 434;
              const labelY = isBottom ? nodeY + 56 : nodeY - 36;
              const showBaselineYear = true;
              const baselineYearText = m.year;

              return (
                <g
                  key={m.id}
                  className={`dev-ribbon__node ${isActive ? 'is-active' : ''} ${
                    m.isPresent ? 'is-present' : ''
                  }`}
                  onClick={() => setActiveId(m.id)}
                  onMouseEnter={() => setActiveId(m.id)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${m.year}: ${m.role} at ${m.org}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveId(m.id);
                    }
                  }}
                >
                  {/* Vertical Guide Line to Year (rendered once per X column) */}
                  {showBaselineYear && (
                    <line
                      x1={m.x}
                      y1={stemTop}
                      x2={m.x}
                      y2={stemBottom}
                      stroke={
                        m.isPresent || isShared2023
                          ? 'rgba(32, 68, 255, 0.5)'
                          : 'rgba(10, 10, 11, 0.16)'
                      }
                      strokeWidth={isActive ? '1.6' : '1.1'}
                      strokeDasharray="3 4"
                    />
                  )}

                  {/* Precision Outer Pointer Ring */}
                  {(!isShared2023 || m.isPresent) && (
                    <>
                      <circle
                        cx={m.x}
                        cy={nodeY}
                        r={m.isPresent ? (isActive ? 16 : 13) : isActive ? 11 : 9}
                        fill={
                          m.isPresent
                            ? 'rgba(200, 255, 0, 0.24)'
                            : 'rgba(255, 255, 255, 0.15)'
                        }
                        stroke={
                          m.isPresent
                            ? '#c8ff00'
                            : isActive
                              ? '#2044ff'
                              : 'rgba(10, 10, 11, 0.35)'
                        }
                        strokeWidth="1.6"
                      />
                      <circle
                        cx={m.x}
                        cy={nodeY}
                        r={m.isPresent ? 6 : 4.5}
                        fill={m.isPresent ? '#c8ff00' : '#0a0a0b'}
                        stroke="#f4f4f2"
                        strokeWidth="2.2"
                      />
                    </>
                  )}

                  {/* PRESENT Badge Above or Below Present Roles */}
                  {m.isPresent && (
                    <g
                      transform={`translate(${m.x}, ${
                        isBottom ? labelY + 22 : labelY - 28
                      })`}
                    >
                      <rect
                        x="-36"
                        y="-10"
                        width="72"
                        height="18"
                        rx="2"
                        fill="#0a0a0b"
                      />
                      <circle cx="-23" cy="-1" r="3" fill="#c8ff00" />
                      <text
                        x="6"
                        y="3"
                        textAnchor="middle"
                        className="dev-ribbon__present-badge"
                      >
                        PRESENT
                      </text>
                    </g>
                  )}

                  {/* Short Role Title */}
                  <text
                    x={m.x}
                    y={labelY}
                    textAnchor="middle"
                    className={`dev-ribbon__metric ${
                      m.isPresent ? 'is-present' : ''
                    }`}
                  >
                    {m.shortTitle}
                  </text>

                  {/* Year Label Along Baseline (single unified 2023 marker) */}
                  {showBaselineYear && (
                    <text
                      x={m.x}
                      y="454"
                      textAnchor="middle"
                      className={`dev-ribbon__year ${
                        m.isPresent || isShared2023 ? 'is-present' : ''
                      }`}
                    >
                      {baselineYearText}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Mobile Vertical Fallback */}
        <div className="dev-ribbon__mobile-list">
          {milestones.map((m) => {
            const isActive = m.id === activeMilestone.id;
            return (
              <button
                key={m.id}
                type="button"
                className={`dev-ribbon__mobile-item ${isActive ? 'is-active' : ''} ${
                  m.isPresent ? 'is-present' : ''
                }`}
                onClick={() => setActiveId(m.id)}
              >
                <span className="dev-ribbon__mobile-year">{m.year}</span>
                <span className="dev-ribbon__mobile-metric">{m.shortTitle}</span>
                {m.isPresent && (
                  <span className="dev-ribbon__step-present">PRESENT</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Milestone Detail Bar */}
        <div
          className={`dev-ribbon__detail-card ${
            activeMilestone.isPresent ? 'is-present' : ''
          }`}
          aria-live="polite"
        >
          <div className="dev-ribbon__detail-head">
            <span className="dev-ribbon__detail-year">{activeMilestone.year}</span>
            {activeMilestone.isPresent && (
              <span className="dev-ribbon__detail-present">PRESENT ROLE</span>
            )}
            <strong className="dev-ribbon__detail-role">{activeMilestone.role}</strong>
            <span className="dev-ribbon__detail-org">{activeMilestone.org}</span>
          </div>
          <p className="dev-ribbon__detail-desc">{activeMilestone.description}</p>
          <div className="dev-ribbon__detail-stack">
            {activeMilestone.stack.map((tech) => (
              <span key={tech} className="dev-ribbon__detail-chip">
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
