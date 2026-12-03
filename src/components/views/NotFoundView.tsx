import { ArrowLeft, Compass } from 'lucide-react';
import type { PageType } from '../../types';
import './not-found.css';

interface NotFoundViewProps {
  onNavigate: (page: PageType) => void;
}

export default function NotFoundView({ onNavigate }: NotFoundViewProps) {
  const attemptedPath =
    typeof window !== 'undefined'
      ? `${window.location.pathname}${window.location.hash}`
      : '/unknown';

  return (
    <main className="not-found-page" aria-labelledby="not-found-heading">
      <div className="not-found-page__backdrop" aria-hidden="true" />

      <div className="not-found-page__scene">
        <div className="not-found-page__sign-wrap">
          <svg
            className="not-found-page__sign"
            viewBox="0 0 360 500"
            role="img"
            aria-label="Road sign reading No U-Turn and Keep Going"
          >
            <defs>
              <linearGradient id="nf-pole-metal" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#3c3f46" />
                <stop offset="32%" stopColor="#9aa0aa" />
                <stop offset="56%" stopColor="#d4d7dd" />
                <stop offset="82%" stopColor="#585c66" />
                <stop offset="100%" stopColor="#262930" />
              </linearGradient>

              <linearGradient id="nf-sign-surface" x1="0" y1="0" x2="0.15" y2="1">
                <stop offset="0%" stopColor="#fafaf7" />
                <stop offset="65%" stopColor="#f0efe9" />
                <stop offset="100%" stopColor="#e2e1da" />
              </linearGradient>

              <radialGradient id="nf-bolt-head" cx="35%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="45%" stopColor="#aeb4be" />
                <stop offset="100%" stopColor="#3b4048" />
              </radialGradient>

              <filter id="nf-sign-shadow" x="-18%" y="-12%" width="136%" height="132%">
                <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#000000" floodOpacity="0.6" />
              </filter>

              <clipPath id="nf-disc-clip">
                <circle cx="180" cy="126" r="100" />
              </clipPath>
            </defs>

            {/* Steel mounting pole */}
            <rect x="166" y="18" width="28" height="482" rx="3" fill="url(#nf-pole-metal)" />
            <rect x="172" y="18" width="4" height="482" fill="#ffffff" fillOpacity="0.16" />

            {/* Top circular sign: NO U-TURN */}
            <g filter="url(#nf-sign-shadow)">
              <circle cx="180" cy="126" r="110" fill="url(#nf-sign-surface)" />
              <circle
                cx="180"
                cy="126"
                r="109"
                fill="none"
                stroke="#0a0a0b"
                strokeWidth="1.5"
                strokeOpacity="0.22"
              />
              {/* Acid-lime prohibition outer ring */}
              <circle
                cx="180"
                cy="126"
                r="92"
                fill="none"
                stroke="#c8ff00"
                strokeWidth="22"
              />
              <circle
                cx="180"
                cy="126"
                r="102.5"
                fill="none"
                stroke="#0a0a0b"
                strokeWidth="1.2"
                strokeOpacity="0.25"
              />

              {/* U-Turn dark arrow */}
              <g clipPath="url(#nf-disc-clip)">
                <path
                  d="M214 176 V112 C214 87 195 70 172 70 C149 70 132 87 132 112 V146"
                  fill="none"
                  stroke="#0a0a0b"
                  strokeWidth="24"
                  strokeLinecap="butt"
                />
                <polygon points="132,178 102,135 162,135" fill="#0a0a0b" />

                {/* Acid-lime diagonal slash */}
                <line
                  x1="104"
                  y1="50"
                  x2="256"
                  y2="202"
                  stroke="#c8ff00"
                  strokeWidth="21"
                  strokeLinecap="butt"
                />
                {/* Subtle dark edge highlight on slash for contrast against off-white */}
                <line
                  x1="104"
                  y1="50"
                  x2="256"
                  y2="202"
                  stroke="#0a0a0b"
                  strokeWidth="22.5"
                  strokeOpacity="0.12"
                />
                <line
                  x1="104"
                  y1="50"
                  x2="256"
                  y2="202"
                  stroke="#c8ff00"
                  strokeWidth="20"
                />
              </g>

              {/* Top & bottom sign bolts */}
              <circle cx="180" cy="48" r="5.5" fill="url(#nf-bolt-head)" stroke="#1a1d22" strokeWidth="1" />
              <line x1="177.5" y1="48" x2="182.5" y2="48" stroke="#30343b" strokeWidth="1.2" />
              <circle cx="180" cy="204" r="5.5" fill="url(#nf-bolt-head)" stroke="#1a1d22" strokeWidth="1" />
              <line x1="177.5" y1="204" x2="182.5" y2="204" stroke="#30343b" strokeWidth="1.2" />
            </g>

            {/* Bottom rectangular sign: KEEP GOING -> */}
            <g filter="url(#nf-sign-shadow)">
              <rect
                x="62"
                y="248"
                width="236"
                height="168"
                rx="14"
                fill="url(#nf-sign-surface)"
              />
              <rect
                x="70"
                y="256"
                width="220"
                height="152"
                rx="9"
                fill="none"
                stroke="#0a0a0b"
                strokeWidth="3.5"
              />

              <text
                x="180"
                y="302"
                textAnchor="middle"
                fill="#0a0a0b"
                fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                fontWeight="900"
                fontSize="36"
                letterSpacing="1.5"
              >
                KEEP
              </text>
              <text
                x="180"
                y="343"
                textAnchor="middle"
                fill="#0a0a0b"
                fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
                fontWeight="900"
                fontSize="36"
                letterSpacing="1.5"
              >
                GOING
              </text>

              {/* Thick horizontal right arrow */}
              <rect x="114" y="366" width="106" height="14" rx="2" fill="#0a0a0b" />
              <polygon points="248,373 213,351 213,395" fill="#0a0a0b" />

              {/* Bottom plate bolt */}
              <circle cx="180" cy="396" r="5" fill="url(#nf-bolt-head)" stroke="#1a1d22" strokeWidth="1" />
              <line x1="178" y1="396" x2="182" y2="396" stroke="#30343b" strokeWidth="1.1" />
            </g>
          </svg>
        </div>

        <div className="not-found-page__meta">
          <div className="not-found-page__eyebrow">
            <span className="not-found-page__code-pill">404</span>
            <span>NO U-TURN // ROUTE DETOUR</span>
          </div>

          <h1 id="not-found-heading" className="not-found-page__title">
            Wrong turn.
            <br />
            <span>Keep going forward.</span>
          </h1>

          <p className="not-found-page__caption">
            The route you requested does not exist on this map. No turning back required — jump back
            home or pick a section below.
          </p>

          <p className="not-found-page__path" title={attemptedPath}>
            <span>ROUTE:</span> <code>{attemptedPath || '/'}</code>
          </p>

          <div className="not-found-page__actions">
            <button
              type="button"
              className="not-found-page__btn"
              onClick={() => onNavigate('home')}
            >
              <ArrowLeft size={15} />
              <span>Return Home</span>
            </button>

            <div className="not-found-page__quick-links">
              <button
                type="button"
                className="not-found-page__link"
                onClick={() => onNavigate('logic')}
              >
                <Compass size={13} />
                <span>Code</span>
              </button>
              <button
                type="button"
                className="not-found-page__link"
                onClick={() => onNavigate('aesthetics')}
              >
                <span>Graphics</span>
              </button>
              <button
                type="button"
                className="not-found-page__link"
                onClick={() => onNavigate('about')}
              >
                <span>About</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="not-found-page__badge">404</div>
    </main>
  );
}
