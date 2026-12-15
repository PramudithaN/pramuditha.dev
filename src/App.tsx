import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { Analytics } from '@vercel/analytics/react';
import {
  getStoredContent,
  type PortfolioContent,
  soundEngine,
  runInitialPreload,
  warmSecondaryAssets,
} from './services';
import { useTheme, useNavigation } from './hooks';
import HomeView from './components/views/HomeView';
import { PageTransitionOverlay, CommandPalette } from './components/common';
import ReactingGridLoader from './components/common/ReactingGridLoader';
import './index.css';

const AboutView = lazy(() => import('./components/views/AboutView'));
const LogicView = lazy(() => import('./components/views/LogicView'));
const AestheticsView = lazy(() => import('./components/views/AestheticsView'));
const ReminderReleaseView = lazy(() => import('./components/views/ReminderReleaseView'));
const LocalizationReleaseView = lazy(() => import('./components/views/LocalizationReleaseView'));
const AdminPanelView = lazy(() => import('./components/views/AdminPanelView'));
const PlaygroundView = lazy(() => import('./components/views/PlaygroundView'));
const NotFoundView = lazy(() => import('./components/views/NotFoundView'));

export default function App() {
  return <PortfolioApp />;
}

function PortfolioApp() {
  const { theme, toggleTheme } = useTheme();
  const {
    page,
    prevPage,
    navigateTo,
    goBack,
    isTransitioning,
    transitionPhase,
    section2Ref,
    subpageRef
  } = useNavigation();
  const [portfolioContent, setPortfolioContent] = useState<PortfolioContent>(getStoredContent);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [notFoundSearchQuery, setNotFoundSearchQuery] = useState<string>('');

  // Listen for storage updates across tabs/components
  useEffect(() => {
    const handleContentUpdate = () => {
      setPortfolioContent(getStoredContent());
    };
    window.addEventListener('portfolio_content_updated', handleContentUpdate);
    return () => window.removeEventListener('portfolio_content_updated', handleContentUpdate);
  }, []);

  const handleToggleMusic = useCallback(() => {
    soundEngine.toggleMusic();
  }, []);

  // Global keyboard shortcut: Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        soundEngine.playClickSound();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Buy Me a Coffee Widget
  useEffect(() => {
    const deduplicateBmcButtons = () => {
      const buttons = document.querySelectorAll('#bmc-wbtn');
      if (buttons.length > 1) {
        buttons.forEach((el, idx) => {
          if (idx > 0) el.remove();
        });
      }
    };

    deduplicateBmcButtons();

    const observer = new MutationObserver(() => {
      deduplicateBmcButtons();
    });
    observer.observe(document.body, { childList: true, subtree: true });

    const isTouchEnv = () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: none), (pointer: coarse)').matches;

    const handleDocClick = (e: MouseEvent) => {
      const btn = document.getElementById('bmc-wbtn');
      if (!btn) return;
      const target = e.target as Node | null;
      if (target && btn.contains(target)) {
        if (isTouchEnv() && !btn.classList.contains('is-bmc-revealed')) {
          e.preventDefault();
          e.stopPropagation();
          btn.classList.add('is-bmc-revealed');
        }
        return;
      }
      btn.classList.remove('is-bmc-revealed');
    };

    const handleHideOnScroll = () => {
      const btn = document.getElementById('bmc-wbtn');
      if (btn) btn.classList.remove('is-bmc-revealed');
    };

    document.addEventListener('click', handleDocClick, true);
    window.addEventListener('scroll', handleHideOnScroll, { passive: true, capture: true });

    // Only inject the external BMC script once across StrictMode / HMR mounts
    if (
      !document.getElementById('bmc-wbtn') &&
      !document.querySelector('script[data-name="BMC-Widget"]')
    ) {
      const script = document.createElement('script');
      script.setAttribute('data-name', 'BMC-Widget');
      script.setAttribute('data-cfasync', 'false');
      script.src = 'https://cdnjs.buymeacoffee.com/1.0.0/widget.prod.min.js';
      script.setAttribute('data-id', 'PramudithaN');
      script.setAttribute('data-description', 'Support me on Buy me a coffee!');
      script.setAttribute('data-message', '');
      script.setAttribute('data-color', '#c8ff00');
      script.setAttribute('data-position', 'Right');
      script.setAttribute('data-x_margin', '18');
      script.setAttribute('data-y_margin', '18');
      script.crossOrigin = 'anonymous';
      script.referrerPolicy = 'strict-origin-when-cross-origin';
      script.async = true;
      script.onload = function () {
        try {
          if (!document.getElementById('bmc-wbtn')) {
            const evt = document.createEvent('Event');
            evt.initEvent('DOMContentLoaded', false, false);
            window.dispatchEvent(evt);
          }
          deduplicateBmcButtons();
        } catch (err) {
          console.warn('BMC Widget init handled:', err);
        }
      };

      document.body.appendChild(script);
    }

    return () => {
      observer.disconnect();
      document.removeEventListener('click', handleDocClick, true);
      window.removeEventListener('scroll', handleHideOnScroll, true);
    };
  }, []);

  const [isBooting, setIsBooting] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void runInitialPreload().then(() => {
      if (cancelled) return;
      setIsBooting(false);
      warmSecondaryAssets();
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      {isBooting && <ReactingGridLoader size="lg" fullscreen />}
      {/* 3 Staggered Rectangles Page Transition Overlay */}
      <PageTransitionOverlay
        isTransitioning={isTransitioning}
        transitionPhase={transitionPhase}
        theme={theme}
      />

      {/* Global Command Palette (Cmd+K) */}
      {page !== 'admin' && (
        <CommandPalette
          isOpen={isCommandPaletteOpen}
          onClose={() => setIsCommandPaletteOpen(false)}
          onNavigate={navigateTo}
          onToggleTheme={toggleTheme}
          onToggleMusic={handleToggleMusic}
          theme={theme}
        />
      )}

      {/* Lazy-Loaded Route Subpages */}
      <Suspense fallback={<ReactingGridLoader size="lg" fullscreen />}>
        {/* Admin View */}
        {page === 'admin' && (
          <AdminPanelView onNavigateHome={goBack} />
        )}

        {/* About Me Subpage */}
        {page === 'about' && (
          <AboutView
            theme={theme}
            onToggleTheme={toggleTheme}
            onNavigate={navigateTo}
            onBack={goBack}
            prevPage={prevPage}
            portfolioContent={portfolioContent}
            subpageRef={subpageRef}
          />
        )}

        {/* Logic & Systems Subpage */}
        {page === 'logic' && (
          <LogicView
            theme={theme}
            onToggleTheme={toggleTheme}
            onNavigate={navigateTo}
            onBack={goBack}
            portfolioContent={portfolioContent}
            subpageRef={subpageRef}
          />
        )}

        {/* Aesthetics & Motion Subpage */}
        {page === 'aesthetics' && (
          <AestheticsView
            theme={theme}
            onToggleTheme={toggleTheme}
            onNavigate={navigateTo}
            onBack={goBack}
            portfolioContent={portfolioContent}
            subpageRef={subpageRef}
          />
        )}

        {/* Reminder.afk Product Release Subpage */}
        {page === 'reminder' && (
          <ReminderReleaseView
            theme={theme}
            onToggleTheme={toggleTheme}
            onNavigate={navigateTo}
            onBack={goBack}
            subpageRef={subpageRef}
          />
        )}

        {/* Localization Check VS Code Extension Subpage */}
        {page === 'localization' && (
          <LocalizationReleaseView
            theme={theme}
            onToggleTheme={toggleTheme}
            onNavigate={navigateTo}
            onBack={goBack}
            subpageRef={subpageRef}
          />
        )}

        {/* Interactive Fun Zone Subpage (for unmatched hero searches) */}
        {page === 'playground' && (
          <PlaygroundView
            theme={theme}
            onToggleTheme={toggleTheme}
            onNavigate={navigateTo}
            onBack={goBack}
            searchQuery={notFoundSearchQuery}
            subpageRef={subpageRef}
          />
        )}

        {/* 404 Not Found View */}
        {page === 'not-found' && (
          <NotFoundView onNavigate={navigateTo} />
        )}
      </Suspense>

      {/* Main Home Layout */}
      {page === 'home' && (
        <div className="scroll-container">
          <HomeView
            theme={theme}
            onToggleTheme={toggleTheme}
            onNavigate={navigateTo}
            section2Ref={section2Ref}
            portfolioContent={portfolioContent}
            onOpenSearch={() => setIsCommandPaletteOpen(true)}
            onNotFoundSearch={(query) => {
              setNotFoundSearchQuery(query);
              navigateTo('playground');
            }}
          />
          <Analytics />
        </div>
      )}
    </>
  );
}
