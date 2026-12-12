import { useState } from "react";
import { ArrowDown, ArrowRight, RotateCw } from "lucide-react";
import { ENV, observationGroups } from "../content";
import { ILLUSTRATIVE_TARGETS, effectiveValue } from "../simulation";

type GroupId = (typeof observationGroups)[number]["id"];

const CELLS = [
  { index: 0, label: "p", group: "target" },
  { index: 1, label: "c", group: "target" },
  { index: 2, label: "s", group: "target" },
  { index: 3, label: "st", group: "resource" },
  { index: 4, label: "bt", group: "resource" },
  { index: 5, label: "t", group: "resource" },
  { index: 6, label: "p₁", group: "lookahead" },
  { index: 7, label: "c₁", group: "lookahead" },
  { index: 8, label: "p₂", group: "lookahead" },
  { index: 9, label: "c₂", group: "lookahead" },
  { index: 10, label: "p₃", group: "lookahead" },
  { index: 11, label: "c₃", group: "lookahead" },
  { index: 12, label: "0", group: "padding" },
  { index: 13, label: "0", group: "padding" },
  { index: 14, label: "0", group: "padding" },
] as const;

const LOOKAHEAD_TARGETS = ILLUSTRATIVE_TARGETS.slice(8, 11);

export function MdpDiagram() {
  const [selected, setSelected] = useState<GroupId>("lookahead");
  const group = observationGroups.find((item) => item.id === selected) ?? observationGroups[0];

  return (
    <div className="arg-mdp">
      <div className="arg-mdp-vector-panel">
        <div className="arg-mdp-panel-head">
          <div>
            <span className="arg-kicker">Observation space</span>
            <h3>15 continuous dimensions, normalized to [0, 1]</h3>
          </div>
          <span className="arg-mdp-shape">Box(15,) · float32</span>
        </div>

        <div className="arg-mdp-vector" role="list" aria-label="The fifteen observation dimensions">
          {CELLS.map((cell) => {
            const cellGroup = observationGroups.find((item) => item.id === cell.group);
            const isSelected = selected === cell.group;
            return (
              <span
                role="listitem"
                key={cell.index}
                className={`arg-obs-cell arg-obs-cell--${cellGroup?.color ?? "slate"} ${
                  isSelected ? "is-selected" : ""
                }`}
              >
                <span className="arg-obs-index">{String(cell.index).padStart(2, "0")}</span>
                <span className="arg-obs-label">{cell.label}</span>
              </span>
            );
          })}
        </div>

        <div className="arg-mdp-tabs" role="group" aria-label="Observation groups">
          {observationGroups.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`arg-mdp-tab arg-mdp-tab--${item.color} ${
                selected === item.id ? "is-active" : ""
              }`}
              onClick={() => setSelected(item.id)}
              aria-pressed={selected === item.id}
            >
              <span>{item.label}</span>
              <span className="arg-mdp-tab-index">{item.indices}</span>
            </button>
          ))}
        </div>

        <div className="arg-mdp-detail" aria-live="polite">
          <div className="arg-mdp-detail-head">
            <span className={`arg-mdp-detail-dot arg-mdp-detail-dot--${group.color}`} />
            <strong>{group.label}</strong>
            <span>{group.summary}</span>
          </div>
          <dl>
            {group.fields.map((field) => (
              <div key={`${group.id}-${field.name}`}>
                <dt>{field.name}</dt>
                <dd>{field.note}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="arg-mdp-lookahead">
        <div className="arg-mdp-lookahead-head">
          <span className="arg-kicker">The lookahead mechanism</span>
          <p>
            Dimensions 6–11 expose the next three targets, not just the one
            currently overhead. This is the difference between reacting to the
            present and reasoning about what is about to become available.
          </p>
        </div>
        <div className="arg-mdp-lookahead-row">
          {LOOKAHEAD_TARGETS.map((target, index) => {
            const value = effectiveValue(target);
            return (
              <div className="arg-lookahead-item" key={`${target.priority}-${index}`}>
                <span className="arg-lookahead-step">t + {index + 1}</span>
                <span className="arg-lookahead-priority">
                  p <strong>{target.priority.toFixed(2)}</strong>
                </span>
                <span className="arg-lookahead-cloud">
                  cloud <strong>{target.cloudProb.toFixed(2)}</strong>
                </span>
                <span className="arg-lookahead-value">
                  value <strong>{value.toFixed(2)}</strong>
                </span>
                <span
                  className={`arg-lookahead-state ${
                    value >= ENV.highValueThreshold ? "is-high" : ""
                  }`}
                >
                  {value >= ENV.highValueThreshold ? "reserve" : "routine"}
                </span>
              </div>
            );
          })}
          <div className="arg-lookahead-note">
            <span>t</span>
            <ArrowRight size={14} strokeWidth={1.8} aria-hidden="true" />
            <span>next opportunity</span>
          </div>
        </div>
      </div>

      <div className="arg-mdp-flow-wrap">
        <div className="arg-mdp-flow-head">
          <span className="arg-kicker">Transition loop</span>
          <span className="arg-mdp-flow-caption">
            one opportunity · one decision · one irreversible transition
          </span>
        </div>

        <div className="arg-mdp-flow" role="list" aria-label="Decision loop">
          <div className="arg-flow-node arg-flow-node--obs" role="listitem">
            <span className="arg-flow-node-kicker">sₜ</span>
            <strong>Observation</strong>
            <span>15-D state</span>
          </div>
          <span className="arg-flow-arrow" aria-hidden="true">
            <ArrowRight size={17} strokeWidth={1.8} />
          </span>
          <div className="arg-flow-node arg-flow-node--policy" role="listitem">
            <span className="arg-flow-node-kicker">πθ(a | s)</span>
            <strong>PPO policy</strong>
            <span>two discrete logits</span>
          </div>
          <span className="arg-flow-arrow" aria-hidden="true">
            <ArrowRight size={17} strokeWidth={1.8} />
          </span>
          <div className="arg-flow-node arg-flow-node--action" role="listitem">
            <span className="arg-flow-node-kicker">aₜ</span>
            <strong>Image / Skip</strong>
            <span>0 or 1</span>
          </div>
          <span className="arg-flow-arrow" aria-hidden="true">
            <ArrowRight size={17} strokeWidth={1.8} />
          </span>
          <div className="arg-flow-node arg-flow-node--resource" role="listitem">
            <span className="arg-flow-node-kicker">sₜ₊₁</span>
            <strong>Resource update</strong>
            <span>deplete · regenerate</span>
          </div>
          <span className="arg-flow-arrow" aria-hidden="true">
            <ArrowRight size={17} strokeWidth={1.8} />
          </span>
          <div className="arg-flow-node arg-flow-node--next" role="listitem">
            <span className="arg-flow-node-kicker">t + 1</span>
            <strong>Next target</strong>
            <span>opportunity advances</span>
          </div>
        </div>

        <div className="arg-mdp-loop" aria-hidden="true">
          <span />
          <div>
            <RotateCw size={13} strokeWidth={1.8} />
            time advances; the skipped target is gone
          </div>
          <span />
        </div>
      </div>

      <div className="arg-reward-grid">
        <div className="arg-reward-card arg-reward-card--good">
          <span className="arg-reward-label">Feasible image</span>
          <code>
            r = 10 · priority · (1 − cloud) − 0.05 · (size / 100 + 8 / 100)
          </code>
        </div>
        <div className="arg-reward-card arg-reward-card--bad">
          <span className="arg-reward-label">Infeasible image</span>
          <code>r = {ENV.invalidActionPenalty.toFixed(1)}</code>
        </div>
        <div className="arg-reward-card arg-reward-card--warn">
          <span className="arg-reward-label">Skip high value</span>
          <code>
            r = −1 · priority · (1 − cloud) if effective value ≥{" "}
            {ENV.highValueThreshold.toFixed(1)}
          </code>
        </div>
      </div>

      <p className="arg-figure-caption">
        The environment is a finite-horizon MDP with deterministic resource
        transitions and a procedurally generated target stream. The transition
        loop is shown once; the agent repeats it for every opportunity in the
        episode. The arrow{" "}
        <ArrowDown size={12} strokeWidth={1.8} aria-hidden="true" /> is not a
        learned step — it is the fixed order of the day.
      </p>
    </div>
  );
}
