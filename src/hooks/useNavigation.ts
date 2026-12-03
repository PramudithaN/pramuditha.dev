import { useState, useEffect, useRef, useCallback } from 'react';
import type { PageType } from '../types';

const REMINDER_ROUTES = new Set([
  '/reminder',
  '/release',
  '/reminder.afk',
  '/reminder.apk',
]);

const LOCALIZATION_ROUTES = new Set([
  '/localization',
  '/localization-check',
  '/localization.check',
  '/vscode-extension',
]);

function normalizeRoutePath(pathname: string): string {
  const trimmed = pathname.toLowerCase().replace(/\/+$/, '');
  return trimmed || '/';
}

function normalizeHashRoute(hash: string): string {
  const clean = hash.toLowerCase().replace(/^#\/?/, '');
  return clean ? `/${clean}` : '';
}

function resolvePageFromLocation(pathname: string, hash: string): PageType {
  const path = normalizeRoutePath(pathname);
  const hashRoute = normalizeHashRoute(hash);
  const target = hashRoute || path;

  if (target === '/' || target === '/index.html' || target === '/home') {
    return 'home';
  }
  if (target === '/logic') return 'logic';
  if (target === '/aesthetics') return 'aesthetics';
  if (target === '/about') return 'about';
  if (REMINDER_ROUTES.has(target)) return 'reminder';
  if (LOCALIZATION_ROUTES.has(target)) return 'localization';
  if (target === '/admin') return 'admin';
  if (target === '/playground' || target === '/fun') return 'playground';

  return 'not-found';
}

export function useNavigation() {
  const [page, setPage] = useState<PageType>(() =>
    typeof window !== 'undefined'
      ? resolvePageFromLocation(window.location.pathname, window.location.hash)
      : 'home'
  );
  const [prevPage, setPrevPage] = useState<PageType>('home');
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [transitionPhase, setTransitionPhase] = useState<'idle' | 'enter' | 'exit'>('idle');

  const section2Ref = useRef<HTMLDivElement>(null);
  const subpageRef = useRef<HTMLDivElement>(null);
  const transitionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const historyStackRef = useRef<PageType[]>([page]);
  const homeScrollTopRef = useRef<number>(0);
  const shouldRestoreHomeScrollRef = useRef<boolean>(false);

  const navigateTo = useCallback(
    (newPage: PageType, options?: { skipPush?: boolean; restoreHomeScroll?: boolean }) => {
      // If staying on same page: ignore popstate (e.g. closing a modal), otherwise smooth-scroll to top
      if (newPage === page) {
        if (options?.skipPush) {
          return;
        }
        if (newPage === 'home') {
          const scrollContainer = document.querySelector('.scroll-container');
          if (scrollContainer) scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          const subpage = document.querySelector('.subpage-container');
          if (subpage) subpage.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      // Preserve Home scroll position before leaving Home
      if (page === 'home') {
        const scrollContainer = document.querySelector<HTMLElement>('.scroll-container');
        if (scrollContainer) {
          homeScrollTopRef.current = scrollContainer.scrollTop;
        }
      }

      shouldRestoreHomeScrollRef.current = Boolean(
        newPage === 'home' && options?.restoreHomeScroll
      );

      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
      }

      // Step 1: Start Enter Animation (rectangles slide in to cover the page at original smooth speed)
      setIsTransitioning(true);
      setTransitionPhase('enter');

      // Step 2: Midpoint swap (at 450ms, rectangles fully cover screen)
      transitionTimeoutRef.current = setTimeout(() => {
        setPage((currentPage) => {
          setPrevPage(currentPage);
          if (options?.skipPush) {
            if (historyStackRef.current.length > 1) {
              historyStackRef.current.pop();
            }
          } else {
            historyStackRef.current.push(newPage);
          }
          return newPage;
        });

        if (!options?.skipPush) {
          const path = newPage === 'home' ? '/' : `/${newPage}`;
          window.history.pushState({ page: newPage }, '', path);
        }

        // Reset scroll position only when not restoring Home's saved scroll
        if (!shouldRestoreHomeScrollRef.current) {
          window.scrollTo(0, 0);
          document.documentElement.scrollTo(0, 0);
          document.body.scrollTo(0, 0);
          const scrollContainer = document.querySelector('.scroll-container');
          if (scrollContainer) scrollContainer.scrollTo(0, 0);
          const subContainer = document.querySelector('.subpage-container');
          if (subContainer) subContainer.scrollTo(0, 0);
        }

        // Step 3: Start Exit Animation (speedy and crisp exit)
        setTransitionPhase('exit');

        // Step 4: Complete transition (rapid 280ms exit)
        transitionTimeoutRef.current = setTimeout(() => {
          setIsTransitioning(false);
          setTransitionPhase('idle');
        }, 280);
      }, 450);
    },
    [page]
  );

  // Sync state with browser URLs & history popstates (Back/Forward buttons)
  useEffect(() => {
    const handlePopState = (event?: Event) => {
      const statePage = (
        event && 'state' in event ? (event as PopStateEvent).state?.page : undefined
      ) as PageType | undefined;
      const targetPage =
        statePage ||
        resolvePageFromLocation(window.location.pathname, window.location.hash);

      navigateTo(targetPage, { skipPush: true, restoreHomeScroll: true });
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
      }
    };
  }, [navigateTo]);

  // Restore Home scroll position on Back navigation, or scroll to top when entering a subpage
  useEffect(() => {
    if (page === 'home') {
      if (shouldRestoreHomeScrollRef.current) {
        shouldRestoreHomeScrollRef.current = false;
        const targetTop = homeScrollTopRef.current;
        window.requestAnimationFrame(() => {
          const scrollContainer = document.querySelector<HTMLElement>('.scroll-container');
          if (scrollContainer) {
            const prevBehavior = scrollContainer.style.scrollBehavior;
            scrollContainer.style.scrollBehavior = 'auto';
            scrollContainer.scrollTop = targetTop;
            scrollContainer.dispatchEvent(new Event('scroll'));
            scrollContainer.style.scrollBehavior = prevBehavior;
          }
        });
      }
      return;
    }

    if (
      page === 'logic' ||
      page === 'aesthetics' ||
      page === 'about' ||
      page === 'reminder' ||
      page === 'localization' ||
      page === 'playground' ||
      page === 'not-found'
    ) {
      window.scrollTo(0, 0);
      document.documentElement.scrollTo(0, 0);
      document.body.scrollTo(0, 0);
      if (subpageRef.current) {
        subpageRef.current.scrollTo(0, 0);
      } else {
        setTimeout(() => {
          const container = document.querySelector('.subpage-container');
          if (container) container.scrollTo(0, 0);
        }, 0);
      }
    }
  }, [page]);

  const goBack = useCallback(() => {
    if (historyStackRef.current.length > 1) {
      window.history.back();
    } else if (page !== 'home') {
      navigateTo('home', { restoreHomeScroll: true });
    }
  }, [navigateTo, page]);

  return {
    page,
    prevPage,
    isTransitioning,
    transitionPhase,
    navigateTo,
    goBack,
    section2Ref,
    subpageRef,
  };
}
