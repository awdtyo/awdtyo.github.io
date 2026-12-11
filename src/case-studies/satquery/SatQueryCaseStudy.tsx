import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Code,
  ExternalLink,
  Globe,
  ScanLine,
  TriangleAlert,
} from "lucide-react";
import { ArchitectureExplorer } from "./components/ArchitectureExplorer";
import { BiTemporalCompare, OpticalSarCompare } from "./components/ModalityCompare";
import { DeploymentDiagram } from "./components/DeploymentDiagram";
import { EvidenceTrace } from "./components/EvidenceTrace";
import { HeroPanel } from "./components/HeroPanel";
import { IntelligenceConsole } from "./components/IntelligenceConsole";
import { ProjectNav } from "./components/ProjectNav";
import { Reveal } from "./components/Reveal";
import { RetrievalFlow } from "./components/RetrievalFlow";
import { SpecialistRoster } from "./components/SpecialistRoster";
import { TrainingTimeline } from "./components/TrainingTimeline";
import {
  BACKUP_SPACE_URL,
  LIVE_APP_URL,
  PROJECTS_URL,
  REPO_URL,
  SPACE_URL,
  canDoToday,
  futureDirections,
  inferenceSpecs,
  limitations,
  projectFacts,
  queryModes,
} from "./content";
import { useCaseStudyMeta } from "./useCaseStudyMeta";
import "./SatQuery.css";

export function SatQueryCaseStudy() {
  useCaseStudyMeta();

  return (
    <main id="main-content" className="sq-root">
      <span id="top" aria-hidden="true" />
      <ProjectNav />

      <article className="sq-article">
        {/* ---------------------------------------------------------------- */}
        <header className="sq-hero">
          <div className="sq-container sq-hero-inner">
            <div className="sq-hero-copy">
              <div className="sq-hero-eyebrow-row">
                <span className="sq-eyebrow">Case study / Geospatial AI</span>
                <span className="sq-hero-status">
                  <span className="sq-status-dot" aria-hidden="true" />
                  Deployed prototype · one specialist incomplete
                </span>
              </div>

              <h1 id="sq-title" className="sq-hero-title" aria-label="SatQuery AI — Geospatial intelligence">
                SatQuery AI
                <span>Geospatial intelligence</span>
              </h1>

              <p className="sq-hero-lede">
                A controller validates the imagery, classifies the task and
                routes it to a specialist. Answers arrive with evidence, a
                confidence score and an execution trace — including the one
                specialist that is still a stub.
              </p>

              <div className="sq-hero-actions">
                <a
                  className="btn btn--primary sq-btn"
                  href={LIVE_APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Globe size={17} strokeWidth={1.9} aria-hidden="true" />
                  Open the live app
                  <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
                </a>
                <a
                  className="btn btn--ghost sq-btn"
                  href="#capabilities"
                >
                  <ScanLine size={17} strokeWidth={1.9} aria-hidden="true" />
                  Try the console
                  <ArrowDown size={15} strokeWidth={2} aria-hidden="true" />
                </a>
                <a
                  className="btn btn--ghost sq-btn"
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Code size={17} strokeWidth={1.9} aria-hidden="true" />
                  Repository
                  <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
                </a>
              </div>

              <dl className="sq-hero-meta">
                <div>
                  <dt>Role</dt>
                  <dd>System design, training, frontend</dd>
                </div>
                <div>
                  <dt>Stack</dt>
                  <dd>Qwen2-VL · QLoRA · FastAPI · Gradio</dd>
                </div>
                <div>
                  <dt>Mode</dt>
                  <dd>Single, bi-temporal, optical-SAR</dd>
                </div>
              </dl>
            </div>

            <div className="sq-hero-visual">
              <HeroPanel />
            </div>
          </div>

          <div className="sq-container sq-hero-facts-wrap">
            <div className="sq-facts-head">
              <span className="sq-kicker">Project facts</span>
              <span className="sq-facts-note">
                Read from the repository at the time of writing
              </span>
            </div>
            <dl className="sq-facts-grid">
              {projectFacts.map((fact) => (
                <div className="sq-fact" key={fact.label}>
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

        {/* ---------------------------------------------------------------- */}
        <section id="overview" className="sq-section" aria-labelledby="overview-title">
          <div className="sq-container sq-section-inner">
            <div className="sq-rail" aria-hidden="true">
              <span className="sq-rail-index">01</span>
              <span className="sq-rail-label">Overview</span>
            </div>

            <div className="sq-section-body">
              <Reveal>
                <span className="sq-kicker">The problem</span>
                <h2 id="overview-title" className="sq-h2">
                  One question, two images, <em>five specialists.</em>
                </h2>
              </Reveal>

              <div className="sq-prose-split">
                <div className="sq-prose">
                  <p className="sq-lede">
                    A general vision-language model can describe a satellite
                    picture. It cannot reliably know whether it is being asked to
                    count objects, compare two dates, or read radar — and it
                    cannot show which adapter produced an answer.
                  </p>
                  <p>
                    SatQuery turns that loose capability into an explicit
                    contract. The input mode fixes how many images are allowed.
                    A deterministic controller classifies the task. A registry
                    maps the task to one specialist. The response carries the
                    answer, typed evidence, a confidence value and a trace of the
                    models used.
                  </p>
                  <p>
                    The result is not a single model doing everything. It is a
                    small agent layer over four real specialists and one
                    documented stub, with the seams left visible.
                  </p>
                </div>

                <aside className="sq-callout" aria-label="Scope and constraints">
                  <span className="sq-callout-kicker">
                    <TriangleAlert size={15} strokeWidth={2} aria-hidden="true" />
                    Scope, read from the code
                  </span>
                  <ul>
                    <li>
                      Grounding is registered but stubbed: fixed box, confidence
                      0.0.
                    </li>
                    <li>
                      Fusion runs on the stage-2 VRSBench adapter, not a dedicated
                      SAR model.
                    </li>
                    <li>
                      Charts are RGB-threshold heuristics, not segmentation.
                    </li>
                    <li>
                      Confidence is token log-probability, not calibrated
                      correctness.
                    </li>
                  </ul>
                </aside>
              </div>

              <div className="sq-mode-cards">
                {queryModes.map((mode) => (
                  <article className={`sq-mode-card sq-mode-card--${mode.id}`} key={mode.id}>
                    <div className="sq-mode-card-head">
                      <span className="sq-mode-card-shorthand">{mode.shorthand}</span>
                      <span className="sq-mode-card-images">{mode.images}</span>
                    </div>
                    <h3>{mode.label}</h3>
                    <p>{mode.summary}</p>
                    <code>{mode.routes}</code>
                  </article>
                ))}
              </div>

              <div className="sq-outcome-strip">
                <div className="sq-outcome-intro">
                  <span className="sq-kicker">The short version</span>
                  <p>
                    Four paths do real work. The fifth is an honest placeholder.
                    The page keeps that distinction everywhere.
                  </p>
                </div>
                <div className="sq-outcome-items">
                  <div className="sq-outcome-item sq-outcome-item--real">
                    <span className="sq-outcome-badge">Real</span>
                    <strong>VQA · Count</strong>
                    <span>Qwen2-VL adapter · YOLOv8n</span>
                  </div>
                  <div className="sq-outcome-item sq-outcome-item--real">
                    <span className="sq-outcome-badge">Real</span>
                    <strong>Change · Fusion</strong>
                    <span>CDVQA adapter · stage-2 adapter</span>
                  </div>
                  <div className="sq-outcome-item sq-outcome-item--stub">
                    <span className="sq-outcome-badge">Incomplete</span>
                    <strong>Grounding</strong>
                    <span>Placeholder box · confidence 0.0</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        <section
          id="architecture"
          className="sq-section sq-section--bordered"
          aria-labelledby="architecture-title"
        >
          <div className="sq-container sq-section-inner">
            <div className="sq-rail" aria-hidden="true">
              <span className="sq-rail-index">02</span>
              <span className="sq-rail-label">Architecture</span>
            </div>

            <div className="sq-section-body">
              <Reveal>
                <span className="sq-kicker">From request to trace</span>
                <h2 id="architecture-title" className="sq-h2">
                  A small controller, <em>explicit contracts.</em>
                </h2>
              </Reveal>
              <p className="sq-section-lede">
                The controller validates the mode and image count, classifies the
                task with keywords, and calls the registry. The registry is the
                only place specialist modules are imported. Select any block to
                see what it accepts and where it lives.
              </p>

              <ArchitectureExplorer />

              <div className="sq-subblock">
                <h3 className="sq-h3">Five specialists, one registry</h3>
                <p className="sq-section-lede">
                  Status is read from each module, not from the marketing table.
                  Four modules load real weights; grounding returns a constant.
                </p>
                <SpecialistRoster />
              </div>

              <div className="sq-subblock">
                <h3 className="sq-h3">Location input is its own retrieval pipeline</h3>
                <p className="sq-section-lede">
                  Uploads are optional. A place name or coordinate pair is
                  resolved into a 2 km AOI, searched on Planetary Computer, and
                  rendered into an RGB image that passes the same validator as an
                  upload.
                </p>
                <RetrievalFlow />
              </div>

              <div className="sq-subblock">
                <h3 className="sq-h3">A trace another engineer can read</h3>
                <p className="sq-section-lede">
                  The execution trace is a first-class output, not a debug log.
                  It names the task, every model invoked, its parameters and
                  latency, and whether it was real or a stub.
                </p>
                <EvidenceTrace />
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        <section
          id="training"
          className="sq-section sq-section--bordered"
          aria-labelledby="training-title"
        >
          <div className="sq-container sq-section-inner">
            <div className="sq-rail" aria-hidden="true">
              <span className="sq-rail-index">03</span>
              <span className="sq-rail-label">Training</span>
            </div>

            <div className="sq-section-body">
              <Reveal>
                <span className="sq-kicker">QLoRA · Qwen2-VL-2B</span>
                <h2 id="training-title" className="sq-h2">
                  Three stages, <em>one frozen base.</em>
                </h2>
              </Reveal>
              <p className="sq-section-lede">
                The base model stays frozen in 4-bit NF4 while small LoRA
                adapters are trained. Stage 2 starts from the stage-1 adapter
                and stage 3 from the stage-2 adapter: land cover first, then
                remote-sensing VQA, then paired change. A 2B model is a
                deliberate fit for a free T4, not a claim that scale does not
                matter.
              </p>

              <TrainingTimeline />

              <div className="sq-spec-panel sq-spec-panel--inference">
                <div className="sq-spec-head">
                  <span className="sq-kicker">Inference settings</span>
                  <span className="sq-spec-tag">backend/config.py</span>
                </div>
                <dl className="sq-spec-grid">
                  {inferenceSpecs.map((spec) => (
                    <div key={spec.label}>
                      <dt>{spec.label}</dt>
                      <dd>{spec.value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="sq-spec-note">
                  The system prompt asks for 3–6 markdown bullets of 18–30 words,
                  not prose, so the console can render answers consistently. The
                  chart is computed separately from the image and is never parsed
                  out of that text.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        <section
          id="capabilities"
          className="sq-section sq-section--bordered"
          aria-labelledby="capabilities-title"
        >
          <div className="sq-container sq-section-inner">
            <div className="sq-rail" aria-hidden="true">
              <span className="sq-rail-index">04</span>
              <span className="sq-rail-label">Capabilities</span>
            </div>

            <div className="sq-section-body">
              <Reveal>
                <span className="sq-kicker">Interactive console</span>
                <h2 id="capabilities-title" className="sq-h2">
                  What you can actually ask.
                </h2>
              </Reveal>
              <p className="sq-section-lede">
                The console mirrors the deployed interface: an input zone, an
                imagery zone and a result zone. Change the mode or the question
                to see how routing changes the task, adapter, evidence and image
                count.
              </p>

              <IntelligenceConsole />

              <div className="sq-subblock">
                <h3 className="sq-h3">Optical and radar, side by side</h3>
                <p className="sq-section-lede">
                  The same 2 km AOI in true colour and in Sentinel-1 VV
                  backscatter. The pair shows why fusion is a different question
                  from either modality alone — and why registration matters.
                </p>
                <OpticalSarCompare />
              </div>

              <div className="sq-subblock">
                <h3 className="sq-h3">Two dates, one area</h3>
                <p className="sq-section-lede">
                  A March and a November acquisition of the same AOI, selected by
                  the backend's least-cloudy preference. The measured delta is
                  small, and the page reads it as season, not growth.
                </p>
                <BiTemporalCompare />
              </div>

              <div className="sq-subblock">
                <h3 className="sq-h3">What the system can do today</h3>
                <ul className="sq-check-list">
                  {canDoToday.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className="sq-inline-actions">
                  <a
                    className="btn btn--primary sq-btn"
                    href={LIVE_APP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Globe size={17} strokeWidth={1.9} aria-hidden="true" />
                    Try it on the live app
                    <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
                  </a>
                  <a
                    className="btn btn--ghost sq-btn"
                    href={SPACE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink size={16} strokeWidth={2} aria-hidden="true" />
                    Backend Space
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        <section
          id="deployment"
          className="sq-section sq-section--bordered"
          aria-labelledby="deployment-title"
        >
          <div className="sq-container sq-section-inner">
            <div className="sq-rail" aria-hidden="true">
              <span className="sq-rail-index">05</span>
              <span className="sq-rail-label">Deployment</span>
            </div>

            <div className="sq-section-body">
              <Reveal>
                <span className="sq-kicker">Two deployments, one controller</span>
                <h2 id="deployment-title" className="sq-h2">
                  A static console, <em>a queued GPU.</em>
                </h2>
              </Reveal>
              <p className="sq-section-lede">
                The frontend is static and holds no weights. The Space runs the
                same controller and registry behind a Gradio queue. A same-origin
                proxy connects them and keeps the Hugging Face token on the
                server.
              </p>

              <DeploymentDiagram />

              <div className="sq-deploy-links">
                <a
                  className="sq-link-card"
                  href={LIVE_APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Live app</span>
                  <small>sat-query-ai-sih-26.vercel.app</small>
                  <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
                </a>
                <a
                  className="sq-link-card"
                  href={SPACE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Backend Space</span>
                  <small>imadityasarkar/satquery-backend</small>
                  <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
                </a>
                <a
                  className="sq-link-card"
                  href={BACKUP_SPACE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Backup Space</span>
                  <small>Separate demo · not the production backend</small>
                  <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        <section
          id="limitations"
          className="sq-section sq-section--bordered"
          aria-labelledby="limitations-title"
        >
          <div className="sq-container sq-section-inner">
            <div className="sq-rail" aria-hidden="true">
              <span className="sq-rail-index">06</span>
              <span className="sq-rail-label">Limitations</span>
            </div>

            <div className="sq-section-body">
              <Reveal>
                <span className="sq-kicker">Read the edges</span>
                <h2 id="limitations-title" className="sq-h2">
                  What still needs work.
                </h2>
              </Reveal>
              <p className="sq-section-lede">
                These are the gaps the code makes visible. Some are deliberate
                placeholders; others are limits of the method. None of them are
                hidden behind a headline number.
              </p>

              <div className="sq-limitations">
                {limitations.map((limitation) => (
                  <article className="sq-limitation" key={limitation.number}>
                    <span className="sq-limitation-number" aria-hidden="true">
                      {limitation.number}
                    </span>
                    <div>
                      <h3>{limitation.title}</h3>
                      <p>{limitation.body}</p>
                    </div>
                  </article>
                ))}
              </div>

              <div className="sq-future">
                <span className="sq-kicker">Future directions</span>
                <ul>
                  {futureDirections.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="sq-not-claimed">
                <span className="sq-kicker">Not claimed</span>
                <p>
                  State-of-the-art accuracy, calibrated confidence, pixel-level
                  SAR registration, a deployed stage-4 fusion model, or a
                  production SLAs. The project is a working agentic prototype
                  with a documented stub, and this page is a reading of its code
                  and its real imagery.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        <section className="sq-closing" aria-labelledby="closing-title">
          <div className="sq-container sq-closing-inner">
            <div className="sq-closing-copy">
              <span className="sq-kicker">Repository / further reading</span>
              <h2 id="closing-title" className="sq-h2">
                Inspect the controller, the adapters and the caveats.
              </h2>
              <p>
                The live app shows the behaviour. The repository shows why: the
                controller, the registry, the three training configs and the
                grounding module are all readable.
              </p>
            </div>

            <div className="sq-closing-actions">
              <a
                className="btn btn--primary sq-btn"
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Code size={17} strokeWidth={1.9} aria-hidden="true" />
                Source on GitHub
                <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
              </a>
              <a className="btn btn--ghost sq-btn" href={PROJECTS_URL}>
                <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
                Back to projects
              </a>
            </div>

            <div className="sq-closing-links">
              <a
                href={`${REPO_URL}/blob/main/backend/controller/__init__.py`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Controller and routing
                <span>classify_task · validate_inputs</span>
                <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
              </a>
              <a
                href={`${REPO_URL}/tree/main/training/configs`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Training configs
                <span>Three stages, one adapter chain</span>
                <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
              </a>
              <a
                href={`${REPO_URL}/blob/main/backend/models/grounding.py`}
                target="_blank"
                rel="noopener noreferrer"
              >
                The grounding stub
                <span>is_real() → False</span>
                <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
              </a>
            </div>

            <a className="sq-back-top" href="#top">
              <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
              Back to top
            </a>
          </div>
        </section>
      </article>
    </main>
  );
}
