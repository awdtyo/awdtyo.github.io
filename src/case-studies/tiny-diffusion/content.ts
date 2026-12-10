export const REPO_URL = "https://github.com/awdtyo/TinyDiffusion";

export const CASE_STUDY_PATH = "/projects/tiny-diffusion";
export const SITE_ORIGIN = "https://awdtyo.github.io";
export const CASE_STUDY_URL = `${SITE_ORIGIN}${CASE_STUDY_PATH}`;
export const PROJECTS_URL = "/#projects";

export const CASE_STUDY_TITLE =
  "TinyDiffusion — A Diffusion Model on an ESP32 | Aditya Sarkar";

export const CASE_STUDY_DESCRIPTION =
  "A case study of TinyDiffusion: a 36,393-parameter conditional residual U-Net trained on MNIST for a 1,000-step v-prediction diffusion process, sampled with DDIM, and audited for an ESP32-WROOM-32 with no PSRAM — including the INT8 and FP16 failures and the hardware run that stopped at AllocateTensors().";

export const caseStudySections = [
  { id: "overview", label: "Overview" },
  { id: "diffusion", label: "Diffusion" },
  { id: "architecture", label: "Architecture" },
  { id: "experiments", label: "Experiments" },
  { id: "quantisation", label: "Quantisation" },
  { id: "hardware", label: "Hardware" },
  { id: "limitations", label: "Limits" },
] as const;

export type CaseStudySectionId = (typeof caseStudySections)[number]["id"];

/* -------------------------------------------------------------------------
   Hero
   ------------------------------------------------------------------------- */

export const projectFacts = [
  {
    label: "Target",
    value: "ESP32-WROOM-32",
    note: "DevKit V1 · 320 KB internal SRAM reported by PlatformIO · no PSRAM",
  },
  {
    label: "Model",
    value: "36,393 params",
    note: "Tiny U-Net v1 · 5 residual blocks · 10 FiLM layers",
  },
  {
    label: "Process",
    value: "1,000 steps",
    note: "Linear β 1e-4 → 0.02 · v-prediction target",
  },
  {
    label: "Sampler",
    value: "DDIM",
    note: "8 / 16 / 32 steps · η = 0 · endpoint-inclusive",
  },
  {
    label: "Export",
    value: "190.7 KB",
    note: "FLOAT32 TFLite · 195,264 bytes · SHA256 verified",
  },
  {
    label: "Outcome",
    value: "Blocked",
    note: "AllocateTensors() failed 13,984 bytes short of the requirement",
  },
];

export const pipelineStages = [
  {
    index: "01",
    title: "Train",
    detail: "Tiny U-Net v1, MNIST, v-prediction",
    meta: "Keras · CPU",
    tone: "done" as const,
  },
  {
    index: "02",
    title: "Export",
    detail: "FLOAT32 TFLite, 195,264 bytes",
    meta: "SHA256 verified",
    tone: "done" as const,
  },
  {
    index: "03",
    title: "Audit precision",
    detail: "INT8 and FP16 checked against reference",
    meta: "Both rejected",
    tone: "warn" as const,
  },
  {
    index: "04",
    title: "Register ops",
    detail: "19 kernels registered on firmware",
    meta: "Load and parse OK",
    tone: "done" as const,
  },
  {
    index: "05",
    title: "AllocateTensors()",
    detail: "Arena cannot fit in one contiguous block",
    meta: "Hardware blocked",
    tone: "fail" as const,
  },
];

/* -------------------------------------------------------------------------
   Diffusion
   ------------------------------------------------------------------------- */

export interface SchedulePoint {
  t: number;
  alphaBar: number;
  sqrtAlphaBar: number;
  sqrtOneMinusAlphaBar: number;
  note: string;
}

export const schedulePoints: SchedulePoint[] = [
  {
    t: 999,
    alphaBar: 0.0000403583,
    sqrtAlphaBar: 0.0064,
    sqrtOneMinusAlphaBar: 1.0,
    note: "Start of the endpoint-inclusive DDIM schedule: almost pure noise.",
  },
  {
    t: 700,
    alphaBar: 0.00686828,
    sqrtAlphaBar: 0.0829,
    sqrtOneMinusAlphaBar: 0.9966,
    note: "Signal is still under 1% of the mixture.",
  },
  {
    t: 350,
    alphaBar: 0.283183,
    sqrtAlphaBar: 0.5321,
    sqrtOneMinusAlphaBar: 0.8467,
    note: "Roughly a quarter of the original signal remains.",
  },
  {
    t: 0,
    alphaBar: 0.9999,
    sqrtAlphaBar: 0.9999,
    sqrtOneMinusAlphaBar: 0.01,
    note: "Final step: the predicted velocity collapses back to x₀.",
  },
];

/** Exact endpoint-inclusive sequences used by src/scheduler.py. */
export const ddimSequences: Record<number, number[]> = {
  8: [999, 856, 713, 570, 428, 285, 142, 0],
  16: [999, 932, 865, 799, 732, 666, 599, 532, 466, 399, 333, 266, 199, 133, 66, 0],
  32: [
    999, 966, 934, 902, 870, 837, 805, 773, 741, 708, 676, 644, 612, 580, 547,
    515, 483, 451, 418, 386, 354, 322, 290, 257, 225, 193, 161, 128, 96, 64, 32,
    0,
  ],
};

export const inputChannels = [
  { index: "0", label: "x_t", detail: "Noisy image" },
  { index: "1–10", label: "class", detail: "One-hot maps, broadcast" },
  { index: "11", label: "t / 1000", detail: "Normalised timestep" },
];

export const samplerNotes = [
  "The browser runs no model. Every frame here is the forward marginal computed from the repository's β schedule.",
  "The digit is a system-font glyph, not an MNIST sample and not a generated output.",
  "DDIM visits only the marked timesteps; the unmarked ones are skipped. η = 0 makes the path deterministic.",
];

/* -------------------------------------------------------------------------
   Architecture
   ------------------------------------------------------------------------- */

export interface UnetLayer {
  id: string;
  stage: string;
  resolution: string;
  channels: number;
  params: string;
  type: string;
  detail: string;
  kind: "stem" | "encoder" | "down" | "bottleneck" | "up" | "concat" | "decoder" | "output";
}

export const unetLayers: UnetLayer[] = [
  {
    id: "input",
    stage: "Input",
    resolution: "28 × 28",
    channels: 12,
    params: "0",
    type: "Tensor",
    detail:
      "One noisy image channel, ten spatially broadcast class maps and one normalised timestep map. Conditioning is concatenated, not embedded at the input.",
    kind: "stem",
  },
  {
    id: "stem",
    stage: "Initial conv",
    resolution: "28 × 28",
    channels: 8,
    params: "872",
    type: "3×3 conv + BN + ReLU",
    detail:
      "Projects the 12-channel conditioning stack into the first feature map.",
    kind: "stem",
  },
  {
    id: "enc1",
    stage: "Encoder 1",
    resolution: "28 × 28",
    channels: 8,
    params: "3,928",
    type: "Residual block · FiLM",
    detail:
      "Two 3×3 convolutions with batch norm. FiLM scales and shifts the features using a 64-dimensional timestep + class conditioning vector.",
    kind: "encoder",
  },
  {
    id: "down1",
    stage: "Downsample 1",
    resolution: "14 × 14",
    channels: 12,
    params: "924",
    type: "Strided 3×3 conv + BN + ReLU",
    detail: "Halves the spatial grid and widens the channel count from 8 to 12.",
    kind: "down",
  },
  {
    id: "enc2",
    stage: "Encoder 2",
    resolution: "14 × 14",
    channels: 12,
    params: "5,764",
    type: "Residual block · FiLM",
    detail: "Second encoder level, still FiLM-conditioned on timestep and class.",
    kind: "encoder",
  },
  {
    id: "down2",
    stage: "Downsample 2",
    resolution: "7 × 7",
    channels: 16,
    params: "1,808",
    type: "Strided 3×3 conv + BN + ReLU",
    detail: "Reaches the 7 × 7 bottleneck resolution.",
    kind: "down",
  },
  {
    id: "bottleneck",
    stage: "Bottleneck",
    resolution: "7 × 7",
    channels: 16,
    params: "8,208",
    type: "Residual block · FiLM",
    detail:
      "The most expensive block. At 7 × 7 the receptive field covers the whole image, which the five-convolution baseline cannot do.",
    kind: "bottleneck",
  },
  {
    id: "up1",
    stage: "Upsample 1",
    resolution: "14 × 14",
    channels: 12,
    params: "1,788",
    type: "Transposed 3×3 conv + BN + ReLU",
    detail:
      "Transposed convolution doubles the grid. TFLite Micro only has a reference kernel for this operator; ESP-NN does not accelerate it.",
    kind: "up",
  },
  {
    id: "concat1",
    stage: "Skip concat 1",
    resolution: "14 × 14",
    channels: 24,
    params: "0",
    type: "Concatenate",
    detail: "Concatenates the upsampled 12-channel map with the 12-channel encoder-2 skip.",
    kind: "concat",
  },
  {
    id: "dec1",
    stage: "Decoder 1",
    resolution: "14 × 14",
    channels: 12,
    params: "7,204",
    type: "Residual block · FiLM",
    detail: "Projects the 24-channel concatenation back to 12 channels and refines it.",
    kind: "decoder",
  },
  {
    id: "up2",
    stage: "Upsample 2",
    resolution: "28 × 28",
    channels: 8,
    params: "904",
    type: "Transposed 3×3 conv + BN + ReLU",
    detail: "Returns to the original 28 × 28 resolution.",
    kind: "up",
  },
  {
    id: "concat2",
    stage: "Skip concat 2",
    resolution: "28 × 28",
    channels: 16,
    params: "0",
    type: "Concatenate",
    detail: "Concatenates the 8-channel upsampled map with the 8-channel encoder-1 skip.",
    kind: "concat",
  },
  {
    id: "dec2",
    stage: "Decoder 2",
    resolution: "28 × 28",
    channels: 8,
    params: "4,568",
    type: "Residual block · FiLM",
    detail: "Final residual block at full resolution.",
    kind: "decoder",
  },
  {
    id: "output",
    stage: "Output conv",
    resolution: "28 × 28",
    channels: 1,
    params: "73",
    type: "3×3 conv, linear",
    detail: "Predicts the velocity field v. One channel, no activation.",
    kind: "output",
  },
];

export const architectureComparison = [
  {
    label: "Parameters",
    cnn: "3,277",
    unet: "36,393",
    note: "U-Net total includes 336 non-trainable batch-norm statistics.",
  },
  {
    label: "Receptive field",
    cnn: "11 × 11",
    unet: "Full 28 × 28",
    note: "Five 3×3 convolutions cover 39% of the image; the 7 × 7 bottleneck sees all of it.",
  },
  {
    label: "Conditioning",
    cnn: "Input concatenation",
    unet: "Input concatenation + FiLM",
    note: "FiLM modulates every residual block with a 64-dimensional vector.",
  },
  {
    label: "Down / upsampling",
    cnn: "None",
    unet: "2× down, 2× up",
    note: "28 → 14 → 7 → 14 → 28.",
  },
  {
    label: "Skip connections",
    cnn: "None",
    unet: "2 concatenations",
    note: "14 × 14 × 24 and 28 × 28 × 16.",
  },
  {
    label: "Diffusion config",
    cnn: "100 steps · ε (default)",
    unet: "1,000 steps · v",
    note: "The 1,000-step ε and v CNN configs exist separately; they are not the U-Net.",
  },
  {
    label: "FLOAT32 export",
    cnn: "Not audited in these reports",
    unet: "190.7 KB",
    note: "The legacy firmware embeds a 8,536-byte INT8 model instead.",
  },
];

export const lineageNote =
  "Tiny U-Net v1 is not the last architecture in the repository. After the arena failure, v2 Compact-16 (16,117 params, 69.1 KB) needed ~125 KB and also failed. The v2.1 experiments then reduced the model further: configurations A (5,209 params) and B (6,709) allocated a 70 KB arena, and configuration C (8,011) allocated 100 KB. Those runs validated allocation and Python-side generation, not on-device generation, and they are separate from the v1 results on this page.";

/* -------------------------------------------------------------------------
   Experiments
   ------------------------------------------------------------------------- */

export interface Experiment {
  index: string;
  phase: string;
  title: string;
  meta: string;
  body: string;
  status: string;
  tone: "neutral" | "done" | "warn" | "fail";
}

export const experiments: Experiment[] = [
  {
    index: "01",
    phase: "Legacy · default.yaml",
    title: "Conditional CNN",
    meta: "3,277 params · 100 timesteps · ε-prediction",
    body:
      "Five 3 × 3 convolutions at 28 × 28 with no downsampling: 8 → 8 → 12 → 8 → 1 channels. The firmware embeds its INT8 export as an 8,536-byte array in a 70 KB tensor arena.",
    status: "Baseline",
    tone: "neutral",
  },
  {
    index: "02",
    phase: "Legacy · 1000_step.yaml",
    title: "Same CNN, 1,000 steps",
    meta: "3,277 params · 1,000 timesteps · ε-prediction",
    body:
      "The identical five-convolution body re-run against a longer schedule. It is a schedule experiment, not a new architecture.",
    status: "Explored",
    tone: "neutral",
  },
  {
    index: "03",
    phase: "Legacy · 1000_step_v.yaml",
    title: "Same CNN, 1,000 steps, v",
    meta: "3,277 params · 1,000 timesteps · v-prediction",
    body:
      "Switches the regression target from noise to velocity while keeping the same convolutional stack. The v-prediction path is the one carried into the U-Net.",
    status: "Explored",
    tone: "neutral",
  },
  {
    index: "04",
    phase: "Tiny U-Net v1",
    title: "Conditional residual U-Net",
    meta: "36,393 params · 1,000 timesteps · v-prediction",
    body:
      "Five FiLM-conditioned residual blocks, two downsampling stages and two skip concatenations. Training config: 50 epochs, batch 64, Adam at 1e-3 with cosine decay. The reports record the export and parity checks but no v1 validation-loss curve.",
    status: "Trained",
    tone: "done",
  },
  {
    index: "05",
    phase: "Phase 7B",
    title: "INT8 quantisation audit",
    meta: "111,760 bytes · 3,600 calibration samples",
    body:
      "Size drops to 57% of FLOAT32, but the converted graph still contains QUANTIZE and DEQUANTIZE operators. DDIM output error reaches 2.0 on a [-1, 1] range; generated digits are noise.",
    status: "Fail",
    tone: "fail",
  },
  {
    index: "06",
    phase: "Phase 8.4",
    title: "FP16 and mixed precision",
    meta: "143,872 bytes · 85 dequantise ops",
    body:
      "All three conversion variants came out bit-identical. Flash shrinks by 26%, but weights are expanded back to FP32 at runtime, so the arena requirement rises from ~390 KB to ~480 KB and generation degrades.",
    status: "Not viable",
    tone: "fail",
  },
  {
    index: "07",
    phase: "Phase 8.2",
    title: "FLOAT32 test harness",
    meta: "Firmware 652,896 bytes · static RAM 25,332 bytes",
    body:
      "An isolated firmware build registered all 19 operator kernels and set a compile-time arena of 262,144 bytes. This phase produced a build, not a hardware result.",
    status: "Built",
    tone: "warn",
  },
  {
    index: "08",
    phase: "Phase 8.3",
    title: "Hardware validation",
    meta: "Free heap 327,460 bytes · largest block 110,580 bytes",
    body:
      "The model loaded and passed its SHA256 check. A 110,592-byte arena failed to allocate; a 102,400-byte fallback allocated but left only 87,200 bytes usable. AllocateTensors() needed 101,184 and failed. Inference never started.",
    status: "Blocked",
    tone: "fail",
  },
];

/* -------------------------------------------------------------------------
   Quantisation
   ------------------------------------------------------------------------- */

export interface QuantVariant {
  id: "float32" | "int8" | "fp16";
  label: string;
  status: string;
  tone: "neutral" | "fail";
  bytes: number;
  size: string;
  ratio: string;
  ops: string;
  parity: string;
  ddim: string;
  arena: string;
  verdict: string;
  body: string;
  bullets: string[];
}

export const quantVariants: QuantVariant[] = [
  {
    id: "float32",
    label: "FLOAT32",
    status: "Reference",
    tone: "neutral",
    bytes: 195264,
    size: "190.7 KB",
    ratio: "100% of baseline",
    ops: "126 ops · 18 unique kernels",
    parity: "Keras vs TFLite: 2.04 × 10⁻⁶ max error",
    ddim: "Python 32-step DDIM: 8.05 × 10⁻⁶ max error",
    arena: "~390 KB tensor arena (estimated)",
    verdict: "The model that was actually validated numerically.",
    body:
      "The original export keeps FP32 input and output. Four XNNPACK DELEGATE operators are serialised in the FlatBuffer; TFLite Micro ignores them because no delegate is registered.",
    bullets: [
      "195,264 bytes, SHA256 10aef889…c829",
      "19 operator kernels needed on firmware",
      "Fits flash comfortably; does not fit the WROOM-32 arena",
    ],
  },
  {
    id: "int8",
    label: "INT8",
    status: "Failed",
    tone: "fail",
    bytes: 111760,
    size: "109.1 KB",
    ratio: "57% of FLOAT32",
    ops: "126 ops · 20 unique kernels",
    parity: "Random-input cosine similarity 0.72 · MSE 2.03",
    ddim: "DDIM 32-step max error 2.00 on [-1, 1]",
    arena: "~139 KB recommended arena (estimate)",
    verdict: "Not a working optimisation.",
    body:
      "3,600 calibration samples covered forward-noised images and DDIM trajectories. The converter still emitted QUANTIZE and DEQUANTIZE operators, so the graph was not fully quantised. TRANSPOSE_CONV, SIN and COS have no INT8 kernels in TFLite Micro.",
    bullets: [
      "Generated digits become unrecognisable noise",
      "FP32 cosine similarity falls to 0.27 at t = 0",
      "Size reduction is real; numerical behaviour is not preserved",
    ],
  },
  {
    id: "fp16",
    label: "FP16",
    status: "Not viable",
    tone: "fail",
    bytes: 143872,
    size: "140.5 KB",
    ratio: "74% of FLOAT32",
    ops: "85 FP16 weight tensors · 85 DEQUANTIZE ops",
    parity: "DDIM 32-step max error 0.047",
    ddim: "Visibly blurred, class-confused samples",
    arena: "~480 KB — worse than FLOAT32",
    verdict: "Smaller in flash, larger in RAM.",
    body:
      "Weights are stored as FP16 and expanded to FP32 at runtime because TFLite Micro has no FP16 kernels for this operator set. Inputs, outputs and activations stay FP32. FP16 weights, FP16 full and mixed precision all produced the same file.",
    bullets: [
      "26% flash reduction, negated by weight expansion",
      "Arena rises from ~390 KB to ~480 KB",
      "Generation error is below INT8, but still breaks conditioning",
    ],
  },
];

/* -------------------------------------------------------------------------
   Hardware
   ------------------------------------------------------------------------- */

export interface ArenaAttempt {
  attempt: string;
  size: string;
  method: string;
  result: string;
  outcome: "fail" | "pass";
}

export const arenaAttempts: ArenaAttempt[] = [
  {
    attempt: "1",
    size: "256 KB",
    method: "new",
    result: "Heap fragmentation",
    outcome: "fail",
  },
  {
    attempt: "2",
    size: "256 KB",
    method: "heap_caps_malloc · 8BIT",
    result: "Largest block 108 KB",
    outcome: "fail",
  },
  {
    attempt: "3",
    size: "200 KB",
    method: "heap_caps_malloc · 8BIT",
    result: "Largest block 108 KB",
    outcome: "fail",
  },
  {
    attempt: "4",
    size: "128 KB",
    method: "heap_caps_malloc · 8BIT",
    result: "Largest block 108 KB",
    outcome: "fail",
  },
  {
    attempt: "5",
    size: "108 KB",
    method: "heap_caps_malloc · 32BIT + 8BIT",
    result: "Largest block 108 KB",
    outcome: "fail",
  },
  {
    attempt: "6",
    size: "100 KB",
    method: "heap_caps_malloc · 8BIT",
    result: "Allocated, then AllocateTensors() failed",
    outcome: "pass",
  },
];

export const hardwarePipeline = [
  {
    index: "01",
    label: "Host export",
    detail: "Keras → TFLite FLOAT32",
    meta: "195,264 B",
    state: "done" as const,
  },
  {
    index: "02",
    label: "Firmware image",
    detail: "Model embedded as a C array",
    meta: "652,896 B flash",
    state: "done" as const,
  },
  {
    index: "03",
    label: "Boot",
    detail: "Free heap and largest block reported",
    meta: "110,580 B max",
    state: "done" as const,
  },
  {
    index: "04",
    label: "Model load",
    detail: "FlatBuffer parsed and hashed",
    meta: "SHA256 OK",
    state: "done" as const,
  },
  {
    index: "05",
    label: "Operator registry",
    detail: "19 kernels registered",
    meta: "19 / 19",
    state: "done" as const,
  },
  {
    index: "06",
    label: "Arena",
    detail: "110,592 B requested, then 102,400 B",
    meta: "87,200 usable",
    state: "warn" as const,
  },
  {
    index: "07",
    label: "AllocateTensors()",
    detail: "Needs 101,184 B in one block",
    meta: "−13,984 B",
    state: "fail" as const,
  },
  {
    index: "08",
    label: "DDIM loop",
    detail: "8 / 16 / 32 network passes",
    meta: "Never reached",
    state: "blocked" as const,
  },
  {
    index: "09",
    label: "OLED",
    detail: "56 × 56 digit view",
    meta: "Never reached",
    state: "blocked" as const,
  },
];

export const serialLog = [
  "=== TinyDiffusion FLOAT32 ESP32 Test Harness ===",
  "Free heap: 327460 bytes (319.79 KB)",
  "Largest free block: 110580 bytes (107.99 KB)",
  "Free PSRAM: 0 bytes",
  "Initializing model...",
  "=== TinyDiffusion FLOAT32 Model Runner ===",
  "Model size: 195264 bytes",
  "All 19 operators registered successfully",
  "ERROR: Failed to allocate tensor arena (110592 bytes) with 32BIT",
  "ERROR: Failed to allocate tensor arena (110592 bytes) with 8BIT",
  "WARNING: Using smaller tensor arena: 102400 bytes (100.0 KB)",
  "Failed to resize buffer. Requested: 101184, available 87200, missing: 13984",
  "ERROR: Failed to allocate tensors",
  "FATAL: Model initialization failed!",
];

export const oledStrings = {
  startup: [
    "TinyDiffusion",
    "ESP32 + MNIST",
    "Conditional Diffusion",
    "DDIM 8/16/32 steps",
  ],
  digitLayout: [
    "56 × 56 pixel view",
    "Digit: n",
    "Time: n ms | Steps: n",
    "Free Heap: n KB",
  ],
};

/* -------------------------------------------------------------------------
   Limitations
   ------------------------------------------------------------------------- */

export const limitations = [
  {
    number: "01",
    title: "The tensor arena never allocated",
    body:
      "This is the central result, not a footnote. After 25,332 bytes of static firmware RAM, the heap reported 327,460 free bytes but only 110,580 contiguous. The model needs 101,184 bytes inside the arena after TFLM overhead; a 102,400-byte allocation left 87,200 usable. The failure happened before a single denoising step ran.",
  },
  {
    number: "02",
    title: "INT8 did not survive the sampler",
    body:
      "The INT8 file is 109.1 KB, which looks like progress until the output is compared. Cosine similarity on random inputs is 0.72 and the 32-step DDIM maximum error is 2.0 on a [-1, 1] range. The generated digits have no class structure. Presenting this as an optimisation would invert the result.",
  },
  {
    number: "03",
    title: "FP16 trades flash for RAM",
    body:
      "The 140.5 KB model is 26% smaller in flash, but TFLite Micro expands every FP16 weight back to FP32 through 85 DEQUANTIZE operators. The tensor arena grows from an estimated 390 KB to about 480 KB. It is directionally wrong for a board whose constraint is contiguous RAM.",
  },
  {
    number: "04",
    title: "No PSRAM, and no PSRAM board was tested",
    body:
      "The WROOM-32 has no PSRAM. The reports recommend an ESP32-WROVER or ESP32-S3 as the next target, but that is a proposal. No WROVER or S3 run appears in the repository, so this page does not claim the model ran on either.",
  },
  {
    number: "05",
    title: "The visuals are computed, not recorded",
    body:
      "The repository contains no saved denoising grids and no photographs of the board or OLED. Every progression on this page is generated from the real β schedule with a fixed glyph; every device view is redrawn from the firmware's draw calls. They are labelled as such rather than passed off as captures.",
  },
  {
    number: "06",
    title: "v2.1 allocation is not v1 inference",
    body:
      "Later v2.1 configurations did allocate tensors on the same board — 70 KB for A and B, 100 KB for C — with Python-side parity. That validates a smaller architecture's memory footprint. It does not retroactively make v1 run, and it is not an on-device DDIM result.",
  },
];

export const notClaimed = [
  "Successful ESP32 inference for Tiny U-Net v1.",
  "A recorded latency, frame rate or power figure for v1 on hardware.",
  "That INT8 or FP16 shipped as working optimisations.",
  "That the OLED ever displayed a v1 sample.",
  "That Tiny U-Net v1 ran on an ESP32-WROVER or ESP32-S3.",
  "Any classifier accuracy or FID-style quality score for the diffusion model.",
];

export const futureDirections = [
  "Retrain below 20K parameters with additive skips, no FiLM and bilinear upsampling — the v2.1 direction.",
  "Validate a v2.1 checkpoint's full DDIM trajectory on the board, not just AllocateTensors().",
  "Replace transposed convolution so the decoder uses an INT8-friendly operator.",
  "Try hybrid precision with a float fallback limited to SIN, COS and TRANSPOSE_CONV.",
  "Move to a PSRAM-equipped board if the 36K architecture is retained.",
];

export const furtherReading = [
  {
    label: "Phase 8.3 · hardware report",
    detail: "Arena failure, serial log and memory map",
    file: "PHASE8_3_ESP32_FLOAT32_HARDWARE_REPORT.md",
  },
  {
    label: "Phase 7B + 8 · quantisation",
    detail: "INT8 calibration, operator matrix and DDIM parity",
    file: "PHASE7B_8_CONSOLIDATED_REPORT.md",
  },
  {
    label: "Phase 8.4 · FP16 audit",
    detail: "Why smaller weights need a larger arena",
    file: "PHASE8_4_FP16_MIXED_PRECISION_FEASIBILITY.md",
  },
  {
    label: "Tiny U-Net v1 · architecture",
    detail: "Layer table, FiLM conditioning and parameter count",
    file: "docs/tiny_unet_v1_architecture.md",
  },
];
