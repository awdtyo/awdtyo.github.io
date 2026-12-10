import { ArrowRight, ArrowUpRight } from "lucide-react";
import { qloraSpecs, trainingStages } from "../content";

export function TrainingTimeline() {
  return (
    <>
      <ol className="sq-timeline" aria-label="Three-stage QLoRA curriculum">
        {trainingStages.map((stage, index) => (
          <li className="sq-timeline-stage" key={stage.index}>
            <span className="sq-timeline-index" aria-hidden="true">
              {stage.index}
            </span>
            <div className="sq-timeline-card">
              <div className="sq-timeline-head">
                <span className="sq-timeline-dataset">{stage.dataset}</span>
                <span className="sq-timeline-lr">lr {stage.learningRate}</span>
              </div>
              <code className="sq-timeline-adapter">{stage.adapter}</code>
              <p className="sq-timeline-purpose">{stage.purpose}</p>
              <dl className="sq-timeline-specs">
                <div>
                  <dt>Subset</dt>
                  <dd>{stage.subset}</dd>
                </div>
                <div>
                  <dt>Max seq</dt>
                  <dd>{stage.maxSeq}</dd>
                </div>
              </dl>
              <a
                className="sq-inline-link"
                href={stage.configUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {stage.config}
                <ArrowUpRight size={13} strokeWidth={2} aria-hidden="true" />
              </a>
            </div>
            {index < trainingStages.length - 1 && (
              <span className="sq-timeline-arrow" aria-hidden="true">
                <ArrowRight size={18} strokeWidth={2} />
                <small>continues</small>
              </span>
            )}
          </li>
        ))}
      </ol>

      <div className="sq-spec-panel">
        <div className="sq-spec-head">
          <span className="sq-kicker">QLoRA configuration</span>
          <span className="sq-spec-tag">Shared across stages</span>
        </div>
        <dl className="sq-spec-grid">
          {qloraSpecs.map((spec) => (
            <div key={spec.label}>
              <dt>{spec.label}</dt>
              <dd>{spec.value}</dd>
            </div>
          ))}
        </dl>
        <p className="sq-spec-note">
          4-bit NF4 with double quantisation keeps the frozen base small enough
          for a free T4. Only the LoRA adapters are trained: stage 2 initialises
          from stage 1, and stage 3 from stage 2, rather than starting over.
        </p>
      </div>
    </>
  );
}
