import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Star } from 'lucide-react';
import { useGitHubRepos } from '../../hooks/useGitHubRepos';
import { getStoredContent } from '../../services/contentStore';
import type { GitHubRepo, PageType, ThemeMode } from '../../types';
import AllProjectsModal, {
  getProjectTriptych,
  type AllProjectsRepoEntry,
} from './AllProjectsModal';
import './projects-editorial.css';

export interface ProjectsEditorialSectionProps {
  theme: ThemeMode;
  onNavigate?: (page: PageType) => void;
}

const PINNED_FEATURED_ORDER = ['git-tulkun', 'bytesift', 'teqniqks'];

function getAllUniqueRepos(
  featured: GitHubRepo[],
  contributed: GitHubRepo[],
  other: GitHubRepo[]
): AllProjectsRepoEntry[] {
  const contributedNames = new Set(contributed.map((c) => c.name));
  const seen = new Set<string>();
  const unique: AllProjectsRepoEntry[] = [];

  for (const repo of [...featured, ...contributed, ...other]) {
    if (!seen.has(repo.name)) {
      seen.add(repo.name);
      const isContribution =
        contributedNames.has(repo.name) ||
        Boolean(repo.fork) ||
        (Boolean(repo.full_name) && !repo.full_name?.startsWith('PramudithaN/'));
      unique.push({ ...repo, isContribution });
    }
  }

  return unique.sort((a, b) => {
    const aPin = PINNED_FEATURED_ORDER.findIndex(
      (n) => n.toLowerCase() === a.name.toLowerCase()
    );
    const bPin = PINNED_FEATURED_ORDER.findIndex(
      (n) => n.toLowerCase() === b.name.toLowerCase()
    );
    if (aPin !== -1 && bPin !== -1) return aPin - bPin;
    if (aPin !== -1) return -1;
    if (bPin !== -1) return 1;
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
  });
}

export default function ProjectsEditorialSection({
  theme,
}: ProjectsEditorialSectionProps) {
  const { featuredRepos, otherRepos, contributedRepos } = useGitHubRepos();
  const [isAllProjectsOpen, setIsAllProjectsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [customImagesMap, setCustomImagesMap] = useState<Record<string, string[]>>(
    () => getStoredContent().projectCustomImages || {}
  );

  useEffect(() => {
    const syncImages = () => {
      setCustomImagesMap(getStoredContent().projectCustomImages || {});
    };
    window.addEventListener('portfolio_content_updated', syncImages);
    return () => window.removeEventListener('portfolio_content_updated', syncImages);
  }, []);

  const allRepos = useMemo(
    () => getAllUniqueRepos(featuredRepos, contributedRepos, otherRepos),
    [featuredRepos, contributedRepos, otherRepos]
  );

  const topRepos = useMemo(() => allRepos.slice(0, 3), [allRepos]);

  const openAt = (idx: number) => {
    setSelectedIndex(idx);
    setIsAllProjectsOpen(true);
  };

  const openRepoByName = (name: string) => {
    const idx = allRepos.findIndex(
      (r) => r.name.toLowerCase() === name.toLowerCase()
    );
    openAt(idx >= 0 ? idx : 0);
  };

  return (
    <section
      id="projects"
      className="proj-folder-section"
      data-theme={theme}
      aria-label="Featured Projects"
    >
      <div className="proj-dark__wrap">
        {/* Top Meta Bar */}
        <div className="proj-dark__meta">
          <span className="proj-dark__dot" aria-hidden="true" />
          <span className="proj-dark__count">
            {String(allRepos.length).padStart(2, '0')} REPOS
          </span>
        </div>

        {/* 2-Column Editorial Header */}
        <header className="proj-dark__header">
          <h2 className="proj-dark__title">
            Featured
            <br />
            Projects
          </h2>

          <div className="proj-dark__aside">
            <p className="proj-dark__desc">
              Selected enterprise FinTech platforms, AI/ML forecasting engines,
              and developer tools synced live from GitHub.
            </p>
            <button
              type="button"
              className="proj-dark__all-btn"
              onClick={() => openAt(0)}
            >
              <span>View All ({allRepos.length})</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </header>

        {/* 3-Column Slanted Folder Cards with Fanned Hover Previews */}
        <div className="proj-dark__grid">
          {topRepos.map((repo, idx) => {
            const triptych = getProjectTriptych(repo.name, customImagesMap);
            const primaryImg = triptych[0];
            const leftImg = triptych[1] ?? primaryImg;
            const rightImg = triptych[2] ?? primaryImg;
            const cardNum = String(idx + 1).padStart(2, '0');

            return (
              <article
                key={repo.name}
                className={`proj-memo-card proj-memo-card--${idx + 1}`}
              >
                <div
                  role="button"
                  tabIndex={0}
                  className="proj-memo-card__trigger"
                  onClick={() => openRepoByName(repo.name)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openRepoByName(repo.name);
                    }
                  }}
                  aria-label={`Inspect project ${repo.name}`}
                >
                  {/* Back Folder Shell + Ambient Theme Glow + Top Preview */}
                  <div className="proj-memo-card__back" aria-hidden="true">
                    {primaryImg && (
                      <img
                        src={primaryImg}
                        alt=""
                        className="proj-memo-card__back-img"
                        loading="lazy"
                      />
                    )}
                    <div className="proj-memo-card__back-scrim" />
                    <span className="proj-memo-card__back-tag">
                      {repo.isContribution ? 'Contribution' : 'Featured Build'}
                    </span>
                  </div>

                  {/* Fanned 3-Card Triptych (Reveals Outward on Hover) */}
                  <div className="proj-memo-card__fan" aria-hidden="true">
                    <div className="proj-memo-card__shot proj-memo-card__shot--left">
                      {leftImg && <img src={leftImg} alt="" loading="lazy" />}
                    </div>
                    <div className="proj-memo-card__shot proj-memo-card__shot--center">
                      {primaryImg && <img src={primaryImg} alt="" loading="lazy" />}
                    </div>
                    <div className="proj-memo-card__shot proj-memo-card__shot--right">
                      {rightImg && <img src={rightImg} alt="" loading="lazy" />}
                    </div>
                  </div>

                  {/* Front Slanted Folder Pocket */}
                  <div className="proj-memo-card__pocket">
                    <svg
                      className="proj-memo-card__pocket-svg"
                      viewBox="0 0 360 190"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M0 18 Q0 0 18 0 L122 0 Q138 0 148 12 L166 30 Q174 38 188 38 L342 38 Q360 38 360 56 L360 172 Q360 190 342 190 L18 190 Q0 190 0 172 Z"
                        className="proj-memo-card__pocket-fill"
                      />
                    </svg>

                    <div className="proj-memo-card__pocket-content">
                      <div className="proj-memo-card__head">
                        <h3 className="proj-memo-card__name">{repo.name}</h3>
                        <p className="proj-memo-card__tagline">
                          {repo.description ||
                            'Production-grade software engineering project.'}
                        </p>
                      </div>

                      <div className="proj-memo-card__foot">
                        <div className="proj-memo-card__metric">
                          <span className="proj-memo-card__num">{cardNum}</span>
                          <span className="proj-memo-card__lang">
                            {repo.language || 'Code'}
                          </span>
                        </div>

                        <div className="proj-memo-card__actions">
                          <span
                            className="proj-memo-card__stars"
                            title={`${repo.stargazers_count} stars`}
                          >
                            <Star size={11} />
                            <span>{repo.stargazers_count}</span>
                          </span>
                          <a
                            href={repo.html_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="proj-memo-card__ext"
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`Open ${repo.name} on GitHub`}
                            title="Open on GitHub"
                          >
                            <ArrowUpRight size={14} />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <AllProjectsModal
        isOpen={isAllProjectsOpen}
        repos={allRepos}
        initialIndex={selectedIndex}
        onClose={() => setIsAllProjectsOpen(false)}
      />
    </section>
  );
}
