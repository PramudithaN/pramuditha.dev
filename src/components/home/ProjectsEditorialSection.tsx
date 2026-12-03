import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Star } from 'lucide-react';
import { useGitHubRepos } from '../../hooks/useGitHubRepos';
import type { GitHubRepo, PageType, ThemeMode } from '../../types';
import AllProjectsModal, { type AllProjectsRepoEntry } from './AllProjectsModal';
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
            {String(allRepos.length).padStart(2, '0')}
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

        {/* 3-Column Dark Folder Cards */}
        <div className="proj-dark__grid">
          {topRepos.map((repo, idx) => (
            <div
              key={repo.name}
              className={`proj-card-folder proj-card-folder--${idx + 1}`}
            >
              {/* Back Glow Pocket + Peeking Document Sheet */}
              <div className="proj-card-folder__back" aria-hidden="true">
                <div className="proj-card-folder__sheet" />
              </div>

              {/* Front Notched Folder Body */}
              <div
                role="button"
                tabIndex={0}
                className="proj-card-folder__front"
                onClick={() => openRepoByName(repo.name)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openRepoByName(repo.name);
                  }
                }}
                aria-label={`Inspect project ${repo.name}`}
              >
                <div className="proj-card-folder__top">
                  <div className="proj-card-folder__badges">
                    <span
                      className={`proj-card-folder__origin ${
                        repo.isContribution ? 'is-contrib' : 'is-owner'
                      }`}
                    >
                      {repo.isContribution ? 'Contribution' : 'My Project'}
                    </span>
                    <span className="proj-card-folder__stars" title={`${repo.stargazers_count} stars`}>
                      <Star size={11} />
                      <span>{repo.stargazers_count}</span>
                    </span>
                  </div>
                  <a
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="proj-card-folder__ext"
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`Open ${repo.name} on GitHub`}
                    title="Open on GitHub"
                  >
                    <ArrowUpRight size={14} />
                  </a>
                </div>

                <h3 className="proj-card-folder__title">{repo.name}</h3>
                <p className="proj-card-folder__desc">
                  {repo.description ||
                    'Production engineering project and modular system architecture.'}
                </p>

                <div className="proj-card-folder__langs">
                  <span className="proj-card-folder__lang">
                    {repo.language || 'TypeScript'}
                  </span>
                  {(repo.topics ?? [])
                    .filter((t) => t.toLowerCase() !== (repo.language || '').toLowerCase())
                    .slice(0, 2)
                    .map((topic) => (
                      <span key={topic} className="proj-card-folder__topic">
                        {topic}
                      </span>
                    ))}
                </div>
              </div>
            </div>
          ))}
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
