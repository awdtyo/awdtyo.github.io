import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  FileCode2,
  FolderGit2,
  Info,
} from "lucide-react";
import { pipelineFiles } from "../content";

const PROVENANCE = [
  {
    label: "Committed source",
    files: "eo_scheduling_env.py · train_ppo.py · baselines.py · evaluate.py · dashboard.py · live_sim.py · orbit_view.py",
    note: "Readable, runnable Python. This is the part of the project that can be inspected directly.",
    tone: "source",
  },
  {
    label: "Generated locally",
    files: "models/ppo_eo.zip · results/*.csv · results/timeseries_data.pkl",
    note: "Produced by training and evaluation. Only .gitkeep placeholders are present in the public repository.",
    tone: "generated",
  },
  {
    label: "Presentation only",
    files: "dashboard.py · live_sim.py · orbit_view.py",
    note: "Visual layers over the simulator. They do not connect to a real spacecraft or real mission telemetry.",
    tone: "presentation",
  },
] as const;

export function PipelineDiagram() {
  const [selected, setSelected] = useState(0);
  const active = pipelineFiles[selected];

  return (
    <div className="arg-pipeline">
      <div className="arg-pipeline-grid">
        <div className="arg-pipeline-list-wrap">
          <div className="arg-pipeline-list-head">
            <span className="arg-kicker">Execution path</span>
            <span className="arg-pipeline-count">
              {pipelineFiles.length} responsibilities
            </span>
          </div>

          <div
            className="arg-pipeline-list"
            role="group"
            aria-label="Repository files and their responsibilities"
          >
            {pipelineFiles.map((item, index) => {
              const isActive = index === selected;
              return (
                <button
                  key={item.file}
                  type="button"
                  className={`arg-pipeline-node ${isActive ? "is-active" : ""}`}
                  onClick={() => setSelected(index)}
                  aria-pressed={isActive}
                >
                  <span className="arg-pipeline-node-rail" aria-hidden="true">
                    <span className="arg-pipeline-node-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {index < pipelineFiles.length - 1 && (
                      <span className="arg-pipeline-node-line" />
                    )}
                  </span>
                  <span className="arg-pipeline-node-body">
                    <span className="arg-pipeline-node-top">
                      <code>{item.file}</code>
                      <span className="arg-pipeline-node-stage">{item.stage}</span>
                    </span>
                    <span className="arg-pipeline-node-role">{item.role}</span>
                  </span>
                  <ArrowRight
                    className="arg-pipeline-node-arrow"
                    size={14}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="arg-pipeline-detail" aria-live="polite">
          <div className="arg-pipeline-detail-head">
            <span className="arg-pipeline-detail-stage">
              <FileCode2 size={14} strokeWidth={1.8} aria-hidden="true" />
              {active.stage}
            </span>
            <span className="arg-pipeline-detail-index">
              {String(selected + 1).padStart(2, "0")} /{" "}
              {String(pipelineFiles.length).padStart(2, "0")}
            </span>
          </div>

          <code className="arg-pipeline-detail-file">{active.file}</code>
          <h3>{active.role}</h3>
          <p>{active.detail}</p>

          <dl className="arg-pipeline-io">
            <div>
              <dt>takes</dt>
              <dd>{active.inputs}</dd>
            </div>
            <div>
              <dt>produces</dt>
              <dd>{active.outputs}</dd>
            </div>
          </dl>

          <div className="arg-pipeline-detail-foot">
            <FolderGit2 size={14} strokeWidth={1.8} aria-hidden="true" />
            <span>
              The selected file is one stage in a linear, reproducible flow:
              build the environment, learn a policy, run the baselines, evaluate
              on shared seeds, then read the artifacts.
            </span>
          </div>

          <div className="arg-pipeline-next">
            <span>next</span>
            <ArrowDown size={14} strokeWidth={1.8} aria-hidden="true" />
            <code>
              {pipelineFiles[(selected + 1) % pipelineFiles.length].file}
            </code>
          </div>
        </div>
      </div>

      <div className="arg-pipeline-provenance">
        {PROVENANCE.map((item) => (
          <div className={`arg-provenance arg-provenance--${item.tone}`} key={item.label}>
            <span className="arg-provenance-label">
              <span className="arg-provenance-dot" aria-hidden="true" />
              {item.label}
            </span>
            <code>{item.files}</code>
            <p>{item.note}</p>
          </div>
        ))}
      </div>

      <div className="arg-pipeline-honesty">
        <Info size={14} strokeWidth={2} aria-hidden="true" />
        <p>
          <strong>What can actually be run here?</strong> The environment,
          baselines and evaluation rules are source-visible and reproduced in the
          interactive sections of this page. The trained checkpoint is not
          committed, so no PPO trajectory can be replayed without training the
          model locally first.
        </p>
      </div>

      <p className="arg-figure-caption">
        The pipeline is documented from the repository&rsquo;s scripts and
        README. File names, responsibilities and output paths reflect the public
        source; generated artifacts are named as produced by those scripts, not
        as shipped files.
      </p>
    </div>
  );
}
