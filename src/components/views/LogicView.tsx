import { useState, type RefObject } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { PageType, ThemeMode, PortfolioContent } from '../../types';
import SubpageHeader from '../common/SubpageHeader';
import ScrollToTopButton from '../common/ScrollToTopButton';
import TestimonialsEditorialSection from '../home/TestimonialsEditorialSection';
import SignatureFooterSection from '../home/SignatureFooterSection';
import GitHubContributionGraph from '../showcase/GitHubContributionGraph';
import { EXTERNAL_LINKS } from '../../constants/links';
import { useScrollTop } from '../../hooks/useScrollTop';
import '../../styles/logic.css';
import '../../styles/logic-terminal.css';

interface LogicViewProps {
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
}

interface ConsoleSystem {
  id: string;
  tab: string;
  name: string;
  org: string;
  summary: string;
  lines: readonly string[];
  stack: readonly string[];
  url: string;
}

const CONSOLE_SYSTEMS: readonly ConsoleSystem[] = [
  {
    id: 'fusion-x',
    tab: 'Enterprise',
    name: 'Fusion X Core Banking',
    org: 'LOLC Technologies · 2022 - Present',
    summary:
      'Core banking and enterprise lending platform built across React, TypeScript, Spring Boot, and ArgoCD.',
    lines: [
      'Initializing core_banking_cluster...',
      'Verifying RBAC & OAuth2 guards... OK',
      '>> Ready for production',
    ],
    stack: ['React', 'TypeScript', 'Spring Boot', 'ArgoCD'],
    url: EXTERNAL_LINKS.GITHUB,
  },
  {
    id: 'petrocast',
    tab: 'AI / ML',
    name: 'PetroCast & Clinical MRI',
    org: 'FastAPI · Forecasting & Vision',
    summary:
      'Brent crude forecasting (XGBoost, GRU, FinBERT) and deep-learning MRI brain tumor classification.',
    lines: [
      'Loading FastAPI worker...',
      'Hydrating GRU + XGBoost ensemble... OK',
      '>> Pipeline online',
    ],
    stack: ['Python', 'FastAPI', 'XGBoost', 'GRU'],
    url: 'https://github.com/PramudithaN',
  },
  {
    id: 'tooling',
    tab: 'Tooling',
    name: 'localization-check & reminder.afk',
    org: 'VS Code · Electron 3D',
    summary:
      'AST-based static analysis for VS Code and a 3D Three.js + Electron desktop wellness app.',
    lines: [
      'Parsing TypeScript AST nodes...',
      'Scanning hardcoded UI strings... 0 issues',
      '>> Tooling suite active',
    ],
    stack: ['TypeScript', 'AST', 'Electron', 'Three.js'],
    url: 'https://github.com/PramudithaN',
  },
];

const KEYCAP_ROWS = [14, 14, 13, 12] as const;

export default function LogicView({
  theme,
  onToggleTheme,
  onNavigate,
  onBack,
  portfolioContent,
  subpageRef,
}: LogicViewProps) {
  const { showScrollTop, scrollToTop } = useScrollTop('logic', subpageRef);
  const [activeSystemId, setActiveSystemId] = useState<string>('fusion-x');

  const visibleLogicExperience = portfolioContent.logicExperience.filter(
    (e) => !e.hidden
  );
  const activeSystem =
    CONSOLE_SYSTEMS.find((s) => s.id === activeSystemId) ?? CONSOLE_SYSTEMS[0];

  return (
    <div
      ref={subpageRef as RefObject<HTMLDivElement>}
      className={`subpage-container code-subpage ${theme}-theme`}
    >
      <div className="subpage-scroll-content">
        <SubpageHeader
          theme={theme}
          onToggleTheme={onToggleTheme}
          onNavigateHome={() => onNavigate('home')}
          onBack={onBack ?? (() => onNavigate('home'))}
          currentPage="logic"
          onNavigate={onNavigate}
        />

        <main className="code-showcase">
          {/* 1. Minimal Dark Studio Hardware Hero */}
          <section className="code-hero" aria-label="Code Engineering Studio">
            <div className="code-hero__top-bar">
              <span className="code-hero__dot" aria-hidden="true" />
              <span className="code-hero__explore">Explore &darr;</span>
              <span className="code-hero__dot" aria-hidden="true" />
            </div>

            <div className="code-laptop" aria-hidden="true">
              <div className="code-laptop__screen">
                <div className="code-laptop__screen-glow">
                  <span>{`{ CODE }`} // workspace_ready</span>
                </div>
              </div>
              <div className="code-laptop__deck">
                <div className="code-laptop__keyboard">
                  {KEYCAP_ROWS.map((count, rIdx) => (
                    <div key={rIdx} className="code-laptop__key-row">
                      {Array.from({ length: count }, (_, kIdx) => (
                        <span key={kIdx} className="code-laptop__key" />
                      ))}
                    </div>
                  ))}
                </div>
                <div className="code-laptop__sticker--br">{`{ </> }`}</div>
                <div className="code-laptop__trackpad" />
              </div>
            </div>
          </section>

          {/* 2. Calm Editorial Statement */}
          <section className="code-statement" aria-label="Engineering Philosophy">
            <div className="code-statement__meta">
              <span className="code-brand-mark">
                <span className="code-brand-mark__brace">{`{`}</span> CODE{' '}
                <span className="code-brand-mark__brace">{`}`}</span>
              </span>
              <span className="code-year-tag">2022 - 2026</span>
            </div>

            <h1 className="code-statement__headline">
              Precision in engineering,
              <br />
              focused on resilient code.
            </h1>

            <div className="code-statement__cols">
              <p>
                Software Engineer at LOLC Technologies (Fusion X), architecting
                core banking and lending systems with clean TypeScript and
                Spring Boot architecture.
              </p>
              <p>
                Combining enterprise reliability with AI/ML forecasting engines
                and static-analysis developer tooling.
              </p>
            </div>
          </section>

          {/* 3. Minimal Dark Console Showcase */}
          <section className="code-console-wrap" aria-label="Interactive System Console">
            <div className="code-console">
              <header className="code-console__bar">
                <span className="code-console__logo">
                  <span className="code-brand-mark__brace">{`{`}</span> CODE{' '}
                  <span className="code-brand-mark__brace">{`}`}</span>
                </span>
                <div className="code-console__tabs" role="tablist" aria-label="Systems">
                  {CONSOLE_SYSTEMS.map((sys) => {
                    const isActive = sys.id === activeSystem.id;
                    return (
                      <button
                        key={sys.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className={`code-console__tab ${isActive ? 'is-active' : ''}`}
                        onClick={() => setActiveSystemId(sys.id)}
                      >
                        {sys.tab}
                      </button>
                    );
                  })}
                </div>
                <a
                  href={EXTERNAL_LINKS.GITHUB}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="code-console__gh"
                >
                  GitHub <ArrowUpRight size={12} />
                </a>
              </header>

              <div className="code-console__body">
                <div className="code-console__terminal" aria-live="polite">
                  {activeSystem.lines.map((line, idx) => (
                    <div
                      key={`${activeSystem.id}-${idx}`}
                      className={`code-console__line ${
                        line.startsWith('>>') ? 'is-accent' : ''
                      }`}
                    >
                      {line}
                    </div>
                  ))}
                  <div className="code-console__cursor-line">
                    <span>&gt; inspect --module {activeSystem.id}</span>
                    <span className="code-console__cursor" aria-hidden="true" />
                  </div>
                </div>

                <aside className="code-console__right">
                  <span className="code-console__spec-org">{activeSystem.org}</span>
                  <h2 className="code-console__spec-title">{activeSystem.name}</h2>
                  <p className="code-console__spec-copy">{activeSystem.summary}</p>
                  <div className="code-console__stack">
                    {activeSystem.stack.map((tech) => (
                      <span key={tech} className="code-console__chip">
                        {tech}
                      </span>
                    ))}
                  </div>
                  <a
                    href={activeSystem.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="code-console__cta"
                  >
                    View Repository <ArrowUpRight size={13} />
                  </a>
                </aside>
              </div>
            </div>
          </section>

          {/* 3.5 Real GitHub Contribution Graph */}
          <GitHubContributionGraph />

          {/* 4. Separate Detailed Experience Section (Low Clutter Editorial Layout) */}
          <section className="code-experience" aria-label="Engineering Experience">
            <header className="code-experience__header">
              <span className="code-experience__kicker">
                <span className="code-brand-mark__brace">{`{`}</span> EXPERIENCE{' '}
                <span className="code-brand-mark__brace">{`}`}</span>
              </span>
              <h2 className="code-experience__title">
                Roles &amp; engineering impact
              </h2>
            </header>

            <div className="code-experience__list">
              {visibleLogicExperience.map((exp, idx) => (
                <article key={exp.id} className="code-experience__row">
                  <div className="code-experience__meta">
                    <span className="code-experience__index">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="code-experience__duration">{exp.duration}</span>
                    <h3 className="code-experience__role">{exp.title}</h3>
                    <p className="code-experience__company">
                      {exp.company} · {exp.role}
                    </p>
                  </div>

                  <div className="code-experience__body">
                    <ul className="code-experience__bullets">
                      {exp.accomplishments.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    {exp.tech && exp.tech.length > 0 && (
                      <p className="code-experience__tech">
                        {exp.tech.join(' · ')}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </main>

        <TestimonialsEditorialSection
          theme={theme}
          testimonials={portfolioContent.logicTestimonials}
        />

        <SignatureFooterSection theme={theme} onNavigate={onNavigate} />

        <ScrollToTopButton visible={showScrollTop} onClick={scrollToTop} />
      </div>
    </div>
  );
}
