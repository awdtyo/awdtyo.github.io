export const REPO_URL = "https://github.com/awdtyo/SatQueryAI-SIH26";
export const LIVE_APP_URL = "https://sat-query-ai-sih-26.vercel.app";
export const SPACE_URL =
  "https://huggingface.co/spaces/imadityasarkar/satquery-backend";
export const BACKUP_SPACE_URL =
  "https://huggingface.co/spaces/imadityasarkar/satquery-ai";

export const CASE_STUDY_PATH = "/projects/satquery-ai";
export const SITE_ORIGIN = "https://awdtyo.github.io";
export const CASE_STUDY_URL = `${SITE_ORIGIN}${CASE_STUDY_PATH}`;
export const PROJECTS_URL = "/#projects";

export const CASE_STUDY_TITLE =
  "SatQuery AI — Geospatial Vision-Language Case Study | Aditya Sarkar";

export const CASE_STUDY_DESCRIPTION =
  "A case study of SatQuery AI: a controller-routed vision-language assistant for Earth observation, built on Qwen2-VL-2B with a three-stage QLoRA curriculum, Sentinel-2/Sentinel-1 retrieval, and first-class execution traces.";

export const caseStudySections = [
  { id: "overview", label: "Overview" },
  { id: "architecture", label: "Architecture" },
  { id: "training", label: "Training" },
  { id: "capabilities", label: "Capabilities" },
  { id: "deployment", label: "Deployment" },
  { id: "limitations", label: "Limitations" },
] as const;

export type CaseStudySectionId = (typeof caseStudySections)[number]["id"];

/* -------------------------------------------------------------------------
   Hero
   ------------------------------------------------------------------------- */

export interface ProjectFact {
  label: string;
  value: string;
  note: string;
}

export const projectFacts: ProjectFact[] = [
  {
    label: "Base model",
    value: "Qwen2-VL-2B",
    note: "Frozen 2B vision-language model, adapted with QLoRA adapters.",
  },
  {
    label: "Training stages",
    value: "3",
    note: "BigEarthNet → VRSBench/RSVQA → CDVQA; stages 2–3 continue the previous adapter.",
  },
  {
    label: "Specialists",
    value: "5",
    note: "Four real inference paths and one documented stub.",
  },
  {
    label: "AOI",
    value: "2 km",
    note: "Square search window, scaled by latitude for longitude.",
  },
  {
    label: "Imagery",
    value: "S2 + S1",
    note: "Sentinel-2 L2A optical and Sentinel-1 RTC radar via Planetary Computer.",
  },
  {
    label: "Trace",
    value: "First-class",
    note: "Every response carries task, models, parameters, latency and confidence.",
  },
];

export interface QueryMode {
  id: "single" | "bi-temporal" | "optical-sar";
  label: string;
  shorthand: string;
  images: string;
  routes: string;
  summary: string;
  detail: string;
}

export const queryModes: QueryMode[] = [
  {
    id: "single",
    label: "Single image",
    shorthand: "SINGLE",
    images: "1 image",
    routes: "vqa · count · grounding",
    summary: "Describe or question one scene.",
    detail:
      "A single optical image is routed by keyword: counting questions go to YOLO, spatial 'where/locate' wording goes to the grounding path, and everything else goes to the VQA specialist. Grounding is the one path that is still a stub.",
  },
  {
    id: "bi-temporal",
    label: "Bi-temporal",
    shorthand: "T1 / T2",
    images: "2 images",
    routes: "change_detection",
    summary: "Compare an earlier and later acquisition.",
    detail:
      "Any bi-temporal submission routes to the change specialist, regardless of wording. The controller requires exactly two images and the change adapter is the stage-3 CDVQA continuation.",
  },
  {
    id: "optical-sar",
    label: "Optical + SAR",
    shorthand: "S2 / S1",
    images: "2 images",
    routes: "optical_sar_fusion",
    summary: "Pair an optical scene with radar.",
    detail:
      "Any optical-SAR submission routes to the fusion path. It runs on the stage-2 VRSBench adapter described as fusion-aware; there is no separately trained SAR adapter deployed in this repository.",
  },
];

/* -------------------------------------------------------------------------
   Architecture explorer
   ------------------------------------------------------------------------- */

export type NodeStatus = "real" | "stub";

export interface ArchitectureNode {
  id: string;
  short: string;
  title: string;
  stage: string;
  status?: NodeStatus;
  statusLabel?: string;
  description: string;
  specs: { label: string; value: string }[];
  source: string;
  sourceUrl: string;
}

export const architectureNodes: ArchitectureNode[] = [
  {
    id: "request",
    short: "Request",
    title: "Query + imagery",
    stage: "Input",
    description:
      "A natural-language query arrives with either one or two uploaded images, or a place name / coordinate pair that the backend resolves into imagery. The mode declares how many images are expected.",
    specs: [
      { label: "Modes", value: "single · bi-temporal · optical-sar" },
      { label: "Formats", value: ".tif .tiff .png .jpg .jpeg" },
      { label: "Location", value: "Place name or lat,lon" },
    ],
    source: "backend/controller/__init__.py",
    sourceUrl: `${REPO_URL}/blob/main/backend/controller/__init__.py`,
  },
  {
    id: "controller",
    short: "Controller",
    title: "Validate and classify",
    stage: "Control",
    description:
      "The controller validates the modality contract — mode, image count, extension — then classifies the task with a deterministic keyword heuristic. It is the only caller of the registry and it assembles the response and execution trace.",
    specs: [
      { label: "Count rule", value: "{single: 1, optical-sar: 2, bi-temporal: 2}" },
      { label: "Classifier", value: "Keyword heuristic, no LLM call" },
      { label: "Trace", value: "Built on every response" },
    ],
    source: "backend/controller/__init__.py",
    sourceUrl: `${REPO_URL}/blob/main/backend/controller/__init__.py`,
  },
  {
    id: "registry",
    short: "Registry",
    title: "Select a specialist",
    stage: "Routing",
    description:
      "A single registry maps normalized task keys to specialist modules and exposes predict(), is_real() and model info. Route handlers never import a model module directly.",
    specs: [
      { label: "Entry point", value: "registry.predict(images, query, task)" },
      { label: "Health", value: "Per-specialist is_real / load_error" },
      { label: "Imports", value: "Only backend.models.* importer" },
    ],
    source: "backend/registry.py",
    sourceUrl: `${REPO_URL}/blob/main/backend/registry.py`,
  },
  {
    id: "vqa",
    short: "VQA",
    title: "Vision-language answering",
    stage: "Specialist",
    status: "real",
    statusLabel: "REAL",
    description:
      "Single-image description and question answering on Qwen2-VL-2B with the stage-2 VRSBench adapter. Generates markdown bullets, a confidence derived from token log-probabilities, and an image_ref evidence entry.",
    specs: [
      { label: "Adapter", value: "satquery-phase2-vrsbench" },
      { label: "Input", value: "1 optical image" },
      { label: "Evidence", value: "image_ref" },
    ],
    source: "backend/models/vqa.py",
    sourceUrl: `${REPO_URL}/blob/main/backend/models/vqa.py`,
  },
  {
    id: "count",
    short: "Count",
    title: "Object counting",
    stage: "Specialist",
    status: "real",
    statusLabel: "REAL",
    description:
      "Ultralytics YOLOv8n with COCO-80 weights counts objects and returns one bounding-box evidence entry per detection. Confidence is the mean box confidence, not a language-model score.",
    specs: [
      { label: "Weights", value: "yolov8n.pt" },
      { label: "Thresholds", value: "conf 0.25 · IoU 0.45" },
      { label: "Evidence", value: "bounding_box per detection" },
    ],
    source: "backend/models/yolo.py",
    sourceUrl: `${REPO_URL}/blob/main/backend/models/yolo.py`,
  },
  {
    id: "change",
    short: "Change",
    title: "Bi-temporal change",
    stage: "Specialist",
    status: "real",
    statusLabel: "REAL",
    description:
      "Two co-registered acquisitions are passed to Qwen2-VL-2B with the stage-3 CDVQA adapter. It answers what changed between T1 and T2 and returns an overlay evidence reference.",
    specs: [
      { label: "Adapter", value: "cdvqa_change" },
      { label: "Input", value: "T1 + T2" },
      { label: "Evidence", value: "overlay" },
    ],
    source: "backend/models/change.py",
    sourceUrl: `${REPO_URL}/blob/main/backend/models/change.py`,
  },
  {
    id: "fusion",
    short: "Fusion",
    title: "Optical + SAR reasoning",
    stage: "Specialist",
    status: "real",
    statusLabel: "REAL",
    description:
      "An optical scene and a SAR scene are passed together to the stage-2 adapter, prompted to weigh complementary evidence from both modalities. The repository has no separately trained SAR-only adapter in service.",
    specs: [
      { label: "Adapter", value: "satquery-phase2-vrsbench" },
      { label: "Input", value: "Optical + SAR" },
      { label: "Evidence", value: "overlay + image_ref" },
    ],
    source: "backend/models/fusion.py",
    sourceUrl: `${REPO_URL}/blob/main/backend/models/fusion.py`,
  },
  {
    id: "grounding",
    short: "Grounding",
    title: "Spatial grounding",
    stage: "Specialist",
    status: "stub",
    statusLabel: "INCOMPLETE",
    description:
      "Registered so the interface is stable, but the module returns a [STUB] answer, a fixed placeholder box and confidence 0.0. There is no trained grounding adapter, even though the repository README labels this row REAL.",
    specs: [
      { label: "Adapter", value: "None" },
      { label: "Confidence", value: "0.0" },
      { label: "Output", value: "[STUB] placeholder box" },
    ],
    source: "backend/models/grounding.py",
    sourceUrl: `${REPO_URL}/blob/main/backend/models/grounding.py`,
  },
  {
    id: "response",
    short: "Response",
    title: "Answer, evidence, trace",
    stage: "Output",
    description:
      "The controller returns the answer, confidence, evidence references and an execution trace. The trace records the chosen task, each model invoked with its parameters and latency, and whether it was real or a stub.",
    specs: [
      { label: "Confidence", value: "0..1, mirrored in the trace" },
      { label: "Trace fields", value: "task · models_used · parameters · latency" },
      { label: "Chart", value: "Computed separately from pixels" },
    ],
    source: "backend/schemas/__init__.py",
    sourceUrl: `${REPO_URL}/blob/main/backend/schemas/__init__.py`,
  },
];

/* -------------------------------------------------------------------------
   Training
   ------------------------------------------------------------------------- */

export interface TrainingStage {
  index: string;
  dataset: string;
  adapter: string;
  purpose: string;
  subset: string;
  maxSeq: string;
  learningRate: string;
  config: string;
  configUrl: string;
}

export const trainingStages: TrainingStage[] = [
  {
    index: "01",
    dataset: "BigEarthNet",
    adapter: "satquery-qwen2vl-stage1-bigearthnet",
    purpose:
      "Vision-language adaptation to Sentinel-2 land-cover vocabulary: describing what a scene contains.",
    subset: "800 samples · 5% validation",
    maxSeq: "1,024 tokens",
    learningRate: "2e-4",
    config: "bigearthnet_stage1.json",
    configUrl: `${REPO_URL}/blob/main/training/configs/bigearthnet_stage1.json`,
  },
  {
    index: "02",
    dataset: "VRSBench / RSVQA",
    adapter: "satquery-phase2-vrsbench",
    purpose:
      "Supervised remote-sensing VQA and counting-style questions, continuing from the stage-1 adapter.",
    subset: "1,200 samples · 5% validation",
    maxSeq: "1,024 tokens",
    learningRate: "1e-4",
    config: "vrsbench_rsvqa_stage2.json",
    configUrl: `${REPO_URL}/blob/main/training/configs/vrsbench_rsvqa_stage2.json`,
  },
  {
    index: "03",
    dataset: "CDVQA",
    adapter: "cdvqa_change",
    purpose:
      "Paired T1/T2 change questions. Continues from the stage-2 adapter and ships as a separate public adapter.",
    subset: "1,000 pairs · 5% validation",
    maxSeq: "768 tokens",
    learningRate: "1e-4",
    config: "cdvqa_stage3.json",
    configUrl: `${REPO_URL}/blob/main/training/configs/cdvqa_stage3.json`,
  },
];

export const qloraSpecs = [
  { label: "Base", value: "Qwen/Qwen2-VL-2B-Instruct" },
  { label: "Quantisation", value: "4-bit NF4, double quant" },
  { label: "LoRA rank", value: "r = 16, α = 32" },
  { label: "LoRA dropout", value: "0.05" },
  {
    label: "Target modules",
    value: "q/k/v/o + gate/up/down",
  },
  { label: "Epochs", value: "1 per stage" },
  { label: "Batch", value: "1 × grad-accum 8" },
  { label: "Optimiser", value: "paged_adamw_8bit" },
  { label: "Schedule", value: "cosine · warmup 0.05" },
  { label: "Seed", value: "3407" },
];

export const inferenceSpecs = [
  { label: "Max new tokens", value: "384" },
  { label: "Temperature", value: "0.2" },
  { label: "Top-p", value: "0.9" },
  { label: "Repetition penalty", value: "1.05" },
  { label: "Image caps", value: "256–512 × 28² pixels" },
  { label: "Device", value: "CUDA if present, else CPU" },
];

/* -------------------------------------------------------------------------
   Console scenarios
   ------------------------------------------------------------------------- */

export interface ConsoleBullet {
  label: string;
  text: string;
}

export interface ConsoleScenario {
  id: "single" | "bi-temporal" | "optical-sar";
  mode: QueryMode["id"];
  modeLabel: string;
  query: string;
  prompt: string;
  task: string;
  adapter: string;
  imageCount: string;
  evidence: string;
  confidence: number | null;
  confidenceLabel: string;
  latency: string;
  bullets: ConsoleBullet[];
  chartTitle: string;
  chart: { label: string; value: number }[];
  chartNote: string;
  sources: { src: string; alt: string; caption: string }[];
  caveat: string;
}

export const consoleScenarios: ConsoleScenario[] = [
  {
    id: "single",
    mode: "single",
    modeLabel: "Single image",
    query: "Describe the land cover in this scene.",
    prompt:
      "Answer the question specifically — do not give a generic image caption. Question: Describe the land cover in this scene.",
    task: "vqa",
    adapter: "satquery-phase2-vrsbench",
    imageCount: "1",
    evidence: "image_ref",
    confidence: 0.84,
    confidenceLabel: "Documented example value",
    latency: "842 ms",
    bullets: [
      {
        label: "Canopy",
        text: "Dense broad-leaved vegetation covers the eastern half of the AOI, including a large contiguous park.",
      },
      {
        label: "Built form",
        text: "Low-rise urban fabric and road corridors run north-south through the western half.",
      },
      {
        label: "Open ground",
        text: "A running track and stadium sit at the north-west edge of the frame.",
      },
      {
        label: "Uncertainty",
        text: "Shaded canopy is under-represented by the heuristic percentage chart; treat class shares as indicative.",
      },
    ],
    chartTitle: "Measured land-cover bins",
    chart: [
      { label: "other", value: 85.5 },
      { label: "bare", value: 9.9 },
      { label: "urban", value: 4.6 },
    ],
    chartNote:
      "Computed with backend/utils/chart.py on the displayed Sentinel-2 scene: RGB thresholds on a 256×256 downsample. Most of this dark, high-canopy scene falls outside the tuned thresholds — a real limitation, not a segmentation result.",
    sources: [
      {
        src: "/case-studies/satquery/s2-2026-11-23.jpg",
        alt: "Sentinel-2 L2A true-colour crop of the Bengaluru area of interest acquired 23 November 2026.",
        caption: "T2 · Sentinel-2 L2A · 23 Nov 2026",
      },
    ],
    caveat:
      "Representative demo state. The confidence and latency are the repository's documented single example; the chart is measured from the displayed scene.",
  },
  {
    id: "bi-temporal",
    mode: "bi-temporal",
    modeLabel: "Bi-temporal",
    query: "What changed between the two dates?",
    prompt:
      "Answer the question specifically. You receive two co-registered images T1 (earlier) and T2 (later). Question: What changed between the two dates?",
    task: "change_detection",
    adapter: "cdvqa_change",
    imageCount: "2",
    evidence: "overlay",
    confidence: null,
    confidenceLabel: "Computed per response",
    latency: "not recorded",
    bullets: [
      {
        label: "Answer",
        text: "The specialist is asked to name what changed, where, and at what magnitude, then note uncertainty.",
      },
      {
        label: "Paired input",
        text: "T1 and T2 are two acquisitions of the same AOI; the adapter was trained on CDVQA pairs.",
      },
      {
        label: "Season caveat",
        text: "March and November differ in sun angle, moisture and haze, which the view can show but not attribute.",
      },
      {
        label: "No claim",
        text: "This page does not present a recorded change answer for this pair; the trace and chart below are the measured parts.",
      },
    ],
    chartTitle: "Heuristic delta · T2 − T1",
    chart: [
      { label: "bare", value: 1.7 },
      { label: "urban", value: 1.6 },
      { label: "other", value: -3.3 },
    ],
    chartNote:
      "The RGB-threshold chart computed on each acquisition and differenced, as the backend does for bi-temporal requests. The deltas are small and are not evidence of urban growth over eight months.",
    sources: [
      {
        src: "/case-studies/satquery/s2-2026-03-28.jpg",
        alt: "Sentinel-2 L2A true-colour crop of the Bengaluru area of interest acquired 28 March 2026.",
        caption: "T1 · 28 Mar 2026 · cloud 4.66%",
      },
      {
        src: "/case-studies/satquery/s2-2026-11-23.jpg",
        alt: "Sentinel-2 L2A true-colour crop of the Bengaluru area of interest acquired 23 November 2026.",
        caption: "T2 · 23 Nov 2026 · cloud ≈0%",
      },
    ],
    caveat:
      "Representative demo state. The answer copy follows the change specialist's output contract; no recorded model answer is presented for this pair.",
  },
  {
    id: "optical-sar",
    mode: "optical-sar",
    modeLabel: "Optical + SAR",
    query: "Compare the optical and radar view of this area.",
    prompt:
      "Answer the question specifically. You receive two co-registered images: Optical (RGB, Sentinel-2) and SAR (radar backscatter). Question: Compare the optical and radar view of this area.",
    task: "optical_sar_fusion",
    adapter: "satquery-phase2-vrsbench",
    imageCount: "2",
    evidence: "overlay + image_ref",
    confidence: null,
    confidenceLabel: "Computed per response",
    latency: "not recorded",
    bullets: [
      {
        label: "Answer",
        text: "The fusion prompt asks which modality dominates each observation and what the pair reveals together.",
      },
      {
        label: "Complement",
        text: "SAR responds to structure and moisture while optical carries colour; the two are not registered pixel-for-pixel here.",
      },
      {
        label: "Same adapter",
        text: "Fusion runs on the stage-2 VRSBench adapter, described as fusion-aware, not a dedicated SAR model.",
      },
      {
        label: "No claim",
        text: "The page does not claim a deployed stage-4 fusion model or a measured fusion accuracy.",
      },
    ],
    chartTitle: "Measured bins on the optical frame",
    chart: [
      { label: "other", value: 85.5 },
      { label: "bare", value: 9.9 },
      { label: "urban", value: 4.6 },
    ],
    chartNote:
      "VQA and fusion use the optical frame's chart. The SAR frame is not segmented by this algorithm; its brightness is backscatter, not land cover.",
    sources: [
      {
        src: "/case-studies/satquery/s2-2026-11-23.jpg",
        alt: "Sentinel-2 L2A true-colour crop of the Bengaluru area of interest acquired 23 November 2026.",
        caption: "OPTICAL · S2 L2A · 23 Nov 2026",
      },
      {
        src: "/case-studies/satquery/s1-vv-2026-12-08.jpg",
        alt: "Sentinel-1 RTC VV radar crop of the same Bengaluru area of interest acquired 8 December 2026, shown as a stretched grayscale.",
        caption: "SAR · S1 RTC VV · 8 Dec 2026",
      },
    ],
    caveat:
      "Representative demo state. The fusion path is real code; the answer copy describes its prompt contract rather than a recorded output.",
  },
];

export interface ConsolePrompt {
  id: string;
  query: string;
  route: string;
  task: string;
  adapter: string;
  status: "real" | "stub" | "pending";
  evidence: string;
  confidence: number | null;
  confidenceLabel: string;
  latency: string;
  bullets: ConsoleBullet[];
  chart: { label: string; value: number }[] | null;
  chartTitle: string;
  chartNote: string;
  caveat: string;
}

export const singlePrompts: ConsolePrompt[] = [
  {
    id: "vqa",
    query: "Describe the land cover in this scene.",
    route: "default → vqa",
    task: "vqa",
    adapter: "satquery-phase2-vrsbench",
    status: "real",
    evidence: "image_ref",
    confidence: 0.84,
    confidenceLabel: "Documented example value",
    latency: "842 ms",
    bullets: [
      {
        label: "Canopy",
        text: "Dense broad-leaved vegetation covers the eastern half of the AOI, including a large contiguous park.",
      },
      {
        label: "Built form",
        text: "Low-rise urban fabric and road corridors run north-south through the western half.",
      },
      {
        label: "Open ground",
        text: "A running track and stadium sit at the north-west edge of the frame.",
      },
      {
        label: "Uncertainty",
        text: "Shaded canopy is under-represented by the heuristic percentage chart; treat class shares as indicative.",
      },
    ],
    chart: [
      { label: "other", value: 85.5 },
      { label: "bare", value: 9.9 },
      { label: "urban", value: 4.6 },
    ],
    chartTitle: "Measured land-cover bins",
    chartNote:
      "Computed with backend/utils/chart.py on the displayed Sentinel-2 scene: RGB thresholds on a 256×256 downsample. Most of this dark, high-canopy scene falls outside the tuned thresholds — a real limitation, not a segmentation result.",
    caveat:
      "Representative demo state. The answer copy illustrates the output format and the displayed scene; it is not a recorded model response. Confidence and latency are the repository's documented single example.",
  },
  {
    id: "count",
    query: "How many cars are visible?",
    route: "\"how many\" → count",
    task: "count",
    adapter: "yolov8n.pt",
    status: "real",
    evidence: "bounding_box",
    confidence: null,
    confidenceLabel: "Mean box confidence",
    latency: "not recorded",
    bullets: [
      {
        label: "Route",
        text: "The word 'how many' sends a single-image query to YOLO instead of the language model.",
      },
      {
        label: "Output",
        text: "The specialist returns one bounding box per detection and a per-class count chart.",
      },
      {
        label: "Limit",
        text: "The stock weights are COCO-80, not a remote-sensing detector; small overhead vehicles are out of distribution.",
      },
      {
        label: "Page scope",
        text: "No count is recorded for this scene here, so the count itself is deliberately left out.",
      },
    ],
    chart: null,
    chartTitle: "Per-class counts",
    chartNote:
      "YOLO charts count detections, not land-cover percentages. No detection run is presented on this page.",
    caveat:
      "Representative demo state. The routing and evidence type are real; the count is not displayed to avoid inventing a measurement.",
  },
  {
    id: "grounding",
    query: "Where is the stadium located?",
    route: "\"where\" → grounding",
    task: "grounding",
    adapter: "None · stub",
    status: "stub",
    evidence: "bounding_box (placeholder)",
    confidence: 0.0,
    confidenceLabel: "Stub value",
    latency: "0 ms",
    bullets: [
      {
        label: "Module reply",
        text: "[STUB] Grounding not yet trained — no fine-tuned adapter. Query was: Where is the stadium located?",
      },
      {
        label: "Evidence",
        text: "The module returns a fixed box at [[10,10],[100,10],[100,100],[10,100]] for every request.",
      },
      {
        label: "Why ship it",
        text: "The registry slot and routing exist so a trained adapter can drop in without changing the controller.",
      },
      {
        label: "README conflict",
        text: "The README table labels grounding REAL. The module's is_real() returns False; this page follows the code.",
      },
    ],
    chart: null,
    chartTitle: "No chart",
    chartNote:
      "A stub has no measured output. Presenting a chart here would imply evidence that does not exist.",
    caveat:
      "This is the module's real stub response, not a representative answer.",
  },
];

/* -------------------------------------------------------------------------
   Location retrieval
   ------------------------------------------------------------------------- */

export interface RetrievalStep {
  index: string;
  title: string;
  detail: string;
  value: string;
}

export const retrievalSteps: RetrievalStep[] = [
  {
    index: "01",
    title: "Geocode the place",
    detail:
      "Nominatim resolves a place name, or the backend parses a lat,lon pair directly. No API key is required.",
    value: "nominatim.openstreetmap.org",
  },
  {
    index: "02",
    title: "Build a square AOI",
    detail:
      "A 2 km box is centred on the point. Longitude is widened by 1 / cos(latitude) so the box stays square on the ground.",
    value: "AOI 2.0 km",
  },
  {
    index: "03",
    title: "Search the archive",
    detail:
      "Planetary Computer STAC is queried over the last 90 days, filtered to scenes under the cloud threshold.",
    value: "≤ 20% cloud",
  },
  {
    index: "04",
    title: "Prefer clear scenes",
    detail:
      "Candidates are sorted least-cloudy first. Optical retrieval uses Sentinel-2 L2A; radar uses Sentinel-1 RTC with a GRD fallback.",
    value: "S2 L2A · S1 RTC",
  },
  {
    index: "05",
    title: "Render and validate",
    detail:
      "A preview is rendered for the AOI, converted to RGB and handed to the same input validator as an upload.",
    value: "PIL RGB · same validator",
  },
];

export interface VerifiedScene {
  role: string;
  scene: string;
  date: string;
  cloud: string;
  note: string;
}

export const verifiedScenes: VerifiedScene[] = [
  {
    role: "T1",
    scene: "S2C_MSIL2A_20260328T050651_R019_T43PGQ_20260328T102419",
    date: "2026-03-28",
    cloud: "4.66%",
    note: "Optical, tile T43PGQ.",
  },
  {
    role: "T2",
    scene: "S2C_MSIL2A_20261123T051121_R019_T43PGQ_20261123T095510",
    date: "2026-11-23",
    cloud: "0.000115%",
    note: "Optical, same tile and AOI.",
  },
  {
    role: "SAR",
    scene: "S1D_IW_GRDH_1SDV_20261208T003931_20261208T003956_005806_00B2E5_rtc",
    date: "2026-12-08",
    cloud: "—",
    note: "Sentinel-1 IW, descending pass.",
  },
];

export const bengaluruAoi = {
  place: "Bengaluru, India",
  lat: 12.9767936,
  lon: 77.590082,
  tile: "T43PGQ",
  bbox: [77.580837, 12.967785, 77.599327, 12.985803],
};

/* -------------------------------------------------------------------------
   Specialists
   ------------------------------------------------------------------------- */

export interface Specialist {
  name: string;
  module: string;
  adapter: string;
  status: "real" | "incomplete";
  tasks: string;
  role: string;
}

export const specialists: Specialist[] = [
  {
    name: "VQA / Captioning",
    module: "backend/models/vqa.py",
    adapter: "satquery-phase2-vrsbench",
    status: "real",
    tasks: "vqa · captioning",
    role: "Single-image description and questions.",
  },
  {
    name: "Counting",
    module: "backend/models/yolo.py",
    adapter: "yolov8n.pt",
    status: "real",
    tasks: "count · counting",
    role: "COCO object counts with box evidence.",
  },
  {
    name: "Change detection",
    module: "backend/models/change.py",
    adapter: "cdvqa_change",
    status: "real",
    tasks: "change_detection · cdvqa",
    role: "Bi-temporal T1/T2 change answers.",
  },
  {
    name: "Optical-SAR fusion",
    module: "backend/models/fusion.py",
    adapter: "satquery-phase2-vrsbench",
    status: "real",
    tasks: "optical_sar_fusion · sar",
    role: "Paired optical + radar reasoning.",
  },
  {
    name: "Grounding",
    module: "backend/models/grounding.py",
    adapter: "None",
    status: "incomplete",
    tasks: "grounding · visual_grounding",
    role: "Placeholder box, confidence 0.0.",
  },
];

/* -------------------------------------------------------------------------
   Evidence and confidence
   ------------------------------------------------------------------------- */

export const traceSteps = [
  "Query parsed",
  "Task classified",
  "Model selected",
  "Imagery analysed",
  "Evidence generated",
  "Result compiled",
];

export interface EvidenceRow {
  type: string;
  when: string;
  representation: string;
}

export const evidenceRows: EvidenceRow[] = [
  {
    type: "image_ref",
    when: "VQA answers",
    representation: "Pointer to the analysed frame",
  },
  {
    type: "bounding_box",
    when: "Counting · grounding placeholder",
    representation: "One box per YOLO detection; one fixed box for the stub",
  },
  {
    type: "overlay",
    when: "Change · Optical-SAR fusion",
    representation: "T1 → T2 change layer, or SAR over optical",
  },
];

export const limitations = [
  {
    number: "01",
    title: "Grounding is still a stub",
    body:
      "The grounding module returns a fixed placeholder box, a prefixed [STUB] answer and confidence 0.0. The README's specialist table marks it REAL, but the code does not: is_real() returns False. Any spatial 'where is it' request currently produces a non-answer.",
  },
  {
    number: "02",
    title: "Fusion is not a SAR-specific model",
    body:
      "Optical-SAR requests run on the stage-2 VRSBench adapter, which the repository describes as fusion-aware. A stage-4 optical-SAR training notebook exists, but no stage-4 adapter is deployed. The page does not claim pixel-level registration, a learned fusion head, or measured fusion accuracy.",
  },
  {
    number: "03",
    title: "The chart is a threshold heuristic",
    body:
      "Land-cover percentages come from RGB thresholds on a 256×256 downsample, not a segmentation model. On the dark, high-canopy scene shown here, most pixels fall into 'other' because the vegetation rule expects brighter green. The 3×3 spatial grid is a coarse dominant-class count with a 0.4 evidence floor, not a per-pixel map.",
  },
  {
    number: "04",
    title: "Confidence is not calibrated correctness",
    body:
      "Confidence is exp(mean token log-probability) mapped to 0.35 + 0.6·p, clamped to 0.1–0.95, with apology text capped at 0.35. YOLO uses mean box confidence. A high value means the model was fluent, not that the answer is right; no calibration set is reported.",
  },
  {
    number: "05",
    title: "Single-scene, retrieval-dependent evidence",
    body:
      "Retrieval prefers the least-cloudy scene in a 90-day window. That controls cloud but not season, sun angle or acquisition geometry, so two dates can differ for reasons that have nothing to do with land-cover change. There is no temporal compositing or atmospheric correction beyond the L2A product.",
  },
  {
    number: "06",
    title: "Latency depends on the deployment",
    body:
      "The documented warm example is roughly 842 ms on a T4 with fp16, and orders of magnitude slower on CPU-only hardware — the README reports about 70 s per query with FORCE_CPU=1. Serverless and Space cold starts sit on top of that latency and are not included in the figure.",
  },
];

export const futureDirections = [
  "Train and deploy the grounding adapter that the registry already reserves a slot for.",
  "Promote the stage-4 optical-SAR work from notebook to a served, evaluated adapter.",
  "Replace the RGB threshold chart with a real segmentation or land-cover classifier.",
  "Add a calibration set so confidence can be reported as a probability of correctness.",
  "Composite multiple acquisitions per season to separate real change from phenology.",
];

export const canDoToday = [
  "Answer single-image land-cover questions with bullet output and image evidence.",
  "Count COCO objects with YOLOv8n and return a box per detection.",
  "Compare two dates with the CDVQA change adapter.",
  "Reason over an optical + SAR pair with the stage-2 adapter.",
  "Fetch a 2 km AOI by place name through Nominatim and Planetary Computer.",
  "Return a structured execution trace with per-model latency and real/stub flags.",
  "Expose the same controller through FastAPI locally and a Gradio Space in production.",
];

/* -------------------------------------------------------------------------
   Deployment
   ------------------------------------------------------------------------- */

export const deploymentNodes = [
  {
    id: "vercel",
    kicker: "Frontend",
    title: "Vercel · React console",
    detail:
      "The React + Vite console is static. It holds no model weights and no HF token.",
    meta: "sat-query-ai-sih-26.vercel.app",
  },
  {
    id: "proxy",
    kicker: "Same-origin proxy",
    title: "/api/gradio/*",
    detail:
      "Serverless routes forward uploads and queue calls to the Space and attach the Bearer token server-side, so the browser never sees it.",
    meta: "HF_TOKEN · server only",
  },
  {
    id: "space",
    kicker: "Backend",
    title: "HF Space · Gradio SDK",
    detail:
      "A zero-a10g Space mounts the same controller and registry behind a Gradio queue.",
    meta: "satquery-backend",
  },
  {
    id: "gpu",
    kicker: "Inference",
    title: "Queue → GPU → reply",
    detail:
      "Upload returns a FileData path, call/predict opens a queue job, and the client polls an SSE stream for the completed output array.",
    meta: "demo.queue(max_size=20)",
  },
];

/* -------------------------------------------------------------------------
   Documented sample numbers
   ------------------------------------------------------------------------- */

export const documentedExample = {
  confidence: "0.84",
  latency: "~842 ms",
  vegetation: "45.2%",
  urban: "28.1%",
  note:
    "The repository README's single worked example, quoted once as an example — not a benchmark, and not a result reproduced on this page.",
};
