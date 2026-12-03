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
    let isAutoSnapping = false;

    const getSnapTargets = (): number[] => {
      const containerTop = scrollContainer.getBoundingClientRect().top;
      const currentScroll = scrollContainer.scrollTop;
      const targets: number[] = [0];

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
      if (isAutoSnapping) return;

      snapTimer = window.setTimeout(() => {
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

    lenis.on('scroll', () => {
      if (!isAutoSnapping) {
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
      if (rafId) window.cancelAnimationFrame(rafId);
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
