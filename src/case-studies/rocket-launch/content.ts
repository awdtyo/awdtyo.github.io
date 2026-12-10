export const REPO_URL =
  "https://github.com/awdtyo/Rocket-Launch-Anomaly-Detection-using-CV";

export const REPO_DEMO_URL = `${REPO_URL}/tree/main/demo`;
export const REPO_PLOTS_URL = `${REPO_URL}/tree/main/data/plots`;

export const CASE_STUDY_PATH = "/projects/rocket-launch-anomaly-detection";
export const SITE_ORIGIN = "https://awdtyo.github.io";
export const CASE_STUDY_URL = `${SITE_ORIGIN}${CASE_STUDY_PATH}`;
export const PROJECTS_URL = "/#projects";

export const CASE_STUDY_TITLE =
  "Rocket Launch Anomaly Detection — Case Study | Aditya Sarkar";

export const CASE_STUDY_DESCRIPTION =
  "An unsupervised computer-vision case study: a GRU autoencoder trained only on normal rocket ascent footage, evaluated against CRS-7, Challenger STS-51L and Antares Orb-3.";

export const caseStudySections = [
  { id: "overview", label: "Overview" },
  { id: "pipeline", label: "Pipeline" },
  { id: "model", label: "Model" },
  { id: "evaluation", label: "Evaluation" },
  { id: "limitations", label: "Limitations" },
] as const;

export type CaseStudySectionId = (typeof caseStudySections)[number]["id"];

export interface ProjectFact {
  label: string;
  value: string;
  note: string;
}

export const projectFacts: ProjectFact[] = [
  {
    label: "Normal pool",
    value: "13 launches",
    note: "10 fit the final checkpoint; 3 normal videos were held out for validation.",
  },
  {
    label: "Normal frames",
    value: "29,597",
    note: "Sampled from the normal footage at roughly 2 fps.",
  },
  {
    label: "Held-out failures",
    value: "3",
    note: "CRS-7, Challenger STS-51L and Antares Orb-3.",
  },
  {
    label: "Feature vector",
    value: "33-d",
    note: "Plume shape and contrast, HSV histograms, edge density and optical flow.",
  },
  {
    label: "Temporal window",
    value: "16 frames",
    note: "Stride 4. Each frame is covered by roughly four overlapping windows.",
  },
  {
    label: "Bottleneck",
    value: "32-d",
    note: "GRU hidden dimension 64. Reconstruction objective: MSE.",
  },
];

export interface PipelineStage {
  id: string;
  index: string;
  title: string;
  short: string;
  status: "built" | "in progress";
  input: string;
  processing: string;
  output: string;
  implementation: string;
  implementationUrl: string;
}

export const pipelineStages: PipelineStage[] = [
  {
    id: "footage",
    index: "01",
    title: "Collect footage",
    short: "Footage",
    status: "built",
    input: "Recorded launch webcasts listed in a YAML config.",
    processing:
      "Downloads each webcast with yt-dlp into separate normal and anomaly directories, using a source_mission naming convention.",
    output: "Local MP4 files under data/raw/normal and data/raw/anomaly.",
    implementation: "scripts/download.py · configs/videos.yaml",
    implementationUrl: `${REPO_URL}/blob/main/scripts/download.py`,
  },
  {
    id: "frames",
    index: "02",
    title: "Extract useful frames",
    short: "Frame extraction",
    status: "built",
    input: "Raw launch video.",
    processing:
      "PySceneDetect finds shot boundaries. Shots shorter than two seconds are discarded, the retained ascent footage is sampled at 2 fps, and each video is tagged day, dusk or night.",
    output: "JPEG frames plus a manifest with frame index, timestamp, shot and lighting tag.",
    implementation: "scripts/extract_frames.py",
    implementationUrl: `${REPO_URL}/blob/main/scripts/extract_frames.py`,
  },
  {
    id: "roi",
    index: "03",
    title: "Track the region of interest",
    short: "ROI tracking",
    status: "built",
    input: "Extracted frames.",
    processing:
      "A brightness-first heuristic finds the plume: Otsu thresholding, motion-mask assistance, morphological cleanup, an EMA-smoothed bounding box and a 20% crop margin. If no confident blob survives, the frame falls back to a full-frame crop.",
    output: "ROI crops plus roi_boxes.json, including the list of fallback frames.",
    implementation: "scripts/roi_track.py",
    implementationUrl: `${REPO_URL}/blob/main/scripts/roi_track.py`,
  },
  {
    id: "features",
    index: "04",
    title: "Extract visual features",
    short: "Visual features",
    status: "built",
    input: "ROI crops.",
    processing:
      "Each crop becomes a 33-dimensional vector: six plume shape and contrast statistics, 24 HSV histogram bins, one edge-density value outside the plume, and two optical-flow statistics.",
    output: "A float32 feature matrix per video plus a frame index mapping rows to timestamps.",
    implementation: "scripts/features.py",
    implementationUrl: `${REPO_URL}/blob/main/scripts/features.py`,
  },
  {
    id: "model",
    index: "05",
    title: "Learn temporal behaviour",
    short: "GRU autoencoder",
    status: "built",
    input: "16-frame feature windows, stride 4, from normal footage only.",
    processing:
      "A GRU encoder compresses each window to a 32-dimensional latent vector. A GRU decoder reconstructs the sequence. Training minimises reconstruction MSE.",
    output: "models/temporal_autoencoder.pt and models/scaler.pkl.",
    implementation: "notebooks/train_temporal_model.ipynb",
    implementationUrl: `${REPO_URL}/blob/main/notebooks/train_temporal_model.ipynb`,
  },
  {
    id: "score",
    index: "06",
    title: "Score and visualise",
    short: "Reconstruction error",
    status: "built",
    input: "A feature sequence and the trained checkpoint.",
    processing:
      "Reconstructs every overlapping window and averages each window's MSE back onto the frames it covers. The result is one reconstruction error per sampled frame.",
    output: "A per-frame error curve, peak location and an anomaly-score PNG.",
    implementation: "scripts/score_video.py",
    implementationUrl: `${REPO_URL}/blob/main/scripts/score_video.py`,
  },
  {
    id: "overlay",
    index: "07",
    title: "Annotated output",
    short: "Annotated video",
    status: "built",
    input: "Raw video, ROI boxes and per-frame error.",
    processing:
      "Draws the tracked box, a rolling 60-second error chart, threshold and peak lines, and a banner when the score crosses the default 3× p95 threshold.",
    output: "demo/<video>_annotated.mp4 — an offline review artifact, not a live detector.",
    implementation: "scripts/score_and_overlay.py",
    implementationUrl: `${REPO_URL}/blob/main/scripts/score_and_overlay.py`,
  },
];

export const audioStage = {
  index: "A",
  title: "Audio feature branch",
  status: "in progress" as const,
  input: "The audio track of the same launch webcasts.",
  processing:
    "Decodes to mono 16 kHz PCM, computes log-mel features, extracts spectral flatness and spectral centroid, and builds 0.5-second windows aligned to the video frame manifest.",
  output:
    "data/audio_features/*.npy plus frame-index files. The audio temporal model, scoring stage and video/audio fusion do not exist yet.",
  implementation: "scripts/extract_audio_features.py",
  implementationUrl: `${REPO_URL}/blob/main/scripts/extract_audio_features.py`,
};

export interface Limitation {
  number: string;
  title: string;
  body: string;
}

export const limitations: Limitation[] = [
  {
    number: "01",
    title: "Narrow training distribution",
    body:
      "The normal pool is dominated by Falcon 9 Starlink launches. The model may be learning vehicle- and camera-specific patterns rather than launch behaviour in general. A broader set of vehicles, cameras and lighting conditions is needed before any cross-programme claim is defensible.",
  },
  {
    number: "02",
    title: "Early-liftoff failures",
    body:
      "Antares Orb-3 shows the method's weakest edge. When the failure arrives before a normal ascent has been established, there is very little context for the model to compare against. Liftoff-phase normal data or features that capture explosion dynamics would be a more direct response.",
  },
  {
    number: "03",
    title: "Handcrafted visual features",
    body:
      "Shape, colour, edge density and optical flow are interpretable and cheap to compute, but they may not capture more complex visual events. A learned embedding over the same ROI crops is the natural next experiment, not an assumed improvement.",
  },
  {
    number: "04",
    title: "Threshold calibration",
    body:
      "The overlay uses a per-video-relative threshold of three times that video's own p95 error. Noisy footage inflates its own p95, which is exactly what happens on Challenger. An absolute threshold fitted to the normal population, or a noise-aware variant, would behave more consistently.",
  },
  {
    number: "05",
    title: "Offline processing",
    body:
      "The system scores recorded video after the fact. It is not a streaming detector and has no latency, onboard or flight-safety claim. Any real-time use would be a separate engineering problem.",
  },
];

export interface ResultSummary {
  id: "crs7" | "challenger" | "antares";
  number: string;
  name: string;
  shortName: string;
  year: string;
  outcome: "detected" | "partial" | "missed";
  outcomeLabel: string;
  peak: number;
  peakTime: number;
  videoP95: number;
  threshold: number;
  note: string;
}

export const resultSummaries: ResultSummary[] = [
  {
    id: "crs7",
    number: "01",
    name: "SpaceX CRS-7",
    shortName: "CRS-7",
    year: "2015",
    outcome: "detected",
    outcomeLabel: "Alarm fires",
    peak: 7.7429,
    peakTime: 1206,
    videoP95: 0.9311,
    threshold: 2.7932,
    note:
      "A strong, isolated rise around the known breakup. The clearest result in the evaluation.",
  },
  {
    id: "challenger",
    number: "02",
    name: "Challenger STS-51L",
    shortName: "Challenger",
    year: "1986",
    outcome: "partial",
    outcomeLabel: "Signal, no alarm",
    peak: 4.3696,
    peakTime: 148.22,
    videoP95: 3.2245,
    threshold: 9.6736,
    note:
      "The peak exceeds the largest normal-video error, but the default alarm threshold sits above it.",
  },
  {
    id: "antares",
    number: "03",
    name: "Antares Orb-3",
    shortName: "Antares",
    year: "2014",
    outcome: "missed",
    outcomeLabel: "Missed",
    peak: 0.8511,
    peakTime: 30.9,
    videoP95: 0.8059,
    threshold: 2.4178,
    note:
      "The peak stays inside the normal range. The failure happens before there is much ascent context.",
  },
];

export const NORMAL_P95 = 0.49;
export const NORMAL_MAX = 4.0023;
