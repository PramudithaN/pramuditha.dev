import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ChevronRight,
  FileText,
  Folder,
  FolderOpen,
  GitBranch,
  Image as ImageIcon,
} from 'lucide-react';
import type { ExperienceItem, ThemeMode } from '../../types';
import PixelPortraitCanvas from './PixelPortraitCanvas';
import './developer-timeline.css';

export interface DeveloperTimelineSectionProps {
  theme: ThemeMode;
  experiences?: ExperienceItem[];
}

type EditorViewMode = 'pixel' | 'readme';

interface JourneyMilestone {
  id: string;
  folderName: string;
  year: string;
  shortTitle: string;
  role: string;
  org: string;
  description: string;
  accomplishments: readonly string[];
  stack: readonly string[];
  isPresent: boolean;
}

interface TreeRowDescriptor {
  key: string;
  milestoneId: string;
  depth: 0 | 1 | 2;
  kind: 'root' | 'folder' | 'file';
}

const DEFAULT_MILESTONES: readonly JourneyMilestone[] = [
  {
    id: 'freelance-2022',
    folderName: '2022-freelance-dev',
    year: '2022 - Present',
    shortTitle: 'Freelance Developer',
    role: 'Freelance Developer',
    org: 'Self-Employed · Independent Full-Stack Developer',
    description:
      'Architected and delivered end-to-end full-stack applications for diverse freelance clients, transforming requirements into production-ready software solutions.',
    accomplishments: [
      'Architected and delivered end-to-end full-stack applications for diverse freelance clients.',
      'Developed high-performance web applications utilizing React, Next.js, Spring Boot, and Node.js.',
      'Designed and integrated CI/CD pipelines and deployment automation setups.',
    ],
    stack: ['React', 'Next.js', 'Spring Boot', 'Node.js', 'Tailwind CSS'],
    isPresent: true,
  },
  {
    id: 'trainee-2022',
    folderName: '2022-trainee-se',
    year: 'Mar 2022 - Oct 2023',
    shortTitle: 'Trainee Software Engineer',
    role: 'Trainee Software Engineer',
    org: 'LOLC Technologies · Fusion',
    description:
      'Joined LOLC Technologies (Fusion Team) as a Trainee Software Engineer, building React & TypeScript UI components, Java modules, Oracle Forms, and Jasper Reports.',
    accomplishments: [
      'Created Figma designs and improved user experience as part of the UI/UX team.',
      'Gained hands-on frontend experience using React, TypeScript, and responsive layouts.',
      'Worked with Java, Oracle Forms, and Jasper Reports for backend and reporting modules.',
    ],
    stack: ['Java', 'React', 'TypeScript', 'Oracle', 'Figma'],
    isPresent: false,
  },
  {
    id: 'associate-2023',
    folderName: '2023-associate-se',
    year: '2023 - 2024',
    shortTitle: 'Associate Software Engineer',
    role: 'Associate Software Engineer',
    org: 'LOLC Technologies · Fusion X',
    description:
      'Promoted to Associate Software Engineer on the Fusion X Team, delivering modular enterprise banking interfaces with React, Redux, and Ant Design alongside Jenkins CI/CD.',
    accomplishments: [
      'Mastered React, TypeScript, Hooks, Forms, and Redux state management.',
      'Built modular enterprise banking UI components with Ant Design (AntD).',
      'Handled QA, UAT, and Prod deployments via Jenkins and ArgoCD CI/CD pipelines.',
    ],
    stack: ['React', 'Redux', 'Ant Design', 'Spring Boot', 'Jenkins'],
    isPresent: false,
  },
  {
    id: 'se-2024',
    folderName: '2024-software-engineer',
    year: '2024 - Present',
    shortTitle: 'Software Engineer',
    role: 'Software Engineer',
    org: 'LOLC Technologies · Fusion X',
    description:
      'Engineering resilient core banking and enterprise lending systems across React, TypeScript, Spring Boot APIs, RBAC security, and ArgoCD deployments.',
    accomplishments: [
      'Engineering resilient core banking and enterprise lending systems across React, TypeScript, and Spring Boot.',
      'Architecting modular frontend workflows with Redux, React Hooks, and Ant Design.',
      'Enforcing RBAC security, screen permissions, and parameterized API hardening.',
    ],
    stack: ['Spring Boot', 'React', 'TypeScript', 'RBAC', 'ArgoCD'],
    isPresent: true,
  },
];

function slugifyFolderName(duration: string, title: string): string {
  const yearMatch = duration.match(/\d{4}/);
  const yearPrefix = yearMatch ? `${yearMatch[0]}-` : '';
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${yearPrefix}${slug}`;
}

function mapExperiencesToMilestones(
  experiences?: ExperienceItem[]
): readonly JourneyMilestone[] {
  const visible = (experiences ?? []).filter((e) => !e.hidden);
  if (visible.length === 0) return DEFAULT_MILESTONES;

  // Order oldest -> newest chronologically (Start -> Present)
  const chronological = [...visible].reverse();
  return chronological.map((exp) => ({
    id: exp.id,
    folderName: slugifyFolderName(exp.duration, exp.title),
    year: exp.duration,
    shortTitle: exp.title,
    role: exp.title,
    org: `${exp.company} · ${exp.role}`,
    description:
      exp.accomplishments[0] ||
      `${exp.title} at ${exp.company} (${exp.role}).`,
    accomplishments:
      exp.accomplishments.length > 0
        ? exp.accomplishments
        : [`${exp.title} at ${exp.company}`],
    stack: exp.tech.slice(0, 6),
    isPresent: /present/i.test(exp.duration),
  }));
}

interface Point {
  x: number;
  y: number;
}

/**
 * Builds an SVG path string with 45-degree diagonal transitions between
 * changing indentation levels, matching the stepped tree rail aesthetic.
 */
function buildSteppedPath(points: readonly Point[]): string {
  if (points.length === 0) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const curr = points[i];
    if (Math.abs(curr.x - prev.x) < 0.5) {
      d += ` L ${curr.x} ${curr.y}`;
    } else {
      const dx = Math.abs(curr.x - prev.x);
      const dy = Math.max(0, curr.y - prev.y);
      const diagY = Math.min(dx, dy * 0.65);
      const midY = prev.y + (dy - diagY) * 0.35;
      d += ` L ${prev.x} ${midY} L ${curr.x} ${midY + diagY} L ${curr.x} ${curr.y}`;
    }
  }
  return d;
}

/**
 * Computes a point along the stepped polyline at normalized progress t in [0, 1].
 */
function interpolateAlongPoints(points: readonly Point[], t: number): Point {
  if (points.length === 0) return { x: 16, y: 16 };
  if (points.length === 1) return points[0];

  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (points.length - 1);
  const idx = Math.min(points.length - 2, Math.floor(scaled));
  const localT = scaled - idx;
  const p0 = points[idx];
  const p1 = points[idx + 1];

  return {
    x: p0.x + (p1.x - p0.x) * localT,
    y: p0.y + (p1.y - p0.y) * localT,
  };
}

function ReadmeFileIcon() {
  return <FileText size={14} className="vsc-icon vsc-icon--md" aria-hidden="true" />;
}

export default function DeveloperTimelineSection({
  theme,
  experiences,
}: DeveloperTimelineSectionProps) {
  const milestones = useMemo(
    () => mapExperiencesToMilestones(experiences),
    [experiences]
  );

  const sectionRef = useRef<HTMLElement>(null);
  const treeListRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const lastStepTimeRef = useRef<number>(0);

  // Discrete step index: 0 = earliest role, milestones.length - 1 = present role
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [animatedProgress, setAnimatedProgress] = useState(0);
  const springStateRef = useRef({ value: 0, velocity: 0 });
  const targetProgressRef = useRef(0);

  const [isRootExpanded, setIsRootExpanded] = useState(true);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [editorMode, setEditorMode] = useState<EditorViewMode>('pixel');

  const activeIndex =
    milestones.length > 0
      ? Math.min(milestones.length - 1, Math.max(0, activeStepIndex))
      : 0;

  // Build flat list of visible tree rows for SVG stepped-rail geometry
  const visibleRows = useMemo<TreeRowDescriptor[]>(() => {
    const rows: TreeRowDescriptor[] = [
      { key: 'root', milestoneId: milestones[0]?.id ?? '', depth: 0, kind: 'root' },
    ];
    if (!isRootExpanded) return rows;
    for (const m of milestones) {
      rows.push({
        key: `folder-${m.id}`,
        milestoneId: m.id,
        depth: 1,
        kind: 'folder',
      });
      if (expandedIds[m.id]) {
        rows.push({
          key: `file-${m.id}-readme`,
          milestoneId: m.id,
          depth: 2,
          kind: 'file',
        });
      }
    }
    return rows;
  }, [milestones, expandedIds, isRootExpanded]);

  const [railGeometry, setRailGeometry] = useState<{
    height: number;
    points: Point[];
    folderIndices: number[];
  }>({ height: 240, points: [], folderIndices: [] });

  const measureRail = useCallback(() => {
    const container = treeListRef.current;
    if (!container) return;

    const points: Point[] = [];
    const folderIndices: number[] = [];

    visibleRows.forEach((row) => {
      const el = rowRefs.current[row.key];
      if (!el) return;
      // Use layout offsetTop rather than getBoundingClientRect() so CSS 3D cube transforms never squish coordinates
      let top = 0;
      let curr: HTMLElement | null = el;
      while (curr && curr !== container) {
        top += curr.offsetTop;
        curr = curr.offsetParent as HTMLElement | null;
      }
      const y = top + el.offsetHeight / 2;
      const x = row.depth === 0 ? 10 : row.depth === 1 ? 22 : 36;
      if (row.kind === 'folder') {
        folderIndices.push(points.length);
      }
      points.push({ x, y });
    });

    setRailGeometry({
      height: Math.max(container.scrollHeight, 80),
      points,
      folderIndices,
    });
  }, [visibleRows]);

  useLayoutEffect(() => {
    measureRail();
  }, [measureRail]);

  useEffect(() => {
    window.addEventListener('resize', measureRail, { passive: true });
    return () => window.removeEventListener('resize', measureRail);
  }, [measureRail]);

  // Continuously spring-interpolate the stepped-rail cursor between role steps
  const targetProgress =
    milestones.length > 1 ? activeIndex / (milestones.length - 1) : 0;

  useEffect(() => {
    targetProgressRef.current = targetProgress;
    let rafId = 0;
    let lastTime = performance.now();
    const stiffness = 140;
    const damping = 22;

    const tick = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const state = springStateRef.current;
      const target = targetProgressRef.current;
      const displacement = state.value - target;
      const force = -stiffness * displacement - damping * state.velocity;

      state.velocity += force * dt;
      state.value += state.velocity * dt;

      if (Math.abs(displacement) < 0.0004 && Math.abs(state.velocity) < 0.0004) {
        state.value = target;
        state.velocity = 0;
        setAnimatedProgress(target);
        rafId = 0;
        return;
      }

      setAnimatedProgress(state.value);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [targetProgress]);

  // Listen for discrete scroll-per-role step events from HomeView
  useEffect(() => {
    const onStep = (e: Event) => {
      const custom = e as CustomEvent<{ direction: 1 | -1; handled: boolean }>;
      if (!custom.detail || milestones.length <= 1) return;

      const { direction } = custom.detail;
      const now = performance.now();

      // Absorb trailing wheel momentum within 320ms cooldown while still in range
      const canMoveForward = direction === 1 && activeIndex < milestones.length - 1;
      const canMoveBackward = direction === -1 && activeIndex > 0;
      if (!canMoveForward && !canMoveBackward) {
        if (now - lastStepTimeRef.current < 320) {
          custom.detail.handled = true;
        }
        return;
      }

      custom.detail.handled = true;
      if (now - lastStepTimeRef.current < 320) return;

      lastStepTimeRef.current = now;
      setActiveStepIndex((prev) =>
        Math.min(milestones.length - 1, Math.max(0, prev + direction))
      );
    };

    window.addEventListener('dev-journey:step', onStep);
    return () => window.removeEventListener('dev-journey:step', onStep);
  }, [activeIndex, milestones.length]);

  const activeMilestone = milestones[activeIndex] ?? milestones[0];
  const effectiveProgress = animatedProgress;

  // Map effectiveProgress [0, 1] onto the folder points along the tree rail
  const indicatorState = useMemo(() => {
    const pts = railGeometry.points;
    if (pts.length === 0) {
      return {
        fullPath: '',
        visitedPath: '',
        marker: { x: 24, y: 40 },
        visitedUpToPointIndex: 0,
      };
    }

    const firstFolderIdx = railGeometry.folderIndices[0] ?? 0;
    const lastFolderIdx =
      railGeometry.folderIndices[railGeometry.folderIndices.length - 1] ??
      pts.length - 1;
    const span = Math.max(1, lastFolderIdx - firstFolderIdx);
    const floatPointIdx = firstFolderIdx + effectiveProgress * span;
    const visitedCount = Math.max(1, Math.floor(floatPointIdx) + 1);

    const fullPath = buildSteppedPath(pts);
    const visitedSlice = pts.slice(0, visitedCount);
    const marker = interpolateAlongPoints(
      pts.slice(firstFolderIdx, lastFolderIdx + 1),
      effectiveProgress
    );
    const visitedPath = buildSteppedPath([...visitedSlice, marker]);

    return {
      fullPath,
      visitedPath,
      marker,
      visitedUpToPointIndex: floatPointIdx,
    };
  }, [railGeometry, effectiveProgress]);

  const handleFolderClick = (milestoneId: string) => {
    const idx = milestones.findIndex((m) => m.id === milestoneId);
    if (idx !== -1) setActiveStepIndex(idx);
    setExpandedIds((prev) => ({
      ...prev,
      [milestoneId]: !prev[milestoneId],
    }));
  };

  const handleFileClick = (milestoneId: string, mode: EditorViewMode) => {
    const idx = milestones.findIndex((m) => m.id === milestoneId);
    if (idx !== -1) setActiveStepIndex(idx);
    setEditorMode(mode);
  };

  return (
    <section
      ref={sectionRef}
      className="dev-journey-section"
      data-theme={theme}
      aria-label="Developer Journey Project Explorer"
    >
      <div className="dev-journey__stage">
        {/* VS Code Workspace Shell */}
        <div className="vsc-window">
          {/* VS Code Title Bar */}
          <div className="vsc-titlebar">
            <div className="vsc-titlebar__dots" aria-hidden="true">
              <span className="vsc-dot vsc-dot--close" />
              <span className="vsc-dot vsc-dot--min" />
              <span className="vsc-dot vsc-dot--max" />
            </div>
            <div className="vsc-titlebar__title">
              developer-journey — Visual Studio Code
            </div>
            <div className="vsc-titlebar__meta">
              <span className="vsc-branch-pill">
                <GitBranch size={12} aria-hidden="true" />
                main
              </span>
              <span className="vsc-step-pill">
                {activeIndex + 1}/{milestones.length} ·{' '}
                {activeMilestone?.isPresent ? 'PRESENT' : activeMilestone?.year}
              </span>
            </div>
          </div>

          {/* Main Split Workspace: Explorer Sidebar + Editor Area */}
          <div className="vsc-workspace">
            {/* Left Sidebar: Project Folder Explorer with Stepped Scroll Path */}
            <aside className="vsc-explorer" aria-label="Project folder structure">
              <div className="vsc-explorer__header">
                <span>EXPLORER</span>
                <span className="vsc-explorer__hint">START → PRESENT</span>
              </div>

              <div ref={treeListRef} className="vsc-tree" role="tree">
                {/* Stepped SVG Path Overlay (Video Motif) */}
                {isRootExpanded && railGeometry.points.length > 1 && (
                  <svg
                    className="vsc-tree__rail-svg"
                    viewBox={`0 0 56 ${railGeometry.height}`}
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    {indicatorState.fullPath && (
                      <path
                        d={indicatorState.fullPath}
                        className="vsc-rail__upcoming"
                      />
                    )}
                    {indicatorState.visitedPath && (
                      <path
                        d={indicatorState.visitedPath}
                        className="vsc-rail__visited"
                      />
                    )}
                    {railGeometry.points.map((pt, idx) => {
                      const isVisited = idx <= indicatorState.visitedUpToPointIndex;
                      return (
                        <circle
                          key={`node-${idx}`}
                          cx={pt.x}
                          cy={pt.y}
                          r={3.2}
                          className={
                            isVisited ? 'vsc-rail__node is-visited' : 'vsc-rail__node'
                          }
                        />
                      );
                    })}
                    {/* Moving Journey Cursor / Plane-Style Indicator */}
                    <g
                      transform={`translate(${indicatorState.marker.x}, ${indicatorState.marker.y})`}
                      className="vsc-rail__cursor"
                    >
                      <path
                        d="M0 -6 L5.5 4 L1.5 2.5 L0 6.5 L-1.5 2.5 L-5.5 4 Z"
                        transform="rotate(180)"
                      />
                    </g>
                  </svg>
                )}

                {/* Root Folder Row */}
                <button
                  ref={(el) => {
                    rowRefs.current.root = el;
                  }}
                  type="button"
                  role="treeitem"
                  aria-expanded={isRootExpanded}
                  className="vsc-tree__row vsc-tree__row--root"
                  onClick={() => setIsRootExpanded((prev) => !prev)}
                >
                  <ChevronRight
                    size={14}
                    className={`vsc-chevron ${isRootExpanded ? 'is-open' : ''}`}
                    aria-hidden="true"
                  />
                  {isRootExpanded ? (
                    <FolderOpen size={15} className="vsc-folder-icon is-root" aria-hidden="true" />
                  ) : (
                    <Folder size={15} className="vsc-folder-icon is-root" aria-hidden="true" />
                  )}
                  <span className="vsc-tree__name">developer-journey</span>
                  <span className="vsc-tree__badge">2022–NOW</span>
                </button>

                {/* Chronological Milestone Folders */}
                {isRootExpanded &&
                  milestones.map((m, idx) => {
                  const isExpanded = Boolean(expandedIds[m.id]);
                  const isActive = m.id === activeMilestone?.id;
                  const isVisited = idx <= activeIndex;

                  return (
                    <div key={m.id} className="vsc-tree__branch">
                      <button
                        ref={(el) => {
                          rowRefs.current[`folder-${m.id}`] = el;
                        }}
                        type="button"
                        role="treeitem"
                        aria-expanded={isExpanded}
                        aria-selected={isActive}
                        className={`vsc-tree__row vsc-tree__row--folder ${
                          isActive ? 'is-active' : ''
                        } ${isVisited ? 'is-visited' : ''}`}
                        onClick={() => handleFolderClick(m.id)}
                      >
                        <ChevronRight
                          size={14}
                          className={`vsc-chevron ${isExpanded ? 'is-open' : ''}`}
                          aria-hidden="true"
                        />
                        {isExpanded ? (
                          <FolderOpen
                            size={15}
                            className="vsc-folder-icon is-open"
                            aria-hidden="true"
                          />
                        ) : (
                          <Folder size={15} className="vsc-folder-icon" aria-hidden="true" />
                        )}
                        <span className="vsc-tree__name">{m.folderName}/</span>
                        <span
                          className={`vsc-tree__year ${m.isPresent ? 'is-present' : ''}`}
                        >
                          {m.isPresent ? 'NOW' : m.year.match(/\d{4}/)?.[0] ?? m.year}
                        </span>
                      </button>

                      {/* Expanded Project File Inside Folder */}
                      {isExpanded && (
                        <div className="vsc-tree__children" role="group">
                          <button
                            ref={(el) => {
                              rowRefs.current[`file-${m.id}-readme`] = el;
                            }}
                            type="button"
                            role="treeitem"
                            aria-selected={isActive && editorMode === 'readme'}
                            className={`vsc-tree__row vsc-tree__row--file ${
                              isActive && editorMode === 'readme' ? 'is-active' : ''
                            }`}
                            onClick={() => handleFileClick(m.id, 'readme')}
                          >
                            <ReadmeFileIcon />
                            <span className="vsc-tree__name">README.md</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </aside>

            {/* Right Pane: VS Code Editor Showing Pixel Scene by Default + Optional README.md */}
            <div className="vsc-editor" aria-live="polite">
              {/* Editor File Tabs */}
              <div className="vsc-tabs" role="tablist" aria-label="Role view mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={editorMode === 'pixel'}
                  className={`vsc-tab ${editorMode === 'pixel' ? 'is-active' : ''}`}
                  onClick={() => setEditorMode('pixel')}
                >
                  <ImageIcon size={14} className="vsc-icon vsc-icon--px" aria-hidden="true" />
                  <span>preview.px</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={editorMode === 'readme'}
                  className={`vsc-tab ${editorMode === 'readme' ? 'is-active' : ''}`}
                  onClick={() => setEditorMode('readme')}
                >
                  <ReadmeFileIcon />
                  <span>README.md</span>
                </button>
              </div>

              {/* Breadcrumbs */}
              <div className="vsc-breadcrumbs">
                <span>developer-journey</span>
                <ChevronRight size={12} aria-hidden="true" />
                <span className="vsc-breadcrumbs__folder">
                  {activeMilestone?.folderName}
                </span>
                <ChevronRight size={12} aria-hidden="true" />
                <span className="vsc-breadcrumbs__file">
                  {editorMode === 'pixel' ? 'preview.px' : 'README.md'}
                </span>
              </div>

              {/* Editor Details Canvas */}
              {activeMilestone && (
                <div className="vsc-code-area">
                  {editorMode === 'pixel' ? (
                    <div className="vsc-pixel-view">
                      <div className="vsc-pixel-frame">
                        <PixelPortraitCanvas
                          progress={effectiveProgress}
                          label={`Progressive pixel reveal for ${activeMilestone.role}`}
                        />
                      </div>

                      <div key={activeMilestone.id} className="vsc-pixel-caption">
                        <div className="vsc-readme__top">
                          <span className="vsc-readme__year">{activeMilestone.year}</span>
                          {activeMilestone.isPresent && (
                            <span className="vsc-readme__present">PRESENT ROLE</span>
                          )}
                        </div>
                        <h3 className="vsc-readme__role">{activeMilestone.role}</h3>
                        <p className="vsc-readme__org">{activeMilestone.org}</p>
                      </div>
                    </div>
                  ) : (
                    <div key={activeMilestone.id} className="vsc-readme">
                      <div className="vsc-readme__top">
                        <span className="vsc-readme__year">{activeMilestone.year}</span>
                        {activeMilestone.isPresent && (
                          <span className="vsc-readme__present">PRESENT ROLE</span>
                        )}
                      </div>

                      <h3 className="vsc-readme__role">{activeMilestone.role}</h3>
                      <p className="vsc-readme__org">{activeMilestone.org}</p>
                      <p className="vsc-readme__desc">{activeMilestone.description}</p>

                      <div className="vsc-readme__section-label">// Tech Stack</div>
                      <div className="vsc-readme__stack">
                        {activeMilestone.stack.map((tech) => (
                          <span key={tech} className="vsc-chip">
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="vsc-readme__section-label">
                        // Key Deliverables
                      </div>
                      <ul className="vsc-readme__list">
                        {(activeMilestone.accomplishments[0] === activeMilestone.description &&
                        activeMilestone.accomplishments.length > 1
                          ? activeMilestone.accomplishments.slice(1)
                          : activeMilestone.accomplishments
                        ).map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* VS Code Bottom Status Bar */}
          <footer className="vsc-statusbar">
            <div className="vsc-statusbar__left">
              <span className="vsc-status-remote">
                <GitBranch size={12} aria-hidden="true" />
                main*
              </span>
              <span>
                {expandedIds[activeMilestone?.id ?? '']
                  ? `Expanded: ${activeMilestone?.folderName}`
                  : 'Click a folder to expand'}
              </span>
            </div>
            <div className="vsc-statusbar__right">
              <span>{activeMilestone?.stack.slice(0, 2).join(' · ')}</span>
              <span>UTF-8</span>
              <span>TypeScript</span>
            </div>
          </footer>
        </div>
      </div>
    </section>
  );
}
