import { FunctionSquare, Info } from "lucide-react";
import { documentedExample, evidenceRows, traceSteps } from "../content";

export function EvidenceTrace() {
  return (
    <div className="sq-evidence">
      <div className="sq-trace-strip" aria-label="Execution trace pipeline">
        {traceSteps.map((step, index) => (
          <div className="sq-trace-step" key={step}>
            <span className="sq-trace-step-index" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="sq-trace-step-label">{step}</span>
          </div>
        ))}
      </div>

      <div className="sq-evidence-grid">
        <div className="sq-evidence-col">
          <h3 className="sq-h3">Evidence is typed, not decorative</h3>
          <p className="sq-evidence-body">
            Every response carries evidence references. The type tells the
            console how to draw the result, and the same references are mirrored
            inside the execution trace so a grader can read the whole call.
          </p>
          <div className="sq-evidence-table" role="table" aria-label="Evidence types">
            <div className="sq-evidence-row sq-evidence-row--head" role="row">
              <span role="columnheader">Type</span>
              <span role="columnheader">When</span>
              <span role="columnheader">Representation</span>
            </div>
            {evidenceRows.map((row) => (
              <div className="sq-evidence-row" role="row" key={row.type}>
                <span role="cell">
                  <code>{row.type}</code>
                </span>
                <span role="cell">{row.when}</span>
                <span role="cell">{row.representation}</span>
              </div>
            ))}
          </div>
          <p className="sq-table-note">
            <code>heatmap</code> and <code>saliency</code> exist in the evidence
            schema, but no deployed specialist emits them today. The table lists
            what the current code actually returns.
          </p>
        </div>

        <div className="sq-evidence-col">
          <h3 className="sq-h3">Confidence, with the maths visible</h3>
          <p className="sq-evidence-body">
            The language-model confidence is read from the generated tokens, not
            from a second classifier. YOLO reports mean box confidence instead,
            so the two numbers do not mean the same thing.
          </p>

          <div className="sq-formula">
            <span className="sq-kicker">
              <FunctionSquare size={13} strokeWidth={2} aria-hidden="true" />
              Token confidence
            </span>
            <code>
              p = exp(mean log P(tokenᵢ)) → conf = clamp(0.35 + 0.6·p, 0.1, 0.95)
            </code>
            <p>
              Apology text caps confidence at 0.35. A fluent answer can still be
              wrong; there is no calibration report, so the value is a
              fluency-and-uncertainty signal, not a probability of correctness.
            </p>
          </div>

          <div className="sq-example">
            <span className="sq-kicker">Documented example</span>
            <p>
              The README includes one worked response at confidence{" "}
              <strong>{documentedExample.confidence}</strong> and{" "}
              <strong>{documentedExample.latency}</strong>, with chart bins of{" "}
              <strong>{documentedExample.vegetation}</strong> vegetation and{" "}
              <strong>{documentedExample.urban}</strong> urban. It is one
              example, not a benchmark.
            </p>
          </div>
        </div>
      </div>

      <p className="sq-evidence-note">
        <Info size={14} strokeWidth={2} aria-hidden="true" />
        The chart is computed separately from measured pixels. It is not parsed
        from the model's text, which is why the page shows the chart bins and the
        answer bullets as two different kinds of evidence.
      </p>
    </div>
  );
}
