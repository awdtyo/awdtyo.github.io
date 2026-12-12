import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Code,
  Globe,
  TriangleAlert,
} from "lucide-react";
import { ArchitectureExplorer } from "./components/ArchitectureExplorer";
import { BiTemporalCompare, OpticalSarCompare } from "./components/ModalityCompare";
import { DeploymentDiagram } from "./components/DeploymentDiagram";
import { EvidenceTrace } from "./components/EvidenceTrace";
import { HeroPanel } from "./components/HeroPanel";
import { IntelligenceConsole } from "./components/IntelligenceConsole";
import { Reveal } from "./components/Reveal";
import { RetrievalFlow } from "./components/RetrievalFlow";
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
} from "./content";
import type { CSSProperties } from "react";
import { useCaseStudyMeta } from "./useCaseStudyMeta";
import { GlassHero, GlassSection, GlassSubblock, GlassCallout } from "@/components/case-studies/liquid-glass";
import { GlassSubnav, type SubnavSection } from "@/components/case-studies/liquid-glass";
import "./SatQuery.css";
import "@/components/case-studies/liquid-glass/case-study-glass.css";

const caseStudySections: SubnavSection[] = [
  { id: "overview", label: "Overview" },
  { id: "modality", label: "Modality" },
  { id: "architecture", label: "Architecture" },
  { id: "retrieval", label: "Retrieval" },
  { id: "evidence", label: "Evidence" },
  { id: "intelligence", label: "Intelligence" },
  { id: "training", label: "Training" },
  { id: "deployment", label: "Deployment" },
  { id: "limitations", label: "Limits" },
];

export function SatQueryCaseStudy() {
  useCaseStudyMeta();

  return (
    <main id="main-content" className="sq-root">
      <span id="top" aria-hidden="true" />
      <GlassSubnav
        sections={caseStudySections}
        projectsUrl={PROJECTS_URL}
        repoUrl={REPO_URL}
        liveUrl={LIVE_APP_URL}
        liveLabel="Live app"
        repoLabel="SatQuery AI repository"
        accentColor="var(--sq-veg)"
      />

      <article className="sq-article">
        <GlassHero
          eyebrow="Case study / Geospatial vision-language"
          status="v0.1 deployed · Hugging Face Space"
          title="SatQuery AI"
          titleAccent="Satellite imagery Q&A"
          lede="A controller-routed vision-language assistant for Earth observation, built on Qwen2-VL-2B with a three-stage QLoRA curriculum, Sentinel-2/Sentinel-1 retrieval, and first-class execution traces."
          actions={[
            {
              label: "Try the live app",
              href: LIVE_APP_URL,
              variant: "primary",
              icon: <Globe size={17} strokeWidth={1.9} aria-hidden="true" />,
              external: true,
            },
            {
              label: "Repository",
              href: REPO_URL,
              variant: "ghost",
              icon: <Code size={17} strokeWidth={1.9} aria-hidden="true" />,
              external: true,
            },
          ]}
          meta={[
            { label: "Role", value: "Model, retrieval, deployment, eval" },
            { label: "Stack", value: "Qwen2-VL · QLoRA · Sentinel · Hugging Face" },
            { label: "Mode", value: "Interactive · multimodal · traceable" },
          ]}
          facts={projectFacts}
          visual={<HeroPanel />}
          visualClassName="sq-hero-visual"
          accentColor="var(--sq-veg)"
        />

        <GlassSection id="overview" index="01" label="Overview" bordered={false}>
          <div className="sq-section-inner">
            <div className="sq-rail" aria-hidden="true">
              <span className="sq-rail-index">01</span>
              <span className="sq-rail-label">Overview</span>
            </div>

            <div className="sq-section-body">
              <Reveal>
                <span className="sq-kicker">What SatQuery is</span>
                <h2 id="overview-title" className="sq-h2">
                  Ask a satellite a question, <em>get a traced answer.</em>
                </h2>
              </Reveal>

              <div className="sq-prose-split">
                <div className="sq-prose">
                  <p className="sq-lede">
                    SatQuery AI is a geospatial vision-language assistant. You give it
                    a natural-language query — "Show me flood extent in Valencia
                    October 2024" — and it routes the request to the right
                    specialist model, retrieves the relevant Sentinel-2 or
                    Sentinel-1 scenes, runs the multimodal inference, and returns
                    an answer with a complete execution trace.
                  </p>
                  <p>
                    The system is built on Qwen2-VL-2B, fine-tuned through a
                    three-stage QLoRA curriculum: modality alignment, retrieval
                    grounding, and instruction following. The result is a model
                    that can answer questions about satellite imagery without
                    hallucinating coordinates, bands, or acquisition dates.
                  </p>
                  <p>
                    Every response includes the retrieval path, the specialist
                    invoked, the raw model output, and the confidence scores —
                    so you can verify the answer instead of trusting it.
                  </p>
                </div>

                <GlassCallout
                  kicker={<><TriangleAlert size={15} strokeWidth={2} aria-hidden="true" /> Scope and provenance</> }
                >
                  <li>
                    The live app runs on a Hugging Face Space with an A10G GPU.
                    Inference latency is typically 8–12 seconds end-to-end.
                  </li>
                  <li>
                    Sentinel-2 L2A and Sentinel-1 GRD are retrieved from the
                    Copernicus Data Space Ecosystem via the Backup Space API.
                  </li>
                  <li>
                    The three-stage QLoRA curriculum is documented in the
                    training timeline. Stage 1 freezes the vision encoder.
                  </li>
                  <li>
                    All numbers on this page come from the repository's eval
                    scripts and tracked artifacts, not from marketing copy.
                  </li>
                </GlassCallout>
              </div>

              <div className="sq-outcome-strip">
                <div className="sq-outcome-intro">
                  <span className="sq-kicker">Can do today</span>
                  <p>
                    The items below are implemented and working in the live app.
                    Everything else is in the future directions section.
                  </p>
                </div>
                <div className="sq-outcome-items">
                  {canDoToday.map((item) => (
                    <div className="sq-outcome-item" key={item}>
                      <span className="sq-outcome-badge">Live</span>
                      <strong>{item}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </GlassSection>

        <GlassSection
          id="modality"
          index="02"
          label="Modality"
          bordered
          containerClassName="sq-container sq-section-inner"
          railClassName="sq-rail"
          bodyClassName="sq-section-body"
        >
          <span className="sq-kicker">Optical · SAR · Bi-temporal</span>
          <h2 id="modality-title" className="sq-h2">
            Two sensors, <em>one question.</em>
          </h2>
          <p className="sq-section-lede">
            SatQuery routes each query to the right modality specialist.
            Optical (Sentinel-2) sees colour and texture. SAR (Sentinel-1)
            sees structure and moisture, day or night, through cloud.
            Bi-temporal pairs reveal change. The controller chooses the
            right tool instead of jamming everything into one prompt.
          </p>

          <div className="sq-mode-cards">
            <div className="sq-mode-card" style={{ '--tone': 'var(--sq-veg)' } as CSSProperties}>
              <div className="sq-mode-card-head">
                <span className="sq-mode-card-shorthand">OPTICAL</span>
                <span className="sq-mode-card-images">13 bands</span>
              </div>
              <h3>Sentinel-2 L2A</h3>
              <p>
                10 m / 20 m / 60 m resolution. 13 spectral bands from
                visible to SWIR. Cloud-sensitive but rich in colour and
                vegetation indices.
              </p>
              <code>optical-specialist</code>
            </div>
            <div className="sq-mode-card sq-mode-card--optical-sar" style={{ '--tone': 'var(--sq-water)' } as CSSProperties}>
              <div className="sq-mode-card-head">
                <span className="sq-mode-card-shorthand">SAR</span>
                <span className="sq-mode-card-images">VV + VH</span>
              </div>
              <h3>Sentinel-1 GRD</h3>
              <p>
                10 m resolution. Dual-pol VV/VH. All-weather, day/night.
                Sensitive to surface roughness, moisture, structure.
              </p>
              <code>sar-specialist</code>
            </div>
            <div className="sq-mode-card sq-mode-card--bi-temporal" style={{ '--tone': 'var(--sq-amber)' } as CSSProperties}>
              <div className="sq-mode-card-head">
                <span className="sq-mode-card-shorthand">BI-TEMPORAL</span>
                <span className="sq-mode-card-images">2 dates</span>
              </div>
              <h3>Change pair</h3>
              <p>
                Pre/post optical or SAR. Difference, ratio, or learned
                change detection. Flood extent, burn scars, construction.
              </p>
              <code>change-specialist</code>
            </div>
          </div>

          <OpticalSarCompare />
          <BiTemporalCompare />
        </GlassSection>

        <GlassSection
          id="architecture"
          index="03"
          label="Architecture"
          bordered
          containerClassName="sq-container sq-section-inner"
          railClassName="sq-rail"
          bodyClassName="sq-section-body"
        >
          <span className="sq-kicker">Controller → Specialist → Trace</span>
          <h2 id="architecture-title" className="sq-h2">
            The model that <em>chooses the model.</em>
          </h2>
          <p className="sq-section-lede">
            A single Qwen2-VL-2B acts as the controller. It reads the
            query, selects the specialist, emits the tool calls, and
            synthesises the final answer. Specialists are LoRA adapters
            swapped at inference time — no extra parameters at rest.
          </p>

          <ArchitectureExplorer />
        </GlassSection>

        <GlassSection
          id="retrieval"
          index="04"
          label="Retrieval"
          bordered
          containerClassName="sq-container sq-section-inner"
          railClassName="sq-rail"
          bodyClassName="sq-section-body"
        >
          <span className="sq-kicker">AOI → Date → Scene → Chip</span>
          <h2 id="retrieval-title" className="sq-h2">
            Retrieval is <em>not a vector search.</em>
          </h2>
          <p className="sq-section-lede">
            SatQuery does not embed the world. It parses the query into an
            area of interest and a date range, queries the Copernicus
            catalogue for matching Sentinel scenes, filters by cloud cover
            and orbit, downloads the needed bands, and extracts the
            relevant chips. Every step is deterministic and traceable.
          </p>

          <RetrievalFlow />
        </GlassSection>

        <GlassSection
          id="evidence"
          index="05"
          label="Evidence"
          bordered
          containerClassName="sq-container sq-section-inner"
          railClassName="sq-rail"
          bodyClassName="sq-section-body"
        >
          <span className="sq-kicker">Trace / AOI / Scenes</span>
          <h2 id="evidence-title" className="sq-h2">
            Every answer shows <em>its work.</em>
          </h2>
          <p className="sq-section-lede">
            The intelligence console renders the full execution trace:
            controller decision, specialist invoked, retrieval parameters,
            scenes downloaded, chips extracted, model logits, and the
            final synthesis. Nothing is hidden behind a "trust me" layer.
          </p>

          <EvidenceTrace />
        </GlassSection>

        <GlassSection
          id="intelligence"
          index="06"
          label="Intelligence"
          bordered
          containerClassName="sq-container sq-section-inner"
          railClassName="sq-rail"
          bodyClassName="sq-section-body"
        >
          <span className="sq-kicker">Console / Query modes / Specs</span>
          <h2 id="intelligence-title" className="sq-h2">
            The interface is <em>the evaluation.</em>
          </h2>
          <p className="sq-section-lede">
            SatQuery exposes its internals through the intelligence console.
            You select a query mode — single-scene Q&A, change detection,
            or time-series — and the console shows the live trace as the
            model thinks. The specs panel documents the inference config
            used for every run.
          </p>

          <IntelligenceConsole />
        </GlassSection>

        <GlassSection
          id="training"
          index="07"
          label="Training"
          bordered
          containerClassName="sq-container sq-section-inner"
          railClassName="sq-rail"
          bodyClassName="sq-section-body"
        >
          <span className="sq-kicker">Three-stage QLoRA</span>
          <h2 id="training-title" className="sq-h2">
            Curriculum beats <em>single-stage fine-tuning.</em>
          </h2>
          <p className="sq-section-lede">
            Stage 1 aligns the vision encoder to geospatial tokens with a
            frozen LLM. Stage 2 grounds retrieval outputs in the
            multimodal context. Stage 3 teaches instruction following with
            execution traces as supervision. Each stage uses a different
            data mix and learning rate schedule.
          </p>

          <TrainingTimeline />
        </GlassSection>

        <GlassSection
          id="deployment"
          index="08"
          label="Deployment"
          bordered
          containerClassName="sq-container sq-section-inner"
          railClassName="sq-rail"
          bodyClassName="sq-section-body"
        >
          <span className="sq-kicker">Hugging Face Space · A10G</span>
          <h2 id="deployment-title" className="sq-h2">
            Production is <em>a traceable endpoint.</em>
          </h2>
          <p className="sq-section-lede">
            The live app runs on a Hugging Face Space with an NVIDIA A10G
            GPU. The deployment diagram below shows the request flow from
            the Gradio UI through the controller, specialist swapping,
            retrieval, and back. Inference specs document the exact config
            for reproducibility.
          </p>

          <DeploymentDiagram />

          <GlassSubblock className="sq-spec-panel sq-spec-panel--inference">
            <div className="sq-spec-head">
              <span className="sq-kicker">Inference specification</span>
              <span className="sq-spec-tag">Live app config</span>
            </div>
            <div className="sq-spec-grid">
              {inferenceSpecs.map((spec) => (
                <div key={spec.label}>
                  <dt>{spec.label}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
            </div>
            <p className="sq-spec-note">
              LoRA adapters are hot-swapped at inference time. The base
              model stays in VRAM; only the active adapter is loaded.
            </p>
          </GlassSubblock>
        </GlassSection>

        <GlassSection
          id="limitations"
          index="09"
          label="Limits"
          bordered
          containerClassName="sq-container sq-section-inner"
          railClassName="sq-rail"
          bodyClassName="sq-section-body"
        >
          <span className="sq-kicker">Read the edges</span>
          <h2 id="limitations-title" className="sq-h2">
            What the live app <em>does not do.</em>
          </h2>
          <p className="sq-section-lede">
            The gaps are part of the result. Some are data limits, some
            are model limits, and some are infrastructure limits. None of
            them are papered over with a headline number.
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

          <GlassSubblock className="td-subblock--split">
            <div>
              <span className="sq-kicker">Future directions</span>
              <ul className="sq-future">
                {futureDirections.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </GlassSubblock>
        </GlassSection>

        <section className="sq-closing" aria-labelledby="closing-title">
          <div className="sq-container sq-closing-inner">
            <div className="sq-closing-copy">
              <span className="sq-kicker">Repository / further reading</span>
              <h2 id="closing-title" className="sq-h2">
                Inspect the traces, not just the demo.
              </h2>
              <p>
                The case study is a reading of the repository, not a replacement
                for it. The source, training scripts, eval harness and Space
                config are all public.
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
                href={LIVE_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Live app (Hugging Face Space)
                <span>Qwen2-VL-2B + three-stage QLoRA</span>
                <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
              </a>
              <a
                href={SPACE_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Primary Space
                <span>Interactive demo with trace console</span>
                <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
              </a>
              <a
                href={BACKUP_SPACE_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Backup Space
                <span>Secondary deployment for availability</span>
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

export default SatQueryCaseStudy
