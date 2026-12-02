import type { PageType } from '../../types';
import { defaultVideoReels } from '../../services/contentStore';
import './filmstrip-section.css';

export interface FilmstripSectionProps {
  onNavigate?: (page: PageType) => void;
}

export default function FilmstripSection({ onNavigate }: FilmstripSectionProps) {
  const rowA = [...defaultVideoReels, ...defaultVideoReels];
  const rowB = [...defaultVideoReels.slice().reverse(), ...defaultVideoReels.slice().reverse()];

  return (
    <section
      id="motion-tape"
      className="filmstrip-section"
      aria-label="Motion Reels 35mm Filmstrip"
    >
      <div className="filmstrip-section__head">
        <span className="filmstrip-section__kicker">PRAMUDITHA · MOTION REELS</span>
        <h2 className="filmstrip-section__title">
          Frames in <em>Motion</em>
        </h2>
        <p className="filmstrip-section__note">
          #01 / Commercial edits, SaaS product launches, and VFX studies. Click any frame to watch.
        </p>
      </div>

      {/* Tilted 35mm Video Tape Row 1 (Forward Loop) */}
      <div className="filmstrip-band filmstrip-band--tilt-left">
        <div className="filmstrip-band__sprockets" aria-hidden="true" />
        <div className="filmstrip-band__viewport">
          <div className="filmstrip-band__track filmstrip-band__track--fwd">
            {rowA.map((reel, idx) => (
              <button
                key={`a-${reel.id}-${idx}`}
                type="button"
                className="filmstrip-frame"
                onClick={() => onNavigate?.('aesthetics')}
                aria-label={`Watch ${reel.title}`}
              >
                <img
                  src={reel.thumbnail}
                  alt={reel.title}
                  className="filmstrip-frame__img"
                  loading="lazy"
                />
                <span className="filmstrip-frame__meta">
                  <span>{String((idx % defaultVideoReels.length) + 1).padStart(2, '0')}</span>
                  <span>{reel.title}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="filmstrip-band__sprockets" aria-hidden="true" />
      </div>

      {/* Tilted 35mm Video Tape Row 2 (Reverse Loop) */}
      <div className="filmstrip-band filmstrip-band--tilt-right">
        <div className="filmstrip-band__sprockets" aria-hidden="true" />
        <div className="filmstrip-band__viewport">
          <div className="filmstrip-band__track filmstrip-band__track--rev">
            {rowB.map((reel, idx) => (
              <button
                key={`b-${reel.id}-${idx}`}
                type="button"
                className="filmstrip-frame"
                onClick={() => onNavigate?.('aesthetics')}
                aria-label={`Watch ${reel.title}`}
              >
                <img
                  src={reel.thumbnail}
                  alt={reel.title}
                  className="filmstrip-frame__img"
                  loading="lazy"
                />
                <span className="filmstrip-frame__meta">
                  <span>{reel.category}</span>
                  <span>{reel.title}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="filmstrip-band__sprockets" aria-hidden="true" />
      </div>
    </section>
  );
}
