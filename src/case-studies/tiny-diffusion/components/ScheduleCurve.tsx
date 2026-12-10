import { schedulePoints } from "../content";
import { alphaBarAt } from "./diffusionArt";

const WIDTH = 760;
const HEIGHT = 280;
const PAD = { top: 22, right: 20, bottom: 40, left: 46 };
const PLOT_W = WIDTH - PAD.left - PAD.right;
const PLOT_H = HEIGHT - PAD.top - PAD.bottom;

function xFor(t: number): number {
  return PAD.left + (t / 999) * PLOT_W;
}

function yFor(value: number): number {
  return PAD.top + (1 - value) * PLOT_H;
}

const SAMPLES = Array.from({ length: 120 }, (_, index) => {
  const t = Math.round((index / 119) * 999);
  return { t, value: Math.sqrt(alphaBarAt(t)) };
});

const LINE = SAMPLES.map(
  (sample, index) =>
    `${index === 0 ? "M" : "L"} ${xFor(sample.t).toFixed(2)} ${yFor(
      sample.value,
    ).toFixed(2)}`,
).join(" ");

const DDIM_MARKS = [999, 856, 713, 570, 428, 285, 142, 0];

export function ScheduleCurve() {
  return (
    <div className="td-schedule">
      <div className="td-schedule-head">
        <div>
          <span className="td-kicker">Signal decay</span>
          <h3 className="td-h3">√ᾱ_t across the 1,000-step schedule</h3>
        </div>
        <span className="td-schedule-note">
          Computed from configs · not measured
        </span>
      </div>

      <div className="td-schedule-plot">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label="Line chart of the signal coefficient square-root alpha bar from 1 at timestep 0 to near 0 at timestep 999. The curve falls slowly until roughly timestep 300, then steeply."
        >
          {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
            <g key={tick}>
              <line
                x1={PAD.left}
                x2={WIDTH - PAD.right}
                y1={yFor(tick)}
                y2={yFor(tick)}
                className="td-chart-grid"
              />
              <text
                x={PAD.left - 10}
                y={yFor(tick) + 4}
                textAnchor="end"
                className="td-chart-tick"
              >
                {tick.toFixed(2)}
              </text>
            </g>
          ))}

          {[0, 250, 500, 750, 999].map((tick) => (
            <g key={tick}>
              <line
                x1={xFor(tick)}
                x2={xFor(tick)}
                y1={PAD.top}
                y2={HEIGHT - PAD.bottom}
                className="td-chart-grid td-chart-grid--v"
              />
              <text
                x={xFor(tick)}
                y={HEIGHT - PAD.bottom + 20}
                textAnchor="middle"
                className="td-chart-tick"
              >
                {tick}
              </text>
            </g>
          ))}

          {DDIM_MARKS.map((mark) => (
            <line
              key={mark}
              x1={xFor(mark)}
              x2={xFor(mark)}
              y1={HEIGHT - PAD.bottom - 6}
              y2={HEIGHT - PAD.bottom + 4}
              className="td-chart-mark"
            />
          ))}

          <path d={LINE} className="td-chart-line" />

          {schedulePoints.map((point) => {
            const value = Math.sqrt(point.alphaBar);
            const anchor = point.t > 600 ? "end" : "start";
            const dx = point.t > 600 ? -10 : 10;
            return (
              <g key={point.t}>
                <circle
                  cx={xFor(point.t)}
                  cy={yFor(value)}
                  r={4}
                  className="td-chart-point"
                />
                <text
                  x={xFor(point.t) + dx}
                  y={yFor(value) - 10}
                  textAnchor={anchor}
                  className="td-chart-label"
                >
                  t {point.t} · {value.toFixed(3)}
                </text>
              </g>
            );
          })}

          <text
            x={PAD.left}
            y={14}
            className="td-chart-axis-title"
          >
            signal coefficient √ᾱ_t
          </text>
          <text
            x={WIDTH - PAD.right}
            y={HEIGHT - 4}
            textAnchor="end"
            className="td-chart-axis-title"
          >
            training timestep t →
          </text>
        </svg>
      </div>

      <dl className="td-schedule-table">
        {schedulePoints.map((point) => (
          <div key={point.t}>
            <dt>t {point.t}</dt>
            <dd>
              <strong>ᾱ {point.alphaBar < 0.001 ? point.alphaBar.toExponential(2) : point.alphaBar.toFixed(4)}</strong>
              <span>√ᾱ {point.sqrtAlphaBar.toFixed(4)}</span>
              <span>√(1−ᾱ) {point.sqrtOneMinusAlphaBar.toFixed(4)}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const equations = [
  {
    label: "Forward marginal",
    formula: "x_t = √ᾱ_t · x₀ + √(1 − ᾱ_t) · ε",
    note: "One closed form; no iterative noising needed.",
  },
  {
    label: "Velocity target",
    formula: "v = √ᾱ_t · ε − √(1 − ᾱ_t) · x₀",
    note: "The network regresses v instead of ε.",
  },
  {
    label: "Recover the image",
    formula: "x̂₀ = √ᾱ_t · x_t − √(1 − ᾱ_t) · v̂",
    note: "Used inside every DDIM step.",
  },
  {
    label: "Recover the noise",
    formula: "ε̂ = √(1 − ᾱ_t) · x_t + √ᾱ_t · v̂",
    note: "Both reconstructions are needed for the update.",
  },
  {
    label: "DDIM update · η = 0",
    formula: "x_{t−1} = √ᾱ_{t−1} · x̂₀ + √(1 − ᾱ_{t−1}) · ε̂",
    note: "No stochastic term; the path is deterministic.",
  },
];

export function DiffusionEquations() {
  return (
    <div className="td-equations">
      {equations.map((equation, index) => (
        <article className="td-equation" key={equation.label}>
          <span className="td-equation-index" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div>
            <span className="td-equation-label">{equation.label}</span>
            <code className="td-equation-formula">{equation.formula}</code>
            <p>{equation.note}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
