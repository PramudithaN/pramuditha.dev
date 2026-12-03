import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Code2,
  GitFork,
  GitPullRequest,
  Globe,
  Image as ImageIcon,
  Star,
  X,
} from 'lucide-react';
import type { GitHubRepo } from '../../types';
import './all-projects-modal.css';

export interface AllProjectsRepoEntry extends GitHubRepo {
  isContribution: boolean;
}

export interface AllProjectsModalProps {
  isOpen: boolean;
  repos: AllProjectsRepoEntry[];
  initialIndex?: number;
  onClose: () => void;
}

interface RepoLiveDetails {
  languages: string[];
  contributions: number | null;
}

const GITHUB_USERNAME = 'PramudithaN';
const detailsCache = new Map<string, RepoLiveDetails>();

const LANGUAGE_ICONS: Record<string, string> = {
  TypeScript: 'simple-icons:typescript',
  JavaScript: 'simple-icons:javascript',
  Python: 'simple-icons:python',
  Rust: 'simple-icons:rust',
  Java: 'mdi:language-java',
  Kotlin: 'simple-icons:kotlin',
  HTML: 'simple-icons:html5',
  CSS: 'simple-icons:css3',
  SCSS: 'simple-icons:sass',
  Shell: 'simple-icons:gnubash',
  Dockerfile: 'simple-icons:docker',
  'C++': 'simple-icons:cplusplus',
  'C#': 'simple-icons:csharp',
  Go: 'simple-icons:go',
  Astro: 'simple-icons:astro',
  'Jupyter Notebook': 'simple-icons:jupyter',
};

function getLanguageIcon(lang: string): string {
  return LANGUAGE_ICONS[lang] || 'mdi:code-tags';
}

const PROJECT_GALLERY_MAP: Record<string, readonly string[]> = {
  bytesift: [
    '/images/projects/bytesift-1.avif',
    '/images/projects/bytesift-2.avif',
    '/images/projects/bytesift-3.avif',
  ],
  'git-tulkun': [
    '/images/projects/git-tulkun-1.avif',
    '/images/projects/git-tulkun-2.avif',
    '/images/projects/git-tulkun-3.avif',
  ],
  filee: [
    '/images/projects/filee-1.avif',
    '/images/projects/filee-2.avif',
    '/images/projects/filee-3.avif',
  ],
  'theme-changer': [
    '/images/projects/theme-changer-1.avif',
    '/images/projects/theme-changer-2.avif',
    '/images/projects/theme-changer-3.avif',
  ],
  'angel-paradise': [
    '/images/projects/angel-paradise-1.avif',
    '/images/projects/angel-paradise-2.avif',
    '/images/projects/angel-paradise-3.avif',
  ],
  'batting-planner': [
    '/images/projects/batting-planner-1.avif',
    '/images/projects/batting-planner-2.avif',
    '/images/projects/batting-planner-3.avif',
  ],
  'digital-wedding-invitation': [
    '/images/projects/digital-wedding-invitation-1.avif',
    '/images/projects/digital-wedding-invitation-2.avif',
    '/images/projects/digital-wedding-invitation-3.avif',
  ],
  drag2place: [
    '/images/projects/drag2place-1.avif',
    '/images/projects/drag2place-2.avif',
    '/images/projects/drag2place-3.avif',
  ],
  'pramuditha-cv': [
    '/images/projects/pramuditha-cv-1.avif',
    '/images/projects/pramuditha-cv-2.avif',
    '/images/projects/pramuditha-cv-3.avif',
  ],
  'localization-check': [
    '/images/projects/localization-check-1.avif',
    '/images/projects/localization-check-2.avif',
    '/images/projects/localization-check-3.avif',
  ],
  'reminder-afk': [
    '/images/projects/reminder-afk-1.avif',
    '/images/projects/reminder-afk-2.avif',
    '/images/projects/reminder-afk-3.avif',
  ],
  'generate-rules': [
    '/images/projects/generate-rules-1.avif',
    '/images/projects/generate-rules-2.avif',
    '/images/projects/generate-rules-3.avif',
  ],
  'brain-tumor-detection': [
    '/images/projects/brain-tumor-detection-1.avif',
    '/images/projects/brain-tumor-detection-2.avif',
    '/images/projects/brain-tumor-detection-3.avif',
  ],
  'silence-remover': [
    '/images/projects/silence-remover-1.avif',
    '/images/projects/silence-remover-2.avif',
    '/images/projects/silence-remover-3.avif',
  ],
  'openissue-dev': [
    '/images/projects/openissue-dev-1.avif',
    '/images/projects/openissue-dev-2.avif',
    '/images/projects/openissue-dev-3.avif',
  ],
  essentials: [
    '/images/projects/essentials-1.avif',
    '/images/projects/essentials-2.avif',
    '/images/projects/essentials-3.avif',
  ],
  petrocast: [
    '/images/projects/petrocast-1.avif',
    '/images/projects/petrocast-2.avif',
    '/images/projects/petrocast-3.avif',
  ],
  'petrocast-frontend': [
    '/images/projects/petrocast-1.avif',
    '/images/projects/petrocast-2.avif',
    '/images/projects/petrocast-3.avif',
  ],
  'petrocast-core': [
    '/images/projects/petrocast-core-1.avif',
    '/images/projects/petrocast-core-2.avif',
    '/images/projects/petrocast-core-3.avif',
  ],
  'petrocast-backend': [
    '/images/projects/petrocast-backend-1.avif',
    '/images/projects/petrocast-backend-2.avif',
    '/images/projects/petrocast-backend-3.avif',
  ],
  'vapi-clone-frontend': [
    '/images/projects/vapi-clone-frontend-1.avif',
    '/images/projects/vapi-clone-frontend-2.avif',
    '/images/projects/vapi-clone-frontend-3.avif',
  ],
  'fraudvista-frontend': [
    '/images/projects/fraudvista-frontend-1.avif',
    '/images/projects/fraudvista-frontend-2.avif',
    '/images/projects/fraudvista-frontend-3.avif',
  ],
  'ai-english-tutor': [
    '/images/projects/ai-english-tutor-1.avif',
    '/images/projects/ai-english-tutor-2.avif',
    '/images/projects/ai-english-tutor-3.avif',
  ],
  'lowlevel-gemini-clone': [
    '/images/projects/ai-english-tutor-1.avif',
    '/images/projects/ai-english-tutor-2.avif',
    '/images/projects/ai-english-tutor-3.avif',
  ],
  '11labsm': [
    '/images/projects/11labsm-1.avif',
    '/images/projects/11labsm-2.avif',
    '/images/projects/11labsm-3.avif',
  ],
  adsync: [
    '/images/projects/adsync-1.avif',
    '/images/projects/adsync-2.avif',
    '/images/projects/adsync-3.avif',
  ],
  'adsync-shared': [
    '/images/projects/adsync-1.avif',
    '/images/projects/adsync-2.avif',
    '/images/projects/adsync-3.avif',
  ],
  'battery-notifier': [
    '/images/projects/battery-notifier-1.avif',
    '/images/projects/battery-notifier-2.avif',
    '/images/projects/battery-notifier-3.avif',
  ],
  'hike-tracker': [
    '/images/projects/hike-tracker-1.avif',
    '/images/projects/hike-tracker-2.avif',
    '/images/projects/hike-tracker-3.avif',
  ],
  teqniqks: [
    '/images/projects/teqniqks-1.avif',
    '/images/projects/teqniqks-2.avif',
    '/images/projects/teqniqks-3.avif',
  ],
};

function getProjectTriptych(repoName: string): readonly (string | null)[] {
  const key = repoName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const images = PROJECT_GALLERY_MAP[key];
  if (images && images.length > 0) {
    return [images[0] ?? null, images[1] ?? null, images[2] ?? null];
  }
  return [null, null, null];
}

function getRepoSlug(repo: AllProjectsRepoEntry): string {
  if (repo.full_name) return repo.full_name;
  return `${GITHUB_USERNAME}/${repo.name}`;
}

export default function AllProjectsModal({
  isOpen,
  repos,
  initialIndex = 0,
  onClose,
}: AllProjectsModalProps) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [slideDir, setSlideDir] = useState<'next' | 'prev'>('next');
  const [details, setDetails] = useState<RepoLiveDetails | null>(null);
  const pointerStartX = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveIndex(initialIndex);
      setSlideDir('next');
    }
  }, [isOpen, initialIndex]);

  // Support browser/Android hardware back button & lock background Home scroll while modal is open
  useEffect(() => {
    if (!isOpen) return;
    const scrollContainer = document.querySelector<HTMLElement>('.scroll-container');
    const prevOverflow = scrollContainer?.style.overflowY ?? '';
    if (scrollContainer) scrollContainer.style.overflowY = 'hidden';

    window.history.pushState({ ...(window.history.state || {}), modal: 'all-projects' }, '');
    const handlePop = () => {
      onClose();
    };
    window.addEventListener('popstate', handlePop);
    return () => {
      if (scrollContainer) scrollContainer.style.overflowY = prevOverflow;
      window.removeEventListener('popstate', handlePop);
      if (window.history.state?.modal === 'all-projects') {
        window.history.back();
      }
    };
  }, [isOpen, onClose]);

  const total = repos.length;
  const safeIndex = total > 0 ? ((activeIndex % total) + total) % total : 0;
  const currentRepo = repos[safeIndex];
  const slideTheme: 'dark' | 'light' = safeIndex % 2 === 0 ? 'dark' : 'light';

  const handleNext = () => {
    if (total === 0) return;
    setSlideDir('next');
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handlePrev = () => {
    if (total === 0) return;
    setSlideDir('prev');
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  // Keyboard navigation (Escape, Left, Right)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        setSlideDir('next');
        setActiveIndex((prev) => (total > 0 ? (prev + 1) % total : 0));
      } else if (e.key === 'ArrowLeft') {
        setSlideDir('prev');
        setActiveIndex((prev) => (total > 0 ? (prev - 1 + total) % total : 0));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, total, onClose]);

  // Preload adjacent project triptych images for seamless swipe transitions
  useEffect(() => {
    if (!isOpen || total <= 1) return;
    const neighborIndices = [(safeIndex + 1) % total, (safeIndex - 1 + total) % total];
    for (const nIdx of neighborIndices) {
      const neighbor = repos[nIdx];
      if (!neighbor) continue;
      for (const src of getProjectTriptych(neighbor.name)) {
        if (src) {
          const img = new Image();
          img.src = src;
        }
      }
    }
  }, [isOpen, safeIndex, total, repos]);

  // Fetch languages breakdown and PramudithaN contribution count for active repo
  useEffect(() => {
    if (!isOpen || !currentRepo) return;
    const slug = getRepoSlug(currentRepo);
    const cached = detailsCache.get(slug);
    if (cached) {
      setDetails(cached);
      return;
    }

    let cancelled = false;
    setDetails({
      languages: currentRepo.language ? [currentRepo.language] : [],
      contributions: null,
    });

    const loadDetails = async () => {
      try {
        const [langRes, contribRes] = await Promise.all([
          fetch(`https://api.github.com/repos/${slug}/languages`),
          fetch(`https://api.github.com/repos/${slug}/contributors?per_page=30`),
        ]);

        let languages: string[] = currentRepo.language ? [currentRepo.language] : [];
        if (langRes.ok) {
          const langData = (await langRes.json()) as Record<string, number>;
          const keys = Object.keys(langData);
          if (keys.length > 0) {
            languages = keys.slice(0, 5);
          }
        }

        let contributions: number | null = null;
        if (contribRes.ok) {
          const contribData = (await contribRes.json()) as Array<{
            login?: string;
            contributions?: number;
          }>;
          if (Array.isArray(contribData)) {
            const match = contribData.find(
              (c) => c.login?.toLowerCase() === GITHUB_USERNAME.toLowerCase()
            );
            if (match && typeof match.contributions === 'number') {
              contributions = match.contributions;
            }
          }
        }

        const resolved: RepoLiveDetails = { languages, contributions };
        detailsCache.set(slug, resolved);
        if (!cancelled) {
          setDetails(resolved);
        }
      } catch {
        // Keep graceful fallback
      }
    };

    loadDetails();
    return () => {
      cancelled = true;
    };
  }, [isOpen, currentRepo]);

  if (!isOpen || !currentRepo) return null;

  const languagesList =
    details && details.languages.length > 0
      ? details.languages
      : currentRepo.language
        ? [currentRepo.language]
        : ['TypeScript'];

  const liveUrl =
    currentRepo.homepage && currentRepo.homepage.trim().length > 0
      ? currentRepo.homepage.trim().startsWith('http')
        ? currentRepo.homepage.trim()
        : `https://${currentRepo.homepage.trim()}`
      : null;

  const contributionLabel = currentRepo.isContribution
    ? 'Open-Source Contribution'
    : 'Original Build';

  const contributionAmountText =
    details?.contributions !== null && details?.contributions !== undefined
      ? `${details.contributions} commits by @${GITHUB_USERNAME}`
      : currentRepo.isContribution
        ? 'External Repo PRs & Commits'
        : `Built by @${GITHUB_USERNAME}`;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const deltaX = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(deltaX) > 48) {
      if (deltaX < 0) handleNext();
      else handlePrev();
    }
  };

  const indexLabel = String(safeIndex + 1).padStart(2, '0');

  return (
    <div
      className="all-projects-overlay"
      data-slide-theme={slideTheme}
      role="dialog"
      aria-modal="true"
      aria-label="All GitHub Projects"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
    >
      {/* Prominent Floating Close Button */}
      <button
        type="button"
        className="all-projects__close-btn"
        onClick={onClose}
        aria-label="Close all projects folder"
        title="Close (Esc)"
      >
        <X size={16} strokeWidth={2.4} />
        <span>Close</span>
      </button>

      {/* Top 3-Column Project Preview Triptych */}
      <div
        key={`triptych-${currentRepo.name}`}
        className={`all-projects__triptych all-projects__triptych--${slideDir}`}
        aria-hidden="true"
      >
        {getProjectTriptych(currentRepo.name).map((imgSrc, idx) => (
          <div
            key={`${currentRepo.name}-${idx}`}
            className={`all-projects__triptych-frame ${imgSrc ? 'has-image' : ''}`}
          >
            {imgSrc ? (
              <img
                src={imgSrc}
                alt={`${currentRepo.name} preview ${idx + 1}`}
                className="all-projects__triptych-img"
                decoding="async"
              />
            ) : (
              <div className="all-projects__placeholder-inner">
                <ImageIcon size={22} strokeWidth={1.5} />
                <span>Preview 0{idx + 1}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Sub-header Bar: Index & Role Tag */}
      <header className="all-projects__subbar">
        <span className="all-projects__esc-hint">ESC TO EXIT</span>

        <span className="all-projects__bracket-index">[ {indexLabel} ]</span>

        <span className="all-projects__italic-tag">
          {currentRepo.isContribution ? 'open-source contrib' : 'original build'}
        </span>
      </header>

      {/* Main Editorial Content */}
      <main
        className={`all-projects__body all-projects__body--${slideDir}`}
        key={currentRepo.name}
      >
        <div className="all-projects__role-row">
          <span
            className={`all-projects__role-pill ${
              currentRepo.isContribution
                ? 'all-projects__role-pill--contrib'
                : 'all-projects__role-pill--build'
            }`}
          >
            {currentRepo.isContribution ? (
              <GitPullRequest size={13} />
            ) : (
              <Code2 size={13} />
            )}
            <span>{contributionLabel}</span>
          </span>

          <span className="all-projects__commit-pill">{contributionAmountText}</span>
        </div>

        <h2 className="all-projects__title">
          {currentRepo.name.toUpperCase()}
        </h2>

        <p className="all-projects__desc">
          {currentRepo.description ||
            'Open-source repository engineered and maintained on GitHub.'}
        </p>

        {/* Offset Second Block: Stats, Language Logos & Action Links */}
        <div className="all-projects__offset-block">
          <div className="all-projects__stats-row">
            <span className="all-projects__stat-chip">
              <Star size={13} />
              {currentRepo.stargazers_count} Stars
            </span>
            <span className="all-projects__stat-chip">
              <GitFork size={13} />
              {currentRepo.forks_count} Forks
            </span>
          </div>

          <div className="all-projects__languages">
            {languagesList.map((lang) => (
              <span key={lang} className="all-projects__lang-badge" title={lang}>
                <Icon icon={getLanguageIcon(lang)} width={15} height={15} />
                <span>{lang}</span>
              </span>
            ))}
          </div>

          <div className="all-projects__links-row">
            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="all-projects__action-btn all-projects__action-btn--primary"
              >
                <Globe size={14} />
                <span>Live Demo</span>
                <ArrowUpRight size={14} />
              </a>
            )}
            <a
              href={currentRepo.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="all-projects__action-btn"
            >
              <Icon icon="mdi:github" width={15} height={15} />
              <span>GitHub Repo</span>
              <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
      </main>

      {/* Large Side Arrow Controls on Desktop */}
      <button
        type="button"
        className="all-projects__side-arrow all-projects__side-arrow--left"
        onClick={handlePrev}
        aria-label="Previous project"
        title="Previous project"
      >
        <ArrowLeft size={24} strokeWidth={2.2} />
      </button>
      <button
        type="button"
        className="all-projects__side-arrow all-projects__side-arrow--right"
        onClick={handleNext}
        aria-label="Next project"
        title="Next project"
      >
        <ArrowRight size={24} strokeWidth={2.2} />
      </button>

      {/* Bottom Source & Counter */}
      <footer className="all-projects__footer">
        <a
          href={currentRepo.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="all-projects__source"
        >
          Source: github.com/{getRepoSlug(currentRepo)} <ArrowUpRight size={13} />
        </a>

        <span className="all-projects__nav-count">
          {indexLabel} / {String(total).padStart(2, '0')}
        </span>
      </footer>
    </div>
  );
}
