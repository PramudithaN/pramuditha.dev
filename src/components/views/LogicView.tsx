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
    url: 'https://github.com/PramudithaN/petrocast-backend',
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
    url: 'https://github.com/PramudithaN/localization-check',
  },
];

const MOSAIC_PROJECTS = [
  {
    posClass: 'code-mosaic__tile--r1c2',
    name: 'git-tulkun',
    desc: 'Procedural Rust pixel-art GIF generator.',
    url: 'https://github.com/PramudithaN/git-tulkun',
  },
  {
    posClass: 'code-mosaic__tile--r1c3',
    name: 'PetroCast',
    desc: 'Brent crude forecasting via XGBoost & GRU.',
    url: 'https://github.com/PramudithaN/petrocast-backend',
  },
  {
    posClass: 'code-mosaic__tile--r2c1',
    name: 'Clinical MRI',
    desc: 'Deep-learning brain tumor detection portal.',
    url: 'https://github.com/PramudithaN/brain-tumor-detection',
  },
  {
    posClass: 'code-mosaic__tile--r2c2',
    name: 'FraudVista',
    desc: 'Real-time anomalous transaction detection.',
    url: 'https://github.com/PramudithaN/FraudVista-Frontend',
  },
  {
    posClass: 'code-mosaic__tile--r2c3',
    name: '11LabsM',
    desc: 'Async audio localization with Celery & Redis.',
    url: 'https://github.com/PramudithaN/11labsM',
  },
  {
    posClass: 'code-mosaic__tile--r3c1',
    name: 'localization-check',
    desc: 'VS Code AST analysis for hardcoded UI copy.',
    url: 'https://github.com/PramudithaN/localization-check',
  },
  {
    posClass: 'code-mosaic__tile--r3c2',
    name: 'reminder.afk',
    desc: '3D Three.js & Electron wellness desktop app.',
    url: 'https://github.com/PramudithaN/reminder.afk',
  },
] as const;

const HERO_CREDITS = [
  { label: 'SEASON', value: '04 · 2022 TO 2026' },
  { label: 'ROLE', value: 'SOFTWARE ENGINEER · LOLC FUSION X' },
  { label: 'SYSTEMS', value: 'CORE BANKING · AI/ML · DEV TOOLING' },
  { label: 'STACK', value: 'TYPESCRIPT · REACT · SPRING BOOT · PYTHON' },
] as const;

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
          {/* 1. Stark Minimalist Silhouette Hero (Reference 2 Style) */}
          <section className="code-silhouette-hero" aria-label="Code Engineering Studio">
            <div className="code-silhouette__inner">
              <div className="code-silhouette__credits">
                <h1 className="code-silhouette__brand">code.</h1>

                <dl className="code-silhouette__table">
                  {HERO_CREDITS.map((row) => (
                    <div key={row.label} className="code-silhouette__row">
                      <dt>{row.label}</dt>
                      <dd>{row.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="code-silhouette__mark">
                  <span className="code-silhouette__asterisk" aria-hidden="true">
                    ✳
                  </span>
                  <span className="code-silhouette__url">PRAMUDITHA.DEV/LOGIC</span>
                </div>
              </div>

              {/* Grounded Developer-at-Desk Silhouette */}
              <div className="code-silhouette__scene" aria-hidden="true">
                <img
                  src="/images/logic/dev-silhouette.webp"
                  alt=""
                  className="code-silhouette__img"
                />
              </div>
            </div>
            <div className="code-silhouette__floor" aria-hidden="true" />
          </section>

          {/* 2. Dark Architectural Grid Editorial Showcase (Reference 1 Style) */}
          <div className="code-grid-canvas">
            <section className="code-editorial" aria-label="Engineering Philosophy">
              <div className="code-editorial__hero-type">
                <span className="code-editorial__stamp">22&apos;26</span>

                <h2 className="code-editorial__headline">
                  <span className="code-editorial__line">
                    <em className="code-editorial__serif">Noise</em>{' '}
                    <span className="code-editorial__sans">fades,</span>
                  </span>
                  <span className="code-editorial__line code-editorial__line--indent">
                    <span className="code-editorial__sans">logic</span>{' '}
                    <em className="code-editorial__serif">stays</em>
                  </span>
                </h2>

                <div className="code-editorial__micro-row">
                  <p className="code-editorial__micro">
                    The hype will
                    <br />
                    fade,
                  </p>
                  <p className="code-editorial__micro code-editorial__micro--right">
                    but clean systems
                    <br />
                    remain, resilient.
                  </p>
                </div>
              </div>

              {/* Panoramic Monochrome Spotlight Figure Artwork (No Text) */}
              <div className="code-editorial__panorama" aria-hidden="true">
                <img
                  src="/images/logic/man-fades.webp"
                  alt=""
                  className="code-editorial__panorama-img"
                  loading="lazy"
                />
                <div className="code-editorial__panorama-vignette" />
              </div>

              <div className="code-editorial__bar">
                <span>PRAMUDITHA · 2022 - 2026</span>
                <span className="code-editorial__bar-sep">|</span>
                <span>SYSTEMS ARCHITECTURE</span>
                <span className="code-editorial__bar-sep">|</span>
                <span>FULL-STACK &amp; AI</span>
              </div>

              {/* 3-Column Editorial Narrative */}
              <div className="code-editorial__cols">
                <p>
                  Enterprise engineering demands patience and structural clarity.
                  At LOLC Technologies (Fusion X), every lending workflow, RBAC
                  guard, and Spring Boot service is shaped to hold up under
                  real financial scale.
                </p>
                <p>
                  Beyond core banking, the craft extends into applied machine
                  learning and clinical imaging, pairing Python, FastAPI,
                  XGBoost, and GRU ensembles with clean, inspectable interfaces
                  that turn raw data into decisions.
                </p>
                <div className="code-editorial__col-last">
                  <span className="code-editorial__k26">2K26</span>
                  <p>
                    From AST static analysis in VS Code to 3D desktop tooling in
                    Electron, good software removes friction quietly, leaving
                    only speed, precision, and maintainability.
                  </p>
                </div>
              </div>

              <div className="code-editorial__sig">
                <span>archive by</span>
                <strong>Pramuditha</strong>
              </div>
            </section>

            {/* 3. 3x3 Editorial Photo-Grid & Systems Mosaic (Reference Style) */}
            <section className="code-mosaic-wrap" aria-label="Systems Architecture Mosaic">
              <div className="code-mosaic">
                {/* Top-Right Micro Switcher (matching reference top-right caption) */}
                <div className="code-mosaic__top-bar">
                  <div className="code-mosaic__tabs" role="tablist" aria-label="Systems">
                    {CONSOLE_SYSTEMS.map((sys) => {
                      const isActive = sys.id === activeSystem.id;
                      return (
                        <button
                          key={sys.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          className={`code-mosaic__tab ${isActive ? 'is-active' : ''}`}
                          onClick={() => setActiveSystemId(sys.id)}
                        >
                          {sys.tab}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3x3 Square Mosaic Grid */}
                <div className="code-mosaic__grid">
                  {/* Row 1, Col 1: Editorial Quote / System Headline */}
                  <div className="code-mosaic__quote code-mosaic__quote--tl">
                    <span className="code-mosaic__org">{activeSystem.org}</span>
                    <h2 className="code-mosaic__title">
                      &ldquo;{activeSystem.name}&rdquo;
                    </h2>
                    <div className="code-mosaic__stack">
                      {activeSystem.stack.map((tech) => (
                        <span key={tech}>{tech}</span>
                      ))}
                    </div>
                  </div>

                  {/* 7 Split Photo Tiles with Project Name & Small Description */}
                  {MOSAIC_PROJECTS.map((proj) => (
                    <a
                      key={proj.name}
                      href={proj.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`code-mosaic__tile ${proj.posClass}`}
                    >
                      <span className="code-mosaic__tile-scrim" aria-hidden="true" />
                      <span className="code-mosaic__tile-info">
                        <strong className="code-mosaic__tile-name">{proj.name}</strong>
                        <span className="code-mosaic__tile-desc">{proj.desc}</span>
                      </span>
                    </a>
                  ))}

                  {/* Row 3, Col 3: Editorial Copy + Repo Link */}
                  <div className="code-mosaic__quote code-mosaic__quote--br">
                    <p className="code-mosaic__summary">
                      &ldquo;{activeSystem.summary}&rdquo;
                    </p>
                    <a
                      href={activeSystem.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="code-mosaic__link"
                    >
                      View Repository <ArrowUpRight size={13} />
                    </a>
                  </div>
                </div>

                {/* Bottom-Left Attribution (matching reference bottom-left caption) */}
                <div className="code-mosaic__bottom-bar">
                  <span className="code-mosaic__by">by Pramuditha Nadun</span>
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
          </div>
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
