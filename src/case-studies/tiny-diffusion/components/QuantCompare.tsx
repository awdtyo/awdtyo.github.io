import { useId, useState } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import { quantVariants } from "../content";

export function QuantCompare() {
  const [activeId, setActiveId] = useState(quantVariants[0].id);
  const active =
    quantVariants.find((variant) => variant.id === activeId) ?? quantVariants[0];
  const baseId = useId();

  return (
    <div className="td-quant">
      <div className="td-quant-tabs" role="tablist" aria-label="Precision variants">
        {quantVariants.map((variant) => {
          const selected = variant.id === active.id;
          return (
            <button
              key={variant.id}
              type="button"
              role="tab"
              id={`${baseId}-tab-${variant.id}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1}
              className={`td-quant-tab td-quant-tab--${variant.id}${
                selected ? " is-active" : ""
              }`}
              onClick={() => setActiveId(variant.id)}
            >
              <span>{variant.label}</span>
              <small>{variant.size}</small>
            </button>
          );
        })}
      </div>

      <div
        className="td-quant-panel"
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-tab-${active.id}`}
      >
        <div className="td-quant-summary">
          <div className="td-quant-size">
            <span className="td-quant-size-value">{active.size}</span>
            <span className="td-quant-size-sub">
              {active.bytes.toLocaleString("en-US")} bytes · {active.ratio}
            </span>
          </div>
          <p className={`td-quant-verdict td-quant-verdict--${active.tone}`}>
            {active.tone === "neutral" ? (
              <CircleCheck size={15} strokeWidth={2} aria-hidden="true" />
            ) : (
              <CircleAlert size={15} strokeWidth={2} aria-hidden="true" />
            )}
            {active.verdict}
          </p>
          <p className="td-quant-body">{active.body}</p>
        </div>

        <dl className="td-quant-specs">
          <div>
            <dt>Operators</dt>
            <dd>{active.ops}</dd>
          </div>
          <div>
            <dt>Parity</dt>
            <dd>{active.parity}</dd>
          </div>
          <div>
            <dt>Sampler</dt>
            <dd>{active.ddim}</dd>
          </div>
          <div>
            <dt>Arena</dt>
            <dd>{active.arena}</dd>
          </div>
        </dl>

        <ul className="td-quant-bullets">
          {active.bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      </div>

      <div className="td-quant-ladder" aria-label="Model size comparison">
        {quantVariants.map((variant) => {
          const width = (variant.bytes / quantVariants[0].bytes) * 100;
          const selected = variant.id === active.id;
          return (
            <button
              key={variant.id}
              type="button"
              className={`td-quant-bar-row${selected ? " is-active" : ""}`}
              onClick={() => setActiveId(variant.id)}
              aria-label={`Show ${variant.label} details, ${variant.size}`}
            >
              <span className="td-quant-bar-label">{variant.label}</span>
              <span className="td-quant-bar-track">
                <span
                  className={`td-quant-bar td-quant-bar--${variant.id}`}
                  style={{ width: `${width}%` }}
                />
              </span>
              <span className="td-quant-bar-value">{variant.size}</span>
            </button>
          );
        })}
        <p className="td-quant-ladder-note">
          Bars share one scale. Smaller is not better when the sampler no longer
          produces a digit.
        </p>
      </div>
    </div>
  );
}
