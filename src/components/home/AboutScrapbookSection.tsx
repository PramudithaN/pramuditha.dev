import type { PageType } from '../../types';
import './about-scrapbook.css';

export interface AboutScrapbookSectionProps {
  onNavigate?: (page: PageType) => void;
}

export default function AboutScrapbookSection(_props: AboutScrapbookSectionProps) {
  return (
    <section
      id="about-dossier"
      className="about-exhibit"
      aria-label="About Pramuditha Nadun"
    >
      <div className="about-exhibit__tiles" aria-hidden="true" />

      <div className="about-exhibit__inner">
        {/* Single Unified Editorial Exhibition Grid */}
        <div className="about-exhibit__grid">
          {/* Left Column: Year, Condensed Title & Bio */}
          <div className="about-exhibit__left">
            <div className="about-exhibit__watermark" aria-hidden="true">
              PN
            </div>
            <span className="about-exhibit__year">2026</span>
            <h1 className="about-exhibit__heading">
              <span>ENGINEER WITH</span>
              <span className="about-exhibit__heading-sub">INTENTION</span>
            </h1>
            <p className="about-exhibit__bio">
              Software Engineer on the LOLC Technologies Fusion X Team
              (2024 - Present), building resilient core banking and enterprise
              lending systems across React, TypeScript, Spring Boot, and
              ArgoCD. Rooted in Mahinda College, Galle, combining structured
              systems engineering with AI/ML pipelines, static analysis tooling,
              and intentional visual design from Colombo, Sri Lanka.
            </p>
          </div>

          {/* Center Column: Theme-Aligned Graduation Art + Education Context */}
          <div className="about-exhibit__center">
            <div className="about-exhibit__frame-wrap">
              <div className="about-exhibit__frame-backing" aria-hidden="true" />
              <figure className="about-exhibit__frame">
                <img
                  src="/images/about/westminster-graduate-2026.avif"
                  alt="Pramuditha Nadun, University of Westminster Graduate 2026 editorial illustration"
                  className="about-exhibit__photo"
                />
              </figure>
            </div>

            {/* Education & Stylized Map Tile */}
            <div className="about-exhibit__context">
              <div className="about-exhibit__context-text">
                <h2 className="about-exhibit__context-title">
                  UNIVERSITY OF WESTMINSTER · IIT COLOMBO
                </h2>
                <p className="about-exhibit__context-copy">
                  BSc (Hons) Software Engineering (Upper Second Class,
                  2022 - 2026). Graduate 2026, shipping production enterprise
                  software alongside full-stack studies.
                </p>
              </div>

              <div className="about-exhibit__map-card" aria-hidden="true">
                <img
                  src="/images/about/colombo-dark-map.avif"
                  alt="Colombo, Sri Lanka dark-mode map"
                  className="about-exhibit__map-img"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Editorial Italic Quote & Quick Dossier */}
          <aside className="about-exhibit__right">
            <span className="about-exhibit__quote-mark" aria-hidden="true">
              &ldquo;
            </span>
            <blockquote className="about-exhibit__quote">
              Clean architecture and intentional design are two halves of the
              same craft.
            </blockquote>
            <cite className="about-exhibit__cite">- PRAMUDITHA NADUN</cite>

            <dl className="about-exhibit__facts">
              <div className="about-exhibit__fact">
                <dt>CURRENT ROLE</dt>
                <dd>Software Engineer, LOLC Fusion X</dd>
              </div>
              <div className="about-exhibit__fact">
                <dt>EDUCATION</dt>
                <dd>BSc (Hons) Software Engineering, UoW / IIT</dd>
              </div>
              <div className="about-exhibit__fact">
                <dt>ALMA MATER</dt>
                <dd>Mahinda College, Galle</dd>
              </div>
              <div className="about-exhibit__fact">
                <dt>BASE</dt>
                <dd>Colombo / Nugegoda, Sri Lanka</dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </section>
  );
}
