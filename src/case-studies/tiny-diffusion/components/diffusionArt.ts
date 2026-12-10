/**
 * Deterministic diffusion illustrations.
 *
 * Nothing here is a model sample. Each frame is the forward marginal
 *
 *     x_t = sqrt(alphaBar_t) * x0 + sqrt(1 - alphaBar_t) * epsilon
 *
 * evaluated with the repository's linear beta schedule and a single fixed
 * epsilon, so the frames are correlated the way a real forward process is.
 * x0 is a system-font digit glyph, not an MNIST image.
 */

const TIMESTEPS = 1000;
const BETA_START = 1e-4;
const BETA_END = 0.02;
const GLYPH_SIZE = 28;

const ALPHA_BARS: Float64Array = (() => {
  const out = new Float64Array(TIMESTEPS);
  let cumulative = 1;
  for (let t = 0; t < TIMESTEPS; t += 1) {
    const beta = BETA_START + ((BETA_END - BETA_START) * t) / (TIMESTEPS - 1);
    cumulative *= 1 - beta;
    out[t] = cumulative;
  }
  return out;
})();

export function alphaBarAt(t: number): number {
  const index = Math.max(0, Math.min(TIMESTEPS - 1, Math.round(t)));
  return ALPHA_BARS[index];
}

export function formatAlpha(value: number): string {
  if (value >= 0.01) return value.toFixed(4);
  return value.toExponential(2).replace("e-", " × 10⁻");
}

/* ---------------------------------------------------------------------- */
/* Deterministic noise                                                     */
/* ---------------------------------------------------------------------- */

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussianField(seed: number, size: number): Float32Array {
  const random = mulberry32(seed);
  const out = new Float32Array(size * size);
  for (let i = 0; i < out.length; i += 2) {
    const u1 = Math.max(random(), 1e-9);
    const u2 = random();
    const radius = Math.sqrt(-2 * Math.log(u1));
    const angle = 2 * Math.PI * u2;
    out[i] = Math.cos(angle) * radius;
    if (i + 1 < out.length) out[i + 1] = Math.sin(angle) * radius;
  }
  return out;
}

const NOISE_CACHE = new Map<number, Float32Array>();

function noiseFor(digit: number): Float32Array {
  const cached = NOISE_CACHE.get(digit);
  if (cached) return cached;
  // Same epsilon for every digit so class changes are comparable.
  const field = gaussianField(0x5eed1234, GLYPH_SIZE);
  NOISE_CACHE.set(digit, field);
  return field;
}

/* ---------------------------------------------------------------------- */
/* Glyph raster                                                            */
/* ---------------------------------------------------------------------- */

const GLYPH_CACHE = new Map<number, Float32Array>();

function glyphFor(digit: number): Float32Array {
  const cached = GLYPH_CACHE.get(digit);
  if (cached) return cached;

  const supersample = 4;
  const large = GLYPH_SIZE * supersample;
  const source = document.createElement("canvas");
  source.width = large;
  source.height = large;
  const sourceContext = source.getContext("2d");

  const small = document.createElement("canvas");
  small.width = GLYPH_SIZE;
  small.height = GLYPH_SIZE;
  const smallContext = small.getContext("2d");
  const result = new Float32Array(GLYPH_SIZE * GLYPH_SIZE);

  if (!sourceContext || !smallContext) {
    result.fill(-1);
    GLYPH_CACHE.set(digit, result);
    return result;
  }

  sourceContext.fillStyle = "#000000";
  sourceContext.fillRect(0, 0, large, large);
  sourceContext.fillStyle = "#ffffff";
  sourceContext.textAlign = "center";
  sourceContext.textBaseline = "middle";
  sourceContext.font = `700 ${Math.round(large * 0.72)}px "Helvetica Neue", Arial, sans-serif`;
  sourceContext.fillText(String(digit), large / 2, large / 2 + large * 0.02);

  smallContext.fillStyle = "#000000";
  smallContext.fillRect(0, 0, GLYPH_SIZE, GLYPH_SIZE);
  smallContext.imageSmoothingEnabled = true;
  smallContext.drawImage(source, 0, 0, GLYPH_SIZE, GLYPH_SIZE);

  const pixels = smallContext.getImageData(0, 0, GLYPH_SIZE, GLYPH_SIZE).data;
  for (let i = 0; i < result.length; i += 1) {
    const luminance = pixels[i * 4] / 255;
    result[i] = luminance * 2 - 1;
  }

  GLYPH_CACHE.set(digit, result);
  return result;
}

/* ---------------------------------------------------------------------- */
/* Rendering                                                               */
/* ---------------------------------------------------------------------- */

export function drawMarginal(
  canvas: HTMLCanvasElement,
  digit: number,
  timestep: number,
): void {
  const context = canvas.getContext("2d");
  if (!context) return;

  const glyph = glyphFor(digit);
  const noise = noiseFor(digit);
  const alphaBar = alphaBarAt(timestep);
  const signal = Math.sqrt(alphaBar);
  const noiseScale = Math.sqrt(1 - alphaBar);

  const image = context.createImageData(GLYPH_SIZE, GLYPH_SIZE);

  for (let i = 0; i < glyph.length; i += 1) {
    const value = signal * glyph[i] + noiseScale * noise[i];
    const normalised = Math.max(0, Math.min(1, (value + 1) / 2));
    // Map to an icy-blue ramp so the illustration reads as an instrument,
    // not as a photograph of a model output.
    const shade = Math.pow(normalised, 1.05);
    image.data[i * 4] = Math.round(10 + 200 * shade);
    image.data[i * 4 + 1] = Math.round(16 + 214 * shade);
    image.data[i * 4 + 2] = Math.round(28 + 227 * shade);
    image.data[i * 4 + 3] = 255;
  }

  context.putImageData(image, 0, 0);
}

export const GLYPH_DIMENSIONS = GLYPH_SIZE;
