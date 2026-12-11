import { bengaluruAoi } from "../content";

export function HeroPanel() {
  return (
    <div className="sq-hero-panel">
      <div className="sq-panel-bar">
        <span className="sq-panel-bar-group">
          <span className="sq-pulse" aria-hidden="true" />
          SatQuery / Live AOI
        </span>
        <span>Optical · S2 L2A</span>
      </div>

      <div className="sq-frame">
        <img
          className="sq-frame-art"
          src="/case-studies/satquery/hero-aoi.jpg"
          alt="Sentinel-2 L2A true-colour view of the Bengaluru area of interest on 23 November 2026, showing dense vegetation, a stadium and surrounding urban fabric."
          width={1200}
          height={900}
          fetchPriority="high"
          decoding="async"
        />

        <span className="sq-grid" aria-hidden="true" />

        <span className="sq-frame-label sq-frame-label--tl">
          T43PGQ · 2 km AOI
        </span>
        <span className="sq-frame-label sq-frame-label--tr">T2 · 23 Nov 2026</span>
        <span className="sq-frame-label sq-frame-label--bl">
          {bengaluruAoi.lat.toFixed(4)}°N · {bengaluruAoi.lon.toFixed(4)}°E
        </span>
        <span className="sq-frame-label sq-frame-label--br">Cloud ≈0%</span>

        <span className="sq-crosshair" aria-hidden="true">
          <span />
          <span />
        </span>
      </div>

      <div className="sq-panel-foot">
        <span>Sentinel-2 L2A · 10 m</span>
        <span>2 km square</span>
        <span className="sq-panel-foot-accent">Real imagery</span>
      </div>
    </div>
  );
}
