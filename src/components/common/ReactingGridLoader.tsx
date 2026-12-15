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
  const loaderEl = (
    <div
      className={`rgl-loader rgl-loader--${size} ${className}`}
      role="status"
      aria-label={label || 'Loading'}
    >
      <div className="obl-stage" aria-hidden="true">
        <svg className="obl-svg" viewBox="0 0 120 120">
          <g className="obl-body-group">
            <circle cx="60" cy="60" r="34" className="obl-blob" />

            <g className="obl-eyes">
              <rect
                x="63"
                y="42"
                width="6.8"
                height="14.5"
                rx="3.4"
                transform="rotate(-14 66.4 49.25)"
                className="obl-eye obl-eye--left"
              />
              <rect
                x="75"
                y="39.5"
                width="6.2"
                height="13.5"
                rx="3.1"
                transform="rotate(-14 78.1 46.25)"
                className="obl-eye obl-eye--right"
              />
            </g>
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
