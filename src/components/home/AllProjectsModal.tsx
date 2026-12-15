import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@iconify/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Code2,
  Expand,
  GitFork,
  GitPullRequest,
  Globe,
  Star,
  X,
} from 'lucide-react';
import type { GitHubRepo } from '../../types';
import { getStoredContent } from '../../services/contentStore';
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

export const PROJECT_GALLERY_MAP: Record<string, readonly string[]> = {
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
  ],
  'pramuditha-cv': [
    '/images/projects/pramuditha-cv-1.avif',
    '/images/projects/pramuditha-cv-2.avif',
    '/images/projects/pramuditha-cv-3.avif',
  ],
  'localization-check': [
    '/images/projects/localization-check-1.avif',
  ],
  'reminder-afk': [
    '/images/projects/reminder-afk-1.avif',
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
  ],
  'lowlevel-gemini-clone': [
    '/images/projects/ai-english-tutor-1.avif',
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

function findCustomImagesForRepo(
  repoName: string,
  customMap?: Record<string, string[]>
): string[] | undefined {
  if (!customMap) return undefined;
  if (customMap[repoName]) return customMap[repoName];
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const target = norm(repoName);
  for (const [k, v] of Object.entries(customMap)) {
    if (norm(k) === target) return v;
  }
  return undefined;
}

export function getProjectImages(
  repoName: string,
  customMap?: Record<string, string[]>
): string[] {
  const custom = findCustomImagesForRepo(repoName, customMap);
  if (custom) {
    if (custom.length === 1 && (custom[0] === 'none' || custom[0] === '__NONE__')) {
      return [];
    }
    const filtered = custom.filter((u) => u && u !== 'none' && u !== '__NONE__');
    if (filtered.length > 0) {
      return filtered;
    }
  }
  const key = repoName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const images = PROJECT_GALLERY_MAP[key];
  return images ? [...images] : [];
}

export function getProjectTriptych(
  repoName: string,
  customMap?: Record<string, string[]>
): readonly (string | null)[] {
  const images = getProjectImages(repoName, customMap);
  return [images[0] ?? null, images[1] ?? null, images[2] ?? null];
}

function getRepoSlug(repo: AllProjectsRepoEntry): string {
  if (repo.full_name) return repo.full_name;
  return `${GITHUB_USERNAME}/${repo.name}`;
}

function WireframeGlobe() {
  return (
    <svg
      className="all-projects__globe"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="1.25" />
      <ellipse cx="32" cy="32" rx="18" ry="28" stroke="currentColor" strokeWidth="1.15" />
      <ellipse cx="32" cy="32" rx="8.5" ry="28" stroke="currentColor" strokeWidth="1.15" />
      <line x1="32" y1="4" x2="32" y2="60" stroke="currentColor" strokeWidth="1.15" />
      <line x1="4" y1="32" x2="60" y2="32" stroke="currentColor" strokeWidth="1.15" />
      <path d="M7.5 19.5C15 22.5 23.2 24 32 24C40.8 24 49 22.5 56.5 19.5" stroke="currentColor" strokeWidth="1.15" />
      <path d="M7.5 44.5C15 41.5 23.2 40 32 40C40.8 40 49 41.5 56.5 44.5" stroke="currentColor" strokeWidth="1.15" />
    </svg>
  );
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
  const [customImagesMap, setCustomImagesMap] = useState<Record<string, string[]>>(
    () => getStoredContent().projectCustomImages || {}
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const syncImages = () => {
      setCustomImagesMap(getStoredContent().projectCustomImages || {});
    };
    window.addEventListener('portfolio_content_updated', syncImages);
    return () => window.removeEventListener('portfolio_content_updated', syncImages);
  }, []);
  const [lightboxDir, setLightboxDir] = useState<'next' | 'prev'>('next');
  const [lightboxDragX, setLightboxDragX] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const lightboxStartX = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveIndex(initialIndex);
      setSlideDir('next');
      setLightboxIndex(null);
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
  const slideTheme: 'light' | 'dark' = safeIndex % 2 === 0 ? 'light' : 'dark';
  const validImages = currentRepo
    ? getProjectImages(currentRepo.name, customImagesMap)
    : [];
  const imageCount = validImages.length;

  const handleNext = () => {
    if (total === 0) return;
    setLightboxIndex(null);
    setSlideDir('next');
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handlePrev = () => {
    if (total === 0) return;
    setLightboxIndex(null);
    setSlideDir('prev');
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  // Keyboard navigation (Escape, Left, Right)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex !== null) {
        if (e.key === 'Escape') {
          setLightboxIndex(null);
        } else if (e.key === 'ArrowRight' && imageCount > 1) {
          setLightboxDir('next');
          setLightboxIndex((prev) => (prev === null ? 0 : (prev + 1) % imageCount));
        } else if (e.key === 'ArrowLeft' && imageCount > 1) {
          setLightboxDir('prev');
          setLightboxIndex((prev) => (prev === null ? 0 : (prev - 1 + imageCount) % imageCount));
        }
        return;
      }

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
  }, [isOpen, total, onClose, lightboxIndex, imageCount]);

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

  const commitText =
    details?.contributions !== null && details?.contributions !== undefined
      ? `${details.contributions} COMMITS`
      : currentRepo.isContribution
        ? 'EXTERNAL CONTRIBUTION'
        : `@${GITHUB_USERNAME.toUpperCase()}`;

  const repoYear = new Date(currentRepo.updated_at).getFullYear() || new Date().getFullYear();

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lightboxIndex !== null) return;
    pointerStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lightboxIndex !== null || pointerStartX.current === null) return;
    const deltaX = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (Math.abs(deltaX) > 48) {
      if (deltaX < 0) handleNext();
      else handlePrev();
    }
  };

  const stepLightbox = (dir: 'next' | 'prev') => {
    if (imageCount <= 1) return;
    setLightboxDir(dir);
    setLightboxDragX(0);
    setLightboxIndex((prev) => {
      if (prev === null) return 0;
      return dir === 'next' ? (prev + 1) % imageCount : (prev - 1 + imageCount) % imageCount;
    });
  };

  const handleLightboxPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (imageCount <= 1) return;
    lightboxStartX.current = e.clientX;
    setLightboxDragX(0);
  };

  const handleLightboxPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (imageCount <= 1 || lightboxStartX.current === null) return;
    const dx = e.clientX - lightboxStartX.current;
    setLightboxDragX(Math.max(-90, Math.min(90, dx * 0.45)));
  };

  const handleLightboxPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (imageCount <= 1 || lightboxStartX.current === null || lightboxIndex === null) return;
    const deltaX = e.clientX - lightboxStartX.current;
    lightboxStartX.current = null;
    setLightboxDragX(0);
    if (Math.abs(deltaX) > 28) {
      stepLightbox(deltaX < 0 ? 'next' : 'prev');
    }
  };

  const indexLabel = String(safeIndex + 1).padStart(2, '0');
  const activeLightboxSrc =
    lightboxIndex !== null ? validImages[lightboxIndex] ?? null : null;

  const modalContent = (
    <>
      <div
        className="all-projects-overlay"
        data-slide-theme={slideTheme}
        role="dialog"
        aria-modal="true"
        aria-label="All GitHub Projects"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
      {/* Top Utility Bar */}
      <header className="all-projects__topbar">
        <span className="all-projects__esc-hint">
          <span className="all-projects__esc-desktop">ESC TO EXIT</span>
          <span className="all-projects__swipe-mobile">← SWIPE →</span>
        </span>

        <span className="all-projects__bracket-index">
          [ {indexLabel} / {String(total).padStart(2, '0')} ]
        </span>

        <button
          type="button"
          className="all-projects__close-btn"
          onClick={onClose}
          aria-label="Close all projects folder"
          title="Close (Esc)"
        >
          <X size={15} strokeWidth={2.3} />
          <span>Close</span>
        </button>
      </header>

      {/* Main Editorial Poster Body */}
      <main
        className={`all-projects__body all-projects__body--${slideDir}`}
        key={currentRepo.name}
      >
        {/* Prominent Original vs Contributed Badge */}
        <div className="all-projects__origin-row">
          <span
            className={`all-projects__origin-badge ${
              currentRepo.isContribution
                ? 'all-projects__origin-badge--contrib'
                : 'all-projects__origin-badge--original'
            }`}
          >
            {currentRepo.isContribution ? (
              <GitPullRequest size={13} strokeWidth={2.4} />
            ) : (
              <Code2 size={13} strokeWidth={2.4} />
            )}
            <span>
              {currentRepo.isContribution
                ? 'OPEN-SOURCE CONTRIBUTION'
                : 'ORIGINAL BUILD'}
            </span>
          </span>
        </div>

        {/* Centered Bold Display Title */}
        <h2 className="all-projects__title">
          {currentRepo.name.toUpperCase()}
        </h2>

        {/* Centered Uppercase Tagline */}
        <p className="all-projects__tagline">{commitText}</p>

        {/* Description & Year */}
        <div className="all-projects__poster-meta">
          <p className="all-projects__desc">
            {(
              currentRepo.description ||
              'Open-source repository engineered and maintained on GitHub.'
            ).toUpperCase()}
          </p>

          <span className="all-projects__poster-year">
            {repoYear}
          </span>
        </div>

        {/* Wireframe Globe Divider */}
        <div className="all-projects__globe-wrap">
          <WireframeGlobe />
        </div>

        {/* Stats, Languages & Action Buttons */}
        <div className="all-projects__controls-block">
          <div className="all-projects__meta-chips">
            <span className="all-projects__stat-chip">
              <Star size={12} />
              {currentRepo.stargazers_count} STARS
            </span>
            <span className="all-projects__stat-chip">
              <GitFork size={12} />
              {currentRepo.forks_count} FORKS
            </span>
            {languagesList.map((lang) => (
              <span key={lang} className="all-projects__lang-badge" title={lang}>
                <Icon icon={getLanguageIcon(lang)} width={14} height={14} />
                <span>{lang.toUpperCase()}</span>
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

        {/* Editorial Image Grid (only rendered when screenshots exist) */}
        {imageCount > 0 && (
          <section
            className="all-projects__gallery"
            aria-label={`${currentRepo.name} screenshots`}
          >
            <div className="all-projects__gallery-head">
              <span>VISUAL ARCHIVE</span>
              <span>
                {String(imageCount).padStart(2, '0')}{' '}
                {imageCount === 1 ? 'FRAME' : 'FRAMES'}
              </span>
            </div>

            <div
              className={`all-projects__gallery-grid ${
                imageCount === 1 ? 'all-projects__gallery-grid--single' : ''
              }`}
            >
              {validImages.map((imgSrc, idx) => (
                <figure
                  key={`${currentRepo.name}-grid-${idx}`}
                  className="all-projects__grid-card has-image"
                >
                  <button
                    type="button"
                    className="all-projects__grid-trigger"
                    onClick={() => setLightboxIndex(idx)}
                    aria-label={`View ${currentRepo.name} screenshot ${idx + 1}`}
                  >
                    <img
                      src={imgSrc}
                      alt={`${currentRepo.name} preview ${idx + 1}`}
                      className="all-projects__grid-img"
                      decoding="async"
                    />
                    <span className="all-projects__grid-zoom" aria-hidden="true">
                      <Expand size={13} />
                      <span>VIEW</span>
                    </span>
                  </button>
                  <figcaption className="all-projects__grid-caption">
                    <span>FIG. 0{idx + 1}</span>
                    <span>{currentRepo.name.toUpperCase()}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Large Side Arrow Controls on Desktop */}
      <button
        type="button"
        className="all-projects__side-arrow all-projects__side-arrow--left"
        onClick={handlePrev}
        aria-label="Previous project"
        title="Previous project"
      >
        <ArrowLeft size={22} strokeWidth={2} />
      </button>
      <button
        type="button"
        className="all-projects__side-arrow all-projects__side-arrow--right"
        onClick={handleNext}
        aria-label="Next project"
        title="Next project"
      >
        <ArrowRight size={22} strokeWidth={2} />
      </button>

      {/* Horizontal Project Pagination Dots */}
      {total > 1 && (
        <nav
          className="all-projects__dots-bar"
          aria-label="Projects pagination"
        >
          <div className="all-projects__dots" role="tablist">
            {repos.map((repo, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={repo.name}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`View ${repo.name} (${idx + 1} of ${total})`}
                  title={repo.name}
                  className={`all-projects__dot ${isActive ? 'is-active' : ''}`}
                  onClick={() => {
                    if (idx === safeIndex) return;
                    setSlideDir(idx > safeIndex ? 'next' : 'prev');
                    setActiveIndex(idx);
                  }}
                />
              );
            })}
          </div>
        </nav>
      )}

      {/* Bottom Source & Counter */}
      <footer className="all-projects__footer">
        <a
          href={currentRepo.html_url}
          target="_blank"
          rel="noopener noreferrer"
          className="all-projects__source"
        >
          SOURCE: GITHUB.COM/{getRepoSlug(currentRepo).toUpperCase()}{' '}
          <ArrowUpRight size={13} />
        </a>

        <span className="all-projects__nav-count">
          {indexLabel} / {String(total).padStart(2, '0')}
        </span>
      </footer>
    </div>

    {/* Fullscreen Image Lightbox */}
    {activeLightboxSrc && lightboxIndex !== null && (
      <div
        className="all-projects__lightbox"
        role="dialog"
        aria-modal="true"
        aria-label={`${currentRepo.name} image ${lightboxIndex + 1}`}
        onClick={() => setLightboxIndex(null)}
      >
        <div
          className="all-projects__lightbox-inner"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="all-projects__lightbox-bar">
            <span>
              {currentRepo.name.toUpperCase()} · FIG. 0{lightboxIndex + 1} /{' '}
              {String(imageCount).padStart(2, '0')}
            </span>
            <button
              type="button"
              className="all-projects__lightbox-close"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close image preview"
            >
              <X size={16} />
              <span>CLOSE</span>
            </button>
          </div>

          <div
            className="all-projects__lightbox-stage"
            onPointerDown={handleLightboxPointerDown}
            onPointerMove={handleLightboxPointerMove}
            onPointerUp={handleLightboxPointerUp}
            onPointerCancel={() => {
              lightboxStartX.current = null;
              setLightboxDragX(0);
            }}
          >
            {imageCount > 1 && (
              <button
                type="button"
                className="all-projects__lightbox-nav all-projects__lightbox-nav--prev"
                onClick={() => stepLightbox('prev')}
                aria-label="Previous image"
              >
                <ArrowLeft size={20} />
              </button>
            )}

            <img
              key={`${currentRepo.name}-lb-${lightboxIndex}`}
              src={activeLightboxSrc}
              alt={`${currentRepo.name} full preview ${lightboxIndex + 1}`}
              className={`all-projects__lightbox-img all-projects__lightbox-img--${lightboxDir}`}
              style={
                lightboxDragX !== 0
                  ? { transform: `translate3d(${lightboxDragX}px, 0, 0)`, transition: 'none' }
                  : undefined
              }
              draggable={false}
            />

            {imageCount > 1 && (
              <button
                type="button"
                className="all-projects__lightbox-nav all-projects__lightbox-nav--next"
                onClick={() => stepLightbox('next')}
                aria-label="Next image"
              >
                <ArrowRight size={20} />
              </button>
            )}
          </div>

          {imageCount > 1 && (
            <div className="all-projects__lightbox-dots" role="tablist" aria-label="Image frames">
              {validImages.map((_, frameIdx) => (
                <button
                  key={frameIdx}
                  type="button"
                  role="tab"
                  aria-selected={frameIdx === lightboxIndex}
                  aria-label={`View image ${frameIdx + 1}`}
                  className={`all-projects__lightbox-dot ${
                    frameIdx === lightboxIndex ? 'is-active' : ''
                  }`}
                  onClick={() => {
                    if (frameIdx === lightboxIndex) return;
                    setLightboxDir(frameIdx > lightboxIndex ? 'next' : 'prev');
                    setLightboxIndex(frameIdx);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    )}
    </>
  );

  if (typeof document === 'undefined') {
    return modalContent;
  }

  return createPortal(modalContent, document.body);
}
