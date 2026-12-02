import { useState } from 'react';
import type { ThemeMode } from '../../types';
import './developer-timeline.css';

export interface DeveloperTimelineSectionProps {
  theme: ThemeMode;
}

interface RibbonMilestone {
  id: string;
  year: string;
  metric: string;
  role: string;
  org: string;
  description: string;
  stack: string;
  x: number;
  y: number;
  labelPos: 'top' | 'bottom';
}

const RIBBON_MILESTONES: readonly RibbonMilestone[] = [
  {
    id: '2019',
    year: '2019',
    metric: 'First Code',
    role: 'Early Foundations',
    org: 'Mahinda College, Galle',
    description:
      'Wrote first lines of code, learning semantic HTML, CSS layouts, JavaScript fundamentals, and structured problem-solving.',
    stack: 'HTML · CSS · JavaScript',
    x: 360,
    y: 332,
    labelPos: 'top',
  },
  {
    id: '2022',
    year: '2022',
    metric: 'Trainee SE',
    role: 'LOLC Fusion & BSc (Hons) SE',
    org: 'LOLC Technologies · University of Westminster / IIT',
    description:
      'Started BSc (Hons) Software Engineering and joined LOLC Fusion Team building React & TypeScript UI components, Java, Oracle Forms, and Jasper Reports.',
    stack: 'Java · React · TypeScript · Oracle',
    x: 505,
    y: 378,
    labelPos: 'bottom',
  },
  {
    id: '2023',
    year: '2023',
    metric: 'Associate SE',
    role: 'Fusion X Enterprise Web',
    org: 'LOLC Technologies · Fusion X Team',
    description:
      'Delivered modular enterprise banking interfaces with React, Redux, and Ant Design while managing Jenkins CI/CD pipelines and release tagging.',
    stack: 'React · Redux · AntD · Jenkins',
    x: 655,
    y: 268,
    labelPos: 'top',
  },
  {
    id: '2024',
    year: '2024',
    metric: 'Software Eng',
    role: 'Full-Stack Core Systems',
    org: 'LOLC Technologies · Fusion X Team',
    description:
      'Full-stack engineering across Spring Boot APIs, RBAC security, React Hooks/Forms, and QA/UAT/Prod deployments via Jenkins & ArgoCD.',
    stack: 'Spring Boot · React · RBAC · ArgoCD',
    x: 820,
    y: 186,
    labelPos: 'top',
  },
  {
    id: '2026',
    year: '2025 - 2026',
    metric: 'AI & OSS',
    role: 'AI/ML Systems & Developer Tooling',
    org: 'PetroCast · Brain Tumor Portal · VS Code Marketplace',
    description:
      'Built FastAPI ML forecasting & clinical MRI portals alongside open-source tools including reminder.afk (3D Electron) and localization-check (AST linter).',
    stack: 'Python · FastAPI · Electron · Three.js · AST',
    x: 995,
    y: 108,
    labelPos: 'top',
  },
];

const FOCUS_PILLS = [
  { metric: '4+ yrs', label: 'Enterprise FinTech', accent: true },
  { metric: 'Full-Stack', label: 'React · Spring Boot', accent: false },
  { metric: 'AI / ML', label: 'FastAPI · GRU · XGBoost', accent: false },
  { metric: 'Tooling', label: 'Electron 3D · AST', accent: false },
];

export default function DeveloperTimelineSection({
  theme,
}: DeveloperTimelineSectionProps) {
  const [activeId, setActiveId] = useState<string>('2026');
  const activeMilestone =
    RIBBON_MILESTONES.find((m) => m.id === activeId) ?? RIBBON_MILESTONES[4];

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
              From early web fundamentals in 2019 to enterprise FinTech
              engineering, AI/ML pipelines, and open-source developer tools.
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

        {/* Desktop / Tablet: Sculptural 3D Curved & Twisted Paper Ribbon */}
        <div className="dev-ribbon__graphic-wrap">
          <svg
            className="dev-ribbon__svg"
            viewBox="0 0 1120 480"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label="Rising 3D curved ribbon timeline from 2019 to 2026"
          >
            <defs>
              <filter id="ribbonShadow" x="-15%" y="-15%" width="130%" height="145%">
                <feGaussianBlur stdDeviation="14" />
              </filter>
              <linearGradient id="ribbonFront" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#121316" />
                <stop offset="32%" stopColor="#262930" />
                <stop offset="68%" stopColor="#1b1d22" />
                <stop offset="100%" stopColor="#353942" />
              </linearGradient>
              <linearGradient id="ribbonUnder" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#050506" />
                <stop offset="100%" stopColor="#14161a" />
              </linearGradient>
              <linearGradient id="ribbonTwist" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#464b55" />
                <stop offset="100%" stopColor="#17191e" />
              </linearGradient>
            </defs>

            {/* Soft Directional Cast Shadow */}
            <path
              d="M 16 378 L 285 378 C 332 378, 344 358, 368 358 C 415 358, 455 414, 508 414 C 562 414, 600 302, 658 302 C 718 302, 765 218, 824 218 C 890 218, 940 144, 1004 140 L 1068 154 L 1044 184 C 962 178, 902 256, 824 256 C 756 256, 712 342, 654 342 C 594 342, 558 446, 505 446 C 452 446, 412 396, 360 396 C 330 396, 314 416, 285 416 L 16 416 Z"
              fill="rgba(10, 10, 11, 0.22)"
              filter="url(#ribbonShadow)"
            />

            {/* Back / Underside Twist Faces (creates physical 3D ribbon folds) */}
            {/* Fold 1: Left bar -> 2019 twist */}
            <path
              d="M 275 322 C 318 322, 336 346, 368 346 C 344 366, 318 366, 275 366 Z"
              fill="url(#ribbonUnder)"
            />
            {/* Fold 2: 2022 valley underside */}
            <path
              d="M 480 374 C 500 392, 524 392, 548 364 C 526 376, 500 376, 480 356 Z"
              fill="url(#ribbonUnder)"
            />
            {/* Fold 3: 2023 crest twist */}
            <path
              d="M 632 268 C 655 256, 682 262, 706 278 C 682 288, 654 286, 632 292 Z"
              fill="url(#ribbonTwist)"
            />
            {/* Fold 4: 2024 -> 2026 upper twist */}
            <path
              d="M 968 106 C 998 98, 1034 108, 1068 122 L 1042 146 C 1012 134, 984 126, 956 130 Z"
              fill="url(#ribbonUnder)"
            />

            {/* Main Continuous Curved 3D Ribbon Body */}
            <path
              d="M 0 322 L 278 322 C 316 322, 332 332, 360 332 C 414 332, 452 378, 505 378 C 562 378, 598 268, 655 268 C 718 268, 762 186, 820 186 C 888 186, 938 108, 995 108 L 1068 122 L 1042 146 C 986 136, 902 222, 824 222 C 762 222, 718 304, 656 304 C 598 304, 560 412, 505 412 C 450 412, 410 364, 360 364 C 330 364, 314 366, 278 366 L 0 366 Z"
              fill="url(#ribbonFront)"
            />

            {/* Crisp Top Rim Highlight */}
            <path
              d="M 0 322 L 278 322 C 316 322, 332 332, 360 332 C 414 332, 452 378, 505 378 C 562 378, 598 268, 655 268 C 718 268, 762 186, 820 186 C 888 186, 938 108, 995 108 L 1068 122"
              fill="none"
              stroke="rgba(255, 255, 255, 0.28)"
              strokeWidth="1.2"
            />

            {/* Left Ribbon Bar Text (safely inside 0..278) */}
            <text
              x="28"
              y="341"
              fill="#f4f4f2"
              fontSize="9.5"
              fontWeight="700"
              letterSpacing="0.06em"
            >
              PRAMUDITHA NADUN
            </text>
            <text
              x="28"
              y="355"
              fill="#c8ff00"
              fontSize="8.2"
              fontWeight="600"
              letterSpacing="0.1em"
            >
              ENGINEERING GROWTH (2019 - 2026)
            </text>

            {/* Interactive Milestone Nodes, Metrics & Years */}
            {RIBBON_MILESTONES.map((m) => {
              const isActive = m.id === activeId;
              const dotY = m.labelPos === 'top' ? m.y - 26 : m.y + 44;
              const textY = m.labelPos === 'top' ? m.y - 46 : m.y + 72;

              return (
                <g
                  key={m.id}
                  className={`dev-ribbon__node ${isActive ? 'is-active' : ''}`}
                  onClick={() => setActiveId(m.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveId(m.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${m.year}: ${m.role}`}
                  aria-pressed={isActive}
                >
                  {/* Vertical Dashed Guide to Baseline Year */}
                  <line
                    x1={m.x}
                    y1={m.y}
                    x2={m.x}
                    y2="444"
                    stroke={isActive ? '#2044ff' : 'rgba(10, 10, 11, 0.14)'}
                    strokeWidth={isActive ? '1.5' : '1'}
                    strokeDasharray="3 3"
                  />

                  {/* Hit Area */}
                  <circle cx={m.x} cy={dotY} r="28" fill="transparent" />

                  {/* Active Halo */}
                  {isActive && (
                    <circle
                      cx={m.x}
                      cy={dotY}
                      r="11"
                      fill="rgba(200, 255, 0, 0.35)"
                    />
                  )}

                  {/* Node Dot */}
                  <circle
                    cx={m.x}
                    cy={dotY}
                    r={isActive ? '6' : '4'}
                    fill={isActive ? '#c8ff00' : '#0a0a0b'}
                    stroke="#0a0a0b"
                    strokeWidth={isActive ? '2' : '0'}
                  />

                  {/* Metric Label */}
                  <text
                    x={m.x}
                    y={textY}
                    textAnchor="middle"
                    className="dev-ribbon__metric"
                  >
                    {m.metric}
                  </text>

                  {/* Baseline Year */}
                  <text
                    x={m.x}
                    y="466"
                    textAnchor="middle"
                    className="dev-ribbon__year"
                  >
                    {m.year}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Mobile Responsive Curved Rail (<= 720px, zero horizontal overflow) */}
        <div className="dev-ribbon__mobile-list" role="list">
          {RIBBON_MILESTONES.map((m) => {
            const isActive = m.id === activeId;
            return (
              <button
                key={m.id}
                type="button"
                role="listitem"
                className={`dev-ribbon__mobile-item ${isActive ? 'is-active' : ''}`}
                onClick={() => setActiveId(m.id)}
              >
                <span className="dev-ribbon__mobile-dot" aria-hidden="true" />
                <span className="dev-ribbon__mobile-year">{m.year}</span>
                <span className="dev-ribbon__mobile-metric">{m.metric}</span>
                <span className="dev-ribbon__mobile-org">{m.org}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Milestone Detail Strip */}
        <div className="dev-ribbon__detail" role="region" aria-live="polite">
          <div className="dev-ribbon__detail-head">
            <span className="dev-ribbon__detail-year">{activeMilestone.year}</span>
            <h3 className="dev-ribbon__detail-role">{activeMilestone.role}</h3>
            <span className="dev-ribbon__detail-org">{activeMilestone.org}</span>
          </div>
          <p className="dev-ribbon__detail-desc">{activeMilestone.description}</p>
          <span className="dev-ribbon__detail-stack">{activeMilestone.stack}</span>
        </div>
      </div>
    </section>
  );
}
