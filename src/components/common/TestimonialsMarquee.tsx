import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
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

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function highlightPlainSegment(
  segment: string,
  phrases: string[],
  keyPrefix: string
): ReactNode[] {
  if (phrases.length === 0) return [segment];
  const regex = new RegExp(`(${phrases.map(escapeRegExp).join('|')})`, 'gi');
  return segment.split(regex).map((part, idx) =>
    idx % 2 === 1 ? (
      <mark key={`${keyPrefix}-${idx}`} className="cluster-highlight">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

const PRAISE_SIGNAL_REGEX =
  /\b(excellent|exceptional|reliable|recommend|impressed|creative|precision|dedicated|talented|passionate|outstanding|professional|amazing|best|great|pleasure|asset|attention to detail|expectations|team player|well[- ]rounded|skilled|thoughtful|fast|clean|remarkable|standout|collaborative)\b/i;

function pickAutoHighlightPhrase(text: string): string | null {
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim().replace(/^["“]|["”]$/g, ''))
    .filter((s) => s.length >= 16);

  const candidate =
    sentences.find((s) => PRAISE_SIGNAL_REGEX.test(s)) || sentences[0];
  if (!candidate) return null;

  // If sentence has multiple clauses, highlight the strongest concise clause
  const clauses = candidate
    .split(/[,;—–]\s+/)
    .map((c) => c.trim())
    .filter((c) => c.length >= 14);
  const bestClause =
    clauses.find((c) => PRAISE_SIGNAL_REGEX.test(c) && c.length <= 95) ||
    clauses.find((c) => c.length >= 18 && c.length <= 95);

  if (bestClause) return bestClause;
  if (candidate.length <= 95) return candidate;
  return null;
}

/**
 * Highlights inline `==phrase==` markers, per-testimonial `highlights[]`,
 * built-in `HIGHLIGHT_PHRASES`, or an auto-detected praise clause fallback.
 */
export function renderHighlightedQuote(
  text: string,
  customHighlights?: string[]
): ReactNode[] {
  const customList = customHighlights?.map((p) => p.trim()).filter(Boolean) ?? [];
  const activePhrases = [...customList, ...HIGHLIGHT_PHRASES];

  // Support inline ==highlight== syntax directly inside testimonial text
  const hasInline = /==.+?==/.test(text);
  const hasKnownMatch =
    activePhrases.length > 0 &&
    new RegExp(`(${activePhrases.map(escapeRegExp).join('|')})`, 'i').test(text);

  if (!hasInline && !hasKnownMatch) {
    const autoPhrase = pickAutoHighlightPhrase(text);
    if (autoPhrase) {
      return highlightPlainSegment(text, [autoPhrase], 'auto');
    }
  }

  const inlineParts = text.split(/(==.+?==)/g);
  return inlineParts.flatMap((part, idx) => {
    if (part.startsWith('==') && part.endsWith('==') && part.length > 4) {
      return (
        <mark key={`inline-${idx}`} className="cluster-highlight">
          {part.slice(2, -2)}
        </mark>
      );
    }
    return highlightPlainSegment(part, activePhrases, `seg-${idx}`);
  });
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
  const sizerGridRef = useRef<HTMLDivElement>(null);
  const [lockedHeights, setLockedHeights] = useState<{
    stage: number;
    card: number;
  } | null>(null);

  const total = testimonials?.length ?? 0;

  useLayoutEffect(() => {
    const el = sizerGridRef.current;
    if (!el || total === 0) return;

    const measure = () => {
      if (window.innerWidth <= 768) {
        setLockedHeights(null);
        return;
      }
      const cards = el.querySelectorAll<HTMLElement>('.cluster-focused__card');
      let maxCard = 0;
      cards.forEach((c) => {
        maxCard = Math.max(maxCard, c.offsetHeight);
      });
      const focusedHeight = el.offsetHeight;
      const stageHeight = Math.max(240, focusedHeight + 24);
      setLockedHeights({ stage: stageHeight, card: maxCard });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [testimonials, total]);

  if (!testimonials || total === 0) return null;

  const activeItem = activeIdx !== null ? testimonials[activeIdx] : null;
  const secondaryItems =
    activeIdx !== null
      ? testimonials
          .map((item, idx) => ({ item, idx }))
          .filter(({ idx }) => idx !== activeIdx)
      : [];

  const handleSelectBubble = (idx: number) => {
    setActiveIdx((prev) => (prev === idx ? null : idx));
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
        className="cluster-testimonials"
        role="region"
        aria-label="Colleague and client testimonials"
      >
        <div
          className="cluster-testimonials__stage"
          style={
            lockedHeights
              ? { minHeight: `${lockedHeights.stage}px` }
              : undefined
          }
        >
          {/* Off-flow sizer matching exact .cluster-focused geometry so height never changes */}
          <div ref={sizerGridRef} className="cluster-sizer" aria-hidden="true">
            <div className="cluster-focused">
              <div className="cluster-focused__left">
                <div className="cluster-orbit-hub" />
              </div>
              <div className="cluster-sizer__cards">
                {testimonials.map((t, idx) => (
                  <div
                    key={`sizer-${t.id || idx}`}
                    className="cluster-focused__card cluster-sizer__card"
                  >
                    <p className="cluster-node__popover-quote">
                      &ldquo;{renderHighlightedQuote(t.text, t.highlights)}&rdquo;
                    </p>
                    <div className="cluster-node__popover-author">
                      <strong>{t.name}</strong>
                      <span>{t.role}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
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
                      onClick={() => handleSelectBubble(idx)}
                      aria-label={`${t.name} (${t.role}). Click to view comment`}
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
            <div
              className="cluster-focused"
              onClick={(e) => {
                const target = e.target as HTMLElement;
                if (
                  !target.closest('.cluster-focused__card') &&
                  !target.closest('.cluster-main-bubble') &&
                  !target.closest('.cluster-sub-bubble')
                ) {
                  setActiveIdx(null);
                }
              }}
            >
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
                      const startDeg = count <= 2 ? 166 : count <= 4 ? 190 : 202;
                      const endDeg = count <= 2 ? 114 : count <= 4 ? 90 : 76;
                      const deg =
                        count === 1
                          ? 142
                          : startDeg - (subIdx / (count - 1)) * (startDeg - endDeg);
                      const rad = (deg * Math.PI) / 180;
                      const arcCos = Math.cos(rad).toFixed(4);
                      const arcSin = Math.sin(rad).toFixed(4);

                      return (
                        <button
                          key={subKey}
                          type="button"
                          role="tab"
                          aria-selected={false}
                          className="cluster-sub-bubble"
                          style={
                            {
                              '--arc-x': `calc(${arcCos} * var(--orbit-radius, 110px))`,
                              '--arc-y': `calc(${arcSin} * var(--orbit-radius, 110px))`,
                            } as React.CSSProperties
                          }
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
                    onClick={() => setActiveIdx(null)}
                    aria-label="Collapse testimonial"
                  >
                    <X size={13} />
                  </button>

                  <p className="cluster-node__popover-quote">
                    &ldquo;{renderHighlightedQuote(activeItem.text, activeItem.highlights)}&rdquo;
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
