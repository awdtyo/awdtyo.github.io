import { ILLUSTRATIVE_TARGETS, effectiveValue } from "../simulation";

const EARLY_COUNT = 12;
const earlyTargets = ILLUSTRATIVE_TARGETS.slice(0, EARLY_COUNT);
const lateTarget = ILLUSTRATIVE_TARGETS[18];

const earlyStorage = earlyTargets.reduce((sum, target) => sum + target.size, 0);
const earlyBattery = earlyTargets.length * 8;
const lateStorage = lateTarget.size;
const lateBattery = 8;

function arcPoint(index: number, total: number): { x: number; y: number } {
  const t = index / total;
  return {
    x: 34 + t * 572,
    y: 176 - Math.sin(Math.PI * t) * 108,
  };
}

const ARC_POINTS = Array.from({ length: 49 }, (_, index) => arcPoint(index, 48));
const ARC_PATH = ARC_POINTS.map(
  (point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`,
).join(" ");

export function ScarcityFigure() {
  return (
    <figure className="arg-scarcity">
      <div className="arg-scarcity-head">
        <span className="arg-kicker">Figure 02 · the scarcity envelope</span>
        <span className="arg-scarcity-seed">illustrative episode</span>
      </div>

      <div className="arg-scarcity-orbit">
        <div className="arg-scarcity-orbit-labels" aria-hidden="true">
          <span>early opportunities</span>
          <span>one late high-value pass</span>
        </div>
        <svg
          viewBox="0 0 640 220"
          role="img"
          aria-label="An orbital arc carrying twelve early imaging opportunities and one late high-value opportunity. The late target has an effective value of 0.89 and is outlined in amber."
        >
          <path
            d={ARC_PATH}
            fill="none"
            stroke="rgba(132, 165, 208, 0.32)"
            strokeWidth="1.2"
            strokeDasharray="4 7"
          />
          {earlyTargets.map((target, index) => {
            const point = arcPoint(index, 12);
            const value = effectiveValue(target);
            const strong = value >= 0.45;
            const barHeight = 12 + target.priority * 54;
            return (
              <g key={`early-${index}`}>
                <line
                  x1={point.x}
                  y1={point.y}
                  x2={point.x}
                  y2={point.y - barHeight}
                  stroke={strong ? "rgba(106, 167, 255, 0.6)" : "rgba(122, 138, 163, 0.5)"}
                  strokeWidth={strong ? 2 : 1.3}
                />
                <circle
                  cx={point.x}
                  cy={point.y - barHeight}
                  r={strong ? 3.2 : 2.2}
                  fill={strong ? "#6aa7ff" : "#7b8aa3"}
                  opacity={strong ? 0.92 : 0.65}
                />
                <circle
                  cx={point.x}
                  cy={point.y}
                  r="2.2"
                  fill={strong ? "#6aa7ff" : "#7b8aa3"}
                  opacity="0.85"
                />
                <line
                  x1={point.x}
                  y1={point.y + 5}
                  x2={point.x + 4 + target.cloudProb * 14}
                  y2={point.y + 5}
                  stroke="rgba(150, 172, 200, 0.34)"
                  strokeWidth="1.5"
                />
              </g>
            );
          })}
          {(() => {
            const point = arcPoint(12, 12);
            const value = effectiveValue(lateTarget);
            const barHeight = 12 + lateTarget.priority * 54;
            return (
              <g>
                <line
                  x1={point.x}
                  y1={point.y}
                  x2={point.x}
                  y2={point.y - barHeight}
                  stroke="rgba(217, 123, 115, 0.85)"
                  strokeWidth="2"
                />
                <circle
                  cx={point.x}
                  cy={point.y - barHeight}
                  r="4.2"
                  fill="#d97b73"
                />
                <circle
                  cx={point.x}
                  cy={point.y}
                  r="7.5"
                  fill="none"
                  stroke="rgba(217, 123, 115, 0.65)"
                  strokeWidth="1.2"
                />
                <circle
                  cx={point.x}
                  cy={point.y}
                  r="2.6"
                  fill="#d97b73"
                />
                <text
                  x={point.x - 18}
                  y={point.y - barHeight - 12}
                  fill="rgba(242, 223, 218, 0.9)"
                  fontSize="10"
                  fontFamily="var(--font-mono), monospace"
                  textAnchor="end"
                >
                  {value.toFixed(2)}
                </text>
              </g>
            );
          })()}
        </svg>
      </div>

      <div className="arg-scarcity-ledgers">
        <div className="arg-ledger">
          <div className="arg-ledger-head">
            <span>Storage</span>
            <span className="arg-ledger-mono">100.0 units</span>
          </div>
          <div className="arg-ledger-track" aria-hidden="true">
            <div className="arg-ledger-segments">
              {earlyTargets.map((target, index) => (
                <span
                  key={`storage-${index}`}
                  className="arg-ledger-segment"
                  style={{ width: `${(target.size / 100) * 100}%` }}
                  title={`Target ${index + 1}: ${target.size.toFixed(1)} units`}
                />
              ))}
            </div>
            <span className="arg-ledger-overflow" />
          </div>
          <div className="arg-ledger-foot">
            <span>{earlyStorage.toFixed(0)} units committed across 12 captures</span>
            <span className="arg-ledger-warning">
              +{lateStorage.toFixed(0)} needed late
            </span>
          </div>
        </div>

        <div className="arg-ledger">
          <div className="arg-ledger-head">
            <span>Battery</span>
            <span className="arg-ledger-mono">100.0 units</span>
          </div>
          <div className="arg-ledger-track" aria-hidden="true">
            <div className="arg-ledger-segments">
              {earlyTargets.map((_, index) => (
                <span
                  key={`battery-${index}`}
                  className="arg-ledger-segment arg-ledger-segment--battery"
                  style={{ width: "8%" }}
                />
              ))}
            </div>
            <span className="arg-ledger-overflow arg-ledger-overflow--short" />
          </div>
          <div className="arg-ledger-foot">
            <span>{earlyBattery.toFixed(0)} units committed at 8 per image</span>
            <span className="arg-ledger-warning">
              +{lateBattery.toFixed(0)} needed late
            </span>
          </div>
        </div>
      </div>

      <div className="arg-scarcity-regen">
        <span>
          Downlink returns <strong>0.3 storage</strong> per step.
        </span>
        <span>
          Solar input returns <strong>0.4 battery</strong> per step.
        </span>
        <span>
          The late opportunity does not wait for either.
        </span>
      </div>

      <figcaption className="arg-figure-caption">
        The conflict is temporal, not just budgetary. Imaged targets consume
        storage and battery immediately; regeneration is slow. A policy that
        treats every feasible opportunity as equally worth taking can exhaust
        its capacity before the highest-value passes arrive. Values and costs
        here are illustrative and drawn from the interactive episode below.
      </figcaption>
    </figure>
  );
}
