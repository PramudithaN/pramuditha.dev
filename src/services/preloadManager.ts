import { preloadGitHubRepos } from '../hooks/useGitHubRepos';

const CRITICAL_IMAGES: readonly string[] = [
  '/images/hero-silhouette.avif',
  '/images/logic/dev-wireframe.avif',
  '/images/logic/dev-silhouette.avif',
  '/images/logic/man-fades.avif',
  '/images/logic/mosaic-shadow.avif',
  '/images/about/pramuditha-f1.avif',
  '/images/projects/git-tulkun-1.avif',
  '/images/projects/git-tulkun-2.avif',
  '/images/projects/git-tulkun-3.avif',
  '/images/projects/bytesift-1.avif',
  '/images/projects/bytesift-2.avif',
  '/images/projects/bytesift-3.avif',
  '/images/projects/teqniqks-1.avif',
  '/images/projects/teqniqks-2.avif',
  '/images/projects/teqniqks-3.avif',
];

const SECONDARY_IMAGES: readonly string[] = [
  '/images/about/colombo-dark-map.avif',
  '/images/about/westminster-graduate-2026.avif',
  '/images/projects/filee-1.avif',
  '/images/projects/filee-2.avif',
  '/images/projects/filee-3.avif',
  '/images/projects/theme-changer-1.avif',
  '/images/projects/theme-changer-2.avif',
  '/images/projects/theme-changer-3.avif',
  '/images/projects/angel-paradise-1.avif',
  '/images/projects/angel-paradise-2.avif',
  '/images/projects/angel-paradise-3.avif',
  '/images/projects/batting-planner-1.avif',
  '/images/projects/batting-planner-2.avif',
  '/images/projects/batting-planner-3.avif',
  '/images/projects/digital-wedding-invitation-1.avif',
  '/images/projects/digital-wedding-invitation-2.avif',
  '/images/projects/digital-wedding-invitation-3.avif',
  '/images/projects/drag2place-1.avif',
  '/images/projects/pramuditha-cv-1.avif',
  '/images/projects/pramuditha-cv-2.avif',
  '/images/projects/pramuditha-cv-3.avif',
  '/images/projects/localization-check-1.avif',
  '/images/projects/reminder-afk-1.avif',
  '/images/projects/brain-tumor-detection-1.avif',
  '/images/projects/brain-tumor-detection-2.avif',
  '/images/projects/brain-tumor-detection-3.avif',
  '/images/projects/silence-remover-1.avif',
  '/images/projects/silence-remover-2.avif',
  '/images/projects/silence-remover-3.avif',
  '/images/projects/openissue-dev-1.avif',
  '/images/projects/openissue-dev-2.avif',
  '/images/projects/openissue-dev-3.avif',
  '/images/projects/essentials-1.avif',
  '/images/projects/petrocast-1.avif',
  '/images/projects/petrocast-2.avif',
  '/images/projects/petrocast-3.avif',
  '/images/projects/petrocast-backend-1.avif',
  '/images/projects/petrocast-backend-2.avif',
  '/images/projects/petrocast-backend-3.avif',
  '/images/projects/vapi-clone-frontend-1.avif',
  '/images/projects/vapi-clone-frontend-2.avif',
  '/images/projects/vapi-clone-frontend-3.avif',
  '/images/projects/fraudvista-frontend-1.avif',
  '/images/projects/fraudvista-frontend-2.avif',
  '/images/projects/fraudvista-frontend-3.avif',
  '/images/projects/ai-english-tutor-1.avif',
  '/images/projects/11labsm-1.avif',
  '/images/projects/11labsm-2.avif',
  '/images/projects/11labsm-3.avif',
  '/images/projects/adsync-1.avif',
  '/images/projects/adsync-2.avif',
  '/images/projects/adsync-3.avif',
  '/images/projects/hike-tracker-1.avif',
  '/images/projects/hike-tracker-2.avif',
  '/images/projects/hike-tracker-3.avif',
];

function preloadImage(src: string): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => undefined).finally(resolve);
      } else {
        resolve();
      }
    };
    img.onerror = () => resolve();
    img.src = src;
  });
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

/**
 * Preloads fonts, GitHub repositories, and critical home/featured images
 * during the initial boot loader, bounded by a safe max timeout so slow
 * networks never stall entry while live fetches finish in the background.
 */
export async function runInitialPreload(): Promise<void> {
  if (typeof window === 'undefined') return;

  const fontsReady =
    typeof document !== 'undefined' && 'fonts' in document
      ? document.fonts.ready.then(() => undefined).catch(() => undefined)
      : Promise.resolve();

  const criticalBatch = Promise.all([
    fontsReady,
    preloadGitHubRepos(),
    ...CRITICAL_IMAGES.map(preloadImage),
  ]);

  await Promise.all([
    waitMs(650),
    Promise.race([criticalBatch, waitMs(2400)]),
  ]);
}

let secondaryWarmed = false;

/**
 * Silently warms secondary project screenshots and lazy subpage route chunks
 * during browser idle time so navigation and modals open with zero waiting.
 */
export function warmSecondaryAssets(): void {
  if (typeof window === 'undefined' || secondaryWarmed) return;
  secondaryWarmed = true;

  const runWarmup = () => {
    SECONDARY_IMAGES.forEach((src) => {
      void preloadImage(src);
    });
    void import('../components/views/AboutView');
    void import('../components/views/LogicView');
    void import('../components/views/AestheticsView');
    void import('../components/views/PlaygroundView');
  };

  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(runWarmup, { timeout: 1500 });
  } else {
    globalThis.setTimeout(runWarmup, 250);
  }
}
