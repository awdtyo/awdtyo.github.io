import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  architectureComparison,
  lineageNote,
  REPO_URL,
  unetLayers,
} from "../content";
import { UnetDiagram } from "./UnetDiagram";

export function ArchitectureCompare() {
  const [selectedId, setSelectedId] = useState("bottleneck");
  const selected =
    unetLayers.find((layer) => layer.id === selectedId) ?? unetLayers[0];

  return (
    <div className="td-architecture">
      <div className="td-model-cards">
        <article className="td-model-card">
          <div className="td-model-card-head">
            <span className="td-model-tag">Gen 1</span>
            <span className="td-model-status">100-step baseline</span>
          </div>
          <h3>Conditional CNN</h3>
          <p className="td-model-params">
            3,277 <span>parameters</span>
          </p>
          <ul>
            <li>Five 3×3 convolutions, 8 → 8 → 12 → 8 → 1</li>
            <li>No downsampling, no skips, no residual blocks</li>
            <li>11 × 11 receptive field — 39% of the image</li>
            <li>Firmware embeds an 8,536-byte INT8 export</li>
          </ul>
        </article>

        <article className="td-model-card td-model-card--unet">
          <div className="td-model-card-head">
            <span className="td-model-tag">Tiny U-Net v1</span>
            <span className="td-model-status">1,000-step · v</span>
          </div>
          <h3>Conditional residual U-Net</h3>
          <p className="td-model-params">
            36,393 <span>parameters</span>
          </p>
          <ul>
            <li>Five FiLM-conditioned residual blocks</li>
            <li>Two downsampling stages and two skip concatenations</li>
            <li>Full 28 × 28 receptive field at the bottleneck</li>
            <li>190.7 KB FLOAT32 export</li>
          </ul>
        </article>
      </div>

      <div className="td-table-wrap">
        <div className="td-compare-table" role="table" aria-label="Legacy CNN and Tiny U-Net v1 comparison">
          <div className="td-compare-row td-compare-row--head" role="row">
            <span role="columnheader">Property</span>
            <span role="columnheader">Gen 1 CNN</span>
            <span role="columnheader">Tiny U-Net v1</span>
          </div>
          {architectureComparison.map((row) => (
            <div className="td-compare-row" role="row" key={row.label}>
              <span className="td-compare-label" role="cell">
                {row.label}
                <small>{row.note}</small>
              </span>
              <span role="cell">{row.cnn}</span>
              <span role="cell">{row.unet}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="td-unet-block">
        <div className="td-unet-block-head">
          <div>
            <span className="td-kicker">Tiny U-Net v1</span>
            <h3 className="td-h3">Select a stage to read its shape and cost</h3>
          </div>
          <a
            className="td-source-link"
            href={`${REPO_URL}/blob/main/docs/tiny_unet_v1_architecture.md`}
            target="_blank"
            rel="noopener noreferrer"
          >
            docs/tiny_unet_v1_architecture.md
            <ArrowUpRight size={13} strokeWidth={2} aria-hidden="true" />
          </a>
        </div>

        <UnetDiagram selectedId={selectedId} onSelect={setSelectedId} />

        <div className="td-unet-legend" aria-hidden="true">
          <span>
            <i className="td-legend-swatch td-legend-swatch--enc" /> encoder
          </span>
          <span>
            <i className="td-legend-swatch td-legend-swatch--bot" /> bottleneck
          </span>
          <span>
            <i className="td-legend-swatch td-legend-swatch--dec" /> decoder
          </span>
          <span>
            <i className="td-legend-swatch td-legend-swatch--skip" /> skip path
          </span>
          <span className="td-unet-legend-hint">scroll horizontally if clipped</span>
        </div>

        <div className="td-unet-detail" role="region" aria-live="polite">
          <div className="td-unet-detail-head">
            <span className="td-explorer-kicker">{selected.type}</span>
            <h4>{selected.stage}</h4>
          </div>
          <dl className="td-unet-specs">
            <div>
              <dt>Resolution</dt>
              <dd>{selected.resolution}</dd>
            </div>
            <div>
              <dt>Channels</dt>
              <dd>{selected.channels}</dd>
            </div>
            <div>
              <dt>Parameters</dt>
              <dd>{selected.params}</dd>
            </div>
            <div>
              <dt>Stage</dt>
              <dd>{selected.kind}</dd>
            </div>
          </dl>
          <p>{selected.detail}</p>
        </div>
      </div>

      <p className="td-lineage">{lineageNote}</p>
    </div>
  );
}
