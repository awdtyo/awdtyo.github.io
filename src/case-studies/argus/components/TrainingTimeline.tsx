import { useState } from "react";
import { Clock3, Gauge, TimerReset } from "lucide-react";
import { ppoConfig, trainingMilestones } from "../content";

const TOTAL_STEPS = 204800;

export function TrainingTimeline() {
  const [selected, setSelected] = useState(1);
  const milestone = trainingMilestones[selected];

  return (
    <div className="arg-training">
      <div className="arg-training-summary">
        <div>
          <span className="arg-kicker">Reported training run</span>
          <p>
            Four parallel environments, 2,048 steps each, 25 rollouts. The
            documented run stopped at <strong>204,800</strong> environment
            timesteps.
          </p>
        </div>
        <dl className="arg-training-stats">
          <div>
            <dt>
              <Clock3 size={13} strokeWidth={1.8} aria-hidden="true" />
              Wall clock
            </dt>
            <dd>≈ 2 m 36 s</dd>
            <span>laptop CPU</span>
          </div>
          <div>
            <dt>
              <Gauge size={13} strokeWidth={1.8} aria-hidden="true" />
              Explained variance
            </dt>
            <dd>0.995</dd>
            <span>end of run</span>
          </div>
          <div>
            <dt>
              <TimerReset size={13} strokeWidth={1.8} aria-hidden="true" />
              Throughput
            </dt>
            <dd>≈ 1,300</dd>
            <span>env steps / second</span>
          </div>
        </dl>
      </div>

      <div className="arg-training-ruler">
        <div className="arg-training-ruler-head">
          <span>documented milestones</span>
          <span>{TOTAL_STEPS.toLocaleString("en-US")} steps</span>
        </div>
        <div className="arg-training-track" aria-hidden="true">
          <span
            className="arg-training-track-fill"
            style={{
              transform: `scaleX(${(milestone.at / TOTAL_STEPS).toFixed(4)})`,
            }}
          />
          {trainingMilestones.map((item) => (
            <span
              key={item.at}
              className="arg-training-track-tick"
              style={{ left: `${(item.at / TOTAL_STEPS) * 100}%` }}
            />
          ))}
          <span className="arg-training-track-end" />
        </div>

        <div className="arg-training-milestones" role="group" aria-label="Training milestones">
          {trainingMilestones.map((item, index) => (
            <button
              key={item.at}
              type="button"
              className={selected === index ? "is-active" : undefined}
              onClick={() => setSelected(index)}
              aria-pressed={selected === index}
            >
              <span className="arg-training-milestone-at">
                {(item.at / 1000).toFixed(0)}k
              </span>
              <span className="arg-training-milestone-label">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="arg-training-detail" aria-live="polite">
        <div className="arg-training-detail-index">
          <span>{String(selected + 1).padStart(2, "0")}</span>
          <span>stage</span>
        </div>
        <div className="arg-training-detail-body">
          <span className="arg-training-detail-at">
            {milestone.at.toLocaleString("en-US")} timesteps
          </span>
          <h3>{milestone.label}</h3>
          <p>{milestone.body}</p>
        </div>
        <div className="arg-training-detail-metric">
          <span>reported signal</span>
          <strong>{milestone.metric}</strong>
        </div>
      </div>

      <div className="arg-training-note">
        <strong>Honest instrumentation.</strong> The repository&rsquo;s training
        callback writes <code>results/ppo_training_log.csv</code>, but that file
        is generated locally and is not committed. This section is therefore a
        timeline of the README&rsquo;s reported milestones, not a reconstructed
        learning curve. No points have been invented.
      </div>

      <dl className="arg-training-config">
        {ppoConfig.map((item) => (
          <div key={item.label}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>

      <p className="arg-figure-caption">
        The run is short by design: a compact MLP on a laptop CPU. The training
        budget is enough for the reported plateau, not a claim that the policy
        is fully converged for operational use.
      </p>
    </div>
  );
}
