import { Info } from "lucide-react";

function Frame({
  src,
  alt,
  tag,
  caption,
}: {
  src: string;
  alt: string;
  tag: string;
  caption: string;
}) {
  return (
    <figure className="sq-compare-frame">
      <div className="sq-compare-img">
        <img src={src} alt={alt} loading="lazy" decoding="async" width={900} height={900} />
        <span className="sq-viewer-grid" aria-hidden="true" />
        <span className="sq-viewer-tag">{tag}</span>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function OpticalSarCompare() {
  return (
    <div className="sq-compare">
      <div className="sq-compare-grid">
        <Frame
          src="/case-studies/satquery/s2-2026-11-23.jpg"
          alt="Sentinel-2 optical true-colour crop of the Bengaluru AOI on 23 November 2026."
          tag="OPTICAL · S2 L2A"
          caption="True colour, 23 Nov 2026. Colour carries land cover and moisture."
        />
        <Frame
          src="/case-studies/satquery/s1-vv-2026-12-08.jpg"
          alt="Sentinel-1 RTC VV radar crop of the same Bengaluru AOI on 8 December 2026, displayed as stretched grayscale."
          tag="SAR · S1 RTC VV"
          caption="VV backscatter, 8 Dec 2026, stretched for display. Brightness is structure, not colour."
        />
      </div>

      <div className="sq-compare-notes">
        <div>
          <h3 className="sq-h3">What the pair is for</h3>
          <p>
            Optical frames are intuitive but blind under cloud and at night. SAR
            sees structure and surface roughness regardless of light, but its
            speckle and geometry are harder to read. Pairing them is the point of
            the fusion route.
          </p>
        </div>
        <div>
          <h3 className="sq-h3">What is not claimed</h3>
          <p>
            These two frames come from different dates and passes and are not
            registered pixel-for-pixel here. Fusion runs on the stage-2 VRSBench
            adapter, not a dedicated SAR model, and this page reports no fusion
            accuracy figure.
          </p>
        </div>
      </div>
    </div>
  );
}

export function BiTemporalCompare() {
  return (
    <div className="sq-compare">
      <div className="sq-compare-grid">
        <Frame
          src="/case-studies/satquery/s2-2026-03-28.jpg"
          alt="Sentinel-2 true-colour crop of the Bengaluru AOI on 28 March 2026."
          tag="T1 · 28 MAR 2026"
          caption="T1 · cloud 4.66%. Haze and a lower sun angle soften the scene."
        />
        <Frame
          src="/case-studies/satquery/s2-2026-11-23.jpg"
          alt="Sentinel-2 true-colour crop of the Bengaluru AOI on 23 November 2026."
          tag="T2 · 23 NOV 2026"
          caption="T2 · cloud ≈0%. Clearer air and a higher sun angle."
        />
      </div>

      <div className="sq-delta">
        <div className="sq-delta-head">
          <h3 className="sq-h3">Measured heuristic delta · T2 − T1</h3>
          <span>backend/utils/chart.py</span>
        </div>
        <div className="sq-delta-rows">
          {[
            { label: "bare", value: 1.7 },
            { label: "urban", value: 1.6 },
            { label: "other", value: -3.3 },
          ].map((row) => (
            <div className="sq-delta-row" key={row.label}>
              <span>{row.label}</span>
              <span className="sq-delta-track">
                <span
                  className={`sq-delta-fill${row.value < 0 ? " is-negative" : ""}`}
                  style={{ width: `${(Math.abs(row.value) / 3.3) * 100}%` }}
                />
              </span>
              <span className="sq-delta-value">
                {row.value > 0 ? "+" : ""}
                {row.value.toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
        <p className="sq-delta-note">
          <Info size={14} strokeWidth={2} aria-hidden="true" />
          On this pair the classifier moves only a few points between March and
          November. That is consistent with season, haze and sun angle, and is
          not a measured rate of urban growth.
        </p>
      </div>
    </div>
  );
}
