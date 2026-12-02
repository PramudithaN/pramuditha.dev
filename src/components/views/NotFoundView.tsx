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
    <main className="not-found-page" aria-label="404 Page Not Found">
      <div className="not-found-page__void-glow" aria-hidden="true" />
      <div className="not-found-page__grain" aria-hidden="true" />

      <header className="not-found-page__header">
        <span className="not-found-page__signal">SIGNAL LOST</span>
      </header>

      <div className="not-found-page__scene">
        {/* Seamless Vector Scene: Floating Character + Glowing Pixel "not found 404" */}
        <svg
          className="not-found-page__illustration"
          viewBox="0 0 820 500"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Stylized character floating in an amber void reaching toward a glowing pixel 404 not found sign"
        >
          <defs>
            <radialGradient id="nfGlow" cx="68%" cy="38%" r="46%">
              <stop offset="0%" stopColor="#dcff5c" stopOpacity="0.88" />
              <stop offset="34%" stopColor="#c8ff00" stopOpacity="0.42" />
              <stop offset="72%" stopColor="#2044ff" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#0a0a0b" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="nfSignFace" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f4ffe0" />
              <stop offset="55%" stopColor="#c8ff00" />
              <stop offset="100%" stopColor="#9ed600" />
            </linearGradient>

            <linearGradient id="nfHoodieDark" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#232629" />
              <stop offset="55%" stopColor="#141518" />
              <stop offset="100%" stopColor="#090a0b" />
            </linearGradient>

            <linearGradient id="nfPantsDark" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1c1e22" />
              <stop offset="100%" stopColor="#090a0b" />
            </linearGradient>

            <linearGradient id="nfSkin" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#e5e5e5" />
              <stop offset="100%" stopColor="#8c8c94" />
            </linearGradient>

            <filter id="nfBloom" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="10" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Ambient Radial Bloom behind 404 */}
          <circle cx="560" cy="195" r="235" fill="url(#nfGlow)" />

          {/* Glowing Pixel "not found 404" Group */}
          <g className="not-found-page__pixel-sign" filter="url(#nfBloom)">
            {/* Subtle 3D Depth Extrusion */}
            <g transform="translate(8, 8)" opacity="0.34" fill="#6b2205">
              {/* "4" */}
              <path d="M412 162h20v46h28v-46h20v116h-20v-48h-48v-68z" />
              {/* "0" */}
              <path d="M500 162h68v116h-68V162zm20 22v72h28v-72h-28z" />
              {/* "4" */}
              <path d="M588 162h20v46h28v-46h20v116h-20v-48h-48v-68z" />
            </g>

            {/* "not found" Pixel Row */}
            <g fill="url(#nfSignFace)">
              {/* n */}
              <path d="M402 108h8v34h-8v-24h-12v24h-8v-34h20z" />
              {/* o */}
              <path d="M418 108h24v34h-24v-34zm8 7v20h8v-20h-8z" />
              {/* t */}
              <path d="M452 98h8v10h10v7h-10v20h10v7h-18v-27h-6v-7h6v-10z" />

              {/* f */}
              <path d="M488 98h18v7h-10v6h8v7h-8v24h-8v-24h-5v-7h5v-13z" />
              {/* o */}
              <path d="M514 108h24v34h-24v-34zm8 7v20h8v-20h-8z" />
              {/* u */}
              <path d="M546 108h8v26h10v-26h8v34h-26v-34z" />
              {/* n */}
              <path d="M580 108h26v34h-8v-26h-10v26h-8v-34z" />
              {/* d */}
              <path d="M632 98h8v44h-26v-34h18v-10zm-10 17v20h10v-20h-10z" />
            </g>

            {/* Large Pixel "404" */}
            <g fill="url(#nfSignFace)">
              {/* 4 */}
              <path d="M404 162h22v48h30v-48h22v120h-22v-50h-52v-70z" />
              {/* 0 */}
              <path d="M498 162h72v120h-72V162zm22 22v76h28v-76h-28z" />
              {/* 4 */}
              <path d="M590 162h22v48h30v-48h22v120h-22v-50h-52v-70z" />
            </g>

            {/* Glitch Pixel Sparks */}
            <rect x="386" y="128" width="10" height="10" fill="#dcff5c" opacity="0.9" />
            <rect x="372" y="144" width="6" height="6" fill="#2044ff" opacity="0.85" />
            <rect x="650" y="96" width="8" height="8" fill="#c8ff00" opacity="0.8" />
            <rect x="676" y="138" width="11" height="6" fill="#f4ffe0" opacity="0.85" />
            <rect x="668" y="218" width="9" height="9" fill="#2044ff" opacity="0.85" />
            <rect x="444" y="294" width="12" height="5" fill="#c8ff00" opacity="0.75" />
            <rect x="572" y="298" width="7" height="7" fill="#2044ff" opacity="0.8" />
            <rect x="614" y="292" width="14" height="5" fill="#f4ffe0" opacity="0.8" />
          </g>

          {/* Floating Zero-Gravity Character */}
          <g className="not-found-page__character">
            {/* Back Arm (reaching down-left for balance) */}
            <path
              d="M214 278c-26 14-48 28-64 46-7 8-2 19 8 18 14-2 29-9 44-18l24-18-12-28z"
              fill="url(#nfHoodieDark)"
              stroke="#090301"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            {/* Back Hand */}
            <path
              d="M153 324c-12 4-22 14-24 23-1 5 5 8 10 4l9-7-4 13c-1 5 5 8 9 3l9-12 2 10c1 4 7 5 9 0l6-16-26-18z"
              fill="url(#nfSkin)"
              stroke="#090301"
              strokeWidth="3"
              strokeLinejoin="round"
            />

            {/* Back Leg */}
            <path
              d="M276 346c-4 32-12 62-24 90l34 14c16-30 27-60 32-92l-42-12z"
              fill="url(#nfPantsDark)"
              stroke="#090301"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            {/* Back Sneaker */}
            <path
              d="M250 434c-12 6-18 18-12 28 8 12 34 18 48 8 10-8 12-22 4-30l-40-6z"
              fill="#190c06"
              stroke="#090301"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path d="M242 454c12 8 28 10 42 4" stroke="#f3a847" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />

            {/* Front Leg (bent forward) */}
            <path
              d="M286 318c42-8 82-2 118 22l-26 42c-34-18-66-22-96-14l4-50z"
              fill="url(#nfPantsDark)"
              stroke="#090301"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            {/* Cargo Pocket Detail */}
            <path
              d="M322 332l28 6-6 24-28-6 6-24z"
              fill="#231209"
              stroke="#090301"
              strokeWidth="2.5"
            />
            {/* Front Sneaker */}
            <path
              d="M388 334c20-10 44-4 54 14 8 15 0 36-18 44-16 8-34 2-44-14l8-44z"
              fill="#221108"
              stroke="#090301"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path
              d="M396 340c16-6 34-2 42 12"
              stroke="#ffbe6b"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.85"
            />

            {/* Hoodie Torso */}
            <path
              d="M226 244c26-14 58-12 78 6l18 78c-26 14-64 20-96 8l-14-66c2-12 6-20 14-26z"
              fill="url(#nfHoodieDark)"
              stroke="#090301"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            {/* Hoodie Rim Light */}
            <path
              d="M292 246c10 8 18 22 22 44"
              stroke="#ffbe6b"
              strokeWidth="2.6"
              strokeLinecap="round"
              opacity="0.75"
            />
            {/* Wallet Chain */}
            <path
              d="M254 336c-8 16-2 32 14 38 14 5 28-4 32-18"
              stroke="#d9b282"
              strokeWidth="2.5"
              strokeDasharray="4 4"
              strokeLinecap="round"
              opacity="0.75"
            />

            {/* Reaching Front Arm */}
            <path
              d="M286 248c28-24 54-50 72-82l24 14c-18 38-44 68-74 92l-22-24z"
              fill="url(#nfHoodieDark)"
              stroke="#090301"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path
              d="M294 244c24-20 46-44 64-74"
              stroke="#ffca7a"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.85"
            />
            {/* Reaching Hand */}
            <path
              d="M362 164l8-20c2-5 9-3 8 2l-4 14 11-16c3-4 9-1 7 4l-9 16 12-10c4-3 9 2 5 6l-13 13 10-2c4-1 6 5 1 7l-19 5-17-19z"
              fill="url(#nfSkin)"
              stroke="#090301"
              strokeWidth="3"
              strokeLinejoin="round"
            />

            {/* Hood Collar */}
            <path
              d="M214 236c10-16 32-22 52-16 14 4 22 14 22 24-18 8-46 8-74-8z"
              fill="#190b05"
              stroke="#090301"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />

            {/* Head */}
            <ellipse
              cx="256"
              cy="196"
              rx="28"
              ry="31"
              transform="rotate(-10 256 196)"
              fill="url(#nfSkin)"
              stroke="#090301"
              strokeWidth="3.2"
            />
            {/* Startled Eyes & Mouth */}
            <ellipse cx="250" cy="196" rx="5.5" ry="6.5" fill="#fff9eb" stroke="#090301" strokeWidth="2.2" />
            <circle cx="251.5" cy="196" r="2.3" fill="#090301" />
            <ellipse cx="268" cy="192" rx="5.5" ry="6.5" fill="#fff9eb" stroke="#090301" strokeWidth="2.2" />
            <circle cx="269.5" cy="192" r="2.3" fill="#090301" />
            <ellipse cx="262" cy="211" rx="4.2" ry="3.2" fill="#2d0c05" />

            {/* Beanie + Playful Horns */}
            <path
              d="M225 186c2-22 18-36 38-34 18 2 28 16 26 34-20-6-42-4-64 0z"
              fill="#26130a"
              stroke="#090301"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            <path
              d="M223 184c20-6 44-7 67-1l1 10c-22-5-46-4-68 2l-1-11z"
              fill="#361c0f"
              stroke="#090301"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Left & Right Beanie Horns */}
            <path
              d="M236 160c-4-12 0-22 6-26 2 8 6 16 10 22l-16 4z"
              fill="#331a0e"
              stroke="#090301"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M268 154c4-11 10-18 17-20-1 9-1 18-4 24l-13-4z"
              fill="#442313"
              stroke="#090301"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Rim Highlight on Beanie & Face */}
            <path
              d="M266 154c12 4 20 14 21 26"
              stroke="#ffca7a"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.85"
            />
          </g>
        </svg>

        <div className="not-found-page__meta">
          <p className="not-found-page__caption">
            DREAM CRASHED. FILE MISSING.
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
                <span>Logic</span>
              </button>
              <button
                type="button"
                className="not-found-page__link"
                onClick={() => onNavigate('aesthetics')}
              >
                <span>Aesthetics</span>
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

      <div className="not-found-page__badge" aria-hidden="true">
        <span className="not-found-page__badge-top">SIGNAL LOST</span>
        <span className="not-found-page__badge-mid">404</span>
        <span className="not-found-page__badge-bot">PRAMUDITHA.DEV</span>
      </div>
    </main>
  );
}
