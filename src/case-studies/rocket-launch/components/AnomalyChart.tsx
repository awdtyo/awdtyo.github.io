import { createCurveGeometry, formatScore } from "../utils";

interface ReferenceLine {
  value: number;
  label: string;
  kind: "reference" | "threshold";
}

interface AnomalyChartProps {
  id: string;
  times: number[];
  errors: number[];
  peakTime: number;
  peakError: number;
  references: ReferenceLine[];
  tone: "detected" | "partial" | "missed";
  ariaDescription: string;
  caption: string;
}

const WIDTH = 1000;
const HEIGHT = 300;

const TONE_COLORS: Record<AnomalyChartProps["tone"], string> = {
  detected: "#91B8F2",
  partial: "#E8A84D",
  missed: "#C98585",
};

const GRID_COLOR = "#1E2430";
const REFERENCE_COLOR = "#6A7385";
const THRESHOLD_COLOR = "#E8A84D";
const BACKGROUND_COLOR = "#080B12";

function formatAxisTime(value: number): string {
  return value >= 1000 ? Math.round(value).toLocaleString("en-US") : `${Math.round(value)}`;
}

export function AnomalyChart({
  id,
  times,
  errors,
  peakTime,
  peakError,
  references,
  tone,
  ariaDescription,
  caption,
}: AnomalyChartProps) {
  const xMin = times[0] ?? 0;
  const xMax = times[times.length - 1] ?? 1;
  const yMax = Math.max(
    peakError,
    ...references.map((reference) => reference.value),
  ) * 1.1;
  const geometry = createCurveGeometry(times, errors, WIDTH, HEIGHT, yMax, xMin, xMax);

  const peakX = geometry.xForTime(peakTime);
  const peakY = geometry.yForError(peakError);

  const xTicks = Array.from({ length: 5 }, (_, index) => {
    const time = xMin + ((xMax - xMin) * index) / 4;
    return { time, x: geometry.xForTime(time) };
  });

  const toneColor = TONE_COLORS[tone];

  return (
    <figure
      className={`cs-chart cs-chart--${tone}`}
      aria-labelledby={`${id}-caption`}
    >
      <div className="cs-chart-legend">
        <span className="cs-chart-legend-item">
          <span className="cs-legend-swatch cs-legend-swatch--line" aria-hidden="true" />
          Reconstruction error
        </span>
        {references.map((reference) => (
          <span className="cs-chart-legend-item" key={reference.label}>
            <span
              className={`cs-legend-swatch cs-legend-swatch--${reference.kind}`}
              aria-hidden="true"
            />
            {reference.label} {formatScore(reference.value)}
          </span>
        ))}
        <span className="cs-chart-legend-peak">
          Peak {formatScore(peakError)} · {peakTime.toFixed(1)} s
        </span>
      </div>

      <div className="cs-chart-body">
        <div className="cs-chart-y" aria-hidden="true">
          <span>{formatScore(yMax, 1)}</span>
          <span>{formatScore(yMax / 2, 1)}</span>
          <span>0</span>
        </div>

        <div className="cs-chart-plot">
          <svg
            className="cs-chart-svg"
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            preserveAspectRatio="none"
            role="img"
            aria-labelledby={`${id}-title ${id}-desc`}
          >
            <title id={`${id}-title`}>Anomaly score over elapsed time</title>
            <desc id={`${id}-desc`}>{ariaDescription}</desc>

            <defs>
              <linearGradient id={`${id}-area`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={toneColor} stopOpacity="0.24" />
                <stop offset="100%" stopColor={toneColor} stopOpacity="0" />
              </linearGradient>
            </defs>

            {[0, 0.5, 1].map((fraction) => (
              <line
                key={fraction}
                x1="0"
                y1={HEIGHT * fraction}
                x2={WIDTH}
                y2={HEIGHT * fraction}
                stroke={GRID_COLOR}
                strokeWidth="1"
                opacity="0.8"
                vectorEffect="non-scaling-stroke"
              />
            ))}

            {references.map((reference) => {
              const y = geometry.yForError(reference.value);
              return (
                <line
                  key={`${reference.label}-${reference.value}`}
                  x1="0"
                  y1={y}
                  x2={WIDTH}
                  y2={y}
                  stroke={
                    reference.kind === "threshold"
                      ? THRESHOLD_COLOR
                      : REFERENCE_COLOR
                  }
                  strokeWidth="1"
                  strokeDasharray={reference.kind === "threshold" ? "4 6" : "8 6"}
                  opacity={reference.kind === "threshold" ? 0.85 : 0.55}
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}

            <path d={geometry.area} fill={`url(#${id}-area)`} />
            <path
              d={geometry.path}
              fill="none"
              stroke={toneColor}
              strokeWidth="1.7"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />

            <line
              x1={peakX}
              y1="0"
              x2={peakX}
              y2={HEIGHT}
              stroke={THRESHOLD_COLOR}
              strokeWidth="1"
              strokeDasharray="3 5"
              opacity="0.85"
              vectorEffect="non-scaling-stroke"
            />
            <circle
              cx={peakX}
              cy={peakY}
              r="4"
              fill={BACKGROUND_COLOR}
              stroke={THRESHOLD_COLOR}
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <div className="cs-chart-x" aria-hidden="true">
            {xTicks.map((tick, index) => (
              <span
                key={tick.time}
                className={
                  index === 1 || index === 2 || index === 3
                    ? "cs-chart-x-mid"
                    : undefined
                }
              >
                {formatAxisTime(tick.time)}
                {index === xTicks.length - 1 ? " s" : ""}
              </span>
            ))}
          </div>
        </div>
      </div>

      <figcaption id={`${id}-caption`} className="cs-chart-caption">
        {caption}
      </figcaption>
    </figure>
  );
}
