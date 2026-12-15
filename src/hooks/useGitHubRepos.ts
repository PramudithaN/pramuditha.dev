import { useState, useEffect } from 'react';
import type { GitHubRepo } from '../types';

const USERNAME = 'PramudithaN';
const FEATURED_NAMES = ['git-tulkun', 'bytesift', 'teqniqks', 'theme.changer', 'localization-check', 'reminder.afk', 'brain-tumor-detection', 'drag2place', '11labsM', 'petrocast-backend', 'digital-wedding-invitation'];
const CONTRIBUTED_REPOS = ['Teqniqks/teqniqks', 'KnifeLemon/Filee', 'arnabnandy7/openissue.dev', 'sameerasw/essentials'];

const FALLBACK_FEATURED: GitHubRepo[] = [
  {
    name: 'git-tulkun',
    html_url: 'https://github.com/PramudithaN/git-tulkun',
    homepage: 'https://pramudithan.github.io/git-tulkun/',
    description: 'Procedural pixel-art Tulkun whale generated from your GitHub contributions and language colors as a looping GIF for your profile README.',
    stargazers_count: 28,
    forks_count: 0,
    updated_at: '2026-11-28T12:00:00Z',
    language: 'Rust',
    topics: ['rust', 'pixel-art', 'github-actions'],
    license: { key: 'mit', name: 'MIT License' }
  },
  {
    name: 'bytesift',
    html_url: 'https://github.com/PramudithaN/bytesift',
    description: 'Offline one-click file organizer and duplicate isolator that sorts cluttered folders cleanly with instant undo.',
    stargazers_count: 3,
    forks_count: 0,
    updated_at: '2026-11-25T12:00:00Z',
    language: 'Python',
    topics: ['file-organizer', 'deduplication', 'offline', 'desktop-app'],
    license: { key: 'mit', name: 'MIT License' }
  },
  {
    name: 'theme.changer',
    html_url: 'https://github.com/PramudithaN/theme.changer',
    description: 'WebGL2 GPU-accelerated theme transition engine with procedural ink-bleed, watercolor, smoke, and ripple shaders.',
    stargazers_count: 1,
    forks_count: 0,
    updated_at: '2026-11-15T12:00:00Z',
    language: 'TypeScript',
    topics: ['webgl2', 'shaders', 'theme-transitions', 'typescript'],
    license: { key: 'mit', name: 'MIT License' }
  },
  {
    name: 'localization-check',
    html_url: 'https://github.com/PramudithaN/localization-check',
    description: 'A VS Code extension that flags hardcoded user-facing strings in changed JavaScript and TypeScript files using AST heuristics.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-09-10T12:00:00Z',
    language: 'JavaScript',
    topics: ['vscode-extension', 'localization', 'i18n', 'ast', 'linter'],
    license: { key: 'mit', name: 'MIT License' }
  },
  {
    name: 'reminder.afk',
    html_url: 'https://github.com/PramudithaN/reminder.afk',
    description: 'An interactive 3D desktop ergonomic break assistant built with Electron, React 19, and React Three Fiber to combat workstation eye strain and posture fatigue.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-09-03T18:00:00Z',
    language: 'TypeScript',
    topics: ['electron', 'react', 'threejs', 'r3f', 'typescript', 'desktop-app', 'ergonomics'],
    license: { key: 'mit', name: 'MIT License' }
  },
  {
    name: 'brain-tumor-detection',
    html_url: 'https://github.com/PramudithaN/brain-tumor-detection',
    homepage: 'https://brain-tumor-detection-umber.vercel.app',
    description: 'A FastAPI and React clinical portal that provides ML-generated brain MRI tumor predictions, featuring guest access and secure Supabase history storage.',
    stargazers_count: 1,
    forks_count: 0,
    updated_at: '2026-08-15T10:00:00Z',
    language: 'Python',
    topics: ['brain-tumor-detection', 'fastapi', 'medical-imaging', 'deep-learning'],
    license: { key: 'mit', name: 'MIT License' }
  },
  {
    name: 'drag2place',
    html_url: 'https://github.com/PramudithaN/drag2place',
    homepage: 'https://www.drag2place.site',
    description: 'Drag2Place is an open-source visual workspace, inspired by Milanote. Use its infinite freeform canvas to organize ideas, plan projects, track deadlines, and build moodboards.',
    stargazers_count: 2,
    forks_count: 0,
    updated_at: '2026-09-01T15:30:00Z',
    language: 'TypeScript',
    topics: ['canvas', 'moodboard', 'planning', 'infinite-canvas'],
    license: { key: 'mit', name: 'MIT License' }
  },
  {
    name: '11labsM',
    html_url: 'https://github.com/PramudithaN/11labsM',
    homepage: 'https://11labs-m.vercel.app',
    description: 'An automated localization and voice generation pipeline that translates English text into 17 languages and sequentially synthesizes high-quality audio using the ElevenLabs API.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-06-15T13:54:16Z',
    language: 'Python',
    topics: ['python', 'elevenlabs', 'automation', 'localization'],
    license: null
  },
  {
    name: 'petrocast-backend',
    html_url: 'https://github.com/PramudithaN/petrocast-backend',
    homepage: 'https://petrocast.vercel.app',
    description: 'Production-grade FastAPI backend for crude oil price forecasting using a decomposition-based hybrid model (ARIMA + GRU + XGBoost) with strictly lagged live news sentiment integration from news sources.',
    stargazers_count: 2,
    forks_count: 0,
    updated_at: '2026-07-25T17:09:02Z',
    language: 'Python',
    topics: ['fastapi', 'machine-learning', 'forecasting', 'arima', 'gru'],
    license: { key: 'mit', name: 'MIT License' }
  },
  {
    name: 'digital-wedding-invitation',
    html_url: 'https://github.com/PramudithaN/digital-wedding-invitation',
    homepage: 'https://digital-wedding-invitation-beige.vercel.app/invite/general',
    description: 'Interactive digital wedding invitation website built with React, Framer Motion, and Tailwind CSS.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-08-20T03:22:57Z',
    language: 'TypeScript',
    topics: ['react', 'framer-motion', 'tailwindcss', 'wedding'],
    license: { key: 'mit', name: 'MIT License' }
  }
];

const FALLBACK_OTHER: GitHubRepo[] = [
  {
    name: 'Vapi-Clone_FrontEnd',
    html_url: 'https://github.com/PramudithaN/Vapi-Clone_FrontEnd.git',
    homepage: 'https://vapi-v2-15165ac4b6e5.herokuapp.com/',
    description: 'Chatbot Management UI developed with Html and Css',
    stargazers_count: 2,
    forks_count: 0,
    updated_at: new Date().toISOString(),
    language: 'HTML',
    topics: ['Project']
  },
  {
    name: 'Battery-Notifier',
    html_url: 'https://github.com/PramudithaN/Battery-Notifier',
    description: 'Android app that monitors battery level and sends alerts at target percentage thresholds.',
    stargazers_count: 1,
    forks_count: 0,
    updated_at: new Date().toISOString(),
    language: 'Kotlin',
    topics: ['Android']
  },
  {
    name: 'batting-planner',
    html_url: 'https://github.com/PramudithaN/batting-planner',
    homepage: 'https://pramudithan.github.io/batting-planner/',
    description: 'Interactive cricket batting order and lineup planning web application.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-11-10T12:00:00Z',
    language: 'TypeScript',
    topics: ['cricket', 'planner', 'typescript']
  },
  {
    name: 'angel-paradise',
    html_url: 'https://github.com/PramudithaN/angel-paradise',
    homepage: 'https://angel-paradise.vercel.app/',
    description: 'Full-stack web application built with TypeScript, Vite, and Tailwind CSS.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-11-05T12:00:00Z',
    language: 'TypeScript',
    topics: ['typescript', 'vite', 'tailwindcss']
  },
  {
    name: 'generate-rules',
    html_url: 'https://github.com/PramudithaN/generate-rules',
    description: 'Zero-dependency Node.js CLI tool that inspects any codebase and generates tailored AGENTS.md and GEMINI.md guidelines.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-10-28T12:00:00Z',
    language: 'JavaScript',
    topics: ['cli', 'nodejs', 'ai-agents']
  },
  {
    name: 'silence-remover',
    html_url: 'https://github.com/PramudithaN/silence-remover',
    homepage: 'https://silence-remover-six.vercel.app/',
    description: 'Automated audio/video silence detection and removal web utility.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-10-20T12:00:00Z',
    language: 'TypeScript',
    topics: ['audio', 'video', 'web-app']
  },
  {
    name: 'petrocast-frontend',
    html_url: 'https://github.com/PramudithaN/petrocast-frontend',
    homepage: 'https://petrocast.vercel.app/',
    description: 'Interactive forecasting dashboard for Brent crude oil price predictions powered by Petrocast hybrid ML models.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-10-15T12:00:00Z',
    language: 'TypeScript',
    topics: ['react', 'forecasting', 'dashboard']
  },
  {
    name: 'FraudVista-Frontend',
    html_url: 'https://github.com/PramudithaN/FraudVista-Frontend',
    description: 'Final year project frontend application built with React, TypeScript, and Ant Design for real-time fraud detection.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-10-10T12:00:00Z',
    language: 'TypeScript',
    topics: ['react', 'typescript', 'antd', 'fraud-detection']
  },
  {
    name: 'pramuditha.cv',
    html_url: 'https://github.com/PramudithaN/pramuditha.cv',
    homepage: 'https://pramudithan.github.io/pramuditha.cv/',
    description: 'Interactive web curriculum vitae and printable resume showcase.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-10-05T12:00:00Z',
    language: 'TypeScript',
    topics: ['cv', 'resume', 'portfolio']
  },
  {
    name: 'adsync-shared',
    html_url: 'https://github.com/PramudithaN/adsync-shared',
    homepage: 'https://ad-synclk.vercel.app/',
    description: 'Shared synchronization modules and utilities for the AdSync platform.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-09-28T12:00:00Z',
    language: 'TypeScript',
    topics: ['typescript', 'adsync']
  },
  {
    name: 'lowLevel-gemini.clone',
    html_url: 'https://github.com/PramudithaN/lowLevel-gemini.clone',
    homepage: 'https://ai-english-tutor-nine.vercel.app/',
    description: 'Low-level Gemini AI conversational tutor and real-time language assistant.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-09-20T12:00:00Z',
    language: 'TypeScript',
    topics: ['gemini', 'ai', 'typescript']
  },
  {
    name: 'petrocast-core',
    html_url: 'https://github.com/PramudithaN/petrocast-core',
    homepage: 'https://petrocast.vercel.app/',
    description: 'Core hybrid forecasting engine combining VMD signal decomposition, ARIMA, GRU, XGBoost, and FinBERT sentiment.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-09-15T12:00:00Z',
    language: 'Python',
    topics: ['machine-learning', 'vmd', 'arima', 'gru', 'xgboost']
  },
  {
    name: 'hike-tracker',
    html_url: 'https://github.com/PramudithaN/hike-tracker',
    description: 'Trail navigation, elevation telemetry, and GPS route tracking application for hikers.',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: '2026-09-12T12:00:00Z',
    language: 'TypeScript',
    topics: ['hiking', 'gps', 'maps', 'tracker']
  }
];

const FALLBACK_CONTRIBUTED: GitHubRepo[] = [
  {
    name: 'teqniqks',
    full_name: 'Teqniqks/teqniqks',
    html_url: 'https://github.com/Teqniqks/teqniqks',
    homepage: 'https://teqniqks.com',
    description: 'Teqniqks | An independent craft and engineering dwelling',
    stargazers_count: 3,
    forks_count: 0,
    updated_at: '2026-11-27T23:19:25Z',
    language: 'Astro',
    topics: ['portfolio', 'studio'],
    license: { key: 'mit', name: 'MIT License' }
  },
  {
    name: 'Filee',
    full_name: 'KnifeLemon/Filee',
    html_url: 'https://github.com/KnifeLemon/Filee',
    homepage: 'https://filee.sh',
    description: 'Free, open-source file converter. Convert 300+ formats offline by drag & drop — images, PDF, Word, Excel, PowerPoint, HWP/HWPX, video, audio, e-books and archives. No upload, no Office needed..',
    stargazers_count: 36271,
    forks_count: 2052,
    updated_at: '2026-12-15T02:07:54Z',
    language: 'C#',
    topics: ['file-converter', 'offline', 'open-source'],
    license: { key: 'mit', name: 'MIT License' }
  },
  {
    name: 'openissue.dev',
    full_name: 'arnabnandy7/openissue.dev',
    html_url: 'https://github.com/arnabnandy7/openissue.dev',
    homepage: 'https://openissue-dev.vercel.app',
    description: 'An open source issue tracker',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: new Date().toISOString(),
    language: 'TypeScript',
    topics: ['issue-tracker', 'open-source']
  },
  {
    name: 'essentials',
    full_name: 'sameerasw/essentials',
    html_url: 'https://github.com/sameerasw/essentials',
    homepage: 'https://sameerasw.com/essentials',
    description: 'Essentials utilities',
    stargazers_count: 0,
    forks_count: 0,
    updated_at: new Date().toISOString(),
    language: 'TypeScript',
    topics: []
  }
];

const EXCLUDED_NAMES = [
  'is-a-dev-register',
  'jarvis',
  'skills-introduction-to-repository-management',
  'skills-introduction-to-secret-scanning',
  'skills-secure-repository-supply-chain',
  'PramudithaN',
  'my-to-do-app',
  'Celestial-Routes-Figma',
  'Wavewatchers-Figma',
  'pramuditha.dev',
  'java-threadworks',
  'puzzle-pathfinder',
  'Vapi-Clone_React_Ts',
  'CW_WEB'
];

export interface GitHubReposSnapshot {
  featuredRepos: GitHubRepo[];
  otherRepos: GitHubRepo[];
  contributedRepos: GitHubRepo[];
  loadingRepos: boolean;
  reposError: boolean;
}

const REPO_CACHE_KEY = 'pramuditha_github_repos_v1';
const REPO_CACHE_TTL_MS = 1000 * 60 * 10; // 10 minutes before silent live refresh

interface StoredRepoCache {
  timestamp: number;
  featuredRepos: GitHubRepo[];
  otherRepos: GitHubRepo[];
  contributedRepos: GitHubRepo[];
}

function readStoredRepoCache(): StoredRepoCache | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(REPO_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredRepoCache;
    if (
      Array.isArray(parsed.featuredRepos) &&
      Array.isArray(parsed.otherRepos) &&
      Array.isArray(parsed.contributedRepos)
    ) {
      return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function writeStoredRepoCache(
  featuredRepos: GitHubRepo[],
  otherRepos: GitHubRepo[],
  contributedRepos: GitHubRepo[]
): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: StoredRepoCache = {
      timestamp: Date.now(),
      featuredRepos,
      otherRepos,
      contributedRepos,
    };
    window.localStorage.setItem(REPO_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota/storage errors
  }
}

const initialCached = readStoredRepoCache();

let repoSnapshot: GitHubReposSnapshot = initialCached
  ? {
      featuredRepos: initialCached.featuredRepos,
      otherRepos: initialCached.otherRepos,
      contributedRepos: initialCached.contributedRepos,
      loadingRepos: false,
      reposError: false,
    }
  : {
      featuredRepos: FALLBACK_FEATURED,
      otherRepos: FALLBACK_OTHER,
      contributedRepos: FALLBACK_CONTRIBUTED,
      loadingRepos: true,
      reposError: false,
    };

let inFlightFetch: Promise<void> | null = null;
let lastFetchedAt = initialCached?.timestamp ?? 0;
const repoListeners = new Set<() => void>();

function notifyRepoListeners(): void {
  repoListeners.forEach((listener) => listener());
}

/**
 * Fetches latest GitHub repositories into the shared singleton store.
 * Returns immediately if fresh data is already cached, or triggers a silent
 * live background refresh when stale.
 */
export function preloadGitHubRepos(force = false): Promise<void> {
  const isFresh =
    !force && lastFetchedAt > 0 && Date.now() - lastFetchedAt < REPO_CACHE_TTL_MS;
  if (isFresh) {
    return Promise.resolve();
  }
  if (inFlightFetch) {
    return inFlightFetch;
  }

  inFlightFetch = (async () => {
    try {
      const [res, ...contributedRes] = await Promise.all([
        fetch(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated`, {
          headers: { Accept: 'application/vnd.github.mercy-preview+json' },
          signal: AbortSignal.timeout(8000),
        }),
        ...CONTRIBUTED_REPOS.map((repo) =>
          fetch(`https://api.github.com/repos/${repo}`, {
            headers: { Accept: 'application/vnd.github.mercy-preview+json' },
            signal: AbortSignal.timeout(8000),
          })
        ),
      ]);

      if (!res.ok) {
        throw new Error('API request failed');
      }

      const rawRepos = await res.json();
      if (!Array.isArray(rawRepos)) {
        throw new Error('API response is not an array');
      }

      const filteredRaw: GitHubRepo[] = rawRepos.filter(
        (r) => !EXCLUDED_NAMES.includes(r.name) && !r.fork
      );
      const featured = filteredRaw.filter((r) => FEATURED_NAMES.includes(r.name));

      const featuredWithFallbacks = [...featured];
      FEATURED_NAMES.forEach((name) => {
        if (!featuredWithFallbacks.some((f) => f.name === name)) {
          const fb = FALLBACK_FEATURED.find((f) => f.name === name);
          if (fb) featuredWithFallbacks.push(fb);
        }
      });

      featuredWithFallbacks.sort(
        (a, b) => FEATURED_NAMES.indexOf(a.name) - FEATURED_NAMES.indexOf(b.name)
      );

      const other = filteredRaw.filter((r) => !FEATURED_NAMES.includes(r.name));

      const contributed: GitHubRepo[] = [];
      for (let i = 0; i < CONTRIBUTED_REPOS.length; i++) {
        const slug = CONTRIBUTED_REPOS[i];
        const cr = contributedRes[i];
        if (cr && cr.ok) {
          const data = (await cr.json()) as GitHubRepo;
          contributed.push(data);
        } else {
          const fb = FALLBACK_CONTRIBUTED.find(
            (f) => f.full_name?.toLowerCase() === slug.toLowerCase()
          );
          if (fb) contributed.push(fb);
        }
      }

      const finalContributed =
        contributed.length > 0 ? contributed : FALLBACK_CONTRIBUTED;

      lastFetchedAt = Date.now();
      repoSnapshot = {
        featuredRepos: featuredWithFallbacks,
        otherRepos: other,
        contributedRepos: finalContributed,
        loadingRepos: false,
        reposError: false,
      };
      writeStoredRepoCache(featuredWithFallbacks, other, finalContributed);
    } catch {
      repoSnapshot = {
        featuredRepos:
          repoSnapshot.featuredRepos.length > 0
            ? repoSnapshot.featuredRepos
            : FALLBACK_FEATURED,
        otherRepos:
          repoSnapshot.otherRepos.length > 0
            ? repoSnapshot.otherRepos
            : FALLBACK_OTHER,
        contributedRepos:
          repoSnapshot.contributedRepos.length > 0
            ? repoSnapshot.contributedRepos
            : FALLBACK_CONTRIBUTED,
        loadingRepos: false,
        reposError: true,
      };
    } finally {
      inFlightFetch = null;
      notifyRepoListeners();
    }
  })();

  return inFlightFetch;
}

export function useGitHubRepos() {
  const [snapshot, setSnapshot] = useState<GitHubReposSnapshot>(repoSnapshot);
  const [otherReposExpanded, setOtherReposExpanded] = useState(false);

  useEffect(() => {
    const sync = () => setSnapshot(repoSnapshot);
    repoListeners.add(sync);
    void preloadGitHubRepos();
    return () => {
      repoListeners.delete(sync);
    };
  }, []);

  const displayedOtherRepos = otherReposExpanded
    ? snapshot.otherRepos
    : snapshot.otherRepos.slice(0, 6);

  const toggleOtherReposExpanded = () => {
    setOtherReposExpanded((prev) => !prev);
  };

  return {
    featuredRepos: snapshot.featuredRepos,
    otherRepos: snapshot.otherRepos,
    contributedRepos: snapshot.contributedRepos,
    displayedOtherRepos,
    loadingRepos: snapshot.loadingRepos,
    reposError: snapshot.reposError,
    otherReposExpanded,
    toggleOtherReposExpanded,
  };
}
