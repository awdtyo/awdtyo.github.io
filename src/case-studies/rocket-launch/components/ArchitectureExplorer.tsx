import { useState } from "react";
import type { KeyboardEvent } from "react";
import { ArrowUpRight, AudioLines, CircleDot } from "lucide-react";
import { audioStage, pipelineStages } from "../content";

function StagePanel({
  stage,
}: {
  stage: (typeof pipelineStages)[number];
}) {
  return (
    <div
      className="cs-explorer-panel"
      role="tabpanel"
      id={`cs-stage-panel-${stage.id}`}
      aria-labelledby={`cs-stage-tab-${stage.id}`}
      tabIndex={0}
    >
      <div className="cs-explorer-panel-head">
        <div>
          <span className="cs-explorer-kicker">
            {stage.index} / {stage.status === "built" ? "Implemented" : "In progress"}
          </span>
          <h3>{stage.title}</h3>
        </div>
        <a
          className="cs-source-link"
          href={stage.implementationUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          View source
          <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
        </a>
      </div>

      <dl className="cs-stage-dl">
        <div>
          <dt>Input</dt>
          <dd>{stage.input}</dd>
        </div>
        <div>
          <dt>Processing</dt>
          <dd>{stage.processing}</dd>
        </div>
        <div>
          <dt>Output</dt>
          <dd>{stage.output}</dd>
        </div>
        <div>
          <dt>Implemented in</dt>
          <dd>
            <code>{stage.implementation}</code>
          </dd>
        </div>
      </dl>
    </div>
  );
}

export function ArchitectureExplorer() {
  const [selectedId, setSelectedId] = useState(pipelineStages[0].id);
  const selectedIndex = pipelineStages.findIndex((stage) => stage.id === selectedId);
  const selectedStage = pipelineStages[selectedIndex] ?? pipelineStages[0];

  const selectAt = (index: number) => {
    const next = pipelineStages[index];
    if (!next) return;
    setSelectedId(next.id);
    document.getElementById(`cs-stage-tab-${next.id}`)?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const key = event.key;
    if (key === "ArrowRight" || key === "ArrowDown") {
      event.preventDefault();
      selectAt((selectedIndex + 1) % pipelineStages.length);
    } else if (key === "ArrowLeft" || key === "ArrowUp") {
      event.preventDefault();
      selectAt((selectedIndex - 1 + pipelineStages.length) % pipelineStages.length);
    } else if (key === "Home") {
      event.preventDefault();
      selectAt(0);
    } else if (key === "End") {
      event.preventDefault();
      selectAt(pipelineStages.length - 1);
    }
  };

  return (
    <div className="cs-explorer">
      <div className="cs-explorer-top">
        <p className="cs-explorer-help">
          Select a stage to inspect what enters it, what it does, and what it
          hands to the next stage.
        </p>
        <span className="cs-explorer-count">VIDEO PIPELINE · 7 STAGES</span>
      </div>

      <div
        className="cs-flow-tabs"
        role="tablist"
        aria-label="Video pipeline stages"
      >
        {pipelineStages.map((stage, index) => {
          const isSelected = stage.id === selectedId;
          return (
            <div className="cs-flow-item" key={stage.id}>
              <button
                type="button"
                role="tab"
                id={`cs-stage-tab-${stage.id}`}
                aria-selected={isSelected}
                aria-controls={`cs-stage-panel-${stage.id}`}
                tabIndex={isSelected ? 0 : -1}
                className={`cs-flow-tab${isSelected ? " is-selected" : ""}`}
                onClick={() => setSelectedId(stage.id)}
                onKeyDown={handleKeyDown}
              >
                <span className="cs-flow-index">{stage.index}</span>
                <span>{stage.short}</span>
              </button>
              {index < pipelineStages.length - 1 && (
                <span className="cs-flow-arrow" aria-hidden="true">
                  →
                </span>
              )}
            </div>
          );
        })}
      </div>

      {pipelineStages.map((stage) =>
        stage.id === selectedStage.id ? (
          <StagePanel key={stage.id} stage={stage} />
        ) : null,
      )}

      <aside className="cs-audio-branch" aria-labelledby="cs-audio-heading">
        <div className="cs-audio-head">
          <div className="cs-audio-title">
            <AudioLines size={18} strokeWidth={1.8} aria-hidden="true" />
            <div>
              <span className="cs-status-label">
                <CircleDot size={12} strokeWidth={2} aria-hidden="true" />
                In progress
              </span>
              <h3 id="cs-audio-heading">Audio feature branch</h3>
            </div>
          </div>
          <span className="cs-audio-note">Separate stream · not fused</span>
        </div>

        <dl className="cs-stage-dl cs-stage-dl--compact">
          <div>
            <dt>Input</dt>
            <dd>{audioStage.input}</dd>
          </div>
          <div>
            <dt>Processing</dt>
            <dd>{audioStage.processing}</dd>
          </div>
          <div>
            <dt>Output so far</dt>
            <dd>{audioStage.output}</dd>
          </div>
          <div>
            <dt>Implemented in</dt>
            <dd>
              <a
                className="cs-inline-link"
                href={audioStage.implementationUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <code>{audioStage.implementation}</code>
                <ArrowUpRight size={13} strokeWidth={2} aria-hidden="true" />
              </a>
            </dd>
          </div>
        </dl>

        <p className="cs-audio-warning">
          The audio temporal model and scoring stage are not built. No
          video/audio fusion has been implemented, so this branch is not part of
          the results on this page.
        </p>
      </aside>
    </div>
  );
}
