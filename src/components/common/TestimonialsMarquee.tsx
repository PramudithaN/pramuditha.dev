import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Plus, X } from 'lucide-react';
import type { TestimonialItem } from '../../types';
import './testimonials-marquee.css';

const HIGHLIGHT_PHRASES = [
  'one of the most well rounded professionals I’ve met',
  'rare ability to bridge the gap between development, design, and the user experience',
  'brings both technical excellence and a human touch',
  'one of the most reliable and talented professionals',
  'both creativity and technical precision',
  'exceeds expectations',
  'true team player',
  'clean, well-structured, and reliable',
  'quick to collaborate and resolve them smoothly',
  'attention to detail and quality mindset',
  'doubled our engagement rate',
  'Fast, creative, and highly professional',
  'top notch',
  'incredibly receptive to feedback',
  'took my content to a whole new level',
  'fantastic eye for aesthetics and storytelling',
];

const HIGHLIGHT_REGEX = new RegExp(
  `(${HIGHLIGHT_PHRASES.map((p) =>
    p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  ).join('|')})`,
  'gi'
);

function renderHighlightedQuote(text: string): ReactNode[] {
  return text.split(HIGHLIGHT_REGEX).map((part, idx) =>
    idx % 2 === 1 ? (
      <mark key={idx} className="cluster-highlight">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

interface TestimonialsMarqueeProps {
  testimonials: TestimonialItem[];
  speed?: number;
}

function getFirstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || fullName;
}

export default function TestimonialsMarquee({
  testimonials,
}: TestimonialsMarqueeProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [isPinned, setIsPinned] = useState<boolean>(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const lastScrollStepRef = useRef<number>(-1);

  const total = testimonials?.length ?? 0;

  // Scroll-driven progression through testimonials while section is in view (unless manually pinned)
  useEffect(() => {
    if (total === 0) return;
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const scrollContainer =
      stageEl.closest<HTMLElement>('.scroll-container') ??
      document.querySelector<HTMLElement>('.scroll-container');

    let rafId = 0;

    const updateFromScroll = () => {
      rafId = 0;
      if (isPinned) return;

      const rect = stageEl.getBoundingClientRect();
      const vh = window.innerHeight || 1;

      // Only activate scroll-stepping when the stage is actively crossing the center band of viewport
      if (rect.top > vh * 0.62 || rect.bottom < vh * 0.25) {
        if (lastScrollStepRef.current !== -1) {
          lastScrollStepRef.current = -1;
          setActiveIdx(null);
        }
        return;
      }

      const progress = Math.max(
        0,
        Math.min(0.999, (vh * 0.62 - rect.top) / (vh * 0.55 + rect.height * 0.45))
      );
      const nextStep = Math.min(total - 1, Math.floor(progress * total));
      if (nextStep !== lastScrollStepRef.current) {
        lastScrollStepRef.current = nextStep;
        setActiveIdx(nextStep);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    scrollContainer?.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      scrollContainer?.removeEventListener('scroll', onScroll);
      window.removeEventListener('scroll', onScroll);
    };
  }, [total, isPinned]);

  if (!testimonials || total === 0) return null;

  const activeItem = activeIdx !== null ? testimonials[activeIdx] : null;
  const secondaryItems =
    activeIdx !== null
      ? testimonials
          .map((item, idx) => ({ item, idx }))
          .filter(({ idx }) => idx !== activeIdx)
      : [];

  const handleSelectBubble = (idx: number) => {
    if (isPinned && activeIdx === idx) {
      setIsPinned(false);
      setActiveIdx(null);
      return;
    }
    setActiveIdx(idx);
    setIsPinned(true);
  };

  const handleHoverBubble = (idx: number) => {
    if (!isPinned) {
      setActiveIdx(idx);
    }
  };

  const BUBBLE_SPRING = {
    type: 'spring' as const,
    stiffness: 260,
    damping: 26,
    mass: 0.88,
  };

  return (
    <LayoutGroup id="testimonials-cluster">
      <div
        ref={stageRef}
        className="cluster-testimonials"
        role="region"
        aria-label="Colleague and client testimonials"
      >
        <div className="cluster-testimonials__stage">
          <span className="cluster-spark cluster-spark--1" aria-hidden="true">+</span>
          <span className="cluster-spark cluster-spark--2" aria-hidden="true">&#10022;</span>
          <span className="cluster-spark cluster-spark--3" aria-hidden="true">+</span>
          <span className="cluster-spark cluster-spark--4" aria-hidden="true">&#10022;</span>

          {activeItem === null ? (
            /* Default Idle Form: All Bubbles at Original Size */
            <div className="cluster-default-row">
              {testimonials.map((t, idx) => {
                const itemKey = t.id || `${t.name}-${idx}`;
                const firstName = getFirstName(t.name);
                const slotClass = `cluster-node--slot-${(idx % 6) + 1}`;

                return (
                  <div key={itemKey} className={`cluster-node ${slotClass}`}>
                    <button
                      type="button"
                      className="cluster-node__trigger"
                      onMouseEnter={() => handleHoverBubble(idx)}
                      onFocus={() => handleHoverBubble(idx)}
                      onClick={() => handleSelectBubble(idx)}
                      aria-label={`${t.name} (${t.role}). Hover or click to view comment`}
                    >
                      <motion.span
                        layoutId={`testimonial-circle-${itemKey}`}
                        transition={BUBBLE_SPRING}
                        className="cluster-node__circle"
                      >
                        <img
                          src={t.avatarUrl}
                          alt={t.name}
                          className="cluster-node__avatar"
                          loading="lazy"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(t.name)}`;
                          }}
                        />
                      </motion.span>
                      <span className="cluster-node__plus" aria-hidden="true">
                        <Plus size={11} strokeWidth={3} />
                      </span>
                      <motion.span
                        layoutId={`testimonial-name-${itemKey}`}
                        transition={BUBBLE_SPRING}
                        className="cluster-node__name"
                      >
                        {firstName}
                      </motion.span>
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Focused State: Main Big Bubble + Small Circles Hugging Bottom-Left Arc */
            <div className="cluster-focused">
              {/* Left Column: Main Big Bubble + Small Circles Hugging Bottom-Left Arc */}
              <div className="cluster-focused__left">
                <div className="cluster-orbit-hub">
                  {(() => {
                    const activeKey = activeItem.id || `${activeItem.name}-${activeIdx}`;
                    return (
                      <button
                        type="button"
                        className="cluster-main-bubble"
                        onClick={() => handleSelectBubble(activeIdx!)}
                        aria-label={`${activeItem.name}. Click to collapse`}
                      >
                        <motion.span
                          layoutId={`testimonial-circle-${activeKey}`}
                          transition={BUBBLE_SPRING}
                          className="cluster-main-bubble__circle"
                        >
                          <img
                            src={activeItem.avatarUrl}
                            alt={activeItem.name}
                            className="cluster-node__avatar"
                          />
                        </motion.span>
                        <motion.span
                          layoutId={`testimonial-name-${activeKey}`}
                          transition={BUBBLE_SPRING}
                          className="cluster-main-bubble__name"
                        >
                          {getFirstName(activeItem.name)}
                        </motion.span>
                      </button>
                    );
                  })()}

                  {/* Other Bubbles Become Smaller & Hug the Bottom-Left Arc of the Main Bubble */}
                  <div
                    className="cluster-sub-bubbles"
                    role="tablist"
                    aria-label="Switch testimonial"
                  >
                    {secondaryItems.map(({ item, idx }, subIdx) => {
                      const subKey = item.id || `${item.name}-${idx}`;
                      const count = secondaryItems.length;
                      const startDeg = count <= 2 ? 158 : 184;
                      const endDeg = count <= 2 ? 122 : 96;
                      const deg =
                        count === 1
                          ? 142
                          : startDeg - (subIdx / (count - 1)) * (startDeg - endDeg);
                      const rad = (deg * Math.PI) / 180;
                      const orbitRadius = 110;
                      const arcX = Math.round(Math.cos(rad) * orbitRadius);
                      const arcY = Math.round(Math.sin(rad) * orbitRadius);

                      return (
                        <button
                          key={subKey}
                          type="button"
                          role="tab"
                          aria-selected={false}
                          className="cluster-sub-bubble"
                          style={
                            {
                              '--arc-x': `${arcX}px`,
                              '--arc-y': `${arcY}px`,
                            } as React.CSSProperties
                          }
                          onMouseEnter={() => {
                            if (!isPinned) setActiveIdx(idx);
                          }}
                          onClick={() => handleSelectBubble(idx)}
                          aria-label={`View testimonial from ${item.name}`}
                          title={item.name}
                        >
                          <motion.span
                            layoutId={`testimonial-circle-${subKey}`}
                            transition={BUBBLE_SPRING}
                            className="cluster-sub-bubble__circle"
                          >
                            <img
                              src={item.avatarUrl}
                              alt={item.name}
                              className="cluster-node__avatar"
                            />
                          </motion.span>
                          <motion.span
                            layoutId={`testimonial-name-${subKey}`}
                            transition={BUBBLE_SPRING}
                            className="cluster-sub-bubble__name"
                          >
                            {getFirstName(item.name)}
                          </motion.span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Column: Dynamic Highlighted Content Beside Main Bubble */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeItem.id || activeItem.name}
                  className="cluster-focused__card"
                  initial={{ opacity: 0, x: 14, scale: 0.985 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -10, scale: 0.985 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  aria-live="polite"
                >
                  <button
                    type="button"
                    className="cluster-node__popover-close"
                    onClick={() => {
                      setIsPinned(false);
                      setActiveIdx(null);
                    }}
                    aria-label="Collapse testimonial"
                  >
                    <X size={13} />
                  </button>

                  <p className="cluster-node__popover-quote">
                    &ldquo;{renderHighlightedQuote(activeItem.text)}&rdquo;
                  </p>

                  <div className="cluster-node__popover-author">
                    <strong>{activeItem.name}</strong>
                    <span>{activeItem.role}</span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </LayoutGroup>
  );
}
