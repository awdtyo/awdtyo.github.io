import {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  Code,
  ExternalLink,
  FileText,
  ScanLine,
  TriangleAlert,
} from "lucide-react";
import { AnomalyChart } from "./components/AnomalyChart";
import { ArchitectureExplorer } from "./components/ArchitectureExplorer";
import { HeroSignalPanel } from "./components/HeroSignalPanel";
import { ModelDiagram } from "./components/ModelDiagram";
import { ProjectNav } from "./components/ProjectNav";
import { Reveal } from "./components/Reveal";
import {
  antaresCurve,
  challengerCurve,
  crs7Curve,
  type AnomalyCurve,
} from "./curveData";
import {
  NORMAL_MAX,
  NORMAL_P95,
  PROJECTS_URL,
  REPO_DEMO_URL,
  REPO_PLOTS_URL,
  REPO_URL,
  limitations,
  projectFacts,
  resultSummaries,
  type ResultSummary,
} from "./content";
import { useCaseStudyMeta } from "./useCaseStudyMeta";
import { formatScore } from "./utils";
import "./CaseStudy.css";

const CURVES: Record<ResultSummary["id"], AnomalyCurve> = {
  crs7: crs7Curve,
  challenger: challengerCurve,
  antares: antaresCurve,
};

const CHART_CAPTIONS: Record<ResultSummary["id"], string> = {
  crs7:
    "Per-frame reconstruction error across the sampled CRS-7 footage. The peak at 1,206 s clears this video's own alarm threshold by a wide margin.",
  challenger:
    "The peak at 148.2 s is above the largest error seen on normal footage, but this video's noisy p95 pushes its own alarm threshold higher still.",
  antares:
    "The peak at 30.9 s remains inside the normal error range. The failure arrives before a normal ascent has been established.",
};

const CHART_DESCRIPTIONS: Record<ResultSummary["id"], string> = {
  crs7:
    "Line chart of CRS-7 reconstruction error over 3,213 seconds. A sharp isolated peak of 7.74 occurs at 1,206 seconds, well above the 2.79 alarm threshold and the 4.00 largest normal peak.",
  challenger:
    "Line chart of Challenger reconstruction error over 500 seconds. The highest point is 4.37 at 148.22 seconds, while the alarm threshold for this video is 9.67 and the largest normal peak is 4.00.",
  antares:
    "Line chart of Antares reconstruction error over roughly 250 seconds. The highest point is 0.85 at 30.9 seconds, below the 2.42 alarm threshold and the 4.00 largest normal peak.",
};

const ORIGINAL_PLOTS = [
  {
    src: "/case-studies/rocket-launch/spacex_crs-7_anomaly.png",
    title: "SpaceX CRS-7",
    alt: "Original repository matplotlib anomaly-score plot for SpaceX CRS-7, showing a sharp late-ascent spike.",
    note: "Repository output · spacex_crs-7_anomaly.png",
  },
  {
    src: "/case-studies/rocket-launch/nasa_sts-51l_anomaly.png",
    title: "Challenger STS-51L",
    alt: "Original repository matplotlib anomaly-score plot for Challenger STS-51L, showing a broad noisy signal.",
    note: "Repository output · nasa_sts-51l_anomaly.png",
  },
  {
    src: "/case-studies/rocket-launch/nasa_orb-3_anomaly.png",
    title: "Antares Orb-3",
    alt: "Original repository matplotlib anomaly-score plot for Antares Orb-3, showing a low early signal.",
    note: "Repository output · nasa_orb-3_anomaly.png",
  },
];

const COMPARE_MAX =
  Math.max(NORMAL_MAX, ...resultSummaries.map((result) => result.threshold)) * 1.12;

function ScoreComparisonRow({
  label,
  value,
  threshold,
  tone,
  meta,
}: {
  label: string;
  value: number;
  threshold?: number;
  tone: "normal" | ResultSummary["outcome"];
  meta: string;
}) {
  return (
    <div className={`cs-score-row cs-score-row--${tone}`}>
      <div className="cs-score-label">
        <span className="cs-score-name">{label}</span>
        <span className="cs-score-meta">{meta}</span>
      </div>
      <div className="cs-score-track" aria-hidden="true">
        <span
          className="cs-score-fill"
          style={{ width: `${(value / COMPARE_MAX) * 100}%` }}
        />
        {threshold !== undefined && (
          <span
            className="cs-score-threshold"
            style={{ left: `${(threshold / COMPARE_MAX) * 100}%` }}
          />
        )}
      </div>
      <div className="cs-score-value">
        {formatScore(value)}
        {threshold !== undefined && (
          <span className="cs-score-threshold-value">
            alarm {formatScore(threshold)}
          </span>
        )}
      </div>
    </div>
  );
}

export function RocketLaunchCaseStudy() {
  useCaseStudyMeta();

  return (
    <main id="main-content" className="cs-root">
      <ProjectNav />

      <article className="cs-article">
        <header className="cs-hero">
          <div className="cs-container cs-hero-inner">
            <div className="cs-hero-copy">
              <div className="cs-hero-eyebrow-row">
                <span className="cs-eyebrow">Case study / Computer vision</span>
                <span className="cs-hero-status">
                  <span className="cs-status-dot" aria-hidden="true" />
                  Offline research prototype
                </span>
              </div>

              <h1 id="cs-title" className="cs-hero-title">
                Rocket Launch
                <span>Anomaly Detection</span>
              </h1>

              <p className="cs-hero-lede">
                A GRU autoencoder learns what a normal rocket ascent looks like
                from unlabelled launch footage, then scores the moments it cannot
                reconstruct. Evaluated offline against three known failures, the
                result is a useful signal with clearly documented limits.
              </p>

              <div className="cs-hero-actions">
                <a className="btn btn--primary cs-btn" href="#evaluation">
                  <ScanLine size={17} strokeWidth={1.9} aria-hidden="true" />
                  Read the evaluation
                  <ArrowDown size={16} strokeWidth={2} aria-hidden="true" />
                </a>
                <a
                  className="btn btn--ghost cs-btn"
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Code size={17} strokeWidth={1.9} aria-hidden="true" />
                  Repository
                  <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
                </a>
              </div>

              <dl className="cs-hero-meta">
                <div>
                  <dt>Role</dt>
                  <dd>Pipeline, model, evaluation</dd>
                </div>
                <div>
                  <dt>Stack</dt>
                  <dd>Python · PyTorch · OpenCV</dd>
                </div>
                <div>
                  <dt>Mode</dt>
                  <dd>Recorded video, offline</dd>
                </div>
              </dl>
            </div>

            <div className="cs-hero-visual">
              <HeroSignalPanel />
            </div>
          </div>

          <div className="cs-container cs-hero-facts-wrap">
            <div className="cs-facts-head">
              <span className="cs-kicker">Project facts</span>
              <span className="cs-facts-note">
                Verified from the repository's tracked artifacts
              </span>
            </div>
            <dl className="cs-facts-grid">
              {projectFacts.map((fact) => (
                <div className="cs-fact" key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>
                    <strong>{fact.value}</strong>
                    <span>{fact.note}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </header>

        <section
          id="overview"
          className="cs-section"
          aria-labelledby="overview-title"
        >
          <div className="cs-container cs-section-inner">
            <div className="cs-rail" aria-hidden="true">
              <span className="cs-rail-index">01</span>
              <span className="cs-rail-label">Overview</span>
            </div>

            <div className="cs-section-body">
              <Reveal>
                <h2 id="overview-title" className="cs-h2">
                  A detector trained on <em>nothing going wrong.</em>
                </h2>
              </Reveal>

              <div className="cs-prose-split">
                <div className="cs-prose">
                  <p className="cs-lede">
                    Launch failures are rare, which makes supervised detection
                    awkward: there are never enough labelled failure examples to
                    train against. This project takes the inverse route. It learns
                    the structure of normal ascent footage and treats a failure
                    as a sequence that no longer reconstructs.
                  </p>
                  <p>
                    The build is an end-to-end offline pipeline: download launch
                    webcasts, find usable ascent shots, track the plume region,
                    extract interpretable visual features, train a temporal
                    autoencoder on normal footage only, and score every sampled
                    frame. The evaluation then asks a simpler question — what does
                    that score actually do on three known failures?
                  </p>
                </div>

                <aside className="cs-callout" aria-label="Project constraints">
                  <span className="cs-callout-kicker">
                    <TriangleAlert size={15} strokeWidth={2} aria-hidden="true" />
                    Scope and constraints
                  </span>
                  <ul>
                    <li>No labelled failure examples are used in training.</li>
                    <li>
                      Scoring runs after the fact on recorded video, not in a
                      live stream.
                    </li>
                    <li>
                      The normal pool is narrow: mostly Falcon 9 Starlink
                      footage.
                    </li>
                    <li>
                      The audio branch is feature extraction only and is not part
                      of these results.
                    </li>
                  </ul>
                </aside>
              </div>

              <div className="cs-outcome-strip">
                <div className="cs-outcome-intro">
                  <span className="cs-kicker">The short version</span>
                  <p>
                    One clear alarm, one signal that stays below its own
                    threshold, and one miss. The page keeps all three.
                  </p>
                </div>
                <div className="cs-outcome-items">
                  <div className="cs-outcome-item cs-outcome-item--detected">
                    <span className="cs-outcome-badge">Alarm fires</span>
                    <strong>CRS-7</strong>
                    <span>Peak 7.74 · threshold 2.79</span>
                  </div>
                  <div className="cs-outcome-item cs-outcome-item--partial">
                    <span className="cs-outcome-badge">Signal, no alarm</span>
                    <strong>Challenger</strong>
                    <span>Peak 4.37 · threshold 9.67</span>
                  </div>
                  <div className="cs-outcome-item cs-outcome-item--missed">
                    <span className="cs-outcome-badge">Missed</span>
                    <strong>Antares Orb-3</strong>
                    <span>Peak 0.85 · threshold 2.42</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="pipeline"
          className="cs-section cs-section--bordered"
          aria-labelledby="pipeline-title"
        >
          <div className="cs-container cs-section-inner">
            <div className="cs-rail" aria-hidden="true">
              <span className="cs-rail-index">02</span>
              <span className="cs-rail-label">Pipeline</span>
            </div>

            <div className="cs-section-body">
              <span className="cs-kicker">From webcast to score</span>
              <h2 id="pipeline-title" className="cs-h2">
                Seven stages, <em>one direction.</em>
              </h2>
              <p className="cs-section-lede">
                Each stage has a concrete input, output and source file. Select a
                node to inspect the hand-off instead of reading a vague system
                diagram.
              </p>

              <ArchitectureExplorer />
            </div>
          </div>
        </section>

        <section
          id="model"
          className="cs-section cs-section--bordered"
          aria-labelledby="model-title"
        >
          <div className="cs-container cs-section-inner">
            <div className="cs-rail" aria-hidden="true">
              <span className="cs-rail-index">03</span>
              <span className="cs-rail-label">Model</span>
            </div>

            <div className="cs-section-body">
              <span className="cs-kicker">Temporal autoencoder</span>
              <h2 id="model-title" className="cs-h2">
                Learn normality. <em>Score the exception.</em>
              </h2>
              <p className="cs-section-lede">
                The model sees 16-frame windows of a 33-dimensional visual
                feature sequence. It compresses each window into a 32-dimensional
                latent vector and reconstructs the sequence. Training rewards
                accurate reconstruction of normal footage — and nothing else.
              </p>

              <ModelDiagram />

              <div className="cs-model-grid">
                <div className="cs-prose">
                  <h3 className="cs-h3">Why reconstruction error?</h3>
                  <p>
                    A normal window should land close to the manifold of ascent
                    behaviour the model has seen. An unusual window has no good
                    reconstruction, so its mean squared error rises. No failure
                    label is needed at training time, and the score is available
                    at every sampled frame.
                  </p>
                  <p>
                    Frames are covered by overlapping windows — window 16, stride
                    4 — and each window's error is averaged back onto the frames
                    it spans. The result is one continuous error curve per video,
                    not one score for the whole launch.
                  </p>

                  <div className="cs-formula">
                    <span className="cs-kicker">Alarm rule in the overlay</span>
                    <code>threshold = 3 × p95(score of the same video)</code>
                    <p>
                      This is video-relative, not absolute. A noisier recording
                      inflates its own p95, which raises its own alarm threshold.
                    </p>
                  </div>
                </div>

                <aside className="cs-spec-card" aria-label="Training specification">
                  <div className="cs-spec-head">
                    <span className="cs-kicker">Training record</span>
                    <span className="cs-spec-tag">Final checkpoint</span>
                  </div>
                  <dl className="cs-spec-list">
                    <div>
                      <dt>Fit on</dt>
                      <dd>10 normal videos</dd>
                    </div>
                    <div>
                      <dt>Held out</dt>
                      <dd>3 normal videos</dd>
                    </div>
                    <div>
                      <dt>Pooled frames</dt>
                      <dd>29,597 normal-footage frames</dd>
                    </div>
                    <div>
                      <dt>Optimiser</dt>
                      <dd>Adam · lr 1e-3</dd>
                    </div>
                    <div>
                      <dt>Objective</dt>
                      <dd>MSE reconstruction</dd>
                    </div>
                    <div>
                      <dt>Batch</dt>
                      <dd>256 windows</dd>
                    </div>
                    <div>
                      <dt>Schedule</dt>
                      <dd>60 epochs max · patience 8</dd>
                    </div>
                    <div>
                      <dt>Feature scaling</dt>
                      <dd>Fit on training footage only</dd>
                    </div>
                  </dl>
                  <p className="cs-spec-note">
                    The three held-out normal videos were used for validation and
                    early stopping, so the final checkpoint is fit on the other
                    ten.
                  </p>
                </aside>
              </div>
            </div>
          </div>
        </section>

        <section
          id="evaluation"
          className="cs-section cs-section--bordered"
          aria-labelledby="evaluation-title"
        >
          <div className="cs-container cs-section-inner">
            <div className="cs-rail" aria-hidden="true">
              <span className="cs-rail-index">04</span>
              <span className="cs-rail-label">Evaluation</span>
            </div>

            <div className="cs-section-body">
              <span className="cs-kicker">Three known failures</span>
              <h2 id="evaluation-title" className="cs-h2">
                The result is <em>not one number.</em>
              </h2>
              <p className="cs-section-lede">
                Every curve below was recomputed from the repository's tracked
                feature sequences and trained checkpoint at the sampled frame
                rate. The reference line is the largest error observed on normal
                footage: {formatScore(NORMAL_MAX)}. The pooled normal p95 is{" "}
                {formatScore(NORMAL_P95)}.
              </p>

              <div className="cs-result-stack">
                {resultSummaries.map((result) => (
                  <Reveal key={result.id}>
                    <article
                      className={`cs-result cs-result--${result.outcome}`}
                      aria-labelledby={`cs-result-${result.id}-title`}
                    >
                      <div className="cs-result-head">
                        <span className="cs-result-index" aria-hidden="true">
                          {result.number}
                        </span>
                        <div className="cs-result-title-wrap">
                          <span className="cs-outcome-badge">
                            {result.outcomeLabel}
                          </span>
                          <h3
                            id={`cs-result-${result.id}-title`}
                            className="cs-result-title"
                          >
                            {result.name}
                            <span>{result.year}</span>
                          </h3>
                        </div>
                        <dl className="cs-result-stats">
                          <div>
                            <dt>Peak</dt>
                            <dd>{formatScore(result.peak)}</dd>
                          </div>
                          <div>
                            <dt>Alarm at</dt>
                            <dd>{formatScore(result.threshold)}</dd>
                          </div>
                          <div>
                            <dt>Peak time</dt>
                            <dd>
                              {formatScore(result.peakTime, 1)}
                              <span> s</span>
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <AnomalyChart
                        id={`cs-chart-${result.id}`}
                        times={CURVES[result.id].times}
                        errors={CURVES[result.id].errors}
                        peakTime={result.peakTime}
                        peakError={result.peak}
                        references={[
                          {
                            value: NORMAL_MAX,
                            label: "Largest normal peak",
                            kind: "reference",
                          },
                          {
                            value: result.threshold,
                            label: "Alarm threshold",
                            kind: "threshold",
                          },
                        ]}
                        tone={result.outcome}
                        ariaDescription={CHART_DESCRIPTIONS[result.id]}
                        caption={`${CHART_CAPTIONS[result.id]} Shaded area: reconstruction error. Dashed grey: ${formatScore(NORMAL_MAX)} largest normal peak. Dashed amber: ${formatScore(result.threshold)} alarm threshold.`}
                      />

                      <p className="cs-result-note">{result.note}</p>
                    </article>
                  </Reveal>
                ))}
              </div>

              <div className="cs-compare-block">
                <div className="cs-compare-head">
                  <div>
                    <span className="cs-kicker">Score scale</span>
                    <h3 className="cs-h3">What each peak is compared against</h3>
                  </div>
                  <div className="cs-compare-legend" aria-hidden="true">
                    <span className="cs-compare-legend-item">
                      <span className="cs-legend-swatch cs-legend-swatch--line" />
                      Peak error
                    </span>
                    <span className="cs-compare-legend-item">
                      <span className="cs-legend-swatch cs-legend-swatch--threshold" />
                      Video-relative alarm
                    </span>
                  </div>
                </div>

                <div className="cs-score-chart">
                  <ScoreComparisonRow
                    label="Largest normal peak"
                    value={NORMAL_MAX}
                    tone="normal"
                    meta="Across normal footage"
                  />
                  {resultSummaries.map((result) => (
                    <ScoreComparisonRow
                      key={result.id}
                      label={result.name}
                      value={result.peak}
                      threshold={result.threshold}
                      tone={result.outcome}
                      meta={
                        result.outcome === "detected"
                          ? "Alarm crossed"
                          : result.outcome === "partial"
                            ? "Above normal peak, below own alarm"
                            : "Inside normal range"
                      }
                    />
                  ))}
                </div>

                <p className="cs-fineprint">
                  Rows do not share a decision boundary. Each alarm marker is
                  three times that video's own p95 error, so a noisy recording
                  moves its own threshold — which is exactly what happens on
                  Challenger.
                </p>
              </div>

              <details className="cs-artifacts">
                <summary>
                  <span>
                    <FileText size={17} strokeWidth={1.9} aria-hidden="true" />
                    Original repository artifacts
                  </span>
                  <span>
                    03 matplotlib plots
                    <ArrowDown size={15} strokeWidth={2} aria-hidden="true" />
                  </span>
                </summary>
                <div className="cs-artifact-body">
                  <p className="cs-artifact-intro">
                    The plots below are the repository's original
                    white-background outputs, included for provenance rather than
                    restyled as evidence. The charts above are the same scores
                    recomputed from the tracked features and checkpoint.
                  </p>
                  <div className="cs-artifact-grid">
                    {ORIGINAL_PLOTS.map((plot) => (
                      <figure className="cs-artifact" key={plot.src}>
                        <a
                          href={plot.src}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${plot.title} original plot`}
                        >
                          <img
                            src={plot.src}
                            alt={plot.alt}
                            loading="lazy"
                            decoding="async"
                          />
                        </a>
                        <figcaption>
                          <strong>{plot.title}</strong>
                          <span>{plot.note}</span>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                  <a
                    className="cs-inline-link"
                    href={REPO_PLOTS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Browse the plot directory in the repository
                    <ExternalLink size={14} strokeWidth={2} aria-hidden="true" />
                  </a>
                </div>
              </details>
            </div>
          </div>
        </section>

        <section
          id="limitations"
          className="cs-section cs-section--bordered"
          aria-labelledby="limitations-title"
        >
          <div className="cs-container cs-section-inner">
            <div className="cs-rail" aria-hidden="true">
              <span className="cs-rail-index">05</span>
              <span className="cs-rail-label">Limitations</span>
            </div>

            <div className="cs-section-body">
              <span className="cs-kicker">Read the edges</span>
              <h2 id="limitations-title" className="cs-h2">
                What this result <em>does not prove.</em>
              </h2>
              <p className="cs-section-lede">
                The honest reading matters more than the headline. These are the
                limits documented alongside the build, not afterthoughts.
              </p>

              <div className="cs-limitations">
                {limitations.map((limitation) => (
                  <article className="cs-limitation" key={limitation.number}>
                    <span className="cs-limitation-number" aria-hidden="true">
                      {limitation.number}
                    </span>
                    <div>
                      <h3>{limitation.title}</h3>
                      <p>{limitation.body}</p>
                    </div>
                  </article>
                ))}
              </div>

              <div className="cs-not-claimed">
                <span className="cs-kicker">Not claimed</span>
                <p>
                  Real-time detection, flight-safety readiness, cross-vehicle
                  generalization, or a fused video/audio result. The project is
                  an offline anomaly-scoring study.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="cs-closing" aria-labelledby="closing-title">
          <div className="cs-container cs-closing-inner">
            <div className="cs-closing-copy">
              <span className="cs-kicker">Repository / further reading</span>
              <h2 id="closing-title" className="cs-h2">
                Inspect the pipeline, the scores and the caveats.
              </h2>
              <p>
                The case study is a reading of the repository, not a replacement
                for it. The source, configuration, notebook and original plots
                are all public.
              </p>
            </div>

            <div className="cs-closing-actions">
              <a
                className="btn btn--primary cs-btn"
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Code size={17} strokeWidth={1.9} aria-hidden="true" />
                Source on GitHub
                <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
              </a>
              <a className="btn btn--ghost cs-btn" href={PROJECTS_URL}>
                <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
                Back to projects
              </a>
            </div>

            <div className="cs-closing-links">
              <a
                href={REPO_DEMO_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Annotated demo clips
                <span>Tracked with Git LFS · view in the repository</span>
                <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
              </a>
              <a
                href={REPO_PLOTS_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Original anomaly plots
                <span>Static PNG outputs from the scoring stage</span>
                <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
              </a>
              <a
                href={`${REPO_URL}/blob/main/notebooks/train_temporal_model.ipynb`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Training notebook
                <span>Split, model, optimisation and held-out check</span>
                <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </article>
    </main>
  );
}
