import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import './hero-cube.css';

export interface HeroCubeTransitionProps {
  frontFace: ReactNode;
  bottomFace: ReactNode;
}

export default function HeroCubeTransition({
  frontFace,
  bottomFace,
}: HeroCubeTransitionProps) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const rawProgress = useMotionValue(0);
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 115,
    damping: 26,
    mass: 0.65,
    restDelta: 0.0001,
    restSpeed: 0.0001,
  });

  const [isSecondFaceActive, setIsSecondFaceActive] = useState(false);
  const [isSettled, setIsSettled] = useState(false);

  // Cube rotates +90deg on X axis as user scrolls through runway, rolling bottom face up
  const cubeTransform = useTransform(
    smoothProgress,
    (p) => `translateZ(-50dvh) rotateX(${(p * 90).toFixed(4)}deg)`
  );
  const frontOpacity = useTransform(smoothProgress, [0, 0.65, 0.92], [1, 0.85, 0]);
  const bottomOpacity = useTransform(smoothProgress, [0.02, 0.3, 0.85], [0.2, 0.9, 1]);

  useEffect(() => {
    const runwayEl = runwayRef.current;
    if (!runwayEl) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setIsSecondFaceActive(true);
      setIsSettled(true);
      return;
    }

    const scrollContainer =
      runwayEl.closest<HTMLElement>('.scroll-container') ??
      document.querySelector<HTMLElement>('.scroll-container');

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const rect = runwayEl.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const totalTravel = Math.max(1, runwayEl.offsetHeight - vh);
      const scrolled = Math.max(0, Math.min(totalTravel, -rect.top));
      const p = scrolled / totalTravel;
      rawProgress.set(p);
    };

    const unsubscribeSpring = smoothProgress.on('change', (sp) => {
      const secondActive = sp >= 0.45;
      const settled = sp >= 0.999 && rawProgress.get() >= 0.99;
      setIsSecondFaceActive((prev) => (prev !== secondActive ? secondActive : prev));
      setIsSettled((prev) => (prev !== settled ? settled : prev));
    });

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    scrollContainer?.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      unsubscribeSpring();
      scrollContainer?.removeEventListener('scroll', onScroll);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [rawProgress, smoothProgress]);

  return (
    <div ref={runwayRef} className="hero-cube-runway">
      <div className="hero-cube-sticky">
        <div className="hero-cube-viewport">
          <motion.div
            className={`hero-cube-box ${isSettled ? 'is-settled' : ''}`}
            style={{ transform: isSettled ? 'none' : cubeTransform }}
          >
            {/* Front Face: Hero Section */}
            <motion.div
              className={`hero-cube-face hero-cube-face--front ${
                !isSecondFaceActive ? 'is-interactive' : ''
              } ${isSettled ? 'is-settled' : ''}`}
              style={{ opacity: frontOpacity }}
            >
              {frontFace}
            </motion.div>

            {/* Bottom Face: Developer Journey Timeline */}
            <motion.div
              className={`hero-cube-face hero-cube-face--bottom ${
                isSecondFaceActive ? 'is-interactive' : ''
              } ${isSettled ? 'is-settled' : ''}`}
              style={{ opacity: isSettled ? 1 : bottomOpacity }}
            >
              {bottomFace}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
