import { useState } from "react";
import type { KeyboardEvent } from "react";
import {
  ArrowRight,
  MousePointerClick,
  RotateCcw,
  TriangleAlert,
} from "lucide-react";
import {
  gestureActions,
  gestureFacts,
  gestureSteps,
} from "../content";

type Gesture = keyof typeof gestureActions;

const GESTURES: Gesture[] = ["single", "double"];

const WAVE = {
  x0: 46,
  x1: 600,
  baseline: 170,
  threshold: 104,
  peak: 70,
  msToPx: 0.554,
};

const TAP_TIMES = {
  single: [170],
  double: [160, 360],
};

function wavePath(gesture: Gesture): string {
  const taps = TAP_TIMES[gesture];
  const first = WAVE.x0 + taps[0] * WAVE.msToPx;
  const parts = [`M ${WAVE.x0} ${WAVE.baseline}`];

  parts.push(`L ${first - 9} ${WAVE.baseline}`);
  parts.push(`L ${first} ${WAVE.peak}`);
  parts.push(`L ${first + 9} ${WAVE.baseline}`);

  if (gesture === "double" && taps[1] !== undefined) {
    const second = WAVE.x0 + taps[1] * WAVE.msToPx;
    parts.push(`L ${second - 9} ${WAVE.baseline}`);
    parts.push(`L ${second} ${WAVE.peak}`);
    parts.push(`L ${second + 9} ${WAVE.baseline}`);
  }

  parts.push(`L ${WAVE.x1} ${WAVE.baseline}`);
  return parts.join(" ");
}

export function GestureExplorer() {
  const [gesture, setGesture] = useState<Gesture>("single");
  const action = gestureActions[gesture];
  const ActionIcon = gesture === "single" ? MousePointerClick : RotateCcw;
  const taps = TAP_TIMES[gesture];
  const firstTapX = WAVE.x0 + taps[0] * WAVE.msToPx;
  const windowEndX = firstTapX + 500 * WAVE.msToPx;
  const isDouble = gesture === "double";

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const nextIndex =
      event.key === "ArrowRight"
        ? (index + 1) % GESTURES.length
        : (index - 1 + GESTURES.length) % GESTURES.length;
    const next = GESTURES[nextIndex];
    setGesture(next);
    document.getElementById(`mk-gesture-${next}`)?.focus();
  };

  const waveLabel = isDouble
    ? "Accelerometer magnitude trace with two threshold crossings 200 milliseconds apart, inside a 500 millisecond window."
    : "Accelerometer magnitude trace with one threshold crossing, followed by a 500 millisecond waiting window.";

  return (
    <div className="mk-gesture">
      <div className="mk-gesture-head">
        <span className="mk-kicker">Gesture explorer</span>
        <span className="mk-gesture-head-meta">
          Browser demonstration · no sensor connected
        </span>
      </div>

      <div
        className="mk-gesture-tabs"
        role="tablist"
        aria-label="Gesture demonstration"
      >
        {GESTURES.map((option, index) => {
          const isActive = option === gesture;
          const item = gestureActions[option];
          return (
            <button
              type="button"
              key={option}
              id={`mk-gesture-${option}`}
              className={`mk-gesture-tab${isActive ? " is-active" : ""}`}
              role="tab"
              aria-selected={isActive}
              aria-controls="mk-gesture-action"
              tabIndex={isActive ? 0 : -1}
              onClick={() => setGesture(option)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              <span className="mk-gesture-tab-name">
                {option === "single" ? "Single tap" : "Double tap"}
              </span>
              <span className="mk-gesture-tab-action">{item.title}</span>
            </button>
          );
        })}
      </div>

      <div className="mk-gesture-body">
        <div className="mk-gesture-viz">
          <svg
            viewBox="0 0 640 240"
            role="img"
            aria-label={waveLabel}
            className="mk-gesture-svg"
          >
            <defs>
              <linearGradient id="mk-wave-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(143, 227, 143, 0.18)" />
                <stop offset="100%" stopColor="rgba(143, 227, 143, 0)" />
              </linearGradient>
            </defs>

            <g className="mk-gesture-grid" aria-hidden="true">
              {[46, 150, 254, 358, 462, 566, 600].map((x) => (
                <line key={`v-${x}`} x1={x} y1={48} x2={x} y2={196} />
              ))}
              {[104, 137, 170].map((y) => (
                <line key={`h-${y}`} x1={WAVE.x0} y1={y} x2={WAVE.x1} y2={y} />
              ))}
            </g>

            <rect
              x={firstTapX}
              y={WAVE.peak - 12}
              width={windowEndX - firstTapX}
              height={WAVE.baseline - WAVE.peak + 12}
              className="mk-gesture-window"
            />

            <line
              x1={WAVE.x0}
              y1={WAVE.threshold}
              x2={WAVE.x1}
              y2={WAVE.threshold}
              className="mk-gesture-threshold"
            />
            <text
              x={WAVE.x0 + 4}
              y={WAVE.threshold - 8}
              className="mk-gesture-svg-label"
            >
              tap threshold · +4.0 m/s² above gravity
            </text>

            <line
              x1={WAVE.x0}
              y1={WAVE.baseline}
              x2={WAVE.x1}
              y2={WAVE.baseline}
              className="mk-gesture-baseline"
            />
            <text
              x={WAVE.x1 - 4}
              y={WAVE.baseline - 8}
              textAnchor="end"
              className="mk-gesture-svg-label mk-gesture-svg-label--muted"
            >
              gravity baseline
            </text>

            <path
              d={`${wavePath(gesture)} L ${WAVE.x1} ${WAVE.baseline}`}
              className="mk-gesture-wave"
              fill="none"
            />
            <path
              d={`${wavePath(gesture)} L ${WAVE.x0} ${WAVE.baseline} Z`}
              className="mk-gesture-wave-fill"
              fill="url(#mk-wave-fill)"
            />

            <line
              x1={firstTapX}
              y1={WAVE.peak - 26}
              x2={firstTapX}
              y2={WAVE.baseline + 8}
              className="mk-gesture-t0"
            />
            <text
              x={firstTapX + 5}
              y={WAVE.peak - 30}
              className="mk-gesture-svg-label mk-gesture-svg-label--green"
            >
              T0
            </text>

            {isDouble && taps[1] !== undefined ? (
              <g>
                <circle
                  cx={WAVE.x0 + taps[1] * WAVE.msToPx}
                  cy={WAVE.peak}
                  r={4}
                  className="mk-gesture-point"
                />
                <text
                  x={WAVE.x0 + taps[1] * WAVE.msToPx + 10}
                  y={WAVE.peak + 4}
                  className="mk-gesture-svg-label mk-gesture-svg-label--amber"
                >
                  second crossing
                </text>
              </g>
            ) : null}

            <g className="mk-gesture-window-bracket">
              <line
                x1={firstTapX}
                y1={204}
                x2={firstTapX}
                y2={196}
                className="mk-gesture-bracket-line"
              />
              <line
                x1={firstTapX}
                y1={200}
                x2={windowEndX}
                y2={200}
                className="mk-gesture-bracket-line"
              />
              <line
                x1={windowEndX}
                y1={204}
                x2={windowEndX}
                y2={196}
                className="mk-gesture-bracket-line"
              />
            </g>
            <text
              x={(firstTapX + windowEndX) / 2}
              y={219}
              textAnchor="middle"
              className="mk-gesture-svg-label"
            >
              500 ms window
            </text>

            <text
              x={WAVE.x0}
              y={234}
              className="mk-gesture-svg-label mk-gesture-svg-label--muted"
            >
              0 ms
            </text>
            <text
              x={WAVE.x1}
              y={234}
              textAnchor="end"
              className="mk-gesture-svg-label mk-gesture-svg-label--muted"
            >
              1000 ms
            </text>
          </svg>
        </div>

        <div
          className={`mk-gesture-action mk-gesture-action--${action.tone}`}
          id="mk-gesture-action"
          role="tabpanel"
          aria-labelledby={`mk-gesture-${gesture}`}
        >
          <span className="mk-kicker">Documented action</span>
          <div className="mk-gesture-action-title">
            <span className="mk-gesture-action-icon" aria-hidden="true">
              <ActionIcon size={20} strokeWidth={1.8} />
            </span>
            <strong>{action.title}</strong>
            <span>{action.subtitle}</span>
          </div>
          <p>{action.detail}</p>
          <div className="mk-gesture-timing">
            <TriangleAlert size={14} strokeWidth={1.8} aria-hidden="true" />
            <span>{action.timing}</span>
          </div>
        </div>
      </div>

      <dl className="mk-gesture-facts">
        {gestureFacts.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>
              <strong>{fact.value}</strong>
              <span>{fact.note}</span>
            </dd>
          </div>
        ))}
      </dl>

      <ol className="mk-gesture-steps">
        {gestureSteps.map((step, index) => (
          <li key={step}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <p>{step}</p>
            {index < gestureSteps.length - 1 && (
              <ArrowRight size={13} strokeWidth={1.8} aria-hidden="true" />
            )}
          </li>
        ))}
      </ol>

      <p className="mk-gesture-footnote">
        Browser illustration only. The actual firmware reads an MPU6050; the
        tap timing and threshold values are documented defaults, not a live
        sensor measurement.
      </p>
    </div>
  );
}
