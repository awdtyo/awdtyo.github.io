import { hardwarePipeline } from "../content";

const CHIPS = [
  { label: "Firmware image", value: "652,896 B" },
  { label: "Static RAM", value: "25,332 B" },
  { label: "Operators", value: "19 / 19" },
  { label: "PSRAM", value: "0 B" },
];

export function HardwarePipeline() {
  return (
    <div className="td-pipeline">
      <div className="td-chip-row">
        {CHIPS.map((chip) => (
          <div className="td-chip" key={chip.label}>
            <span>{chip.label}</span>
            <strong>{chip.value}</strong>
          </div>
        ))}
      </div>

      <ol className="td-pipeline-list">
        {hardwarePipeline.map((step) => (
          <li
            className={`td-pipeline-step td-pipeline-step--${step.state}`}
            key={step.index}
          >
            <span className="td-pipeline-index">{step.index}</span>
            <span className="td-pipeline-dot" aria-hidden="true" />
            <div className="td-pipeline-copy">
              <span className="td-pipeline-label">{step.label}</span>
              <span className="td-pipeline-detail">{step.detail}</span>
            </div>
            <span className="td-pipeline-meta">{step.meta}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
