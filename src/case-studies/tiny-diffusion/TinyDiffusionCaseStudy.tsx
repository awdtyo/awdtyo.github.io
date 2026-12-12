import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Code,
  Cpu,
  FileText,
  TriangleAlert,
} from "lucide-react";
import { ArenaAttempts } from "./components/ArenaAttempts";
import { ArchitectureCompare } from "./components/ArchitectureCompare";
import { DevicePanel } from "./components/DevicePanel";
import { DiffusionExplorer } from "./components/DiffusionExplorer";
import { HardwarePipeline } from "./components/HardwarePipeline";
import { HeroDenoise } from "./components/HeroDenoise";
import { MemoryBudget } from "./components/MemoryBudget";
import { QuantCompare } from "./components/QuantCompare";
import { Reveal } from "./components/Reveal";
import { DiffusionEquations, ScheduleCurve } from "./components/ScheduleCurve";
import {
  experiments,
  futureDirections,
  furtherReading,
  limitations,
  notClaimed,
  pipelineStages,
  projectFacts,
  PROJECTS_URL,
  REPO_URL,
} from "./content";
import { useCaseStudyMeta } from "./useCaseStudyMeta";
import { GlassHero, GlassSection, GlassSubblock, GlassCallout } from "@/components/case-studies/liquid-glass";
import { GlassSubnav, type SubnavSection } from "@/components/case-studies/liquid-glass";
import "./TinyDiffusion.css";
import "@/components/case-studies/liquid-glass/case-study-glass.css";

const caseStudySections: SubnavSection[] = [
  { id: "overview", label: "Overview" },
  { id: "diffusion", label: "Diffusion" },
  { id: "architecture", label: "Architecture" },
  { id: "experiments", label: "Experiments" },
  { id: "quantisation", label: "Quantisation" },
  { id: "hardware", label: "Hardware" },
  { id: "limitations", label: "Limits" },
];

export function TinyDiffusionCaseStudy() {
  useCaseStudyMeta();

  return (
    <main id="main-content" className="td-root">
      <span id="top" aria-hidden="true" />
      <GlassSubnav
        sections={caseStudySections}
        projectsUrl={PROJECTS_URL}
        repoUrl={REPO_URL}
        repoLabel="TinyDiffusion repository"
      />

      <article className="td-article">
        <GlassHero
          eyebrow="Case study / Edge generative AI"
          status="Trained · exported · audited · hardware blocked"
          title="TinyDiffusion"
          titleAccent="Denoising inside 320 KB"
          lede="A 36,393-parameter conditional U-Net, a 1,000-step noise schedule and an 8-step DDIM sampler, built to generate MNIST digits offline on an ESP32 with no PSRAM. It trained, exported and passed its parity checks — then stopped at one line: <code>AllocateTensors()</code>."
          actions={[
            {
              label: "Read the failure",
              href: "#hardware",
              variant: "primary",
              icon: <TriangleAlert size={17} strokeWidth={1.9} aria-hidden="true" />,
              scrollTo: "hardware",
            },
            {
              label: "Explore the sampler",
              href: "#diffusion",
              variant: "ghost",
              icon: <Cpu size={17} strokeWidth={1.9} aria-hidden="true" />,
              scrollTo: "diffusion",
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
            { label: "Role", value: "Architecture, training, export, firmware, audit" },
            { label: "Stack", value: "TensorFlow · TFLite Micro · C++ · ESP32" },
            { label: "Scope", value: "One model lineage · one board · no PSRAM" },
          ]}
          facts={projectFacts}
          visual={<HeroDenoise />}
          visualClassName="td-hero-visual"
          accentColor="var(--td-cyan)"
        />

        <GlassSection id="overview" index="01" label="Overview" bordered={false}>
          <div className="td-section-inner">
            <div className="td-rail" aria-hidden="true">
              <span className="td-rail-index">01</span>
              <span className="td-rail-label">Overview</span>
            </div>

            <div className="td-section-body">
              <Reveal>
                <span className="td-kicker">The constraint</span>
                <h2 id="overview-title" className="td-h2">
                  A thousand-step process, <em>one contiguous arena.</em>
                </h2>
              </Reveal>

              <div className="td-prose-split">
                <div className="td-prose">
                  <p className="td-lede">
                    Diffusion is not one forward pass. Training reads a noisy
                    image at a random timestep; sampling runs the whole network
                    again for every step in the reverse schedule. On a desktop
                    that is cheap. On a microcontroller every intermediate
                    tensor competes for the same few hundred kilobytes.
                  </p>
                  <p>
                    The target here is an ESP32-WROOM-32: no PSRAM, 320 KB of
                    internal SRAM as reported by PlatformIO, and a heap that is
                    already fragmented when the firmware reaches{" "}
                    <code>setup()</code>. The project's bet was that a small
                    enough U-Net and a short enough DDIM path could fit anyway.
                  </p>
                  <p>
                    The model trained and exported at 190.7 KB. The INT8 and
                    FP16 audits failed on numerical parity. The FLOAT32 firmware
                    loaded the model and registered every operator, then could
                    not allocate its tensor arena. This page keeps those three
                    outcomes separate.
                  </p>
                </div>

                <GlassCallout
                  kicker={<><TriangleAlert size={15} strokeWidth={2} aria-hidden="true" /> Scope, read from the repo</> }
                >
                  <li>
                    The 3,277-parameter CNN and the 36,393-parameter U-Net are
                    separate experiments; their numbers are never merged here.
                  </li>
                  <li>
                    The 100-timestep config belongs to the legacy CNN only.
                    Tiny U-Net v1 uses 1,000 steps and v-prediction.
                  </li>
                  <li>
                    INT8 and FP16 are recorded failures, not optimisations
                    that shipped.
                  </li>
                  <li>
                    No hardware photograph or saved sample grid exists in the
                    repository. Illustrations are labelled.
                  </li>
                </GlassCallout>
              </div>

              <div className="td-pipeline-strip">
                {pipelineStages.map((stage) => (
                  <div
                    className={`td-pipeline-chip td-pipeline-chip--${stage.tone}`}
                    key={stage.index}
                  >
                    <span className="td-pipeline-chip-index">{stage.index}</span>
                    <strong>{stage.title}</strong>
                    <span>{stage.detail}</span>
                    <small>{stage.meta}</small>
                  </div>
                ))}
              </div>

              <div className="td-outcome-grid">
                <article className="td-outcome td-outcome--good">
                  <span className="td-outcome-label">Validated</span>
                  <h3>FLOAT32 parity</h3>
                  <p>
                    Python TFLite matches Keras to 2.04 × 10⁻⁶; a 32-step DDIM
                    trajectory matches to 8.05 × 10⁻⁶.
                  </p>
                </article>
                <article className="td-outcome td-outcome--bad">
                  <span className="td-outcome-label">Rejected</span>
                  <h3>INT8 · FP16</h3>
                  <p>
                    Smaller files, broken samplers. INT8 reaches a maximum DDIM
                    error of 2.0; FP16 increases the arena instead of shrinking
                    it.
                  </p>
                </article>
                <article className="td-outcome td-outcome--blocked">
                  <span className="td-outcome-label">Not reached</span>
                  <h3>On-device inference</h3>
                  <p>
                    The arena allocation fails before the first denoising step.
                    No v1 sample has ever been displayed on the OLED.
                  </p>
                </article>
              </div>
            </div>
          </div>
        </GlassSection>

        <GlassSection
          id="diffusion"
          index="02"
          label="Diffusion"
          bordered
          containerClassName="td-container td-section-inner"
          railClassName="td-rail"
          bodyClassName="td-section-body"
        >
          <Reveal>
            <span className="td-kicker">Forward process / DDIM</span>
            <h2 id="diffusion-title" className="td-h2">
              The sampler is <em>a short list of timesteps.</em>
            </h2>
          </Reveal>
          <p className="td-section-lede">
            Training uses 1,000 discrete noise levels. DDIM does not visit
            them all: it picks an evenly spaced, endpoint-inclusive subset
            and walks down it. The model predicts velocity, from which both
            x₀ and ε are reconstructed at every step. Move the slider to see
            the forward marginal that each timestep describes.
          </p>

          <DiffusionExplorer />

          <GlassSubblock>
            <h3 className="td-h3">Two directions, one schedule</h3>
            <p className="td-section-lede">
              The forward process has a closed form. The reverse process is
              learned, then discretised by DDIM. The curve below is the
              signal coefficient √ᾱ_t implied by the config, not a measured
              training curve.
            </p>
            <ScheduleCurve />
            <DiffusionEquations />
          </GlassSubblock>
        </GlassSection>

        <GlassSection
          id="architecture"
          index="03"
          label="Architecture"
          bordered
          containerClassName="td-container td-section-inner"
          railClassName="td-rail"
          bodyClassName="td-section-body"
        >
          <Reveal>
            <span className="td-kicker">Gen 1 → Tiny U-Net v1</span>
            <h2 id="architecture-title" className="td-h2">
              Five convolutions <em>grew into a U.</em>
            </h2>
          </Reveal>
          <p className="td-section-lede">
            The first model was a straight stack of five convolutions. It
            was cheap, but its 11 × 11 receptive field could never see the
            whole digit at once. Tiny U-Net v1 adds residual blocks, FiLM
            conditioning, two downsampling stages and two skip connections —
            an eleven-fold parameter increase, spent on structure rather
            than width.
          </p>

          <ArchitectureCompare />
        </GlassSection>

        <GlassSection
          id="experiments"
          index="04"
          label="Experiments"
          bordered
          containerClassName="td-container td-section-inner"
          railClassName="td-rail"
          bodyClassName="td-section-body"
        >
          <Reveal>
            <span className="td-kicker">Experiment log</span>
            <h2 id="experiments-title" className="td-h2">
              Eight records, <em>one target.</em>
            </h2>
          </Reveal>
          <p className="td-section-lede">
            Each entry below belongs to a specific config or report. None of
            the numbers are pooled. Where the repository does not record a
            value — including a validation-loss curve for Tiny U-Net v1 —
            the entry says so instead of filling the gap.
          </p>

          <ol className="td-timeline">
            {experiments.map((experiment) => (
              <li
                className={`td-timeline-item td-timeline-item--${experiment.tone}`}
                key={experiment.index}
              >
                <span className="td-timeline-index">{experiment.index}</span>
                <div className="td-timeline-card">
                  <div className="td-timeline-head">
                    <div>
                      <span className="td-timeline-phase">
                        {experiment.phase}
                      </span>
                      <h3>{experiment.title}</h3>
                    </div>
                    <span
                      className={`td-status td-status--${experiment.tone}`}
                    >
                      {experiment.status}
                    </span>
                  </div>
                  <p className="td-timeline-meta">{experiment.meta}</p>
                  <p className="td-timeline-body">{experiment.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </GlassSection>

        <GlassSection
          id="quantisation"
          index="05"
          label="Quantisation"
          bordered
          containerClassName="td-container td-section-inner"
          railClassName="td-rail"
          bodyClassName="td-section-body"
        >
          <Reveal>
            <span className="td-kicker">FLOAT32 · INT8 · FP16</span>
            <h2 id="quantisation-title" className="td-h2">
              Two smaller files, <em>two broken samplers.</em>
            </h2>
          </Reveal>
          <p className="td-section-lede">
            Quantisation is the obvious lever for a memory-constrained
            board, so both directions were tested properly: 3,600
            diffusion-specific calibration samples for INT8, and three FP16
            conversion variants. Both reduce flash. Neither preserves the
            DDIM trajectory well enough to generate a digit.
          </p>

          <QuantCompare />

          <div className="td-quant-footnote">
            <FileText size={15} strokeWidth={1.8} aria-hidden="true" />
            <p>
              Sizes come from the exported FlatBuffers. INT8 is 42.8% smaller
              than FLOAT32 and FP16 is 26.3% smaller; both percentages are
              computed from the byte counts above, not quoted as a success
              metric.
            </p>
          </div>
        </GlassSection>

        <GlassSection
          id="hardware"
          index="06"
          label="Hardware"
          bordered
          containerClassName="td-container td-section-inner"
          railClassName="td-rail"
          bodyClassName="td-section-body"
        >
          <Reveal>
            <span className="td-kicker">Phase 8.3 · ESP32-WROOM-32</span>
            <h2 id="hardware-title" className="td-h2">
              The failure is <em>specific and measurable.</em>
            </h2>
          </Reveal>
          <p className="td-section-lede">
            This is not a vague "too big for a microcontroller" claim. The
            firmware booted, reported its heap, loaded the model, verified
            its hash and registered all 19 operator kernels. It failed on
            the next call, with a printed byte count.
          </p>

          <MemoryBudget />

          <GlassSubblock>
            <h3 className="td-h3">From flatbuffer to OLED</h3>
            <p className="td-section-lede">
              The boot path is a chain of seven completed stages and two that
              were never reached. Everything after step 07 is dead code on
              this board.
            </p>
            <HardwarePipeline />
          </GlassSubblock>

          <GlassSubblock>
            <h3 className="td-h3">Six ways to ask for the same arena</h3>
            <p className="td-section-lede">
              Allocation was retried with different sizes, capability flags
              and alignment. The largest contiguous block never moved.
            </p>
            <ArenaAttempts />
          </GlassSubblock>

          <GlassSubblock>
            <h3 className="td-h3">The device, drawn from its own code</h3>
            <p className="td-section-lede">
              The display is a 128 × 64 SSD1306 on I²C. The views below are
              reconstructions of the firmware's draw calls, next to the
              verbatim serial excerpt that recorded the failure.
            </p>
            <DevicePanel />
          </GlassSubblock>
        </GlassSection>

        <GlassSection
          id="limitations"
          index="07"
          label="Limits"
          bordered
          containerClassName="td-container td-section-inner"
          railClassName="td-rail"
          bodyClassName="td-section-body"
        >
          <Reveal>
            <span className="td-kicker">Read the edges</span>
            <h2 id="limitations-title" className="td-h2">
              What the repository <em>does not prove.</em>
            </h2>
          </Reveal>
          <p className="td-section-lede">
            The gaps are part of the result. Some are hardware limits, some
            are consequences of the method, and some are simply absent data.
            None of them are papered over with a headline number.
          </p>

          <div className="td-limitations">
            {limitations.map((limitation) => (
              <article className="td-limitation" key={limitation.number}>
                <span className="td-limitation-number" aria-hidden="true">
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
              <span className="td-kicker">Future directions</span>
              <ul className="td-future">
                {futureDirections.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="td-not-claimed">
              <span className="td-kicker">Not claimed</span>
              <ul>
                {notClaimed.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </GlassSubblock>
        </GlassSection>

        <section className="td-closing" aria-labelledby="closing-title">
          <div className="td-container td-closing-inner">
            <div className="td-closing-copy">
              <span className="td-kicker">Repository / further reading</span>
              <h2 id="closing-title" className="td-h2">
                Inspect the reports, not just the conclusion.
              </h2>
              <p>
                The repository contains the layer table, the calibration
                methodology, the operator matrix and the serial log. Every
                number on this page can be traced back to one of them.
              </p>
            </div>

            <div className="td-closing-actions">
              <a
                className="btn btn--primary td-btn"
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Code size={17} strokeWidth={1.9} aria-hidden="true" />
                Source on GitHub
                <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
              </a>
              <a className="btn btn--ghost td-btn" href={PROJECTS_URL}>
                <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
                Back to projects
              </a>
            </div>

            <div className="td-closing-links">
              {furtherReading.map((item) => (
                <a
                  key={item.file}
                  href={`${REPO_URL}/blob/main/${item.file}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {item.label}
                  <span>{item.detail}</span>
                  <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
                </a>
              ))}
            </div>

            <a className="td-back-top" href="#top">
              <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
              Back to top
            </a>
          </div>
        </section>
      </article>
    </main>
  );
}

export default TinyDiffusionCaseStudy
