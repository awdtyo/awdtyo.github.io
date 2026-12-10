import { crs7Curve } from "../curveData";
import { createCurveGeometry, formatScore } from "../utils";

const HERO_X_MIN = 860;
const HERO_X_MAX = 1340;
const HERO_Y_MAX = 8.2;
const HERO_WIDTH = 1000;
const HERO_HEIGHT = 200;

const heroIndices: number[] = [];
for (let i = 0; i < crs7Curve.times.length; i += 1) {
  const time = crs7Curve.times[i];
  if (time >= HERO_X_MIN && time <= HERO_X_MAX) heroIndices.push(i);
}

const heroTimes = heroIndices.map((index) => crs7Curve.times[index]);
const heroErrors = heroIndices.map((index) => crs7Curve.errors[index]);
const heroGeometry = createCurveGeometry(
  heroTimes,
  heroErrors,
  HERO_WIDTH,
  HERO_HEIGHT,
  HERO_Y_MAX,
  HERO_X_MIN,
  HERO_X_MAX,
);

const peakX = heroGeometry.xForTime(1206);
const normalP95Y = heroGeometry.yForError(0.49);
const thresholdY = heroGeometry.yForError(2.7932);
const peakY = heroGeometry.yForError(7.7429);

export function HeroSignalPanel() {
  return (
    <div className="cs-hero-panel">
      <div className="cs-panel-bar">
        <span className="cs-panel-bar-group">
          <span className="cs-status-dot" aria-hidden="true" />
          CRS-7 / ASCENT
        </span>
        <span className="cs-panel-bar-meta">OFFLINE ANALYSIS</span>
      </div>

      <div className="cs-frame">
        <svg
          className="cs-frame-art"
          viewBox="0 0 1000 420"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="csFrameSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#05070C" />
              <stop offset="68%" stopColor="#0A101A" />
              <stop offset="100%" stopColor="#111A27" />
            </linearGradient>
            <linearGradient id="csPlumeCore" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F6FAFF" stopOpacity="0.95" />
              <stop offset="30%" stopColor="#CBE0FF" stopOpacity="0.9" />
              <stop offset="68%" stopColor="#91B8F2" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#91B8F2" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="csPlumeGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#A8C8F5" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#91B8F2" stopOpacity="0" />
            </linearGradient>
            <filter id="csPlumeBlur" x="-40%" y="-20%" width="180%" height="150%">
              <feGaussianBlur stdDeviation="18" />
            </filter>
            <filter id="csPlumeSoft" x="-30%" y="-20%" width="160%" height="150%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>

          <rect width="1000" height="420" fill="url(#csFrameSky)" />

          <g opacity="0.14" stroke="#91B8F2" strokeWidth="1">
            {[100, 200, 300, 400, 500, 600, 700, 800, 900].map((x) => (
              <line key={`v${x}`} x1={x} y1="0" x2={x} y2="420" />
            ))}
            {[70, 140, 210, 280, 350].map((y) => (
              <line key={`h${y}`} x1="0" y1={y} x2="1000" y2={y} />
            ))}
          </g>

          <g opacity="0.4">
            <circle cx="160" cy="92" r="1.4" fill="#F2F4F8" />
            <circle cx="235" cy="146" r="1" fill="#F2F4F8" />
            <circle cx="760" cy="78" r="1.2" fill="#F2F4F8" />
            <circle cx="858" cy="150" r="1.6" fill="#F2F4F8" />
            <circle cx="690" cy="116" r="1" fill="#F2F4F8" />
          </g>

          <ellipse
            cx="510"
            cy="318"
            rx="200"
            ry="86"
            fill="url(#csPlumeGlow)"
            filter="url(#csPlumeBlur)"
          />

          <g filter="url(#csPlumeSoft)">
            <path
              d="M510 150 C478 192 458 244 452 324 C466 302 486 282 510 274 C534 282 554 302 568 324 C562 244 542 192 510 150 Z"
              fill="url(#csPlumeCore)"
              opacity="0.92"
            />
            <ellipse cx="510" cy="282" rx="34" ry="74" fill="#EAF2FF" opacity="0.55" />
          </g>

          <g opacity="0.5">
            <path
              d="M510 108 L518 138 L518 190 L502 190 L502 138 Z"
              fill="#DCE8F8"
            />
            <path d="M510 96 L518 112 L502 112 Z" fill="#F2F4F8" />
            <rect x="496" y="188" width="28" height="5" rx="1" fill="#91B8F2" opacity="0.7" />
          </g>

          <rect
            x="408"
            y="76"
            width="204"
            height="268"
            fill="none"
            stroke="#91B8F2"
            strokeWidth="1.5"
            strokeDasharray="7 6"
            opacity="0.8"
          />
          <g stroke="#91B8F2" strokeWidth="2" opacity="0.95">
            <path d="M396 92 L396 76 L412 76" fill="none" />
            <path d="M608 76 L624 76 L624 92" fill="none" />
            <path d="M624 328 L624 344 L608 344" fill="none" />
            <path d="M412 344 L396 344 L396 328" fill="none" />
          </g>

          <line
            x1="408"
            y1="210"
            x2="612"
            y2="210"
            stroke="#91B8F2"
            strokeWidth="1"
            strokeDasharray="2 8"
            opacity="0.45"
          />
          <line
            x1="510"
            y1="76"
            x2="510"
            y2="344"
            stroke="#91B8F2"
            strokeWidth="1"
            strokeDasharray="2 8"
            opacity="0.28"
          />

          <line
            className="cs-frame-scan"
            x1="0"
            y1="0"
            x2="1000"
            y2="0"
            stroke="#A8C8F5"
            strokeWidth="1"
            opacity="0.24"
          />
        </svg>

        <span className="cs-frame-label cs-frame-label--tl">ROI · PLUME</span>
        <span className="cs-frame-label cs-frame-label--tr">T+1206.0 s</span>
        <span className="cs-frame-label cs-frame-label--bl">FRAME 02412 / 03213</span>
        <span className="cs-frame-label cs-frame-label--br">SCORE 7.74</span>
        <span className="cs-frame-schematic">SCHEMATIC ANALYSIS FRAME</span>
      </div>

      <div className="cs-signal">
        <div className="cs-signal-head">
          <span>Reconstruction error / elapsed seconds</span>
          <span className="cs-signal-peak">PEAK {formatScore(7.7429)}</span>
        </div>
        <div className="cs-signal-plot">
          <svg
            viewBox={`0 0 ${HERO_WIDTH} ${HERO_HEIGHT}`}
            preserveAspectRatio="none"
            role="img"
            aria-label="CRS-7 reconstruction error between 860 and 1340 seconds, with a peak of 7.74 at 1206 seconds."
          >
            <defs>
              <linearGradient id="csHeroArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#91B8F2" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#91B8F2" stopOpacity="0" />
              </linearGradient>
            </defs>

            {[0.25, 0.5, 0.75].map((fraction) => (
              <line
                key={fraction}
                x1="0"
                y1={HERO_HEIGHT * fraction}
                x2={HERO_WIDTH}
                y2={HERO_HEIGHT * fraction}
                stroke="#91B8F2"
                strokeWidth="1"
                opacity="0.1"
                vectorEffect="non-scaling-stroke"
              />
            ))}

            <line
              x1="0"
              y1={normalP95Y}
              x2={HERO_WIDTH}
              y2={normalP95Y}
              stroke="#929BAA"
              strokeWidth="1"
              strokeDasharray="6 6"
              opacity="0.6"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1="0"
              y1={thresholdY}
              x2={HERO_WIDTH}
              y2={thresholdY}
              stroke="#E8A84D"
              strokeWidth="1"
              strokeDasharray="3 5"
              opacity="0.72"
              vectorEffect="non-scaling-stroke"
            />

            <path d={heroGeometry.area} fill="url(#csHeroArea)" />
            <path
              d={heroGeometry.path}
              fill="none"
              stroke="#91B8F2"
              strokeWidth="1.6"
              vectorEffect="non-scaling-stroke"
            />

            <line
              x1={peakX}
              y1="0"
              x2={peakX}
              y2={HERO_HEIGHT}
              stroke="#E8A84D"
              strokeWidth="1"
              strokeDasharray="3 4"
              opacity="0.8"
              vectorEffect="non-scaling-stroke"
            />
            <circle
              cx={peakX}
              cy={peakY}
              r="4"
              fill="#080B12"
              stroke="#E8A84D"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
        <div className="cs-signal-axis" aria-hidden="true">
          <span>860 s</span>
          <span>1,100 s</span>
          <span>1,340 s</span>
        </div>
      </div>

      <div className="cs-panel-foot">
        <span>NORMAL P95 · 0.49</span>
        <span>ALARM THRESHOLD · 2.79</span>
        <span className="cs-panel-foot-accent">2 FPS SAMPLING</span>
      </div>
    </div>
  );
}
