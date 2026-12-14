import { useId } from 'react';
import './reacting-grid-loader.css';

export interface ReactingGridLoaderProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  fullscreen?: boolean;
  className?: string;
}

export default function ReactingGridLoader({
  size = 'md',
  label,
  fullscreen = false,
  className = '',
}: ReactingGridLoaderProps) {
  const uid = useId().replace(/:/g, '');
  const gradLimeCyan = `obl-lime-cyan-${uid}`;
  const gradBlueViolet = `obl-blue-violet-${uid}`;
  const gradCoralGold = `obl-coral-gold-${uid}`;

  const loaderEl = (
    <div
      className={`rgl-loader rgl-loader--${size} ${className}`}
      role="status"
      aria-label={label || 'Loading'}
    >
      <div className="obl-stage" aria-hidden="true">
        <svg className="obl-svg" viewBox="0 0 120 120">
          <defs>
            <linearGradient id={gradLimeCyan} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#c8ff00" />
              <stop offset="55%" stopColor="#34d399" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
            <linearGradient id={gradBlueViolet} x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="55%" stopColor="#818cf8" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
            <linearGradient id={gradCoralGold} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="55%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#c8ff00" />
            </linearGradient>
          </defs>

          {/* Back Orbital Ribbons */}
          <g className="obl-ribbons-back">
            <ellipse
              cx="60"
              cy="60"
              rx="46"
              ry="19"
              transform="rotate(-28 60 60)"
              className="obl-ribbon obl-ribbon--1"
              stroke={`url(#${gradBlueViolet})`}
            />
            <ellipse
              cx="60"
              cy="60"
              rx="44"
              ry="17"
              transform="rotate(34 60 60)"
              className="obl-ribbon obl-ribbon--2"
              stroke={`url(#${gradCoralGold})`}
            />
          </g>

          {/* Expressive Morphing Obsidian Blob */}
          <g className="obl-body-group">
            <circle cx="60" cy="60" r="34" className="obl-blob" />

            {/* Pill-Shaped Expressive Eyes */}
            <g className="obl-eyes">
              <rect
                x="63"
                y="43"
                width="6.5"
                height="13.5"
                rx="3.25"
                transform="rotate(-14 66.25 49.75)"
                className="obl-eye"
              />
              <rect
                x="74.5"
                y="40.5"
                width="5.8"
                height="12.5"
                rx="2.9"
                transform="rotate(-14 77.4 46.75)"
                className="obl-eye"
              />
            </g>
          </g>

          {/* Front Whipping Gradient Ribbon */}
          <g className="obl-ribbons-front">
            <ellipse
              cx="60"
              cy="60"
              rx="47"
              ry="20"
              transform="rotate(14 60 60)"
              className="obl-ribbon obl-ribbon--3"
              stroke={`url(#${gradLimeCyan})`}
            />
          </g>

          {/* Compressed-Phase Orbiting Satellites */}
          <g className="obl-satellites">
            <circle cx="60" cy="24" r="3.4" fill="#c8ff00" className="obl-sat obl-sat--1" />
            <circle cx="93" cy="68" r="2.8" fill="#38bdf8" className="obl-sat obl-sat--2" />
            <circle cx="31" cy="74" r="3.1" fill="#a855f7" className="obl-sat obl-sat--3" />
          </g>
        </svg>
      </div>
      {label && <span className="rgl-label">{label}</span>}
    </div>
  );

  if (fullscreen) {
    return (
      <div className="rgl-fullscreen" role="presentation">
        {loaderEl}
      </div>
    );
  }

  return loaderEl;
}
