import { useId, useMemo, useState, type ReactNode } from "react";
import { BatteryMedium, Database, TriangleAlert } from "lucide-react";
import { ENV } from "../content";
import {
  generateIllustrativeStream,
  simulateSchedule,
  type ScheduleMode,
  type Trace,
  type TraceStep,
} from "../simulation";

const STREAM = generateIllustrativeStream(ENV.defaultOpportunities, 4242);

const TRACES: Record<ScheduleMode, Trace> = {
  immediate: simulateSchedule(STREAM, "immediate"),
  reserve: simulateSchedule(STREAM, "reserve"),
};

const MODE_META: Record<
  ScheduleMode,
  { label: string; short: string; rule: string; tone: string }
> = {
  immediate: {
    label: "Immediate spend",
    short: "spend",
    rule: "Image whenever the current target is physically feasible.",
    tone: "amber",
  },
  reserve: {
    label: "Reserve for high value",
    short: "reserve",
    rule: "Decline routine passes to protect capacity for late high-value targets.",
    tone: "teal",
  },
};

const WIDTH = 760;
const HEIGHT = 430;
const PAD = { left: 52, right: 20, top: 26, bottom: 34 };
const PLOT_WIDTH = WIDTH - PAD.left - PAD.right;

const VALUE_H = 150;
const RESOURCE_H = 124;
const GAP = 34;

const VALUE_TOP = PAD.top;
const RESOURCE_TOP = VALUE_TOP + VALUE_H + GAP;
const DECISION_TOP = RESOURCE_TOP + RESOURCE_H + GAP - 8;

const MAX_VALUE = 12;

function xFor(index: number): number {
  return PAD.left + (index / (STREAM.length - 1)) * PLOT_WIDTH;
}

function yValue(value: number): number {
  return VALUE_TOP + VALUE_H - (value / MAX_VALUE) * VALUE_H;
}

function yResource(value: number): number {
  return RESOURCE_TOP + RESOURCE_H - (value / ENV.maxStorage) * RESOURCE_H;
}

function linePath(
  steps: TraceStep[],
  accessor: (step: TraceStep) => number,
  y: (value: number) => number,
): string {
  return steps
    .map((step, index) => {
      const command = index === 0 ? "M" : "L";
      return `${command}${xFor(index).toFixed(1)},${y(accessor(step)).toFixed(1)}`;
    })
    .join(" ");
}

function Metric({
  icon,
  label,
  value,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div className={`arg-resource-metric ${tone ? `is-${tone}` : ""}`}>
      <span className="arg-resource-metric-label">
        {icon}
        {label}
      </span>
      <strong>{value}</strong>
    </div>
  );
}

function ModeSummary({ mode }: { mode: ScheduleMode }) {
  const trace = TRACES[mode];
  return (
    <div className="arg-resource-summary">
      <span className="arg-resource-summary-label">{MODE_META[mode].label}</span>
      <div className="arg-resource-summary-grid">
        <div>
          <span>value</span>
          <strong>{trace.totalValue.toFixed(2)}</strong>
        </div>
        <div>
          <span>images</span>
          <strong>{trace.images}</strong>
        </div>
        <div>
          <span>HP missed</span>
          <strong>{trace.highPriorityMissed}</strong>
        </div>
        <div>
          <span>min battery</span>
          <strong>{trace.minBattery.toFixed(1)}</strong>
        </div>
      </div>
    </div>
  );
}

export function ResourceDynamics() {
  const [mode, setMode] = useState<ScheduleMode>("reserve");
  const [cursor, setCursor] = useState(STREAM.length - 1);
  const sliderId = useId();

  const trace = TRACES[mode];
  const step = trace.steps[cursor];
  const immediateStep = TRACES.immediate.steps[cursor];
  const reserveStep = TRACES.reserve.steps[cursor];

  const paths = useMemo(
    () => ({
      immediateValue: linePath(TRACES.immediate.steps, (item) => item.cumulativeValue, yValue),
      reserveValue: linePath(TRACES.reserve.steps, (item) => item.cumulativeValue, yValue),
      storage: linePath(trace.steps, (item) => item.storageAfter, yResource),
      battery: linePath(trace.steps, (item) => item.batteryAfter, yResource),
    }),
    [trace],
  );

  const decisions = useMemo(
    () =>
      trace.steps.map((item, index) => ({
        index,
        state:
          item.action === 1
            ? item.feasible
              ? "image"
              : "invalid"
            : item.highValue
              ? "miss"
              : "skip",
      })),
    [trace],
  );

  return (
    <div className="arg-dynamics">
      <div className="arg-resource-toolbar">
        <div>
          <span className="arg-kicker">Illustrative resource dynamics</span>
          <span className="arg-resource-sub">
            200-step procedural stream · seed 4242 · same reward and resource
            rules as the environment
          </span>
        </div>
        <div
          className="arg-resource-modes"
          role="group"
          aria-label="Choose a scheduling heuristic"
        >
          {(Object.keys(MODE_META) as ScheduleMode[]).map((id) => (
            <button
              key={id}
              type="button"
              className={mode === id ? "is-active" : undefined}
              onClick={() => setMode(id)}
              aria-pressed={mode === id}
            >
              {MODE_META[id].label}
            </button>
          ))}
        </div>
      </div>

      <p className="arg-resource-rule">{MODE_META[mode].rule}</p>

      <div className="arg-resource-chart-wrap">
        <svg
          className="arg-resource-chart"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`Cumulative captured value, storage and battery for the ${MODE_META[mode].label.toLowerCase()} heuristic over 200 illustrative opportunities. At the selected step ${cursor + 1}, cumulative value is ${step.cumulativeValue.toFixed(2)}, storage ${step.storageAfter.toFixed(1)}, battery ${step.batteryAfter.toFixed(1)}.`}
        >
          <text
            x={PAD.left}
            y={VALUE_TOP - 8}
            fill="rgba(196, 210, 228, 0.75)"
            fontSize="10"
            letterSpacing="0.12em"
            fontFamily="var(--font-mono), monospace"
          >
            CUMULATIVE VALUE
          </text>
          {[0, 3, 6, 9, 12].map((tick) => (
            <g key={`value-${tick}`}>
              <line
                x1={PAD.left}
                x2={WIDTH - PAD.right}
                y1={yValue(tick)}
                y2={yValue(tick)}
                stroke="rgba(132, 165, 208, 0.12)"
                strokeWidth="1"
              />
              <text
                x={PAD.left - 9}
                y={yValue(tick) + 3.5}
                textAnchor="end"
                fill="rgba(148, 166, 188, 0.8)"
                fontSize="10"
                fontFamily="var(--font-mono), monospace"
              >
                {tick}
              </text>
            </g>
          ))}

          <path
            d={paths.immediateValue}
            fill="none"
            stroke={mode === "immediate" ? "#d9a25c" : "rgba(217, 162, 92, 0.34)"}
            strokeWidth={mode === "immediate" ? 2 : 1.3}
          />
          <path
            d={paths.reserveValue}
            fill="none"
            stroke={mode === "reserve" ? "#67c7ad" : "rgba(103, 199, 173, 0.32)"}
            strokeWidth={mode === "reserve" ? 2 : 1.3}
          />

          <text
            x={PAD.left}
            y={RESOURCE_TOP - 8}
            fill="rgba(196, 210, 228, 0.75)"
            fontSize="10"
            letterSpacing="0.12em"
            fontFamily="var(--font-mono), monospace"
          >
            ONBOARD RESOURCES · {MODE_META[mode].short.toUpperCase()}
          </text>
          {[0, 25, 50, 75, 100].map((tick) => (
            <g key={`res-${tick}`}>
              <line
                x1={PAD.left}
                x2={WIDTH - PAD.right}
                y1={yResource(tick)}
                y2={yResource(tick)}
                stroke="rgba(132, 165, 208, 0.1)"
                strokeWidth="1"
              />
              <text
                x={PAD.left - 9}
                y={yResource(tick) + 3.5}
                textAnchor="end"
                fill="rgba(148, 166, 188, 0.8)"
                fontSize="10"
                fontFamily="var(--font-mono), monospace"
              >
                {tick}
              </text>
            </g>
          ))}
          <path d={paths.storage} fill="none" stroke="#6aa7ff" strokeWidth="1.6" />
          <path d={paths.battery} fill="none" stroke="#d9a25c" strokeWidth="1.6" />

          <text
            x={PAD.left}
            y={DECISION_TOP - 8}
            fill="rgba(196, 210, 228, 0.75)"
            fontSize="10"
            letterSpacing="0.12em"
            fontFamily="var(--font-mono), monospace"
          >
            DECISIONS · {MODE_META[mode].short.toUpperCase()}
          </text>
          {decisions.map((item) => (
            <rect
              key={item.index}
              x={xFor(item.index) - 1.4}
              y={DECISION_TOP + (item.state === "image" ? 10 : item.state === "miss" ? 17 : 22)}
              width="2.8"
              height={item.state === "image" ? 14 : item.state === "miss" ? 7 : 4}
              fill={
                item.state === "image"
                  ? "rgba(103, 199, 173, 0.85)"
                  : item.state === "miss"
                    ? "rgba(217, 123, 115, 0.9)"
                    : "rgba(122, 138, 163, 0.4)"
              }
            />
          ))}

          <line
            x1={xFor(cursor)}
            x2={xFor(cursor)}
            y1={VALUE_TOP}
            y2={DECISION_TOP + 28}
            stroke="rgba(231, 237, 245, 0.42)"
            strokeWidth="1"
            strokeDasharray="2 4"
          />
          <circle cx={xFor(cursor)} cy={yValue(immediateStep.cumulativeValue)} r="2.8" fill="#d9a25c" />
          <circle cx={xFor(cursor)} cy={yValue(reserveStep.cumulativeValue)} r="2.8" fill="#67c7ad" />
          <circle cx={xFor(cursor)} cy={yResource(step.storageAfter)} r="2.6" fill="#6aa7ff" />
          <circle cx={xFor(cursor)} cy={yResource(step.batteryAfter)} r="2.6" fill="#d9a25c" />

          {[0, 50, 100, 150, 199].map((tick) => (
            <text
              key={`tick-${tick}`}
              x={xFor(tick)}
              y={HEIGHT - 10}
              textAnchor="middle"
              fill="rgba(148, 166, 188, 0.7)"
              fontSize="10"
              fontFamily="var(--font-mono), monospace"
            >
              {tick + 1}
            </text>
          ))}
        </svg>
      </div>

      <div className="arg-resource-legend" aria-label="Chart legend">
        <span><i className="arg-resource-swatch arg-resource-swatch--immediate" /> immediate value</span>
        <span><i className="arg-resource-swatch arg-resource-swatch--reserve" /> reserve value</span>
        <span><i className="arg-resource-swatch arg-resource-swatch--storage" /> storage</span>
        <span><i className="arg-resource-swatch arg-resource-swatch--battery" /> battery</span>
      </div>

      <div className="arg-resource-scrub">
        <label htmlFor={sliderId}>
          Step through the episode
          <span className="arg-resource-scrub-value">
            opportunity {String(cursor + 1).padStart(3, "0")} / {STREAM.length}
          </span>
        </label>
        <input
          id={sliderId}
          type="range"
          min={0}
          max={STREAM.length - 1}
          value={cursor}
          onChange={(event) => setCursor(Number(event.target.value))}
          aria-valuetext={`Opportunity ${cursor + 1} of ${STREAM.length}. ${MODE_META[mode].label}: cumulative value ${step.cumulativeValue.toFixed(2)}, storage ${step.storageAfter.toFixed(1)}, battery ${step.batteryAfter.toFixed(1)}.`}
        />
      </div>

      <div className="arg-resource-readout" aria-live="polite">
        <span className="arg-resource-readout-step">
          T{String(cursor + 1).padStart(3, "0")}
        </span>
        <Metric
          icon={<Database size={13} strokeWidth={1.8} aria-hidden="true" />}
          label="storage"
          value={`${step.storageAfter.toFixed(1)} / 100`}
        />
        <Metric
          icon={<BatteryMedium size={13} strokeWidth={1.8} aria-hidden="true" />}
          label="battery"
          value={`${step.batteryAfter.toFixed(1)} / 100`}
          tone="battery"
        />
        <Metric
          icon={null}
          label="cumulative value"
          value={step.cumulativeValue.toFixed(2)}
          tone="value"
        />
        <span className="arg-resource-readout-note">
          {step.action === 1
            ? (step.target.cohort === "disaster" ? "disaster target imaged" : "routine target imaged")
            : step.highValue
              ? "high-value target declined"
              : "routine target skipped"}
        </span>
      </div>

      <div className="arg-resource-summaries">
        {(Object.keys(MODE_META) as ScheduleMode[]).map((id) => (
          <ModeSummary key={id} mode={id} />
        ))}
      </div>

      <div className="arg-resource-note">
        <TriangleAlert size={14} strokeWidth={2} aria-hidden="true" />
        <p>
          <strong>Illustrative, not evaluation data.</strong> This stream is
          generated procedurally for the page and both heuristics are simple
          hand-written rules. The figures are not PPO inference, and they are not
          the 20-episode evaluation reported below. They exist to make the
          temporal trade-off visible over a longer horizon.
        </p>
      </div>
    </div>
  );
}
