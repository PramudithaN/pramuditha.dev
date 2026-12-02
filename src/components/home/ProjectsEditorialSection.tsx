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

  return unique.sort(
    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  );
}

export default function ProjectsEditorialSection({
  theme,
}: ProjectsEditorialSectionProps) {
  const { featuredRepos, otherRepos, contributedRepos } = useGitHubRepos();
  const [isAllProjectsOpen, setIsAllProjectsOpen] = useState(false);

  const allRepos = useMemo(
    () => getAllUniqueRepos(featuredRepos, contributedRepos, otherRepos),
    [featuredRepos, contributedRepos, otherRepos]
  );

  const openFolder = () => setIsAllProjectsOpen(true);

  const topRepos = useMemo(() => allRepos.slice(0, 6), [allRepos]);

  return (
    <section
      id="projects"
      className="proj-folder-section"
      data-theme={theme}
      aria-label="Projects Archive"
    >
      <div className="proj-showcase__wrap">
        {/* Top Header with Full Original Frosted Folder Icon */}
        <header className="proj-showcase__top">
          <div className="proj-showcase__intro">
            <button
              type="button"
              className="proj-folder proj-folder--button"
              onClick={openFolder}
              aria-label="Open Projects folder"
              title="Open All Projects"
            >
              <div className="proj-folder__back" aria-hidden="true" />
              <div className="proj-folder__sheets" aria-hidden="true">
                <div className="proj-folder__sheet proj-folder__sheet--1">
                  <span className="proj-folder__line proj-folder__line--lg" />
                  <span className="proj-folder__line proj-folder__line--md" />
                  <span className="proj-folder__line proj-folder__line--lg" />
                </div>
                <div className="proj-folder__sheet proj-folder__sheet--2">
                  <span className="proj-folder__line proj-folder__line--md" />
                  <span className="proj-folder__line proj-folder__line--sm" />
                </div>
                <div className="proj-folder__sheet proj-folder__sheet--3">
                  <span className="proj-folder__line proj-folder__line--sm" />
                  <span className="proj-folder__line proj-folder__line--md" />
                </div>
              </div>
              <div className="proj-folder__front" aria-hidden="true">
                <span className="proj-folder__tab" />
              </div>
            </button>

            <div>
              <span className="proj-showcase__kicker">SELECTED WORKS</span>
              <h2 className="proj-showcase__heading">Featured Projects</h2>
              <p className="proj-showcase__sub">
                Enterprise banking systems, AI/ML forecasting engines, and
                open-source developer tools.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="proj-showcase__all-btn"
            onClick={openFolder}
          >
            <span>View All ({allRepos.length})</span>
            <ArrowRight size={14} />
          </button>
        </header>

        {/* Detailed 3-Column Featured Projects Grid */}
        <div className="proj-details-grid">
          {topRepos.map((repo) => (
            <article key={repo.name} className="proj-detail-card">
              <div className="proj-detail-card__top">
                <span className="proj-detail-card__lang">
                  {repo.language || 'TypeScript'}
                </span>
                {repo.stargazers_count > 0 && (
                  <span className="proj-detail-card__stars">
                    <Star size={11} /> {repo.stargazers_count}
                  </span>
                )}
              </div>

              <h3 className="proj-detail-card__title">{repo.name}</h3>
              <p className="proj-detail-card__desc">
                {repo.description ||
                  'Production engineering project and modular system architecture.'}
              </p>

              <div className="proj-detail-card__foot">
                <div className="proj-detail-card__topics">
                  {(repo.topics ?? []).slice(0, 3).map((topic) => (
                    <span key={topic}>{topic}</span>
                  ))}
                </div>
                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="proj-detail-card__link"
                  aria-label={`Open ${repo.name} on GitHub`}
                >
                  Repo <ArrowUpRight size={13} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>

      <AllProjectsModal
        isOpen={isAllProjectsOpen}
        repos={allRepos}
        initialIndex={0}
        onClose={() => setIsAllProjectsOpen(false)}
      />
    </section>
  );
}
