import { useEffect, useState } from 'react';
import './home-section-nav.css';

interface SectionEntry {
  id: string;
  label: string;
  selector: string;
  cubeSecondFace?: boolean;
}

const HOME_SECTIONS: readonly SectionEntry[] = [
  { id: 'hero', label: 'Hero', selector: '.hero-cube-runway' },
  {
    id: 'journey',
    label: 'Journey',
    selector: '.hero-cube-runway',
    cubeSecondFace: true,
  },
  { id: 'projects', label: 'Projects', selector: '#projects' },
  { id: 'story', label: 'Story', selector: '.story-section' },
  { id: 'design-timeline', label: 'Creative', selector: '.gt-section' },
  { id: 'visuals', label: 'Graphics', selector: '.ac-section' },
  { id: 'motion', label: 'Motion', selector: '#motion-tape' },
  { id: 'spotlight', label: 'Spotlight', selector: '.spot-section' },
  { id: 'testimonials', label: 'Reviews', selector: '#testimonials' },
  { id: 'footer', label: 'Connect', selector: '.profile-footer' },
];

export default function HomeSectionNav() {
  const [isVisible, setIsVisible] = useState(false);
  const [activeId, setActiveId] = useState<string>('journey');

  useEffect(() => {
    const scrollContainer =
      document.querySelector<HTMLElement>('.scroll-container');
    let rafId = 0;

    const updateActive = () => {
      rafId = 0;
      const vh = window.innerHeight || 1;
      const scrollTop = scrollContainer
        ? scrollContainer.scrollTop
        : window.scrollY;

      // Show only once scrolled into/past the 2nd section (cube roll)
      setIsVisible(scrollTop >= vh * 0.55);

      // Determine active section based on scroll position
      const markerY = vh * 0.42;
      let current = 'hero';

      const runway = document.querySelector<HTMLElement>('.hero-cube-runway');
      if (runway) {
        const rRect = runway.getBoundingClientRect();
        if (rRect.bottom > markerY) {
          current = -rRect.top >= vh * 0.45 ? 'journey' : 'hero';
          setActiveId(current);
          return;
        }
      }

      for (const entry of HOME_SECTIONS) {
        if (entry.id === 'hero' || entry.id === 'journey') continue;
        const el = document.querySelector<HTMLElement>(entry.selector);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= markerY) {
          current = entry.id;
        }
      }

      setActiveId(current);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateActive);
      }
    };

    updateActive();
    scrollContainer?.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      scrollContainer?.removeEventListener('scroll', onScroll);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handleJump = (entry: SectionEntry) => {
    const scrollContainer =
      document.querySelector<HTMLElement>('.scroll-container');
    const vh = window.innerHeight || 1;

    let targetTop = 0;
    if (entry.id === 'hero') {
      targetTop = 0;
    } else if (entry.cubeSecondFace) {
      const runway = document.querySelector<HTMLElement>('.hero-cube-runway');
      targetTop = runway
        ? runway.offsetTop + Math.max(0, runway.offsetHeight - vh)
        : vh;
    } else {
      const el = document.querySelector<HTMLElement>(entry.selector);
      if (el) {
        targetTop = el.offsetTop;
      }
    }

    if (scrollContainer) {
      scrollContainer.scrollTo({ top: targetTop, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  };

  const activeIndex = Math.max(
    0,
    HOME_SECTIONS.findIndex((entry) => entry.id === activeId)
  );

  return (
    <nav
      className={`home-side-nav ${isVisible ? 'is-visible' : ''}`}
      aria-label="Section progress navigation"
    >
      <ul className="home-side-nav__list">
        {HOME_SECTIONS.map((entry, index) => {
          const isActive = entry.id === activeId;
          const dist = Math.min(4, Math.abs(index - activeIndex));
          return (
            <li key={entry.id} className="home-side-nav__item">
              <button
                type="button"
                className={`home-side-nav__btn ${isActive ? 'is-active' : ''}`}
                data-dist={dist}
                onClick={() => handleJump(entry)}
                title={entry.label}
                aria-label={`Jump to ${entry.label}`}
                aria-current={isActive ? 'location' : undefined}
              >
                <span className="home-side-nav__dot" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
