import { useEffect } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CloudSun,
  Code,
  Cpu,
  Info,
  Timer,
  TriangleAlert,
} from "lucide-react";
import { useCaseStudyMeta } from "./useCaseStudyMeta";
import {
  PROJECTS_URL,
  REPO_URL,
  caseStudySections,
  limitations,
  scopeClaims,
} from "./content";
import { Reveal } from "./components/Reveal";
import { OrbitalHero } from "./components/OrbitalHero";
import { ScarcityFigure } from "./components/ScarcityFigure";
import { SchedulingLab } from "./components/SchedulingLab";
import { MdpDiagram } from "./components/MdpDiagram";
import { PolicyArchitecture } from "./components/PolicyArchitecture";
import { TrainingTimeline } from "./components/TrainingTimeline";
import { BaselineComparison } from "./components/BaselineComparison";
import { ResultsFigure } from "./components/ResultsFigure";
import { ResourceDynamics } from "./components/ResourceDynamics";
import { PipelineDiagram } from "./components/PipelineDiagram";
import { GlassSection, GlassSubnav } from "@/components/case-studies/liquid-glass";
import "@/components/case-studies/liquid-glass/case-study-glass.css";
import "./Argus.css";

const SUBNAV_SECTIONS = caseStudySections.map((section) => ({
  id: section.id,
  label: section.label,
}));

const HERO_FACTS = [
  { label: "Training run", value: "204,800", note: "environment steps" },
  { label: "Observation", value: "15-D", note: "continuous state · 2 actions" },
  { label: "Evaluation", value: "20", note: "shared-seed episodes" },
  { label: "Headline result", value: "+19.6%", note: "mean value vs Greedy" },
];

const METHOD_PROTOCOL = [
  {
    label: "Episodes",
    value: "20",
    note: "One episode is one simulated day of overflights.",
  },
  {
    label: "Seeds",
    value: "9000–9019",
    note: "Each episode uses a fixed procedural seed.",
  },
  {
    label: "Horizon",
    value: "200",
    note: "Imaging opportunities per episode, in strict temporal order.",
  },
  {
    label: "Shared schedules",
    value: "1:1",
    note: "Every policy sees the same targets and resources per seed.",
  },
];

const METRIC_DEFINITIONS = [
  {
    metric: "total_value",
    definition:
      "Cumulative priority × (1 − cloud) of successfully imaged targets. This is the primary objective.",
  },
  {
    metric: "total_reward",
    definition:
      "Cumulative shaped reward, including the invalid-action and high-value-skip penalties.",
  },
  {
    metric: "high_priority_missed",
    definition:
      "Opportunities with effective value ≥ 0.7 that the policy did not capture.",
  },
  {
    metric: "images_taken",
    definition:
      "Successful imaging actions only. Failed no-resource attempts are discounted.",
  },
  {
    metric: "storage / battery utilisation",
    definition:
      "Total resource consumed as a percentage of the maximum available across the episode.",
  },
];

const RESULT_READINGS = [
  {
    index: "01",
    title: "Allocation, not image count",
    body: "PPO takes 21.6 images; FCFS and Random take 22.0. The image budgets are effectively the same, but PPO captures 2.57× the value of Random. The difference is which targets receive the camera.",
  },
  {
    index: "02",
    title: "A real gain over Greedy — with a cost",
    body: "PPO captures 19.6% more value than the fixed-threshold rule, but it also takes 6.5 more images and averages 0.3 high-value misses against Greedy's 0.0. The result is not a free lunch.",
  },
  {
    index: "03",
    title: "Tighter spread across seeds",
    body: "PPO's standard deviation is 0.470 against Greedy's 1.352. Across these twenty schedules, the learned policy's outcome is less sensitive to which target sequence it receives.",
  },
];

const MOTIVATION = [
  {
    icon: <Timer size={16} strokeWidth={1.8} aria-hidden="true" />,
    title: "Latency",
    body: "Ground-in-the-loop tasking for LEO satellites waits on uplink windows that can be more than ninety minutes apart. That is too slow for wildfire ignition, flood progression or maritime alerts.",
  },
  {
    icon: <CloudSun size={16} strokeWidth={1.8} aria-hidden="true" />,
    title: "Uncertainty",
    body: "Cloud forecasts and emergent-event priorities change after the plan is uploaded. Fixed scheduling rules age badly when the conditions they were tuned for move.",
  },
  {
    icon: <Cpu size={16} strokeWidth={1.8} aria-hidden="true" />,
    title: "Compute envelope",
    body: "The README argues that a compact ~50k-parameter MLP is a better fit for a sub-10 W flight computer than a large transformer or an onboard MIP planner. Argus tests the policy side of that claim, not the hardware.",
  },
];

export function ArgusCaseStudy() {
  useCaseStudyMeta();

  // Keep the active subnav link in view when the horizontally scrollable
  // mobile section list is narrower than the full set of section links.
  useEffect(() => {
    const scroller = document.querySelector<HTMLElement>(
      ".arg-root .cs-subnav-sections",
    );
    if (!scroller) return;

    let frame = 0;
    const keepActiveVisible = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const active = scroller.querySelector<HTMLElement>("a.is-active");
        if (!active) return;
        const activeRect = active.getBoundingClientRect();
        const scrollerRect = scroller.getBoundingClientRect();
        if (activeRect.left < scrollerRect.left || activeRect.right > scrollerRect.right) {
          scroller.scrollLeft +=
            activeRect.left - scrollerRect.left - (scrollerRect.width - activeRect.width) / 2;
        }
      });
    };

    const observer = new MutationObserver(keepActiveVisible);
    observer.observe(scroller, {
      subtree: true,
      attributes: true,
      attributeFilter: ["class"],
    });
    keepActiveVisible();

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <main id="main-content" className="arg-root">
      <span id="top" aria-hidden="true" />
      <GlassSubnav
        sections={SUBNAV_SECTIONS}
        projectsUrl={PROJECTS_URL}
        repoUrl={REPO_URL}
        repoLabel="Argus repository"
        accentColor="var(--arg-teal)"
      />

      <article className="arg-article">
        <header className="arg-hero">
          <div className="arg-container arg-hero-inner">
            <div className="arg-hero-copy">
              <div className="arg-hero-eyebrow-row">
                <span className="arg-eyebrow">
                  Case study / Reinforcement learning · Earth observation
                </span>
                <span className="arg-hero-status">
                  <span className="arg-status-dot" aria-hidden="true" />
                  Research build · synthetic environment
                </span>
              </div>

              <h1 id="hero-title" className="arg-hero-title">
                <span>Argus</span>
                <em>Autonomous satellite scheduling</em>
              </h1>

              <p className="arg-hero-lede">
                A PPO agent learns when to take a picture and when to wait. The
                constraint is not the camera. It is the day: storage fills,
                battery falls, and the most valuable target often arrives last.
              </p>

              <p className="arg-hero-sub">
                Argus pairs a custom Gymnasium environment with a compact
                learned policy and a controlled comparison against three
                rule-based schedulers. Over 20 shared-seed episodes, PPO
                captured <strong>10.713</strong> mean effective value against{" "}
                <strong>8.959</strong> for Greedy — a{" "}
                <strong>19.6% improvement</strong> — and{" "}
                <strong>2.57×</strong> the value of Random at almost the same
                image budget.
              </p>

              <div className="arg-hero-actions">
                <a className="btn btn--primary arg-btn" href="#results">
                  Read the evaluation
                  <ArrowDown size={16} strokeWidth={2} aria-hidden="true" />
                </a>
                <a
                  className="btn btn--ghost arg-btn"
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Code size={16} strokeWidth={1.9} aria-hidden="true" />
                  Source on GitHub
                  <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
                </a>
              </div>

              <dl className="arg-hero-meta">
                <div>
                  <dt>Role</dt>
                  <dd>Environment, training, evaluation, visualisation</dd>
                </div>
                <div>
                  <dt>Stack</dt>
                  <dd>Gymnasium · Stable-Baselines3 · PyTorch · NumPy</dd>
                </div>
                <div>
                  <dt>Scope</dt>
                  <dd>Single satellite · procedural targets · CPU only</dd>
                </div>
              </dl>
            </div>

            <div className="arg-hero-visual">
              <OrbitalHero />
              <p className="arg-hero-visual-note">
                <span>Nadir pass · synthetic target field</span>
                <span>Illustration, not mission telemetry</span>
              </p>
            </div>
          </div>

          <div className="arg-container">
            <dl className="arg-hero-facts">
              {HERO_FACTS.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                  <span>{fact.note}</span>
                </div>
              ))}
            </dl>
          </div>
        </header>

        <section className="arg-abstract" aria-labelledby="abstract-title">
          <div className="arg-container arg-abstract-inner">
            <div className="arg-abstract-rail" aria-hidden="true">
              <span>Abstract</span>
              <span>00</span>
            </div>

            <div className="arg-abstract-body">
              <Reveal>
                <span className="arg-kicker">The question behind the project</span>
                <h2 id="abstract-title" className="arg-h2">
                  When should a satellite <em>refuse to look?</em>
                </h2>
                <p className="arg-abstract-lede">
                  Earth-observation scheduling looks like a ranking problem and
                  behaves like a resource problem. A satellite cannot revisit a
                  missed opportunity, and every image changes what is possible
                  later. The useful question is not only which target is best now,
                  but whether spending capacity on it forecloses something better.
                </p>
              </Reveal>

              <Reveal delay={0.06}>
                <div className="arg-abstract-grid">
                  <div>
                    <span className="arg-abstract-label">Method</span>
                    <p>
                      A 15-dimensional observation exposes the current target,
                      remaining storage and battery, time remaining and a
                      three-target lookahead. A PPO policy selects Image or Skip
                      at every opportunity.
                    </p>
                  </div>
                  <div>
                    <span className="arg-abstract-label">Comparison</span>
                    <p>
                      Greedy, Random and FCFS baselines are replayed over the
                      same twenty evaluation seeds. Every policy receives the
                      same procedural target schedule and resource dynamics.
                    </p>
                  </div>
                  <div>
                    <span className="arg-abstract-label">Reading</span>
                    <p>
                      The learned policy captures more total value and has a
                      tighter spread, but not every claim survives scrutiny. This
                      page keeps the reported aggregates and the missing
                      artifacts in the same frame.
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        <GlassSection
          id="problem"
          index="01"
          label="Problem"
          bordered
          containerClassName="arg-container arg-section-inner"
          railClassName="arg-rail"
          bodyClassName="arg-section-body"
        >
          <Reveal>
            <span className="arg-kicker">Scarcity / time / irreversibility</span>
            <h2 id="problem-title" className="arg-h2">
              A finite satellite cannot <em>take every picture.</em>
            </h2>
            <p className="arg-section-lede">
              Each overflight presents one decision, once. An image consumes
              storage before downlink and battery before the next charge. The
              environment regenerates resources slowly, while the target stream
              keeps moving. High-priority opportunities are not evenly
              distributed — they can cluster late, after a naive policy has
              already spent its capacity.
            </p>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="arg-problem-grid">
              <div className="arg-prose">
                <p>
                  The naive instinct is to image every target the satellite can
                  physically capture. Argus is built to show why that instinct
                  fails. Storage is capped at 100 units; each image costs its
                  size in storage and eight units of battery. Downlink returns
                  only 0.3 storage per step, and solar input returns 0.4 battery
                  per step.
                </p>
                <p>
                  A policy therefore faces a temporal trade-off, not a static
                  knapsack. Declining a routine target preserves capacity for a
                  better one later; accepting it may yield immediate value and
                  foreclose a disaster-response image. The environment rewards
                  captured effective value, penalises infeasible imaging attempts
                  and explicitly penalises skipping a target whose effective
                  value crosses 0.7.
                </p>
                <p>
                  Under that objective, the scheduling policy is doing two jobs
                  at once: judging the current opportunity and forecasting
                  whether the remaining day is worth protecting.
                </p>
              </div>

              <aside className="arg-problem-callout">
                <span className="arg-kicker">The constraint envelope</span>
                <dl>
                  <div>
                    <dt>Storage</dt>
                    <dd>100 units</dd>
                    <span>− target size per image</span>
                  </div>
                  <div>
                    <dt>Battery</dt>
                    <dd>8 units / image</dd>
                    <span>regenerates 0.4 / step</span>
                  </div>
                  <div>
                    <dt>High-value threshold</dt>
                    <dd>0.70</dd>
                    <span>skip penalty −1 × value</span>
                  </div>
                  <div>
                    <dt>Invalid image</dt>
                    <dd>−5.0 reward</dd>
                    <span>a failed attempt is not free</span>
                  </div>
                </dl>
              </aside>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <ScarcityFigure />
          </Reveal>
        </GlassSection>

        <GlassSection
          id="simulator"
          index="02"
          label="Simulator"
          bordered
          containerClassName="arg-container arg-section-inner"
          railClassName="arg-rail"
          bodyClassName="arg-section-body"
        >
          <Reveal>
            <span className="arg-kicker">Interactive scheduling lab</span>
            <h2 id="simulator-title" className="arg-h2">
              Take the pass <em>yourself.</em>
            </h2>
            <p className="arg-section-lede">
              Twenty opportunities from the illustrative stream are waiting
              below. Each decision is final: the target advances whether you
              image it or skip it. The resource arithmetic and reward terms are
              the same functions used by the environment, but the decisions are
              yours — this is not a replay of PPO.
            </p>
          </Reveal>

          <Reveal delay={0.06}>
            <SchedulingLab />
          </Reveal>

          <Reveal delay={0.08}>
            <div className="arg-notice-row">
              <div>
                <span className="arg-notice-index">A</span>
                <p>
                  <strong>Watch storage, not only battery.</strong> A large image
                  can be affordable by battery and still leave too little room for
                  the next pass.
                </p>
              </div>
              <div>
                <span className="arg-notice-index">B</span>
                <p>
                  <strong>The late cluster is the test.</strong> Routine targets
                  earlier in the stream are bait. Reserving capacity for the
                  disaster-response cohort is how a policy separates itself.
                </p>
              </div>
              <div>
                <span className="arg-notice-index">C</span>
                <p>
                  <strong>Greedy is a strong reference.</strong> Refusing
                  low-value targets already captures much of the available
                  structure. Beating it requires timing, not just selectivity.
                </p>
              </div>
            </div>
          </Reveal>
        </GlassSection>

        <GlassSection
          id="environment"
          index="03"
          label="Environment"
          bordered
          containerClassName="arg-container arg-section-inner"
          railClassName="arg-rail"
          bodyClassName="arg-section-body"
        >
          <Reveal>
            <span className="arg-kicker">State / action / reward</span>
            <h2 id="environment-title" className="arg-h2">
              The day becomes a <em>Markov decision process.</em>
            </h2>
            <p className="arg-section-lede">
              <code>EOSchedulingEnv</code> is a finite-horizon MDP with a
              deterministic resource transition and a seeded procedural target
              stream. The agent sees a normalized 15-D observation and chooses
              between two discrete actions. Nothing about the next target is
              hidden from the lookahead window; nothing beyond it is visible.
            </p>
          </Reveal>

          <Reveal delay={0.06}>
            <MdpDiagram />
          </Reveal>
        </GlassSection>

        <GlassSection
          id="policy"
          index="04"
          label="Policy"
          bordered
          containerClassName="arg-container arg-section-inner"
          railClassName="arg-rail"
          bodyClassName="arg-section-body"
        >
          <Reveal>
            <span className="arg-kicker">PPO / separate policy and value trunks</span>
            <h2 id="policy-title" className="arg-h2">
              A small network with a <em>clipped objective.</em>
            </h2>
            <p className="arg-section-lede">
              Stable-Baselines3 PPO trains two independent 128×128 MLP trunks.
              The policy trunk turns the 15-D state into two logits; the value
              trunk estimates the return used for advantage. PPO reuses each
              rollout for ten epochs but clips the probability ratio at 0.2, so
              one update cannot move the policy arbitrarily far from the data
              that produced it.
            </p>
          </Reveal>

          <Reveal delay={0.06}>
            <PolicyArchitecture />
          </Reveal>
        </GlassSection>

        <GlassSection
          id="training"
          index="05"
          label="Training"
          bordered
          containerClassName="arg-container arg-section-inner"
          railClassName="arg-rail"
          bodyClassName="arg-section-body"
        >
          <Reveal>
            <span className="arg-kicker">204,800 steps on laptop CPU</span>
            <h2 id="training-title" className="arg-h2">
              Two minutes of compute, <em>not a research cluster.</em>
            </h2>
            <p className="arg-section-lede">
              Four vectorized environments, 2,048 steps each, 25 rollouts. The
              documented run stopped at 204,800 environment timesteps and
              finished in roughly 2 minutes 36 seconds on a laptop CPU. The
              milestones below are the README&rsquo;s reported signals, not a
              reconstructed training curve: the CSV logger exists, but its output
              is not committed.
            </p>
          </Reveal>

          <Reveal delay={0.06}>
            <TrainingTimeline />
          </Reveal>
        </GlassSection>

        <GlassSection
          id="baselines"
          index="06"
          label="Baselines"
          bordered
          containerClassName="arg-container arg-section-inner"
          railClassName="arg-rail"
          bodyClassName="arg-section-body"
        >
          <Reveal>
            <span className="arg-kicker">Greedy / Random / FCFS / PPO</span>
            <h2 id="baselines-title" className="arg-h2">
              Same sky, <em>four decision rules.</em>
            </h2>
            <p className="arg-section-lede">
              The comparison is only meaningful if every policy faces the same
              sequence. This twenty-target illustration is shared line-for-line:
              the bars do not change between lanes, only the image and skip
              decisions do. The three baselines are exact implementations of the
              repository&rsquo;s rules. PPO is shown as an unresolved lane because
              its checkpoint is not distributed.
            </p>
          </Reveal>

          <Reveal delay={0.06}>
            <BaselineComparison />
          </Reveal>
        </GlassSection>

        <GlassSection
          id="method"
          index="07"
          label="Method"
          bordered
          containerClassName="arg-container arg-section-inner"
          railClassName="arg-rail"
          bodyClassName="arg-section-body"
        >
          <Reveal>
            <span className="arg-kicker">Evaluation methodology</span>
            <h2 id="method-title" className="arg-h2">
              How the comparison was <em>controlled.</em>
            </h2>
            <p className="arg-section-lede">
              <code>evaluate.py</code> rolls out PPO and all three baselines over
              the same twenty deterministic seeds. Every policy receives the
              same procedural target schedule and the same initial resources
              within a given episode. Episode difficulty is therefore held
              constant, and the comparison isolates policy behaviour.
            </p>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="arg-protocol">
              {METHOD_PROTOCOL.map((item) => (
                <div key={item.label}>
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                  <p>{item.note}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="arg-method-grid">
              <div className="arg-metric-defs">
                <h3>What is measured</h3>
                <dl>
                  {METRIC_DEFINITIONS.map((item) => (
                    <div key={item.metric}>
                      <dt>
                        <code>{item.metric}</code>
                      </dt>
                      <dd>{item.definition}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="arg-method-boundary">
                <span className="arg-method-boundary-kicker">
                  <TriangleAlert size={14} strokeWidth={2} aria-hidden="true" />
                  What the protocol does not establish
                </span>
                <ul>
                  <li>
                    Twenty episodes yield a mean and standard deviation, but the
                    repository reports no confidence intervals or hypothesis
                    tests. The gap is descriptive, not a significance claim.
                  </li>
                  <li>
                    The targets are synthetic: roughly 8% disaster-response and
                    92% routine. Performance on real mission tasking is not
                    measured.
                  </li>
                  <li>
                    The PPO checkpoint is not committed. The reported aggregate
                    cannot be independently replayed from the public repository
                    without retraining.
                  </li>
                  <li>
                    Image count is not image quality. The evaluation counts
                    successful captures, not cloud-free pixels or downstream
                    scientific utility.
                  </li>
                </ul>
              </div>
            </div>
          </Reveal>
        </GlassSection>

        <GlassSection
          id="results"
          index="08"
          label="Results"
          bordered
          containerClassName="arg-container arg-section-inner"
          railClassName="arg-rail"
          bodyClassName="arg-section-body"
        >
          <Reveal>
            <span className="arg-kicker">Reported comparison · 20 episodes</span>
            <h2 id="results-title" className="arg-h2">
              More value from a <em>similar image budget.</em>
            </h2>
            <p className="arg-section-lede">
              PPO captured 10.713 mean total value with a standard deviation of
              0.470. Greedy captured 8.959 with a spread of 1.352. FCFS and
              Random took essentially the same number of images as PPO but
              captured less than half its value. These are the repository&rsquo;s
              reported numbers, reproduced here without rounding away the
              trade-offs.
            </p>
          </Reveal>

          <Reveal delay={0.06}>
            <dl className="arg-result-stats">
              <div>
                <dt>PPO mean value</dt>
                <dd>10.713</dd>
                <span>σ 0.470</span>
              </div>
              <div>
                <dt>vs Greedy</dt>
                <dd>+19.6%</dd>
                <span>8.959 baseline</span>
              </div>
              <div>
                <dt>vs Random</dt>
                <dd>2.57×</dd>
                <span>21.6 vs 22.0 images</span>
              </div>
              <div>
                <dt>High-value missed</dt>
                <dd>0.3</dd>
                <span>Greedy: 0.0</span>
              </div>
            </dl>
          </Reveal>

          <Reveal delay={0.08}>
            <ResultsFigure />
          </Reveal>

          <Reveal delay={0.1}>
            <div className="arg-readings">
              {RESULT_READINGS.map((reading) => (
                <article key={reading.index}>
                  <span className="arg-reading-index">{reading.index}</span>
                  <h3>{reading.title}</h3>
                  <p>{reading.body}</p>
                </article>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <p className="arg-result-caveat">
              <Info size={14} strokeWidth={2} aria-hidden="true" />
              <span>
                The README describes PPO&rsquo;s high-priority miss rate as
                comparable to Greedy. The table is more precise: Greedy misses
                0.0 high-value targets on average, PPO misses 0.3. Both are low,
                but they are not identical. The 19.6% value gain should be read
                alongside the additional images and that small miss rate.
              </span>
            </p>
          </Reveal>
        </GlassSection>

        <GlassSection
          id="resources"
          index="09"
          label="Resources"
          bordered
          containerClassName="arg-container arg-section-inner"
          railClassName="arg-rail"
          bodyClassName="arg-section-body"
        >
          <Reveal>
            <span className="arg-kicker">Illustrative 200-step dynamics</span>
            <h2 id="resources-title" className="arg-h2">
              Reserve is a strategy, <em>not a slogan.</em>
            </h2>
            <p className="arg-section-lede">
              The reported table summarises outcomes. This longer view shows the
              mechanism. Two hand-written heuristics face the same 200-step
              procedural stream: one images whenever possible, the other
              declines routine passes to protect capacity for high-value
              targets. Scrub the episode to see where the curves separate and
              where the battery is spent.
            </p>
          </Reveal>

          <Reveal delay={0.06}>
            <ResourceDynamics />
          </Reveal>
        </GlassSection>

        <GlassSection
          id="system"
          index="10"
          label="System"
          bordered
          containerClassName="arg-container arg-section-inner"
          railClassName="arg-rail"
          bodyClassName="arg-section-body"
        >
          <Reveal>
            <span className="arg-kicker">Project structure</span>
            <h2 id="system-title" className="arg-h2">
              Seven files, <em>one reproducible pipeline.</em>
            </h2>
            <p className="arg-section-lede">
              The repository is deliberately small. An environment, a training
              harness, three baselines, an evaluator and two visualisation layers
              form a linear path from a seeded day to a comparison table. The
              generated model and result artifacts are not shipped, so the
              public repository documents the path without containing its
              outputs.
            </p>
          </Reveal>

          <Reveal delay={0.06}>
            <PipelineDiagram />
          </Reveal>

          <Reveal delay={0.08}>
            <div className="arg-structure-grid">
              <div className="arg-structure-tree">
                <div className="arg-structure-head">
                  <span className="arg-kicker">Repository tree</span>
                  <span className="arg-structure-tag">public source</span>
                </div>
                <pre>
                  <code>{`Argus/
├── eo_scheduling_env.py   Gymnasium MDP
├── train_ppo.py           PPO + CSV callback
├── baselines.py           Greedy / Random / FCFS
├── evaluate.py            shared-seed evaluation
├── dashboard.py           Streamlit comparison
├── live_sim.py            live orbital simulator
├── orbit_view.py          pure-SVG orbit view
├── requirements.txt
├── assets/
│   └── simulation.gif     demo capture
├── models/
│   └── .gitkeep           checkpoint not committed
└── results/
    └── .gitkeep           CSVs / pickle not committed`}</code>
                </pre>
              </div>

              <div className="arg-structure-commands">
                <div className="arg-structure-head">
                  <span className="arg-kicker">Reproduction</span>
                  <span className="arg-structure-tag">in order</span>
                </div>
                <pre>
                  <code>{`python eo_scheduling_env.py

python train_ppo.py \\
  --timesteps 200000

python evaluate.py \\
  --episodes 20 \\
  --opportunities 200 \\
  --seed 9000

streamlit run dashboard.py
streamlit run live_sim.py`}</code>
                </pre>
                <p>
                  The default budget is 200,000 steps; the reported run used
                  204,800. The evaluation command writes the artifacts the
                  dashboard consumes. Neither generated directory is present in
                  the public checkout.
                </p>
              </div>
            </div>
          </Reveal>
        </GlassSection>

        <GlassSection
          id="scope"
          index="11"
          label="Scope"
          bordered
          containerClassName="arg-container arg-section-inner"
          railClassName="arg-rail"
          bodyClassName="arg-section-body"
        >
          <Reveal>
            <span className="arg-kicker">Motivation / claims / limits</span>
            <h2 id="scope-title" className="arg-h2">
              A prototype with a <em>visible boundary.</em>
            </h2>
            <p className="arg-section-lede">
              The reason to build Argus is operational: onboard autonomy could
              shorten the loop between an event and an image. The reason to be
              careful is equally operational: this repository is a research and
              hackathon prototype, not a flight-qualified scheduler. The claims
              below are separated from their evidence and their limits.
            </p>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="arg-motivation">
              {MOTIVATION.map((item) => (
                <div key={item.title}>
                  <span className="arg-motivation-icon">{item.icon}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="arg-claims">
              <div className="arg-claims-head">
                <span className="arg-kicker">Claims and boundaries</span>
                <span>claim · evidence · limit</span>
              </div>
              {scopeClaims.map((item, index) => (
                <article key={item.claim}>
                  <span className="arg-claim-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{item.claim}</h3>
                  <p>
                    <span>Evidence</span>
                    {item.evidence}
                  </p>
                  <p>
                    <span>Boundary</span>
                    {item.boundary}
                  </p>
                </article>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="arg-limitations">
              <div className="arg-limitations-head">
                <span className="arg-kicker">What this project does not do</span>
              </div>
              <div className="arg-limitations-grid">
                {limitations.map((limitation, index) => (
                  <article key={limitation.title}>
                    <span className="arg-limitation-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3>{limitation.title}</h3>
                    <p>{limitation.body}</p>
                  </article>
                ))}
              </div>
            </div>
          </Reveal>
        </GlassSection>

        <section className="arg-closing" aria-labelledby="closing-title">
          <div className="arg-container arg-closing-inner">
            <div className="arg-closing-copy">
              <span className="arg-kicker">Repository / method / next</span>
              <h2 id="closing-title" className="arg-h2">
                The satellite does not wait <em>for the ground.</em>
              </h2>
              <p>
                Argus is a small, honest experiment in sequential autonomy: a
                hand-built environment, a compact policy and a comparison that
                names its own gaps. The source is public. The model is not. Read
                the environment, rerun the baselines, and train the checkpoint
                if you want to see the policy move.
              </p>
            </div>

            <div className="arg-closing-actions">
              <a
                className="btn btn--primary arg-btn"
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Code size={17} strokeWidth={1.9} aria-hidden="true" />
                Source on GitHub
                <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
              </a>
              <a className="btn btn--ghost arg-btn" href={PROJECTS_URL}>
                <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
                Back to projects
              </a>
            </div>

            <div className="arg-closing-links">
              <a href="#method">
                Evaluation methodology
                <span>20 seeds · 200 opportunities · shared schedules</span>
                <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
              </a>
              <a href="#results">
                Reported comparison
                <span>PPO 10.713 · Greedy 8.959 · FCFS 4.220 · Random 4.166</span>
                <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
              </a>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                README and source
                <span>Environment · training · baselines · evaluation</span>
                <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
              </a>
            </div>

            <a className="arg-back-top" href="#top">
              <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
              Back to top
            </a>
          </div>
        </section>
      </article>
    </main>
  );
}

export default ArgusCaseStudy;
