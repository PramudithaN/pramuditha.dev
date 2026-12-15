import { useEffect, type RefObject } from 'react';
import { motion } from 'motion/react';
import Lenis from 'lenis';
import type { PageType, PortfolioContent, ThemeMode } from '../../types';
import HeroSection from '../home/HeroSection';
import HeroCubeTransition from '../home/HeroCubeTransition';
import HomeSectionNav from '../home/HomeSectionNav';
import StorySection from '../home/StorySection';
import DeveloperTimelineSection from '../home/DeveloperTimelineSection';
import ProjectsEditorialSection from '../home/ProjectsEditorialSection';
import GraphicTimelineSection from '../home/GraphicTimelineSection';
import AestheticsCollageSection from '../home/AestheticsCollageSection';
import FilmstripSection from '../home/FilmstripSection';
import SpotlightSection from '../home/SpotlightSection';
import TestimonialsEditorialSection from '../home/TestimonialsEditorialSection';
import BrandStatementSection from '../home/BrandStatementSection';
import SignatureFooterSection from '../home/SignatureFooterSection';

interface HomeViewProps {
  theme: ThemeMode;
  onToggleTheme?: (event?: React.MouseEvent<HTMLElement> | MouseEvent | { clientX?: number; clientY?: number }) => void;
  onNavigate: (page: PageType) => void;
  section2Ref?: RefObject<HTMLElement | null>;
  portfolioContent?: PortfolioContent;
  onOpenSearch?: () => void;
  onNotFoundSearch?: (query: string) => void;
}

export default function HomeView({
  theme,
  onNavigate,
  portfolioContent,
  onNotFoundSearch,
}: HomeViewProps) {
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const scrollContainer = document.querySelector<HTMLElement>('.scroll-container');
    const contentEl = scrollContainer?.querySelector<HTMLElement>('.portfolio-revamp');
    if (!scrollContainer || !contentEl) return;

    scrollContainer.classList.add('home-morph-active');

    const lenis = new Lenis({
      wrapper: scrollContainer,
      content: contentEl,
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.1,
    });

    let rafId = 0;
    let snapTimer: number | undefined;
    let cooldownTimer: number | undefined;
    let isAutoSnapping = false;
    let isHeroTransitioning = false;
    let heroCooldown = false;
    let touchStartY = 0;
    let touchStartX = 0;
    let touchStepped = false;

    const getHeroTransitionTarget = (): number => {
      const runway = contentEl.querySelector<HTMLElement>('.hero-cube-runway');
      const vh = scrollContainer.clientHeight || window.innerHeight || 1;
      if (!runway) return vh;
      const containerTop = scrollContainer.getBoundingClientRect().top;
      const runwayTop = runway.getBoundingClientRect().top - containerTop + scrollContainer.scrollTop;
      return Math.max(0, Math.round(runwayTop + Math.max(0, runway.offsetHeight - vh)));
    };

    const startHeroTransition = (targetTop: number) => {
      if (isHeroTransitioning) return;
      if (snapTimer !== undefined) {
        window.clearTimeout(snapTimer);
        snapTimer = undefined;
      }
      if (cooldownTimer !== undefined) {
        window.clearTimeout(cooldownTimer);
        cooldownTimer = undefined;
      }

      isHeroTransitioning = true;
      isAutoSnapping = true;
      heroCooldown = true;

      lenis.scrollTo(targetTop, {
        lock: true,
        duration: 1.2,
        easing: (t) => 1 - Math.pow(1 - t, 3.5),
        onComplete: () => {
          isHeroTransitioning = false;
          isAutoSnapping = false;
          cooldownTimer = window.setTimeout(() => {
            heroCooldown = false;
            cooldownTimer = undefined;
          }, 320);
        },
      });
    };

    const getSnapTargets = (): number[] => {
      const containerTop = scrollContainer.getBoundingClientRect().top;
      const currentScroll = scrollContainer.scrollTop;
      const targets: number[] = [0, getHeroTransitionTarget()];

      const sections = contentEl.querySelectorAll<HTMLElement>(
        ':scope > section, :scope > footer'
      );
      sections.forEach((sec) => {
        const top = sec.getBoundingClientRect().top - containerTop + currentScroll;
        targets.push(Math.max(0, Math.round(top)));
      });

      return targets;
    };

    const scheduleMagneticSnap = () => {
      if (snapTimer !== undefined) {
        window.clearTimeout(snapTimer);
      }
      if (isAutoSnapping || isHeroTransitioning) return;

      snapTimer = window.setTimeout(() => {
        if (isHeroTransitioning) return;
        if (Math.abs(lenis.velocity) > 0.35) {
          scheduleMagneticSnap();
          return;
        }

        const current = scrollContainer.scrollTop;
        const viewportH = scrollContainer.clientHeight || window.innerHeight || 1;
        const targets = getSnapTargets();

        let nearest = current;
        let minDist = Infinity;
        for (const target of targets) {
          const dist = Math.abs(target - current);
          if (dist < minDist) {
            minDist = dist;
            nearest = target;
          }
        }

        if (minDist > 8 && minDist < viewportH * 0.26) {
          isAutoSnapping = true;
          lenis.scrollTo(nearest, {
            duration: 0.85,
            easing: (t) => 1 - Math.pow(1 - t, 4),
            onComplete: () => {
              isAutoSnapping = false;
            },
          });
        }
      }, 150);
    };

    const canBottomFaceScrollUp = (): boolean => {
      const bottomFace = contentEl.querySelector<HTMLElement>('.hero-cube-face--bottom');
      return Boolean(bottomFace && bottomFace.scrollTop > 2);
    };

    const handleDirectionInput = (deltaY: number, event: Event): boolean => {
      if (isHeroTransitioning || heroCooldown) {
        event.preventDefault();
        event.stopPropagation();
        return true;
      }

      const current = scrollContainer.scrollTop;
      const secondTop = getHeroTransitionTarget();
      if (secondTop <= 0) return false;

      // Settled on 2nd section (Developer Journey): each scroll steps through roles
      // from earliest -> latest before releasing to the next section (or back to Hero).
      if (Math.abs(current - secondTop) <= 28) {
        if (deltaY < 0 && canBottomFaceScrollUp()) {
          return false;
        }
        const stepEvent = new CustomEvent<{ direction: 1 | -1; handled: boolean }>(
          'dev-journey:step',
          { detail: { direction: deltaY > 0 ? 1 : -1, handled: false } }
        );
        window.dispatchEvent(stepEvent);
        if (stepEvent.detail.handled) {
          if (Math.abs(current - secondTop) > 2) {
            lenis.scrollTo(secondTop, { immediate: true });
          }
          if (event.cancelable) event.preventDefault();
          event.stopPropagation();
          return true;
        }
      }

      // Scrolling down from Hero or mid-transition -> smoothly settle on 2nd section
      if (deltaY > 0 && current < secondTop - 2) {
        if (event.cancelable) event.preventDefault();
        event.stopPropagation();
        startHeroTransition(secondTop);
        return true;
      }

      // Scrolling up from 2nd section or mid-transition -> smoothly return to Hero
      if (deltaY < 0 && current > 2 && current <= secondTop + 28) {
        if (current >= secondTop - 28 && canBottomFaceScrollUp()) {
          return false;
        }
        if (event.cancelable) event.preventDefault();
        event.stopPropagation();
        startHeroTransition(0);
        return true;
      }

      return false;
    };

    const onWheelCapture = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 1) return;
      handleDirectionInput(e.deltaY, e);
    };

    const onTouchStartCapture = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      touchStartY = e.touches[0].clientY;
      touchStartX = e.touches[0].clientX;
      touchStepped = false;
    };

    const onTouchMoveCapture = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      if (isHeroTransitioning || heroCooldown) {
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
        return;
      }

      const dy = touchStartY - e.touches[0].clientY;
      const dx = touchStartX - e.touches[0].clientX;
      if (Math.abs(dy) < Math.abs(dx)) {
        return;
      }

      const current = scrollContainer.scrollTop;
      const secondTop = getHeroTransitionTarget();
      const nearSecondSection = secondTop > 0 && Math.abs(current - secondTop) <= 28;
      const inHeroDown = secondTop > 0 && current < secondTop - 2 && dy > 0;

      // Prevent mobile browser from starting a native scroll before the swipe threshold is reached
      if (Math.abs(dy) < 22) {
        if ((nearSecondSection || inHeroDown) && e.cancelable) {
          e.preventDefault();
        }
        return;
      }

      if (touchStepped) {
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
        return;
      }

      if (handleDirectionInput(dy, e)) {
        touchStepped = true;
      }
    };

    const onTouchEndCapture = () => {
      touchStepped = false;
    };

    scrollContainer.addEventListener('wheel', onWheelCapture, { passive: false, capture: true });
    scrollContainer.addEventListener('touchstart', onTouchStartCapture, { passive: true, capture: true });
    scrollContainer.addEventListener('touchmove', onTouchMoveCapture, { passive: false, capture: true });
    scrollContainer.addEventListener('touchend', onTouchEndCapture, { passive: true, capture: true });
    scrollContainer.addEventListener('touchcancel', onTouchEndCapture, { passive: true, capture: true });

    lenis.on('scroll', () => {
      if (!isAutoSnapping && !isHeroTransitioning) {
        scheduleMagneticSnap();
      }
    });

    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      if (snapTimer !== undefined) window.clearTimeout(snapTimer);
      if (cooldownTimer !== undefined) window.clearTimeout(cooldownTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
      scrollContainer.removeEventListener('wheel', onWheelCapture, { capture: true });
      scrollContainer.removeEventListener('touchstart', onTouchStartCapture, { capture: true });
      scrollContainer.removeEventListener('touchmove', onTouchMoveCapture, { capture: true });
      scrollContainer.removeEventListener('touchend', onTouchEndCapture, { capture: true });
      scrollContainer.removeEventListener('touchcancel', onTouchEndCapture, { capture: true });
      scrollContainer.classList.remove('home-morph-active');
      lenis.destroy();
    };
  }, []);

  return (
    <>
      <motion.main
        className="portfolio-revamp"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <HeroCubeTransition
          frontFace={
            <HeroSection
              theme={theme}
              onNavigate={onNavigate}
              onNotFoundSearch={onNotFoundSearch}
            />
          }
          bottomFace={
            <DeveloperTimelineSection
              theme={theme}
              experiences={portfolioContent?.logicExperience}
            />
          }
        />
        <ProjectsEditorialSection theme={theme} onNavigate={onNavigate} />
        <StorySection theme={theme} onNavigate={onNavigate} />
        <GraphicTimelineSection
          experiences={portfolioContent?.aestheticsExperience}
        />
        <AestheticsCollageSection />
        <FilmstripSection onNavigate={onNavigate} />
        <SpotlightSection />
        <TestimonialsEditorialSection
          theme={theme}
          testimonials={portfolioContent?.logicTestimonials}
        />
        <BrandStatementSection />
        <SignatureFooterSection theme={theme} onNavigate={onNavigate} />
      </motion.main>

      <HomeSectionNav />
    </>
  );
}
