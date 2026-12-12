import { useMemo, useReducer } from "react";
import {
  Camera,
  RotateCcw,
  SkipForward,
  TriangleAlert,
} from "lucide-react";
import {
  ENV,
} from "../content";
import {
  ILLUSTRATIVE_TARGETS,
  applyAction,
  createEpisode,
  effectiveValue,
  isFeasible,
  simulateBaseline,
  type Decision,
  type EpisodeState,
} from "../simulation";

interface LabState {
  episode: EpisodeState;
  last: Decision | null;
}

type LabAction = { type: "decide"; action: 0 | 1 } | { type: "reset" };

function reducer(state: LabState, action: LabAction): LabState {
  if (action.type === "reset") {
    return { episode: createEpisode(ILLUSTRATIVE_TARGETS), last: null };
  }
  if (state.episode.done) return state;

  const next = applyAction(
    ILLUSTRATIVE_TARGETS,
    state.episode,
    action.action,
  );
  return {
    episode: next,
    last: next.decisions[next.decisions.length - 1] ?? state.last,
  };
}

const greedyReference = simulateBaseline(ILLUSTRATIVE_TARGETS, "greedy");

export function SchedulingLab() {
  const [state, dispatch] = useReducer(reducer, {
    episode: createEpisode(ILLUSTRATIVE_TARGETS),
    last: null,
  });

  const { episode, last } = state;
  const index = Math.min(episode.index, ILLUSTRATIVE_TARGETS.length - 1);
  const target = ILLUSTRATIVE_TARGETS[index];
  const value = effectiveValue(target);
  const feasible = isFeasible(target, episode.storage, episode.battery);
  const highValue = value >= ENV.highValueThreshold;
  const upcoming = ILLUSTRATIVE_TARGETS.slice(index + 1, index + 3);
  const progress = (episode.index / ILLUSTRATIVE_TARGETS.length) * 100;
  const imageReward =
    value * ENV.valueWeight -
    0.05 *
      ((target.size * ENV.storageCostPerUnit) / ENV.maxStorage +
        ENV.batteryCostPerImage / ENV.maxBattery);
  const skipPenalty = highValue ? ENV.highValueSkipPenalty * value : 0;

  const recentDecisions = useMemo(
    () => [...episode.decisions].slice(-4).reverse(),
    [episode.decisions],
  );

  return (
    <div className="arg-lab">
      <div className="arg-lab-bar">
        <div className="arg-lab-bar-left">
          <span className="arg-kicker">Interactive episode</span>
          <span className="arg-lab-disclaimer">
            Deterministic illustration · not PPO inference
          </span>
        </div>
        <div className="arg-lab-progress-wrap">
          <span className="arg-lab-progress-label">
            opportunity{" "}
            <strong>
              {String(Math.min(episode.index + 1, ILLUSTRATIVE_TARGETS.length)).padStart(2, "0")}
            </strong>{" "}
            / {ILLUSTRATIVE_TARGETS.length}
          </span>
          <div className="arg-lab-progress" aria-hidden="true">
            <span style={{ transform: `scaleX(${progress / 100})` }} />
          </div>
        </div>
        <button
          type="button"
          className="arg-lab-reset"
          onClick={() => dispatch({ type: "reset" })}
        >
          <RotateCcw size={13} strokeWidth={2} aria-hidden="true" />
          Reset
        </button>
      </div>

      <div className="arg-lab-grid">
        <div className="arg-lab-target">
          <div className="arg-lab-target-head">
            <span className="arg-lab-target-index">
              T{String(index + 1).padStart(2, "0")}
            </span>
            <span className="arg-lab-target-cohort">
              {target.cohort === "disaster" ? "disaster-response cohort" : "routine monitoring cohort"}
            </span>
            {highValue && (
              <span className="arg-lab-high-badge">high value</span>
            )}
          </div>

          <div className="arg-lab-reticle">
            <svg
              viewBox="0 0 220 220"
              role="img"
              aria-label={`Current target: priority ${target.priority.toFixed(2)}, cloud probability ${target.cloudProb.toFixed(2)}, image size ${target.size.toFixed(1)} units, effective value ${value.toFixed(3)}.`}
            >
              <circle
                cx="110"
                cy="110"
                r="84"
                fill="none"
                stroke="rgba(120, 145, 180, 0.15)"
                strokeWidth="1"
              />
              <circle
                cx="110"
                cy="110"
                r="70"
                fill="none"
                stroke="rgba(120, 145, 180, 0.12)"
                strokeWidth="1"
                strokeDasharray="2 5"
              />
              <circle
                cx="110"
                cy="110"
                r="70"
                fill="none"
                stroke="#67c7ad"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={`${(value * 440).toFixed(1)} 440`}
                transform="rotate(-90 110 110)"
              />
              <circle
                cx="110"
                cy="110"
                r="55"
                fill="none"
                stroke="rgba(217, 162, 92, 0.35)"
                strokeWidth="1"
                strokeDasharray={`${(target.cloudProb * 345).toFixed(1)} 345`}
                transform="rotate(-90 110 110)"
              />
              <line
                x1="110"
                y1="18"
                x2="110"
                y2="38"
                stroke="rgba(150, 172, 200, 0.45)"
                strokeWidth="1"
              />
              <line
                x1="110"
                y1="182"
                x2="110"
                y2="202"
                stroke="rgba(150, 172, 200, 0.45)"
                strokeWidth="1"
              />
              <line
                x1="18"
                y1="110"
                x2="38"
                y2="110"
                stroke="rgba(150, 172, 200, 0.45)"
                strokeWidth="1"
              />
              <line
                x1="182"
                y1="110"
                x2="202"
                y2="110"
                stroke="rgba(150, 172, 200, 0.45)"
                strokeWidth="1"
              />
            </svg>
            <div className="arg-lab-reticle-value">
              <span>effective value</span>
              <strong>{value.toFixed(3)}</strong>
            </div>
          </div>

          <dl className="arg-lab-target-stats">
            <div>
              <dt>Priority</dt>
              <dd>{target.priority.toFixed(2)}</dd>
            </div>
            <div>
              <dt>Cloud probability</dt>
              <dd>{target.cloudProb.toFixed(2)}</dd>
            </div>
            <div>
              <dt>Image size</dt>
              <dd>{target.size.toFixed(1)} units</dd>
            </div>
          </dl>

          <div className="arg-lab-formula" aria-label="Effective value formula">
            <span>priority</span>
            <span aria-hidden="true">×</span>
            <span>(1 − cloud)</span>
            <span aria-hidden="true">=</span>
            <strong>{value.toFixed(3)}</strong>
          </div>
        </div>

        <div className="arg-lab-decision">
          <div className="arg-lab-resources">
            <div className="arg-resource">
              <div className="arg-resource-head">
                <span>Storage</span>
                <span className="arg-resource-mono">
                  {episode.storage.toFixed(1)} / 100
                </span>
              </div>
              <div className="arg-resource-track">
                <span
                  className="arg-resource-fill arg-resource-fill--storage"
                  style={{ transform: `scaleX(${episode.storage / ENV.maxStorage})` }}
                />
                <span
                  className="arg-resource-cost"
                  style={{
                    width: `${(target.size / ENV.maxStorage) * 100}%`,
                    left: `${Math.max(0, (episode.storage - target.size) / ENV.maxStorage * 100)}%`,
                  }}
                  title={`This image requires ${target.size.toFixed(1)} storage`}
                />
              </div>
              <span className="arg-resource-sub">
                requires {target.size.toFixed(1)} · downlink +0.3 / step
              </span>
            </div>

            <div className="arg-resource">
              <div className="arg-resource-head">
                <span>Battery</span>
                <span className="arg-resource-mono">
                  {episode.battery.toFixed(1)} / 100
                </span>
              </div>
              <div className="arg-resource-track">
                <span
                  className="arg-resource-fill arg-resource-fill--battery"
                  style={{ transform: `scaleX(${episode.battery / ENV.maxBattery})` }}
                />
                <span
                  className="arg-resource-cost"
                  style={{
                    width: `${(ENV.batteryCostPerImage / ENV.maxBattery) * 100}%`,
                    left: `${Math.max(0, (episode.battery - ENV.batteryCostPerImage) / ENV.maxBattery * 100)}%`,
                  }}
                  title="This image requires 8 battery"
                />
              </div>
              <span className="arg-resource-sub">
                requires 8.0 · solar +0.4 / step
              </span>
            </div>
          </div>

          <div className="arg-lab-feasibility">
            <span
              className={`arg-lab-status ${
                feasible ? "is-feasible" : "is-infeasible"
              }`}
            >
              {feasible ? "Resources sufficient" : "Resources insufficient"}
            </span>
            <span className="arg-lab-reward-hint">
              image reward if feasible{" "}
              <strong>{imageReward.toFixed(2)}</strong>
            </span>
          </div>

          {!feasible && (
            <p className="arg-lab-warning">
              <TriangleAlert size={14} strokeWidth={2} aria-hidden="true" />
              An imaging attempt here is penalized{" "}
              {ENV.invalidActionPenalty.toFixed(1)}. The environment treats it
              as an invalid action, not a free miss.
            </p>
          )}

          <div className="arg-lab-upcoming">
            <span className="arg-lab-upcoming-label">
              lookahead · next two
            </span>
            <div className="arg-lab-upcoming-list">
              {upcoming.length === 0 && (
                <span className="arg-lab-upcoming-empty">
                  final opportunity
                </span>
              )}
              {upcoming.map((item, offset) => {
                const itemValue = effectiveValue(item);
                return (
                  <span className="arg-lab-upcoming-item" key={`${index}-${offset}`}>
                    <span className="arg-lab-upcoming-step">
                      t+{offset + 1}
                    </span>
                    <span>
                      p {item.priority.toFixed(2)}
                    </span>
                    <span>
                      c {item.cloudProb.toFixed(2)}
                    </span>
                    <strong>{itemValue.toFixed(2)}</strong>
                  </span>
                );
              })}
            </div>
          </div>

          <div className="arg-lab-actions">
            <button
              type="button"
              className="btn arg-lab-image-btn"
              onClick={() => dispatch({ type: "decide", action: 1 })}
              disabled={episode.done}
            >
              <Camera size={16} strokeWidth={1.9} aria-hidden="true" />
              Image
              <span className="arg-lab-btn-cost">
                −{target.size.toFixed(1)} storage · −8 battery
              </span>
            </button>
            <button
              type="button"
              className="btn btn--secondary arg-lab-skip-btn"
              onClick={() => dispatch({ type: "decide", action: 0 })}
              disabled={episode.done}
            >
              <SkipForward size={16} strokeWidth={1.9} aria-hidden="true" />
              Skip
              <span className="arg-lab-btn-cost">
                {highValue ? `${skipPenalty.toFixed(2)} reward` : "no penalty"}
              </span>
            </button>
          </div>

          <div className="arg-lab-last" aria-live="polite">
            {last ? (
              <>
                <span className="arg-lab-last-label">last decision</span>
                <p>
                  <strong>
                    {last.action === 1
                      ? last.feasible
                        ? "Imaged"
                        : "Attempted"
                      : "Skipped"}
                  </strong>{" "}
                  T{String(last.step + 1).padStart(2, "0")} ·{" "}
                  {last.note.toLowerCase()} · reward{" "}
                  <span className={last.reward < 0 ? "is-negative" : undefined}>
                    {last.reward.toFixed(2)}
                  </span>
                </p>
              </>
            ) : (
              <>
                <span className="arg-lab-last-label">how to read this</span>
                <p>
                  The target disappears after one decision. There is no undo.
                  Watch storage as well as battery: the late high-value cluster
                  is still ahead.
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="arg-lab-footer">
        <dl className="arg-lab-totals">
          <div>
            <dt>Captured value</dt>
            <dd>{episode.totalValue.toFixed(3)}</dd>
          </div>
          <div>
            <dt>Images</dt>
            <dd>{episode.images}</dd>
          </div>
          <div>
            <dt>High-value missed</dt>
            <dd>{episode.highPriorityMissed}</dd>
          </div>
          <div>
            <dt>Total reward</dt>
            <dd>{episode.totalReward.toFixed(2)}</dd>
          </div>
        </dl>

        {episode.done ? (
          <div className="arg-lab-complete" aria-live="polite">
            <div>
              <span className="arg-kicker">Episode complete</span>
              <p>
                {episode.totalValue > greedyReference.state.totalValue
                  ? "You beat the fixed-threshold Greedy reference on this illustrative stream by reserving capacity for the late cluster."
                  : "The Greedy reference captured more value on this stream by refusing low-value early passes. Reserve capacity for the late high-value cluster."}
              </p>
            </div>
            <div className="arg-lab-complete-figures">
              <span>
                Greedy reference{" "}
                <strong>{greedyReference.state.totalValue.toFixed(2)}</strong>
              </span>
              <span>
                Your value <strong>{episode.totalValue.toFixed(2)}</strong>
              </span>
            </div>
          </div>
        ) : (
          <p className="arg-lab-benchmark">
            Greedy reference on this same stream:{" "}
            <strong>{greedyReference.state.totalValue.toFixed(2)}</strong> value
            from {greedyReference.state.images} images. The reference is computed
            live from the documented 0.45 threshold, not from the PPO model.
          </p>
        )}

        {recentDecisions.length > 0 && (
          <div className="arg-lab-log" aria-label="Recent decisions">
            <span className="arg-lab-log-label">recent decisions</span>
            <div className="arg-lab-log-rows">
              {recentDecisions.map((decision) => (
                <span className="arg-lab-log-row" key={decision.step}>
                  <span>T{String(decision.step + 1).padStart(2, "0")}</span>
                  <span
                    className={
                      decision.action === 1
                        ? decision.feasible
                          ? "is-image"
                          : "is-invalid"
                        : decision.highValue
                          ? "is-miss"
                          : "is-skip"
                    }
                  >
                    {decision.action === 1
                      ? decision.feasible
                        ? "IMG"
                        : "FAIL"
                      : decision.highValue
                        ? "MISS"
                        : "SKIP"}
                  </span>
                  <span>{decision.reward.toFixed(1)}</span>
                  <span>{decision.storageAfter.toFixed(0)}s</span>
                  <span>{decision.batteryAfter.toFixed(0)}b</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
