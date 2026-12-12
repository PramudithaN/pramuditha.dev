import { useMemo, useState } from 'react';
import type { ExperienceItem, ThemeMode } from '../../types';
import './developer-timeline.css';

export interface DeveloperTimelineSectionProps {
  theme: ThemeMode;
  experiences?: ExperienceItem[];
}

interface SignpostMilestone {
  id: string;
  year: string;
  shortTitle: string;
  role: string;
  org: string;
  description: string;
  stack: readonly string[];
  isPresent: boolean;
  poeticLabel: string;
}

const DEFAULT_MILESTONES: readonly SignpostMilestone[] = [
  {
    id: 'freelance-2022',
    year: '2022 - Present',
    shortTitle: 'Freelance Developer',
    role: 'Freelance Developer',
    org: 'Self-Employed · Independent Full-Stack Developer',
    description:
      'Architected and delivered end-to-end full-stack applications for diverse freelance clients, transforming requirements into production-ready software solutions.',
    stack: ['React', 'Next.js', 'Spring Boot', 'Node.js', 'Tailwind CSS'],
    isPresent: true,
    poeticLabel: 'Different Paths',
  },
  {
    id: 'trainee-2022',
    year: 'Mar 2022 - Oct 2023',
    shortTitle: 'Trainee Software Engineer',
    role: 'Trainee Software Engineer',
    org: 'LOLC Technologies · Fusion',
    description:
      'Joined LOLC Technologies (Fusion Team) as a Trainee Software Engineer, building React & TypeScript UI components, Java modules, Oracle Forms, and Jasper Reports.',
    stack: ['Java', 'React', 'TypeScript', 'Oracle'],
    isPresent: false,
    poeticLabel: 'Same Sky',
  },
  {
    id: 'associate-2023',
    year: '2023 - 2024',
    shortTitle: 'Associate Software Engineer',
    role: 'Associate Software Engineer',
    org: 'LOLC Technologies · Fusion X',
    description:
      'Promoted to Associate Software Engineer on the Fusion X Team, delivering modular enterprise banking interfaces with React, Redux, and Ant Design alongside Jenkins CI/CD.',
    stack: ['React', 'Redux', 'Ant Design', 'Jenkins'],
    isPresent: false,
    poeticLabel: 'Growth',
  },
  {
    id: 'se-2024',
    year: '2024 - Present',
    shortTitle: 'Software Engineer',
    role: 'Software Engineer',
    org: 'LOLC Technologies · Fusion X',
    description:
      'Engineering resilient core banking and enterprise lending systems across React, TypeScript, Spring Boot APIs, RBAC security, and ArgoCD deployments.',
    stack: ['Spring Boot', 'React', 'TypeScript', 'RBAC', 'ArgoCD'],
    isPresent: true,
    poeticLabel: 'New Possibilities',
  },
];

const POETIC_LABELS = [
  'Different Paths',
  'Same Sky',
  'Growth',
  'New Possibilities',
  'A Brighter You',
] as const;

const FOCUS_PILLS = [
  { metric: '4+ yrs', label: 'Enterprise FinTech', accent: true },
  { metric: '2 Active', label: 'Current Roles', accent: false },
  { metric: 'Full-Stack', label: 'React · Spring Boot', accent: false },
  { metric: 'Freelance', label: 'Web · AI · Design', accent: false },
];

function mapExperiencesToMilestones(
  experiences?: ExperienceItem[]
): readonly SignpostMilestone[] {
  const visible = (experiences ?? []).filter((e) => !e.hidden);
  if (visible.length === 0) return DEFAULT_MILESTONES;

  // Order oldest -> newest chronologically
  const chronological = [...visible].reverse();
  return chronological.map((exp, idx) => ({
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
    poeticLabel: POETIC_LABELS[idx % POETIC_LABELS.length],
  }));
}

export default function DeveloperTimelineSection({
  theme,
  experiences,
}: DeveloperTimelineSectionProps) {
  const chronological = useMemo(
    () => mapExperiencesToMilestones(experiences),
    [experiences]
  );

  // Display top-to-bottom as newest -> oldest so earlier stages sit below and recent stages rise to the top
  const topToBottom = useMemo(
    () => [...chronological].reverse(),
    [chronological]
  );

  const [activeId, setActiveId] = useState<string>(
    () => chronological[chronological.length - 1]?.id ?? 'se-2024'
  );
  const activeMilestone =
    chronological.find((m) => m.id === activeId) ??
    chronological[chronological.length - 1];

  return (
    <section
      className="dev-signpost-section"
      data-theme={theme}
      aria-label="Developer Journey Signpost"
    >
      <div className="dev-signpost__stage">
        {/* Top Row: Editorial Header + Responsive Focus Pills */}
        <header className="dev-signpost__top">
          <div className="dev-signpost__header">
            <h2 className="dev-signpost__title">
              Developer <em>Journey</em>
            </h2>
            <p className="dev-signpost__subtitle">
              From early foundations below to recent engineering milestones at the
              top, every turn along the signpost.
            </p>
          </div>

          <div className="dev-signpost__focus-grid" aria-label="Core engineering focus">
            {FOCUS_PILLS.map((item) => (
              <div
                key={item.metric}
                className={`dev-signpost__focus-item ${item.accent ? 'is-accent' : ''}`}
              >
                <span className="dev-signpost__focus-metric">{item.metric}</span>
                <span className="dev-signpost__focus-label">{item.label}</span>
              </div>
            ))}
          </div>
        </header>

        {/* Atmospheric Directional Signpost Canvas */}
        <div className="dev-signpost__canvas">
          {/* Subtle Sky-to-Horizon Atmospheric Backdrop */}
          <div className="dev-signpost__sky" aria-hidden="true" />
          <div className="dev-signpost__horizon" aria-hidden="true" />

          {/* Central Vertical Signpost Pole + Dotted Ghost Outline */}
          <div className="dev-signpost__pole-wrap" aria-hidden="true">
            <div className="dev-signpost__pole-ghost" />
            <div className="dev-signpost__pole" />
          </div>

          {/* Progression Direction Cue */}
          <div className="dev-signpost__axis-cue" aria-hidden="true">
            <span>RECENT</span>
            <span className="dev-signpost__axis-line" />
            <span>EARLIER</span>
          </div>

          {/* Stacked Directional Arrow Signs (Top = Most Recent, Bottom = Earliest) */}
          <div className="dev-signpost__tiers" role="list" aria-label="Career milestones from recent at top to earlier below">
            {topToBottom.map((m, idx) => {
              const isActive = m.id === activeMilestone.id;
              const side: 'left' | 'right' = idx % 2 === 0 ? 'right' : 'left';
              const ghostSide: 'left' | 'right' = side === 'right' ? 'left' : 'right';

              return (
                <div
                  key={m.id}
                  role="listitem"
                  className={`dev-signpost__tier dev-signpost__tier--${side}`}
                >
                  {/* Dotted-Outline Ghost Arrow on Opposite Side (Reference Motif) */}
                  <div
                    className={`dev-signpost__ghost dev-signpost__ghost--${ghostSide}`}
                    aria-hidden="true"
                  >
                    <span className="dev-signpost__ghost-label">{m.poeticLabel}</span>
                    <div className="dev-signpost__ghost-arrow" />
                  </div>

                  {/* Interactive Solid Directional Arrow Sign */}
                  <button
                    type="button"
                    className={`dev-signpost__sign dev-signpost__sign--${side} ${
                      isActive ? 'is-active' : ''
                    } ${m.isPresent ? 'is-present' : ''}`}
                    onClick={() => setActiveId(m.id)}
                    onMouseEnter={() => setActiveId(m.id)}
                    aria-pressed={isActive}
                    aria-label={`${m.year}: ${m.role} at ${m.org}`}
                  >
                    <span className="dev-signpost__sign-bolt" aria-hidden="true" />
                    <span className="dev-signpost__sign-body">
                      <span className="dev-signpost__sign-meta">
                        <span className="dev-signpost__sign-year">{m.year}</span>
                        {m.isPresent && (
                          <span className="dev-signpost__sign-present">PRESENT</span>
                        )}
                      </span>
                      <span className="dev-signpost__sign-role">{m.shortTitle}</span>
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Milestone Detail Bar */}
        <div
          className={`dev-signpost__detail-card ${
            activeMilestone.isPresent ? 'is-present' : ''
          }`}
          aria-live="polite"
        >
          <div className="dev-signpost__detail-head">
            <span className="dev-signpost__detail-year">{activeMilestone.year}</span>
            {activeMilestone.isPresent && (
              <span className="dev-signpost__detail-present">PRESENT ROLE</span>
            )}
            <strong className="dev-signpost__detail-role">{activeMilestone.role}</strong>
            <span className="dev-signpost__detail-org">{activeMilestone.org}</span>
          </div>
          <p className="dev-signpost__detail-desc">{activeMilestone.description}</p>
          <div className="dev-signpost__detail-stack">
            {activeMilestone.stack.map((tech) => (
              <span key={tech} className="dev-signpost__detail-chip">
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
