export const CASE_STUDY_PATH = "/projects/argus";
export const PROJECTS_URL = "/#projects";
export const REPO_URL = "https://github.com/awdtyo/Argus";
export const SITE_ORIGIN = "https://awdtyo.github.io";
export const CASE_STUDY_URL = `${SITE_ORIGIN}${CASE_STUDY_PATH}`;
export const CASE_STUDY_TITLE =
  "Argus — Autonomous Satellite Scheduling with Reinforcement Learning | Aditya Sarkar";
export const CASE_STUDY_DESCRIPTION =
  "A case study of Argus: a PPO agent for autonomous Earth-observation satellite scheduling, built on a custom Gymnasium MDP and evaluated against Greedy, Random and FCFS baselines over 20 shared-seed episodes.";

export const caseStudySections = [
  { id: "problem", label: "Problem" },
  { id: "simulator", label: "Simulator" },
  { id: "environment", label: "Environment" },
  { id: "policy", label: "Policy" },
  { id: "training", label: "Training" },
  { id: "baselines", label: "Baselines" },
  { id: "method", label: "Method" },
  { id: "results", label: "Results" },
  { id: "resources", label: "Resources" },
  { id: "system", label: "System" },
  { id: "scope", label: "Scope" },
] as const;

export type CaseStudySectionId = (typeof caseStudySections)[number]["id"];

export const ENV = {
  maxStorage: 100,
  maxBattery: 100,
  storageCostPerUnit: 1,
  batteryCostPerImage: 8,
  storageDownlinkPerStep: 0.3,
  batteryRegenPerStep: 0.4,
  valueWeight: 10,
  invalidActionPenalty: -5,
  highValueSkipPenalty: -1,
  highValueThreshold: 0.7,
  defaultOpportunities: 200,
} as const;

export interface PolicyResult {
  policy: "PPO" | "Greedy" | "FCFS" | "Random";
  meanValue: number;
  stdValue: number;
  meanHighPriorityMissed: number;
  meanImages: number;
  vsGreedy: string;
  vsRandom: string;
  tone: "ppo" | "greedy" | "fcfs" | "random";
}

export const policyResults: PolicyResult[] = [
  {
    policy: "PPO",
    meanValue: 10.713,
    stdValue: 0.47,
    meanHighPriorityMissed: 0.3,
    meanImages: 21.6,
    vsGreedy: "+19.6%",
    vsRandom: "+157.2%",
    tone: "ppo",
  },
  {
    policy: "Greedy",
    meanValue: 8.959,
    stdValue: 1.352,
    meanHighPriorityMissed: 0,
    meanImages: 15.1,
    vsGreedy: "baseline",
    vsRandom: "+115.0%",
    tone: "greedy",
  },
  {
    policy: "FCFS",
    meanValue: 4.22,
    stdValue: 0.539,
    meanHighPriorityMissed: 2.1,
    meanImages: 22,
    vsGreedy: "-52.9%",
    vsRandom: "+1.3%",
    tone: "fcfs",
  },
  {
    policy: "Random",
    meanValue: 4.166,
    stdValue: 0.683,
    meanHighPriorityMissed: 2.2,
    meanImages: 22,
    vsGreedy: "-53.5%",
    vsRandom: "baseline",
    tone: "random",
  },
];

export const observationGroups = [
  {
    id: "target",
    label: "Current target",
    indices: "0–2",
    color: "teal",
    summary: "The opportunity directly beneath the satellite.",
    fields: [
      { name: "priority", note: "Scientific value of the target, normalized to [0, 1]." },
      { name: "cloud_prob", note: "Probability that cloud cover obscures the target." },
      { name: "size / 10", note: "Raw image size, divided by 10 and clipped to [0, 1]." },
    ],
  },
  {
    id: "resource",
    label: "Resource + time",
    indices: "3–5",
    color: "blue",
    summary: "What remains onboard, and how much horizon is left.",
    fields: [
      { name: "storage / max", note: "Remaining storage as a fraction of 100 units." },
      { name: "battery / max", note: "Remaining battery as a fraction of 100 units." },
      { name: "(T − t) / T", note: "Fraction of the episode still ahead." },
    ],
  },
  {
    id: "lookahead",
    label: "Lookahead window",
    indices: "6–11",
    color: "amber",
    summary: "Priority and cloud probability for the next three opportunities.",
    fields: [
      { name: "next priority", note: "Priority of target t + 1." },
      { name: "next cloud", note: "Cloud probability of target t + 1." },
      { name: "+2, +3", note: "The same two values for targets t + 2 and t + 3." },
    ],
  },
  {
    id: "padding",
    label: "Safety padding",
    indices: "12–14",
    color: "slate",
    summary: "Three zero slots reserved for a future observation expansion.",
    fields: [
      { name: "0.0", note: "Constant zero padding, included to keep the observation shape stable." },
      { name: "0.0", note: "The policy can be extended without changing the 15-D contract." },
      { name: "0.0", note: "These cells carry no signal in the reported experiments." },
    ],
  },
] as const;

export const trainingMilestones = [
  {
    at: 50000,
    label: "Avoid the invalid",
    metric: "≈ −10 mean reward / episode",
    body: "The policy first learns the physical boundary: an imaging request without sufficient storage or battery is penalized. Early behaviour is conservative and largely reactive.",
  },
  {
    at: 100000,
    label: "Selective imaging",
    metric: "≈ +50 mean reward / episode",
    body: "Selective imaging begins to emerge. The policy starts declining low-value opportunities instead of spending resources whenever they are available.",
  },
  {
    at: 200000,
    label: "Plateau",
    metric: "≈ +99.4 mean reward / episode",
    body: "Training approaches a plateau after the default budget. The final run stopped at 204,800 environment timesteps with an explained variance of 0.995.",
  },
] as const;

export const ppoConfig = [
  { label: "Algorithm", value: "Stable-Baselines3 PPO" },
  { label: "Policy", value: "MlpPolicy · separate π / V trunks" },
  { label: "Learning rate", value: "3 × 10⁻⁴" },
  { label: "Vector envs", value: "4" },
  { label: "Steps / env", value: "2,048" },
  { label: "Batch size", value: "128" },
  { label: "Optimization epochs", value: "10" },
  { label: "Discount γ", value: "0.99" },
  { label: "GAE λ", value: "0.95" },
  { label: "Clip range", value: "0.2" },
  { label: "Entropy coefficient", value: "0.01" },
  { label: "Default budget", value: "200,000 steps" },
  { label: "Reported run", value: "204,800 steps" },
  { label: "Device", value: "CPU" },
] as const;

export const baselineDefinitions = [
  {
    id: "greedy",
    name: "Greedy",
    rule: "Image when effective value ≥ 0.45 and resources permit.",
    detail:
      "A fixed-threshold policy. It reacts to the quality of the current target but has no model of the next three opportunities.",
    tag: "Threshold 0.45",
  },
  {
    id: "random",
    name: "Random",
    rule: "When resources permit, image with probability 0.5.",
    detail:
      "An uninformed but resource-feasible strategy. It establishes what a coin-flip scheduler can achieve without any priority signal.",
    tag: "p = 0.5",
  },
  {
    id: "fcfs",
    name: "FCFS",
    rule: "Attempt every target whenever resources permit.",
    detail:
      "First-Come First-Served. A simple, deterministic resource-feasible rule that ignores priority and image cost entirely.",
    tag: "Always if feasible",
  },
  {
    id: "ppo",
    name: "PPO",
    rule: "Select Image or Skip from the 15-D observation.",
    detail:
      "A learned policy over current target quality, remaining resources, time and a three-target lookahead. The trained checkpoint is not distributed with the repository, so this lane cannot be replayed step-by-step.",
    tag: "Learned · no checkpoint",
  },
] as const;

export const limitations = [
  {
    title: "Synthetic opportunities",
    body: "Every target is drawn from a procedural distribution. The project does not ingest real satellite imagery, real cloud masks or real mission tasking data.",
  },
  {
    title: "One satellite, one simplified day",
    body: "The environment models a single satellite and a finite sequence of overflights. It does not simulate a constellation, ground-station scheduling, attitude dynamics or downlink contention.",
  },
  {
    title: "No flight hardware",
    body: "The policy is a compact MLP that could fit an onboard compute envelope, but this repository does not demonstrate radiation-hardened inference or flight-computer deployment.",
  },
  {
    title: "Limited evaluation",
    body: "The reported comparison covers 20 seeded episodes. No formal confidence intervals or hypothesis tests are reported, so the numbers describe this evaluation rather than a general guarantee.",
  },
] as const;

export const pipelineFiles = [
  {
    file: "eo_scheduling_env.py",
    role: "Gymnasium environment",
    detail:
      "Defines the finite-horizon MDP, the 15-D observation, the binary action space, resource depletion and regeneration, the shaped reward and the procedural target generator.",
    inputs: "Episode seed, horizon, resource parameters",
    outputs: "Observations, rewards, per-step StepInfo",
    stage: "Core",
  },
  {
    file: "train_ppo.py",
    role: "PPO training harness",
    detail:
      "Builds four vectorized environments, instantiates Stable-Baselines3 PPO with separate [128, 128] policy and value trunks, logs a CSV every 20 episodes and saves the trained model.",
    inputs: "Environment factory, PPO hyperparameters",
    outputs: "models/ppo_eo.zip · results/ppo_training_log.csv",
    stage: "Learn",
  },
  {
    file: "baselines.py",
    role: "Greedy, Random, FCFS",
    detail:
      "Implements the three non-learned policies plus a shared rollout helper that accepts either a baseline policy or a Stable-Baselines3 model.",
    inputs: "Observation, environment state",
    outputs: "Actions and per-step episode metrics",
    stage: "Compare",
  },
  {
    file: "evaluate.py",
    role: "Shared-seed evaluator",
    detail:
      "Rolls out PPO and the baselines over the same 20 seeds, aggregates per-policy metrics and writes the comparison CSV, mean CSV and time-series pickle.",
    inputs: "Trained model, episode count, base seed",
    outputs: "results/policy_comparison.csv · policy_comparison_mean.csv · timeseries_data.pkl",
    stage: "Measure",
  },
  {
    file: "results/",
    role: "Generated artifacts",
    detail:
      "The evaluation outputs consumed by the dashboard. In the public repository this directory contains only a .gitkeep placeholder; the CSVs and pickle are regenerated locally.",
    inputs: "evaluate.py",
    outputs: "CSV tables and per-step time series",
    stage: "Artifacts",
  },
  {
    file: "dashboard.py",
    role: "Comparative dashboard",
    detail:
      "A Streamlit reading of the result artifacts: a summary table, value and resource bar charts, cumulative-value timelines, storage and battery trajectories and the training curve.",
    inputs: "results/*.csv · results/timeseries_data.pkl",
    outputs: "Comparative analysis view",
    stage: "Analyse",
  },
  {
    file: "live_sim.py + orbit_view.py",
    role: "Orbital presentation layer",
    detail:
      "Steps through one simulated episode and renders the satellite over a pure-SVG Earth. The orbit view is a presentation layer for the environment, not a connection to a real spacecraft.",
    inputs: "Policy, episode seed, horizon",
    outputs: "Animated orbit pass and decision history",
    stage: "Show",
  },
] as const;

export const scopeClaims = [
  {
    claim: "PPO captured 19.6% more mean effective value than Greedy.",
    evidence: "20 shared-seed episodes, 200 opportunities each, synthetic target stream.",
    boundary: "A single reported evaluation on a procedural environment; no confidence interval is reported.",
  },
  {
    claim: "PPO took about the same number of images as FCFS and Random.",
    evidence: "21.6 mean images for PPO; 22.0 for FCFS and Random.",
    boundary: "Image count alone does not capture image quality, cloud outcome or operational utility.",
  },
  {
    claim: "The policy uses a three-target lookahead.",
    evidence: "Observation dimensions 6–11 expose priority and cloud probability for t + 1 … t + 3.",
    boundary: "The reported results do not isolate how much of the gain comes from lookahead alone.",
  },
] as const;
