import { useId, useState } from "react";
import {
  ChevronDown,
  CircleDot,
  Image as ImageIcon,
  Layers,
  ScanSearch,
  TriangleAlert,
} from "lucide-react";
import {
  consoleScenarios,
  queryModes,
  singlePrompts,
  type ConsoleBullet,
  type ConsolePrompt,
} from "../content";

type ModeId = (typeof queryModes)[number]["id"];

function confidenceBand(value: number): { label: string; tone: string } {
  if (value >= 0.75) return { label: "HIGH", tone: "high" };
  if (value >= 0.5) return { label: "MEDIUM", tone: "medium" };
  return { label: "LOW", tone: "low" };
}

function Bullets({ bullets }: { bullets: ConsoleBullet[] }) {
  return (
    <ul className="sq-answer-list">
      {bullets.map((bullet) => (
        <li key={bullet.label}>
          <strong>{bullet.label}</strong> {bullet.text}
        </li>
      ))}
    </ul>
  );
}

function Chart({
  title,
  data,
  note,
}: {
  title: string;
  data: { label: string; value: number }[];
  note: string;
}) {
  const maxAbs = Math.max(...data.map((entry) => Math.abs(entry.value)), 1);
  return (
    <div className="sq-chart">
      <div className="sq-chart-head">
        <span>{title}</span>
        <span>MEASURED</span>
      </div>
      <div className="sq-chart-rows">
        {data.map((entry) => {
          const negative = entry.value < 0;
          return (
            <div className="sq-chart-row" key={entry.label}>
              <span className="sq-chart-label">{entry.label}</span>
              <span className="sq-chart-track">
                <span
                  className={`sq-chart-fill${negative ? " is-negative" : ""}`}
                  style={{ width: `${(Math.abs(entry.value) / maxAbs) * 100}%` }}
                />
              </span>
              <span className="sq-chart-value">
                {entry.value > 0 ? "+" : ""}
                {entry.value.toFixed(1)}%
              </span>
            </div>
          );
        })}
      </div>
      <p className="sq-chart-note">{note}</p>
    </div>
  );
}

function TracePanel({
  prompt,
  mode,
  imageCount,
}: {
  prompt: ConsolePrompt;
  mode: ModeId;
  imageCount: number;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const isStub = prompt.status === "stub";

  return (
    <div className={`sq-trace${open ? " is-open" : ""}`}>
      <button
        type="button"
        className="sq-trace-toggle"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="sq-trace-toggle-label">
          <Layers size={15} strokeWidth={1.9} aria-hidden="true" />
          Execution trace
        </span>
        <span className="sq-trace-toggle-meta">
          {prompt.latency}
          <ChevronDown size={15} strokeWidth={2} aria-hidden="true" />
        </span>
      </button>

      <div className="sq-trace-body" id={id} hidden={!open}>
        <ol className="sq-trace-steps">
          {["Query parsed", "Task classified", "Model selected", "Imagery analysed", "Evidence generated", "Result compiled"].map(
            (step, index) => (
              <li
                key={step}
                className={index === 2 ? "is-key" : undefined}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                {step}
              </li>
            ),
          )}
        </ol>

        <div className="sq-trace-model">
          <span className="sq-trace-model-name">{prompt.adapter}</span>
          <span className="sq-trace-model-role">{prompt.task}</span>
          <span
            className={`sq-badge sq-badge--${isStub ? "stub" : "real"}`}
          >
            {isStub ? "STUB" : "REAL"}
          </span>
          <span className="sq-trace-model-latency">{prompt.latency}</span>
        </div>

        <dl className="sq-trace-params">
          <div>
            <dt>input_mode</dt>
            <dd>{mode}</dd>
          </div>
          <div>
            <dt>image_count</dt>
            <dd>{imageCount}</dd>
          </div>
          <div>
            <dt>adapter_path</dt>
            <dd>{prompt.adapter}</dd>
          </div>
          <div>
            <dt>base_model</dt>
            <dd>Qwen/Qwen2-VL-2B-Instruct</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

export function IntelligenceConsole() {
  const [mode, setMode] = useState<ModeId>("single");
  const [promptId, setPromptId] = useState<string>(singlePrompts[0].id);

  const singlePrompt =
    singlePrompts.find((prompt) => prompt.id === promptId) ?? singlePrompts[0];

  const scenario = consoleScenarios.find((entry) => entry.mode === mode);

  const prompt: ConsolePrompt =
    mode === "single"
      ? singlePrompt
      : {
          id: mode,
          query: scenario?.query ?? "",
          route: `mode → ${scenario?.task ?? ""}`,
          task: scenario?.task ?? "",
          adapter: scenario?.adapter ?? "",
          status: "real",
          evidence: scenario?.evidence ?? "",
          confidence: scenario?.confidence ?? null,
          confidenceLabel: scenario?.confidenceLabel ?? "",
          latency: scenario?.latency ?? "not recorded",
          bullets: scenario?.bullets ?? [],
          chart: scenario?.chart ?? null,
          chartTitle: scenario?.chartTitle ?? "",
          chartNote: scenario?.chartNote ?? "",
          caveat: scenario?.caveat ?? "",
        };

  const images =
    mode === "single"
      ? [
          {
            src: "/case-studies/satquery/s2-2026-11-23.jpg",
            alt: "Sentinel-2 true-colour crop of the Bengaluru area of interest, 23 November 2026.",
            caption: "OPTICAL · 23 NOV 2026",
          },
        ]
      : (scenario?.sources ?? []);

  const band = prompt.confidence !== null ? confidenceBand(prompt.confidence) : null;

  return (
    <div className="sq-console">
      <div className="sq-console-head">
        <div>
          <span className="sq-kicker">Representative walkthrough</span>
          <h3 className="sq-h3">Pick a mode, then a question.</h3>
        </div>
        <p className="sq-console-head-note">
          Interface states below are representative, not a live model call. The
          routing, adapter names, stub response and measured charts come from the
          repository and the displayed scenes.
        </p>
      </div>

      <div className="sq-console-grid">
        {/* Zone 1 — query */}
        <div className="sq-zone sq-zone--query">
          <div className="sq-zone-head">
            <span className="sq-zone-index">01</span>
            <span className="sq-zone-title">Query</span>
          </div>

          <div className="sq-mode-group" role="group" aria-label="Input mode">
            {queryModes.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className={`sq-mode${mode === entry.id ? " is-active" : ""}`}
                aria-pressed={mode === entry.id}
                onClick={() => {
                  setMode(entry.id);
                  if (entry.id === "single") setPromptId(singlePrompts[0].id);
                }}
              >
                <span>{entry.shorthand}</span>
                <small>{entry.images}</small>
              </button>
            ))}
          </div>

          {mode === "single" ? (
            <div className="sq-prompt-list" role="group" aria-label="Example questions">
              {singlePrompts.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className={`sq-prompt${promptId === entry.id ? " is-active" : ""}`}
                  aria-pressed={promptId === entry.id}
                  onClick={() => setPromptId(entry.id)}
                >
                  <span className="sq-prompt-text">{entry.query}</span>
                  <span className={`sq-prompt-route${entry.status === "stub" ? " is-stub" : ""}`}>
                    {entry.route}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="sq-prompt sq-prompt--static">
              <span className="sq-prompt-text">{prompt.query}</span>
              <span className="sq-prompt-route">{prompt.route}</span>
            </div>
          )}

          <div className="sq-query-box">
            <span className="sq-query-box-label">Sent to controller</span>
            <code>{prompt.query}</code>
          </div>

          <p className="sq-mode-detail">
            {queryModes.find((entry) => entry.id === mode)?.detail}
          </p>
        </div>

        {/* Zone 2 — imagery */}
        <div className="sq-zone sq-zone--imagery">
          <div className="sq-zone-head">
            <span className="sq-zone-index">02</span>
            <span className="sq-zone-title">Imagery</span>
            <span className="sq-zone-meta">{images.length} image{images.length > 1 ? "s" : ""}</span>
          </div>

          <div className={`sq-viewer${images.length > 1 ? " is-pair" : ""}`}>
            {images.map((image) => (
              <figure className="sq-viewer-frame" key={image.src}>
                <div className="sq-viewer-img">
                  <img
                    src={image.src}
                    alt={image.alt}
                    loading="lazy"
                    decoding="async"
                    width={900}
                    height={900}
                  />
                  <span className="sq-viewer-grid" aria-hidden="true" />
                  <span className="sq-viewer-tag">{image.caption}</span>
                </div>
              </figure>
            ))}
          </div>

          <div className="sq-viewer-foot">
            <span>
              <ImageIcon size={13} strokeWidth={2} aria-hidden="true" />
              AOI 2 KM · T43PGQ
            </span>
            <span>
              <ScanSearch size={13} strokeWidth={2} aria-hidden="true" />
              {mode === "optical-sar" ? "S2 + S1" : mode === "bi-temporal" ? "T1 + T2" : "S2 L2A"}
            </span>
          </div>
        </div>

        {/* Zone 3 — result */}
        <div className="sq-zone sq-zone--result">
          <div className="sq-zone-head">
            <span className="sq-zone-index">03</span>
            <span className="sq-zone-title">Intelligence result</span>
            <span className={`sq-badge sq-badge--${prompt.status === "stub" ? "stub" : "real"}`}>
              {prompt.status === "stub" ? "STUB" : prompt.status === "pending" ? "PENDING" : "REAL"}
            </span>
          </div>

          <div className="sq-result-block">
            <span className="sq-result-label">Answer</span>
            <Bullets bullets={prompt.bullets} />
          </div>

          <div className="sq-result-meta">
            <div>
              <span className="sq-result-label">Task</span>
              <code>{prompt.task}</code>
            </div>
            <div>
              <span className="sq-result-label">Evidence</span>
              <code>{prompt.evidence}</code>
            </div>
          </div>

          <div className="sq-confidence">
            <div className="sq-confidence-head">
              <span className="sq-result-label">Confidence</span>
              {prompt.confidence !== null ? (
                <span className={`sq-confidence-value is-${band?.tone}`}>
                  {prompt.confidence.toFixed(2)} · {band?.label}
                </span>
              ) : (
                <span className="sq-confidence-value is-pending">
                  computed per response
                </span>
              )}
            </div>
            <div
              className={`sq-confidence-track${prompt.confidence === null ? " is-pending" : ""}`}
              role="img"
              aria-label={
                prompt.confidence !== null
                  ? `Confidence ${prompt.confidence.toFixed(2)} out of 1, ${band?.label}`
                  : "Confidence is computed per response"
              }
            >
              {Array.from({ length: 20 }, (_, index) => {
                const filled =
                  prompt.confidence !== null &&
                  index < Math.round(prompt.confidence * 20);
                return (
                  <span
                    key={index}
                    className={filled ? `is-filled is-${band?.tone}` : undefined}
                  />
                );
              })}
            </div>
            <span className="sq-confidence-note">{prompt.confidenceLabel}</span>
          </div>

          {prompt.chart ? (
            <Chart
              title={prompt.chartTitle}
              data={prompt.chart}
              note={prompt.chartNote}
            />
          ) : (
            <div className="sq-chart sq-chart--empty">
              <div className="sq-chart-head">
                <span>{prompt.chartTitle}</span>
                <span>NOT MEASURED</span>
              </div>
              <p className="sq-chart-note">{prompt.chartNote}</p>
            </div>
          )}

          <p className="sq-console-caveat">
            <TriangleAlert size={14} strokeWidth={2} aria-hidden="true" />
            {prompt.caveat}
          </p>

          <TracePanel prompt={prompt} mode={mode} imageCount={images.length} />
        </div>
      </div>

      <p className="sq-console-footnote">
        <CircleDot size={13} strokeWidth={2} aria-hidden="true" />
        Switching mode changes the task, adapter, evidence type and image count
        exactly as the controller does. Grounding remains a stub.
      </p>
    </div>
  );
}
