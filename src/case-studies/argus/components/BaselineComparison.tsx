import { useState } from "react";
import { ChevronRight, CircleHelp, Info } from "lucide-react";
import { baselineDefinitions, policyResults } from "../content";
import {
  ILLUSTRATIVE_TARGETS,
  effectiveValue,
  simulateBaseline,
  type BaselinePolicy,
} from "../simulation";

type LaneId = BaselinePolicy | "ppo";
type CellState = "image" | "skip" | "miss" | "unknown";

const RUNS = {
  greedy: simulateBaseline(ILLUSTRATIVE_TARGETS, "greedy"),
  random: simulateBaseline(ILLUSTRATIVE_TARGETS, "random", 41),
  fcfs: simulateBaseline(ILLUSTRATIVE_TARGETS, "fcfs"),
} as const;

const PPO_RESULT = policyResults[0];

function laneStateFor(
  lane: LaneId,
  step: number,
  highValue: boolean,
): CellState {
  if (lane === "ppo") return "unknown";
  const decision = RUNS[lane].state.decisions[step];
  if (!decision) return "skip";
  if (decision.action === 1) return "image";
  return highValue ? "miss" : "skip";
}

export function BaselineComparison() {
  const [selected, setSelected] = useState<LaneId>("greedy");

  const selectedRun = selected === "ppo" ? null : RUNS[selected];
  const selectedDefinition = baselineDefinitions.find(
    (item) => item.id === selected,
  );
  const lateMisses =
    selectedRun?.state.decisions
      .filter((decision) => decision.action === 0 && decision.highValue)
      .map((decision) => `T${String(decision.step + 1).padStart(2, "0")}`) ?? [];

  return (
    <div className="arg-compare">
      <div className="arg-compare-head">
        <div>
          <span className="arg-kicker">The same target sequence, four policies</span>
          <p>
            Every lane is presented with the same twenty opportunities. The
            bars are identical; only the decisions change. The PPO lane is
            deliberately unresolved because the trained checkpoint is not
            distributed with the repository.
          </p>
        </div>
        <div className="arg-compare-legend" aria-label="Decision legend">
          <span>
            <span className="arg-legend-dot arg-legend-dot--image" />
            image
          </span>
          <span>
            <span className="arg-legend-dot arg-legend-dot--skip" />
            skip
          </span>
          <span>
            <span className="arg-legend-dot arg-legend-dot--miss" />
            high-value missed
          </span>
          <span>
            <span className="arg-legend-dot arg-legend-dot--unknown" />
            not replayable
          </span>
        </div>
      </div>

      <div className="arg-compare-lanes">
        {baselineDefinitions.map((definition) => {
          const lane = definition.id as LaneId;
          const isPpo = lane === "ppo";
          const run = lane === "ppo" ? null : RUNS[lane];
          const isSelected = selected === lane;

          return (
            <div
              key={lane}
              className={`arg-compare-lane ${isSelected ? "is-selected" : ""} ${
                isPpo ? "is-ppo" : ""
              }`}
            >
              <button
                type="button"
                className="arg-lane-button"
                onClick={() => setSelected(lane)}
                aria-pressed={isSelected}
              >
                <span className="arg-lane-name">
                  {definition.name}
                  {isPpo && (
                    <span className="arg-lane-badge">learned</span>
                  )}
                </span>
                <span className="arg-lane-rule">{definition.tag}</span>
                <span className="arg-lane-summary">
                  {isPpo ? (
                    <>
                      eval mean <strong>{PPO_RESULT.meanValue.toFixed(3)}</strong>{" "}
                      · images {PPO_RESULT.meanImages.toFixed(1)} · missed{" "}
                      {PPO_RESULT.meanHighPriorityMissed.toFixed(1)}
                    </>
                  ) : (
                    <>
                      stream value{" "}
                      <strong>{run?.state.totalValue.toFixed(2)}</strong> ·
                      images {run?.state.images} · missed{" "}
                      {run?.state.highPriorityMissed}
                    </>
                  )}
                </span>
                <ChevronRight size={16} strokeWidth={1.8} aria-hidden="true" />
              </button>

              <div
                className={`arg-lane-track ${isPpo ? "arg-lane-track--ppo" : ""}`}
                aria-hidden="true"
              >
                {ILLUSTRATIVE_TARGETS.map((target, index) => {
                  const value = effectiveValue(target);
                  const highValue = value >= 0.7;
                  const cellState = laneStateFor(lane, index, highValue);
                  return (
                    <span
                      className={`arg-lane-cell arg-lane-cell--${cellState}`}
                      key={`${lane}-${index}`}
                      title={
                        isPpo
                          ? `T${index + 1} · value ${value.toFixed(2)} · PPO decisions not replayable`
                          : `T${index + 1} · value ${value.toFixed(2)} · ${cellState}`
                      }
                    >
                      <span
                        className="arg-lane-bar"
                        style={{ height: `${Math.max(16, value * 100)}%` }}
                      />
                      <span className="arg-lane-dot" />
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="arg-compare-detail" aria-live="polite">
        <div className="arg-compare-detail-copy">
          <span className="arg-compare-detail-kicker">
            {selectedDefinition?.name} · decision rule
          </span>
          <h3>{selectedDefinition?.rule}</h3>
          <p>{selectedDefinition?.detail}</p>

          {selected === "ppo" ? (
            <div className="arg-compare-ppo-note">
              <CircleHelp size={15} strokeWidth={1.8} aria-hidden="true" />
              <div>
                <strong>Per-step replay is unavailable.</strong>{" "}
                <code>models/ppo_eo.zip</code> is generated by{" "}
                <code>train_ppo.py</code> and is not committed. The lane above
                does not invent a policy trajectory. The reported evaluation
                aggregate is shown instead.
              </div>
            </div>
          ) : (
            <div className="arg-compare-decision-summary">
              <div>
                <span>captured value</span>
                <strong>{selectedRun?.state.totalValue.toFixed(3)}</strong>
              </div>
              <div>
                <span>images</span>
                <strong>{selectedRun?.state.images}</strong>
              </div>
              <div>
                <span>high-value missed</span>
                <strong>{selectedRun?.state.highPriorityMissed}</strong>
              </div>
              <div>
                <span>min battery</span>
                <strong>{selectedRun?.minBattery.toFixed(1)}</strong>
              </div>
              <div>
                <span>total reward</span>
                <strong>{selectedRun?.state.totalReward.toFixed(2)}</strong>
              </div>
            </div>
          )}
        </div>

        <div className="arg-compare-detail-side">
          {selected === "ppo" ? (
            <>
              <span className="arg-compare-side-label">reported over 20 episodes</span>
              <div className="arg-compare-side-stat">
                <span>mean total value</span>
                <strong>{PPO_RESULT.meanValue.toFixed(3)}</strong>
              </div>
              <div className="arg-compare-side-stat">
                <span>std deviation</span>
                <strong>{PPO_RESULT.stdValue.toFixed(3)}</strong>
              </div>
              <div className="arg-compare-side-stat">
                <span>mean high-value missed</span>
                <strong>{PPO_RESULT.meanHighPriorityMissed.toFixed(1)}</strong>
              </div>
              <div className="arg-compare-side-stat">
                <span>mean images</span>
                <strong>{PPO_RESULT.meanImages.toFixed(1)}</strong>
              </div>
            </>
          ) : (
            <>
              <span className="arg-compare-side-label">late high-value misses</span>
              {lateMisses.length > 0 ? (
                <div className="arg-compare-misses">
                  {lateMisses.map((label) => (
                    <span key={label}>{label}</span>
                  ))}
                </div>
              ) : (
                <p className="arg-compare-no-misses">
                  None on this stream. The policy preserved enough storage and
                  battery for every high-value opportunity.
                </p>
              )}
              <div className="arg-compare-side-foot">
                <Info size={13} strokeWidth={1.8} aria-hidden="true" />
                Stream totals are shown for this twenty-target illustration, not
                the 200-opportunity evaluation.
              </div>
            </>
          )}
        </div>
      </div>

      <p className="arg-figure-caption">
        The baselines are exact re-implementations of the repository&rsquo;s
        decision rules: Greedy at effective value ≥ 0.45, Random at p = 0.5 with
        a fixed seed, and FCFS whenever resources permit. They are useful
        reference policies, not an exhaustive survey of scheduling algorithms.
        The PPO lane carries the reported evaluation aggregate only.
      </p>
    </div>
  );
}
