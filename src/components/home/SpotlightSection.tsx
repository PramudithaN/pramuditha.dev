import { useEffect, useRef, useState } from 'react';
import './spotlight-section.css';

const LAMP_X = [110, 290, 470, 650, 830, 1010];
const ACTIVE_INDEX = 4;

export default function SpotlightSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isLit, setIsLit] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setIsLit(true);
      return;
    }

    const scrollRoot = el.closest<HTMLElement>('.scroll-container');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsLit(true);
            observer.disconnect();
            break;
          }
        }
      },
      {
        root: scrollRoot ?? null,
        threshold: 0.35,
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`spotlight-section ${isLit ? 'is-lit' : ''}`}
      aria-label="Where engineering meets visual craft"
    >
      {/* Hanging Lamps, Spotlight Beam & Silhouetted Figures */}
      <svg
        className="spotlight-section__scene"
        viewBox="0 0 1120 760"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="spotBeamGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c8ff00" stopOpacity="0.92" />
            <stop offset="65%" stopColor="#c8ff00" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#c8ff00" stopOpacity="0.48" />
          </linearGradient>
        </defs>

        {/* Long Diagonal Shadows */}
        {LAMP_X.map((x, idx) => {
          const isActiveFig = idx === ACTIVE_INDEX;
          return (
            <polygon
              key={`shadow-${x}`}
              className={isActiveFig ? 'spotlight-section__active-shadow' : undefined}
              points={`${x - 4},622 ${x + 12},622 ${x + 168},662 ${x + 148},662`}
              fill={
                isActiveFig && isLit
                  ? 'rgba(10, 10, 11, 0.42)'
                  : 'rgba(10, 10, 11, 0.14)'
              }
            />
          );
        })}

        {/* Acid-Lime Spotlight Cone on 5th Figure (drops down on scroll) */}
        <polygon
          className="spotlight-section__beam"
          points="820,210 840,210 868,624 792,624"
          fill="url(#spotBeamGrad)"
        />
        <ellipse
          className="spotlight-section__pool"
          cx="830"
          cy="624"
          rx="38"
          ry="8"
          fill="#a6d600"
        />

        {/* 6 Hanging Pendant Lamps */}
        {LAMP_X.map((x, idx) => {
          const isTargetLamp = idx === ACTIVE_INDEX;
          return (
            <g key={`lamp-${x}`}>
              <line
                x1={x}
                y1="0"
                x2={x}
                y2="196"
                stroke="#0a0a0b"
                strokeWidth="1.6"
                opacity="0.75"
              />
              {/* Lamp Shade */}
              <path
                d={`M${x - 18} 210 C${x - 16} 196, ${x + 16} 196, ${x + 18} 210 Z`}
                fill="#0a0a0b"
              />
              <rect x={x - 4} y="191" width="8" height="7" rx="1.5" fill="#0a0a0b" />
              {/* Bulb (off until scrolled into view) */}
              <circle
                className={isTargetLamp ? 'spotlight-section__bulb-active' : undefined}
                cx={x}
                cy="211"
                r="4.5"
                fill={
                  isTargetLamp && isLit
                    ? '#c8ff00'
                    : 'rgba(10, 10, 11, 0.18)'
                }
              />
            </g>
          );
        })}

        {/* 6 Standing Silhouetted Figures */}
        {LAMP_X.map((x, idx) => {
          const isActiveFig = idx === ACTIVE_INDEX;
          const fill =
            isActiveFig && isLit ? '#0a0a0b' : 'rgba(10, 10, 11, 0.28)';
          return (
            <g
              key={`fig-${x}`}
              className={isActiveFig ? 'spotlight-section__active-fig' : undefined}
              transform={`translate(${x}, 554)`}
            >
              {/* Head */}
              <circle cx="0" cy="-22" r="7" fill={fill} />
              {/* Torso & Legs */}
              <path
                d="M-9 -12 C-9 -16, 9 -16, 9 -12 L10 18 L6 18 L5 68 L-1 68 L-2 26 L-5 68 L-10 68 L-9 18 Z"
                fill={fill}
              />
            </g>
          );
        })}
      </svg>

      {/* Right-Aligned Editorial Copy Beside the Beam */}
      <div className="spotlight-section__copy">
        <p className="spotlight-section__text">
          <span>Where engineering</span>
          <span>meets visual craft,</span>
          <strong className="spotlight-section__highlight">
            logic &amp; aesthetics
          </strong>
          <span>turn ideas into work that</span>
          <span>
            <em>stands out.</em>
          </span>
        </p>
      </div>
    </section>
  );
}
