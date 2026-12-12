import { policyResults, type PolicyResult } from "../content";

const MAX_VALUE = 12;
const MAX_SD = 1.5;
const MAX_MISS = 2.5;
const MAX_IMAGES = 24;

function valueTicks(max: number, steps = 4): number[] {
  return Array.from({ length: steps + 1 }, (_, index) => (max / steps) * index);
}

function Axis({
  max,
  format,
}: {
  max: number;
  format: (value: number) => string;
}) {
  return (
    <div className="arg-chart-axis" aria-hidden="true">
      {valueTicks(max).map((tick) => (
        <span key={tick}>{format(tick)}</span>
      ))}
    </div>
  );
}

function BarPanel({
  letter,
  title,
  unit,
  max,
  format,
  accessor,
  ariaLabel,
  showError,
}: {
  letter: string;
  title: string;
  unit: string;
  max: number;
  format: (value: number) => string;
  accessor: (result: PolicyResult) => number;
  ariaLabel: string;
  showError?: boolean;
}) {
  return (
    <section className="arg-figure-panel">
      <header className="arg-figure-panel-head">
        <span className="arg-figure-panel-letter">{letter}</span>
        <div>
          <h3>{title}</h3>
          <span className="arg-figure-panel-unit">{unit}</span>
        </div>
      </header>

      <div className="arg-bar-chart" role="img" aria-label={ariaLabel}>
        {policyResults.map((result) => {
          const value = accessor(result);
          const width = (value / max) * 100;
          const low = Math.max(0, (value - result.stdValue) / max) * 100;
          const high = Math.max(0, (value + result.stdValue) / max) * 100;

          return (
            <div className="arg-bar-row" key={`${letter}-${result.policy}`}>
              <span className="arg-bar-label">{result.policy}</span>
              <div className="arg-bar-track">
                <span
                  className={`arg-bar-fill arg-tone-${result.tone}`}
                  style={{ width: `${width}%` }}
                />
                {showError && (
                  <span
                    className="arg-bar-error"
                    style={{
                      left: `${low}%`,
                      width: `${Math.max(0.6, high - low)}%`,
                    }}
                  />
                )}
              </div>
              <span className="arg-bar-value">
                {format(value)}
                {showError && (
                  <span className="arg-bar-sub">± {result.stdValue.toFixed(3)}</span>
                )}
              </span>
            </div>
          );
        })}
        <Axis max={max} format={format} />
      </div>
    </section>
  );
}

function ScatterPanel() {
  const width = 520;
  const height = 300;
  const padding = { left: 48, right: 18, top: 22, bottom: 42 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const x = (images: number) => padding.left + (images / MAX_IMAGES) * plotWidth;
  const y = (value: number) =>
    padding.top + plotHeight - (value / MAX_VALUE) * plotHeight;

  return (
    <section className="arg-figure-panel arg-figure-panel--scatter">
      <header className="arg-figure-panel-head">
        <span className="arg-figure-panel-letter">E</span>
        <div>
          <h3>Value against image count</h3>
          <span className="arg-figure-panel-unit">
            the same number of images, a different allocation
          </span>
        </div>
      </header>

      <svg
        className="arg-scatter"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Scatter plot of mean total value against mean images taken. PPO: 21.6 images and 10.713 value. Greedy: 15.1 images and 8.959 value. FCFS: 22.0 images and 4.220 value. Random: 22.0 images and 4.166 value."
      >
        {[0, 3, 6, 9, 12].map((tick) => (
          <g key={tick}>
            <line
              x1={padding.left}
              x2={width - padding.right}
              y1={y(tick)}
              y2={y(tick)}
              stroke="rgba(132, 165, 208, 0.12)"
              strokeWidth="1"
            />
            <text
              x={padding.left - 9}
              y={y(tick) + 3.5}
              textAnchor="end"
              fill="rgba(150, 166, 188, 0.8)"
              fontSize="10"
              fontFamily="var(--font-mono), monospace"
            >
              {tick}
            </text>
          </g>
        ))}
        {[0, 6, 12, 18, 24].map((tick) => (
          <g key={`x-${tick}`}>
            <line
              y1={padding.top}
              y2={height - padding.bottom}
              x1={x(tick)}
              x2={x(tick)}
              stroke="rgba(132, 165, 208, 0.08)"
              strokeWidth="1"
            />
            <text
              x={x(tick)}
              y={height - padding.bottom + 16}
              textAnchor="middle"
              fill="rgba(150, 166, 188, 0.8)"
              fontSize="10"
              fontFamily="var(--font-mono), monospace"
            >
              {tick}
            </text>
          </g>
        ))}

        <line
          x1={x(22)}
          x2={x(22)}
          y1={padding.top}
          y2={height - padding.bottom}
          stroke="rgba(145, 184, 242, 0.22)"
          strokeDasharray="3 5"
          strokeWidth="1"
        />
        <text
          x={x(22) - 6}
          y={padding.top + 12}
          textAnchor="end"
          fill="rgba(145, 184, 242, 0.7)"
          fontSize="10"
          fontFamily="var(--font-mono), monospace"
        >
          22 images
        </text>

        {policyResults.map((result) => {
          const cx = x(result.meanImages);
          const cy = y(result.meanValue);
          const isPpo = result.policy === "PPO";
          const labelX = result.policy === "Greedy" ? -8 : 8;
          const labelAnchor = result.policy === "Greedy" ? "end" : "start";
          return (
            <g key={`point-${result.policy}`}>
              <circle
                cx={cx}
                cy={cy}
                r={isPpo ? 7 : 4.5}
                fill={isPpo ? "#67c7ad" : result.tone === "greedy" ? "#6aa7ff" : "#7889a3"}
                stroke={isPpo ? "rgba(8, 46, 39, 0.9)" : "rgba(8, 13, 22, 0.9)"}
                strokeWidth="1.2"
              />
              {isPpo && (
                <circle
                  cx={cx}
                  cy={cy}
                  r="12"
                  fill="none"
                  stroke="rgba(103, 199, 173, 0.35)"
                  strokeWidth="1"
                />
              )}
              <text
                x={cx + labelX}
                y={cy - 10}
                textAnchor={labelAnchor}
                fill={isPpo ? "#a5e4d6" : "rgba(210, 220, 234, 0.86)"}
                fontSize="10"
                fontWeight="600"
                fontFamily="var(--font-sans), sans-serif"
              >
                {result.policy}
              </text>
            </g>
          );
        })}

        <text
          x={padding.left + plotWidth / 2}
          y={height - 6}
          textAnchor="middle"
          fill="rgba(150, 166, 188, 0.75)"
          fontSize="10"
          fontFamily="var(--font-sans), sans-serif"
        >
          mean images taken
        </text>
        <text
          x={12}
          y={padding.top + plotHeight / 2}
          textAnchor="middle"
          fill="rgba(150, 166, 188, 0.75)"
          fontSize="10"
          fontFamily="var(--font-sans), sans-serif"
          transform={`rotate(-90 12 ${padding.top + plotHeight / 2})`}
        >
          mean total value
        </text>
      </svg>

      <div className="arg-scatter-note">
        <span>
          PPO and FCFS/Random occupy almost the same image budget. The vertical
          gap is the allocation effect.
        </span>
      </div>
    </section>
  );
}

export function ResultsFigure() {
  return (
    <div className="arg-results-figure">
      <div className="arg-results-figure-head">
        <span className="arg-kicker">Figure 03 · shared-seed evaluation</span>
        <span className="arg-results-figure-meta">
          20 episodes · 200 opportunities · seeds 9000–9019
        </span>
      </div>

      <div className="arg-figure-grid">
        <BarPanel
          letter="A"
          title="Mean effective value"
          unit="priority × (1 − cloud)"
          max={MAX_VALUE}
          format={(value) => value.toFixed(3)}
          accessor={(result) => result.meanValue}
          showError
          ariaLabel="Mean effective value by policy: PPO 10.713, Greedy 8.959, FCFS 4.220, Random 4.166. Error bars show one standard deviation."
        />
        <ScatterPanel />
        <BarPanel
          letter="B"
          title="Standard deviation"
          unit="lower is more consistent"
          max={MAX_SD}
          format={(value) => value.toFixed(3)}
          accessor={(result) => result.stdValue}
          ariaLabel="Standard deviation of total value by policy: PPO 0.470, Greedy 1.352, FCFS 0.539, Random 0.683."
        />
        <BarPanel
          letter="C"
          title="High-priority missed"
          unit="effective value ≥ 0.7"
          max={MAX_MISS}
          format={(value) => value.toFixed(1)}
          accessor={(result) => result.meanHighPriorityMissed}
          ariaLabel="Mean high-priority opportunities missed by policy: PPO 0.3, Greedy 0.0, FCFS 2.1, Random 2.2."
        />
        <BarPanel
          letter="D"
          title="Images taken"
          unit="successful captures"
          max={MAX_IMAGES}
          format={(value) => value.toFixed(1)}
          accessor={(result) => result.meanImages}
          ariaLabel="Mean images taken by policy: PPO 21.6, Greedy 15.1, FCFS 22.0, Random 22.0."
        />
      </div>

      <div className="arg-results-table-wrap">
        <table className="arg-results-table">
          <caption>Reported comparison over 20 shared-seed evaluation episodes</caption>
          <thead>
            <tr>
              <th scope="col">Policy</th>
              <th scope="col">Mean total value</th>
              <th scope="col">Std dev</th>
              <th scope="col">HP missed</th>
              <th scope="col">Images</th>
              <th scope="col">vs Greedy</th>
            </tr>
          </thead>
          <tbody>
            {policyResults.map((result) => (
              <tr key={`table-${result.policy}`} className={result.policy === "PPO" ? "is-ppo" : undefined}>
                <th scope="row">{result.policy}</th>
                <td data-label="Mean total value">{result.meanValue.toFixed(3)}</td>
                <td data-label="Std dev">{result.stdValue.toFixed(3)}</td>
                <td data-label="HP missed">{result.meanHighPriorityMissed.toFixed(1)}</td>
                <td data-label="Images">{result.meanImages.toFixed(1)}</td>
                <td data-label="vs Greedy">{result.vsGreedy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="arg-figure-caption">
        Error bars in panel A show ± one standard deviation across the 20
        seeded episodes. The repository does not report formal confidence
        intervals or hypothesis tests for these results; the table describes
        this evaluation rather than a general guarantee. Standard deviation is
        computed with NumPy&rsquo;s population convention in the evaluation
        script.
      </p>
    </div>
  );
}
