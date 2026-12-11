import { useState } from "react";
import { ArrowDown, ArrowUpRight, CircleDot } from "lucide-react";
import { architectureNodes } from "../content";

const pipeline = ["request", "controller", "registry"];
const specialistIds = ["vqa", "count", "change", "fusion", "grounding"];
const outputIds = ["response"];

function NodeButton({
  id,
  selected,
  onSelect,
}: {
  id: string;
  selected: string;
  onSelect: (id: string) => void;
}) {
  const node = architectureNodes.find((entry) => entry.id === id);
  if (!node) return null;
  const isSelected = selected === id;

  return (
    <button
      type="button"
      className={`sq-arch-node sq-arch-node--${node.stage.toLowerCase()}${
        isSelected ? " is-selected" : ""
      }${node.status === "stub" ? " is-stub" : ""}`}
      aria-pressed={isSelected}
      onClick={() => onSelect(id)}
    >
      <span className="sq-arch-node-stage">{node.stage}</span>
      <span className="sq-arch-node-short">{node.short}</span>
      {node.statusLabel && (
        <span className={`sq-badge sq-badge--${node.status === "stub" ? "stub" : "real"}`}>
          {node.statusLabel}
        </span>
      )}
    </button>
  );
}

export function ArchitectureExplorer() {
  const [selectedId, setSelectedId] = useState("controller");
  const node =
    architectureNodes.find((entry) => entry.id === selectedId) ??
    architectureNodes[0];

  return (
    <div className="sq-arch">
      <div className="sq-arch-top">
        <p className="sq-explorer-help">
          Select a block to see its contract, source file and status. The
          registry is the only importer of specialist modules; the controller is
          the only caller of the registry.
        </p>
        <span className="sq-explorer-count">9 blocks · 5 specialists</span>
      </div>

      <div className="sq-arch-map" aria-label="Architecture diagram">
        <div className="sq-arch-row">
          {pipeline.map((id, index) => (
            <div className="sq-arch-cell" key={id}>
              <NodeButton id={id} selected={selectedId} onSelect={setSelectedId} />
              {index < pipeline.length - 1 && (
                <span className="sq-arch-arrow" aria-hidden="true">
                  →
                </span>
              )}
            </div>
          ))}
        </div>

        <div className="sq-arch-drop" aria-hidden="true">
          <ArrowDown size={16} strokeWidth={2} />
          route
        </div>

        <div className="sq-arch-specialists">
          {specialistIds.map((id) => (
            <NodeButton key={id} id={id} selected={selectedId} onSelect={setSelectedId} />
          ))}
        </div>

        <div className="sq-arch-drop" aria-hidden="true">
          <ArrowDown size={16} strokeWidth={2} />
          evidence + trace
        </div>

        <div className="sq-arch-row sq-arch-row--output">
          {outputIds.map((id) => (
            <NodeButton key={id} id={id} selected={selectedId} onSelect={setSelectedId} />
          ))}
        </div>
      </div>

      <div className="sq-arch-detail" role="region" aria-live="polite">
        <div className="sq-arch-detail-head">
          <div>
            <span className="sq-explorer-kicker">
              {node.stage}
              {node.statusLabel ? ` · ${node.statusLabel}` : ""}
            </span>
            <h3>{node.title}</h3>
          </div>
          <a
            className="sq-source-link"
            href={node.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {node.source}
            <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
          </a>
        </div>

        <p className="sq-arch-detail-body">{node.description}</p>

        <dl className="sq-arch-specs">
          {node.specs.map((spec) => (
            <div key={spec.label}>
              <dt>{spec.label}</dt>
              <dd>{spec.value}</dd>
            </div>
          ))}
        </dl>

        {node.status === "stub" && (
          <p className="sq-arch-warning">
            <CircleDot size={13} strokeWidth={2} aria-hidden="true" />
            Registered for interface stability, not for real inference. It
            returns a fixed placeholder box and confidence 0.0.
          </p>
        )}
      </div>
    </div>
  );
}
