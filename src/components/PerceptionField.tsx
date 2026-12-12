import { useEffect, useRef } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";

/* --------------------------------------------------------------------------
   Living Perception Field
   A volumetric point cloud that is continuously observed: layered depth,
   slow folds, travelling surface waves, a LiDAR-like sweep, sparse contour
   fragments and a damped cursor response. Everything is drawn on one canvas;
   no DOM nodes are created per point and nothing feeds back into layout.
   -------------------------------------------------------------------------- */

type PerceptionFieldProps = {
  /** Kept for call-site compatibility with the previous Orb component. */
  state?: string;
  variant?: string;
  size?: number;
  speed?: number;
  density?: number;
  dotSize?: number;
  tilt?: number;
  label?: string;
  className?: string;
};

const TAU = Math.PI * 2;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const BUCKETS = 28;
const EVENT_COUNT = 3;
const SCAN_PERIOD = 9.5;
const STATIC_TIME = 6.2;
const TRAIL_COUNT = 10;
const TRAIL_SAMPLES = 12;
const TRAIL_STEP = 0.085;
const TAU_F = Math.fround(TAU);

const POINT_COLORS = [
  "rgb(126, 164, 219)", // icy blue
  "rgb(104, 142, 196)", // receding blue
  "rgb(166, 200, 240)", // lit ice
  "rgb(94, 143, 255)", // electric blue
  "rgb(198, 232, 255)", // rare pale cyan
] as const;

const SCAN_COLOR = "rgb(174, 216, 255)";
const CURSOR_COLOR = "rgb(126, 181, 255)";

const LIGHT_X = -0.42;
const LIGHT_Y = 0.73;
const LIGHT_Z = 0.54;

const CLUSTER_DIRS: ReadonlyArray<readonly [number, number, number, number]> = [
  // x, y, z, angular width
  [-0.58, 0.44, 0.68, 0.3],
  [0.64, -0.2, 0.74, 0.34],
  [-0.18, -0.64, 0.74, 0.27],
  [0.36, 0.68, -0.64, 0.32],
  [-0.72, 0.18, -0.67, 0.29],
];

const EVENTS = [
  { dir: CLUSTER_DIRS[0], period: 17, duration: 5.6, phase: 15.05 },
  { dir: CLUSTER_DIRS[1], period: 21, duration: 7, phase: 0.75 },
  { dir: CLUSTER_DIRS[2], period: 14.5, duration: 4.8, phase: 6.7 },
] as const;

type Field = {
  count: number;
  nx: Float32Array;
  ny: Float32Array;
  nz: Float32Array;
  tx: Float32Array;
  ty: Float32Array;
  tz: Float32Array;
  radius: Float32Array;
  baseSize: Float32Array;
  baseAlpha: Float32Array;
  ridge: Float32Array;
  phase: Float32Array;
  waveA: Float32Array;
  waveB: Float32Array;
  palette: Uint8Array;
  eventWeight: Float32Array;
  clusterBoost: Float32Array;
  scanOffset: Float32Array;
  pairA: Uint32Array;
  pairB: Uint32Array;
  pairPhase: Float32Array;
  trailIndices: Uint32Array;

  // Per-frame projection buffers, allocated once.
  sx: Float32Array;
  sy: Float32Array;
  sz: Float32Array;
  sr: Float32Array;
  sa: Float32Array;
  scan: Float32Array;
  cursor: Float32Array;
  bucket: Uint8Array;
  order: Uint32Array;
  bucketCounts: Uint32Array;
  bucketStart: Uint32Array;
  bucketFill: Uint32Array;
};

type ContourLevel = { segments: Float32Array };

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normalize3(x: number, y: number, z: number): [number, number, number] {
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
}

function ridgeAt(lat: number, lon: number): number {
  const a = (lat - 0.36 * Math.sin(2 * lon + 0.8)) / 0.17;
  const b = (lat + 0.6 - 0.2 * Math.cos(3 * lon + 0.4)) / 0.14;
  return Math.max(Math.exp(-a * a), 0.72 * Math.exp(-b * b));
}

function densityAt(x: number, y: number, z: number, lon: number, lat: number): number {
  let value =
    0.56 +
    0.2 * Math.sin(3.1 * x + 2.3 * y - 1.7 * z) +
    0.13 * Math.cos(4.3 * y + 2.1 * z - 1.4 * x) +
    0.07 * Math.sin(5 * lon + 2 * lat) +
    0.3 * ridgeAt(lat, lon);

  for (const [cx, cy, cz, width] of CLUSTER_DIRS) {
    const dot = clamp(x * cx + y * cy + z * cz, -1, 1);
    const angle = Math.acos(dot);
    const q = angle / width;
    value += 0.4 * Math.exp(-q * q);
  }

  return clamp(value, 0.28, 1.95);
}

function clusterWeights(x: number, y: number, z: number): number[] {
  return CLUSTER_DIRS.map(([cx, cy, cz, width]) => {
    const dot = clamp(x * cx + y * cy + z * cz, -1, 1);
    const q = Math.acos(dot) / width;
    return Math.exp(-q * q);
  });
}

function eventWeights(x: number, y: number, z: number): number[] {
  return EVENTS.map(({ dir: [cx, cy, cz, width] }) => {
    const dot = clamp(x * cx + y * cy + z * cz, -1, 1);
    const angle = Math.acos(dot);
    const q = angle / (width * 1.2);
    return Math.exp(-q * q);
  });
}

function targetPointCount(size: number, density: number): number {
  const base =
    size >= 380 ? 3900 : size >= 300 ? 3200 : size >= 235 ? 2600 : 2100;

  let quality = 1;
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) {
    quality *= 0.82;
  }
  const deviceMemory = (navigator as Navigator & { deviceMemory?: number })
    .deviceMemory;
  if (deviceMemory && deviceMemory <= 4) {
    quality *= 0.9;
  }

  return Math.max(1600, Math.round(base * quality * density));
}

function createField(targetCount: number): Field {
  const candidates = Math.ceil(targetCount * 2.6);
  const rng = mulberry32(0x5eed1dea);

  const accepted: Array<{
    x: number;
    y: number;
    z: number;
    lon: number;
    lat: number;
    density: number;
    ridge: number;
    clusters: number[];
    events: number[];
  }> = [];

  for (let i = 0; i < candidates; i++) {
    const y = 1 - (2 * (i + 0.5)) / candidates;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const lon = i * GOLDEN_ANGLE + rng() * 0.09;
    const x = ring * Math.cos(lon);
    const z = ring * Math.sin(lon);
    const lat = Math.asin(clamp(y, -1, 1));
    const density = densityAt(x, y, z, lon, lat);

    // Rejection sampling proportional to the density field. This keeps the
    // distribution irregular without ever losing the circular silhouette.
    if (rng() > density / 1.95) continue;

    accepted.push({
      x,
      y,
      z,
      lon,
      lat,
      density,
      ridge: ridgeAt(lat, lon),
      clusters: clusterWeights(x, y, z),
      events: eventWeights(x, y, z),
    });
  }

  const count = accepted.length;
  const nx = new Float32Array(count);
  const ny = new Float32Array(count);
  const nz = new Float32Array(count);
  const tx = new Float32Array(count);
  const ty = new Float32Array(count);
  const tz = new Float32Array(count);
  const radius = new Float32Array(count);
  const baseSize = new Float32Array(count);
  const baseAlpha = new Float32Array(count);
  const ridge = new Float32Array(count);
  const phase = new Float32Array(count);
  const waveA = new Float32Array(count);
  const waveB = new Float32Array(count);
  const palette = new Uint8Array(count);
  const eventWeight = new Float32Array(count * EVENT_COUNT);
  const clusterBoost = new Float32Array(count);
  const scanOffset = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const point = accepted[i];
    const { x, y, z, lon, lat, clusters, events } = point;
    ridge[i] = point.ridge;

    // A small fraction sits inside the shell. These points read as volume
    // rather than a hard surface and give the cloud real depth.
    const shellRoll = rng();
    let shell: number;
    let interior = 1;
    if (shellRoll < 0.155) {
      shell = 0.7 + 0.24 * rng();
      interior = 0.52;
    } else if (shellRoll < 0.972) {
      shell = 0.986 + 0.026 * (rng() - 0.5) * 2;
    } else {
      shell = 1.018 + 0.022 * rng();
      interior = 0.78;
    }

    nx[i] = x;
    ny[i] = y;
    nz[i] = z;
    radius[i] = shell;

    // A stable tangent, used for the small local circulation during a
    // reorganisation event.
    let [tanX, tanY, tanZ] = normalize3(
      y * 0.25 - z,
      z * 0.2 - x * 0.3,
      x - y * 0.15,
    );
    if (Math.abs(x) > 0.96) {
      [tanX, tanY, tanZ] = normalize3(-z, x * 0.4, y);
    }
    tx[i] = tanX;
    ty[i] = tanY;
    tz[i] = tanZ;

    phase[i] = rng() * TAU_F;
    waveA[i] = lat * 4.2 + lon * 2 + phase[i] * 0.25;
    waveB[i] = lat * 6 - lon * 3 + phase[i] * 0.17;

    const cluster = Math.min(1, clusters.reduce((a, b) => a + b, 0));
    clusterBoost[i] = cluster;

    for (let e = 0; e < EVENT_COUNT; e++) {
      eventWeight[i * EVENT_COUNT + e] = events[e];
    }

    scanOffset[i] = (rng() - 0.5) * 0.075;

    const sizeRoll = 0.6 + 1.15 * Math.pow(rng(), 1.25);
    baseSize[i] =
      sizeRoll *
      (interior < 1 ? 0.88 : 1) *
      (1 + 0.16 * cluster + 0.12 * point.ridge);
    baseAlpha[i] =
      (0.4 + 0.42 * rng()) *
      (0.9 + 0.18 * cluster + 0.12 * point.ridge) *
      (interior < 1 ? 0.66 : 1);

    const colorRoll = rng();
    let color = 0;
    if (colorRoll < 0.038) color = 4;
    else if (colorRoll < 0.21) color = 3;
    else if (colorRoll < 0.55) color = 0;
    else if (colorRoll < 0.8) color = 1;
    else color = 2;
    if (cluster > 0.32 && rng() < 0.26) color = 3;
    palette[i] = color;
  }

  // Sparse spatial relationships: pair seed points with a close neighbour.
  // These are only drawn while the scan is nearby, never as a permanent web.
  const pairA: number[] = [];
  const pairB: number[] = [];
  const pairPhase: number[] = [];
  const seedCount = Math.min(150, Math.floor(count / 20));

  for (let s = 0; s < seedCount; s++) {
    const i = (s * 97 + 31) % count;
    let best = -1;
    let bestDot = 0.962;
    for (let j = 0; j < count; j++) {
      if (j === i) continue;
      const dot =
        nx[i] * nx[j] + ny[i] * ny[j] + nz[i] * nz[j];
      if (dot > bestDot) {
        bestDot = dot;
        best = j;
      }
    }
    if (best >= 0) {
      pairA.push(i);
      pairB.push(best);
      pairPhase.push(rng() * TAU_F);
    }
  }

  const trailIndices = new Uint32Array(TRAIL_COUNT);
  for (let t = 0; t < TRAIL_COUNT; t++) {
    trailIndices[t] = Math.floor(((t + 0.35) / TRAIL_COUNT) * count) % count;
  }

  return {
    count,
    nx,
    ny,
    nz,
    tx,
    ty,
    tz,
    radius,
    baseSize,
    baseAlpha,
    ridge,
    phase,
    waveA,
    waveB,
    palette,
    eventWeight,
    clusterBoost,
    scanOffset,
    pairA: Uint32Array.from(pairA),
    pairB: Uint32Array.from(pairB),
    pairPhase: Float32Array.from(pairPhase),
    trailIndices,
    sx: new Float32Array(count),
    sy: new Float32Array(count),
    sz: new Float32Array(count),
    sr: new Float32Array(count),
    sa: new Float32Array(count),
    scan: new Float32Array(count),
    cursor: new Float32Array(count),
    bucket: new Uint8Array(count),
    order: new Uint32Array(count),
    bucketCounts: new Uint32Array(BUCKETS),
    bucketStart: new Uint32Array(BUCKETS),
    bucketFill: new Uint32Array(BUCKETS),
  };
}

/* --------------------------------------------------------------------------
   Contours
   Two level sets of a smooth spherical scalar field, extracted once with
   marching squares. At draw time only front-facing fragments near the scan
   plane are shown, so they behave like surface contours revealed by LiDAR.
   -------------------------------------------------------------------------- */

function contourField(lat: number, lon: number): number {
  return (
    Math.sin(3 * lon + 2.2 * lat) * Math.cos(2.4 * lat) +
    0.45 * Math.sin(4 * lon - 1.6 * lat) +
    0.3 * Math.cos(5 * lat + 0.8)
  );
}

function buildContours(): ContourLevel[] {
  const latPoints = 44;
  const lonPoints = 89;
  const latMin = -Math.PI / 2 + 0.045;
  const latMax = Math.PI / 2 - 0.045;
  const levels = [-0.36, 0.44];
  const output: number[][] = levels.map(() => []);

  const values = new Float32Array(latPoints * lonPoints);
  for (let i = 0; i < latPoints; i++) {
    const lat = latMin + ((latMax - latMin) * i) / (latPoints - 1);
    for (let j = 0; j < lonPoints; j++) {
      const lon = (TAU_F * j) / (lonPoints - 1);
      values[i * lonPoints + j] = contourField(lat, lon);
    }
  }

  const pushPoint = (target: number[], lat: number, lon: number) => {
    const cosLat = Math.cos(lat);
    target.push(cosLat * Math.cos(lon));
    target.push(Math.sin(lat));
    target.push(cosLat * Math.sin(lon));
  };

  for (let i = 0; i < latPoints - 1; i++) {
    const lat0 = latMin + ((latMax - latMin) * i) / (latPoints - 1);
    const lat1 = latMin + ((latMax - latMin) * (i + 1)) / (latPoints - 1);

    for (let j = 0; j < lonPoints - 1; j++) {
      const lon0 = (TAU_F * j) / (lonPoints - 1);
      const lon1 = (TAU_F * (j + 1)) / (lonPoints - 1);
      const v0 = values[i * lonPoints + j];
      const v1 = values[i * lonPoints + j + 1];
      const v2 = values[(i + 1) * lonPoints + j + 1];
      const v3 = values[(i + 1) * lonPoints + j];

      for (let l = 0; l < levels.length; l++) {
        const level = levels[l];
        const crossings: Array<[number, number]> = [];

        const addEdge = (
          va: number,
          aLat: number,
          aLon: number,
          vb: number,
          bLat: number,
          bLon: number,
        ) => {
          if ((va > level) === (vb > level)) return;
          const t = (level - va) / (vb - va);
          crossings.push([aLat + (bLat - aLat) * t, aLon + (bLon - aLon) * t]);
        };

        addEdge(v0, lat0, lon0, v1, lat0, lon1);
        addEdge(v1, lat0, lon1, v2, lat1, lon1);
        addEdge(v2, lat1, lon1, v3, lat1, lon0);
        addEdge(v3, lat1, lon0, v0, lat0, lon0);

        if (crossings.length === 2) {
          pushPoint(output[l], crossings[0][0], crossings[0][1]);
          pushPoint(output[l], crossings[1][0], crossings[1][1]);
        } else if (crossings.length === 4) {
          pushPoint(output[l], crossings[0][0], crossings[0][1]);
          pushPoint(output[l], crossings[1][0], crossings[1][1]);
          pushPoint(output[l], crossings[2][0], crossings[2][1]);
          pushPoint(output[l], crossings[3][0], crossings[3][1]);
        }
      }
    }
  }

  return output.map((segments) => ({
    segments: Float32Array.from(segments),
  }));
}

const CONTOURS = buildContours();

/* --------------------------------------------------------------------------
   Component
   -------------------------------------------------------------------------- */

export function PerceptionField({
  size = 420,
  speed = 0.9,
  density = 1,
  dotSize = 1,
  tilt = 20,
  label,
  className,
}: PerceptionFieldProps) {
  const reducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Do not request a low-latency (desynchronized) context. On some Android
    // GPUs Chrome composites that path without the canvas alpha, which turns
    // the whole orb square black. The hint only benefits latency-sensitive
    // input drawing; this field is rAF-driven, so the normal compositing path
    // is both correct and sufficient.
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const still =
      reducedMotion ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;

    let width = 1;
    let height = 1;
    let dpr = 1;
    let radiusPx = 1;
    let field: Field | null = null;

    let cssSize = 0;
    let disposed = false;
    let running = false;
    let visible = true;
    let raf = 0;
    let lastTimestamp = 0;
    let clock = 0;

    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let pointerStrength = 0;
    let pointerActive = false;

    let trailX = new Float32Array(TRAIL_COUNT * TRAIL_SAMPLES);
    let trailY = new Float32Array(TRAIL_COUNT * TRAIL_SAMPLES);
    let trailHead = 0;
    let trailTimer = 0;
    let trailReady = false;

    const eventEnv = new Float32Array(EVENT_COUNT);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextSize = Math.max(1, Math.min(rect.width, rect.height || rect.width));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const bufferSize = Math.max(1, Math.round(nextSize * nextDpr));

      if (
        canvas.width !== bufferSize ||
        canvas.height !== bufferSize ||
        Math.abs(nextSize - cssSize) > 0.25
      ) {
        canvas.width = bufferSize;
        canvas.height = bufferSize;

        width = nextSize;
        height = nextSize;
        dpr = nextDpr;
        cssSize = nextSize;
        radiusPx = Math.min(width, height) * 0.415;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        trailX = new Float32Array(TRAIL_COUNT * TRAIL_SAMPLES);
        trailY = new Float32Array(TRAIL_COUNT * TRAIL_SAMPLES);
        trailHead = 0;
        trailTimer = 0;
        trailReady = false;
      }

      const desiredCount = targetPointCount(cssSize, density);
      if (
        !field ||
        Math.abs(field.count - desiredCount) / desiredCount > 0.18
      ) {
        field = createField(desiredCount);
        trailReady = false;
        trailHead = 0;
        trailTimer = 0;
      }

      if (still) {
        drawScene(STATIC_TIME, 0, true);
      }
    };

    const drawScene = (time: number, dt: number, staticFrame: boolean) => {
      const g = field;
      if (!g) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const R = radiusPx;

      // Damped pointer response. On touch devices and reduced motion this
      // stays exactly at rest.
      const damp = staticFrame ? 0 : 1 - Math.exp(-dt * 3.1);
      pointerX += (pointerTargetX - pointerX) * damp;
      pointerY += (pointerTargetY - pointerY) * damp;
      pointerStrength +=
        ((pointerActive ? 1 : 0) - pointerStrength) * damp;

      const yaw =
        0.72 +
        time * 0.085 * speed +
        pointerX * 0.1 +
        Math.sin(time * 0.11) * 0.05;
      const pitch =
        (tilt * Math.PI) / 180 +
        Math.sin(time * 0.07 + 1.1) * 0.045 +
        pointerY * 0.065;

      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosP = Math.cos(pitch);
      const sinP = Math.sin(pitch);

      // Local reorganisation envelopes.
      for (let e = 0; e < EVENT_COUNT; e++) {
        const event = EVENTS[e];
        const u = (time + event.phase) % event.period;
        eventEnv[e] =
          u < event.duration
            ? Math.pow(Math.sin((Math.PI * u) / event.duration), 2)
            : 0;
      }

      // The sweep crosses the structure, fades out at the far side, and
      // returns from the near side while invisible. There is no hard reset.
      const scanU =
        (((time % SCAN_PERIOD) + SCAN_PERIOD) % SCAN_PERIOD) / SCAN_PERIOD;
      const scanS = -1.25 + 2.5 * (scanU * scanU * (3 - 2 * scanU));
      const scanEnv =
        smoothstep(0.035, 0.13, scanU) *
        (1 - smoothstep(0.85, 0.975, scanU));

      let scanNx = 0.84 + 0.04 * Math.sin(time * 0.09);
      let scanNy = 0.16 + 0.05 * Math.sin(time * 0.07 + 1.7);
      let scanNz = 0.52;
      {
        const length = Math.hypot(scanNx, scanNy, scanNz) || 1;
        scanNx /= length;
        scanNy /= length;
        scanNz /= length;
      }

      let cursorDirX = 0;
      let cursorDirY = 0;
      let cursorDirZ = 0;
      if (pointerStrength > 0.01) {
        const length =
          Math.hypot(pointerX * 0.84, -pointerY * 0.84, 0.72) || 1;
        cursorDirX = (pointerX * 0.84) / length;
        cursorDirY = (-pointerY * 0.84) / length;
        cursorDirZ = 0.72 / length;
      }

      const sizeScale =
        (0.62 + 0.48 * Math.min(width, 410) / 410) * dotSize;

      g.bucketCounts.fill(0);

      for (let i = 0; i < g.count; i++) {
        const weight =
          g.eventWeight[i * EVENT_COUNT] * eventEnv[0] +
          g.eventWeight[i * EVENT_COUNT + 1] * eventEnv[1] +
          g.eventWeight[i * EVENT_COUNT + 2] * eventEnv[2];

        const wave1 = Math.sin(g.waveA[i] + time * 0.42);
        const wave2 = Math.cos(g.waveB[i] - time * 0.31);
        const micro = Math.sin(time * 0.9 + g.phase[i]);
        const flow = weight * 0.016 * Math.sin(time * 0.55 + g.phase[i] * 0.5);

        const r =
          g.radius[i] *
          (1 +
            0.014 * wave1 +
            0.01 * wave2 +
            0.045 * weight +
            0.003 * micro);

        const ax = g.nx[i] * r + g.tx[i] * flow;
        const ay = g.ny[i] * r + g.ty[i] * flow;
        const az = g.nz[i] * r + g.tz[i] * flow;

        const x1 = ax * cosY + az * sinY;
        const z1 = -ax * sinY + az * cosY;
        const y2 = ay * cosP - z1 * sinP;
        const z2 = ay * sinP + z1 * cosP;

        const perspective = 1 + z2 * 0.055;
        const screenX = cx + x1 * R * perspective;
        const screenY = cy - y2 * R * perspective;
        const invR = 1 / (r || 1);

        const depth = clamp((z2 + 1) * 0.5, 0, 1);
        const depthFade = 0.2 + 0.8 * depth;
        const lit = Math.max(
          0,
          (x1 * LIGHT_X + y2 * LIGHT_Y + z2 * LIGHT_Z) * invR,
        );

        let scanWeight = 0;
        if (scanEnv > 0.005) {
          const delta =
            (x1 * scanNx + y2 * scanNy + z2 * scanNz) * invR -
            (scanS + g.scanOffset[i]);
          const broad = Math.exp(-((delta / 0.16) ** 2));
          const core = Math.exp(-((delta / 0.07) ** 2));
          scanWeight = broad * scanEnv * (0.7 + 0.34 * core);
          scanWeight *= 0.94 + 0.22 * g.clusterBoost[i] + 0.12 * g.ridge[i];
          scanWeight *= 0.55 + 0.45 * depth;
          if (scanWeight > 0.9) scanWeight = 0.9;
        }

        let cursorWeight = 0;
        if (pointerStrength > 0.01) {
          const dot =
            (x1 * cursorDirX + y2 * cursorDirY + z2 * cursorDirZ) * invR;
          const t = (dot - 0.845) / 0.155;
          if (t > 0) {
            const tt = t > 1 ? 1 : t;
            cursorWeight =
              tt * tt * (3 - 2 * tt) * pointerStrength;
          }
        }

        let alpha =
          g.baseAlpha[i] *
          depthFade *
          (0.93 + 0.07 * Math.sin(time * 0.65 + g.phase[i] * 1.7));
        alpha *= 1 + 0.24 * lit;
        alpha +=
          (1 - alpha) *
          (scanWeight * 0.4 + cursorWeight * 0.26 + weight * 0.16);
        if (alpha > 0.9) alpha = 0.9;

        let pointRadius =
          g.baseSize[i] *
          sizeScale *
          (0.55 + 0.85 * depth) *
          (1 + 0.4 * scanWeight + 0.28 * cursorWeight + 0.2 * weight) *
          perspective;
        if (pointRadius < 0.38) pointRadius = 0.38;
        if (pointRadius > 2.5) pointRadius = 2.5;

        g.sx[i] = screenX;
        g.sy[i] = screenY;
        g.sz[i] = z2;
        g.sr[i] = pointRadius;
        g.sa[i] = alpha;
        g.scan[i] = scanWeight;
        g.cursor[i] = cursorWeight;

        const bucket = clamp(
          Math.floor(((z2 + 1.1) / 2.2) * BUCKETS),
          0,
          BUCKETS - 1,
        );
        g.bucket[i] = bucket;
        g.bucketCounts[bucket]++;
      }

      // Counting sort by depth, back to front. No allocations per frame.
      let accumulated = 0;
      for (let b = 0; b < BUCKETS; b++) {
        g.bucketStart[b] = accumulated;
        g.bucketFill[b] = accumulated;
        accumulated += g.bucketCounts[b];
      }
      for (let i = 0; i < g.count; i++) {
        const b = g.bucket[i];
        g.order[g.bucketFill[b]++] = i;
      }

      // Trail history, sampled a few times per second rather than every frame.
      if (!staticFrame) {
        if (!trailReady) {
          for (let t = 0; t < TRAIL_COUNT; t++) {
            const index = g.trailIndices[t];
            for (let s = 0; s < TRAIL_SAMPLES; s++) {
              trailX[t * TRAIL_SAMPLES + s] = g.sx[index];
              trailY[t * TRAIL_SAMPLES + s] = g.sy[index];
            }
          }
          trailReady = true;
          trailHead = 0;
          trailTimer = 0;
        } else {
          trailTimer += dt;
          if (trailTimer >= TRAIL_STEP) {
            trailTimer %= TRAIL_STEP;
            trailHead = (trailHead + 1) % TRAIL_SAMPLES;
            for (let t = 0; t < TRAIL_COUNT; t++) {
              const index = g.trailIndices[t];
              trailX[t * TRAIL_SAMPLES + trailHead] = g.sx[index];
              trailY[t * TRAIL_SAMPLES + trailHead] = g.sy[index];
            }
          }
        }
      }

      // 1. The point cloud itself, back to front.
      ctx.globalCompositeOperation = "source-over";
      let lastPalette = -1;

      for (let o = 0; o < g.count; o++) {
        const i = g.order[o];
        const pointRadius = g.sr[i];

        if (g.palette[i] !== lastPalette) {
          lastPalette = g.palette[i];
          ctx.fillStyle = POINT_COLORS[lastPalette];
        }
        ctx.globalAlpha = g.sa[i];

        if (pointRadius < 0.62) {
          ctx.fillRect(
            g.sx[i] - pointRadius,
            g.sy[i] - pointRadius,
            pointRadius * 2,
            pointRadius * 2,
          );
        } else {
          ctx.beginPath();
          ctx.arc(g.sx[i], g.sy[i], pointRadius, 0, TAU_F);
          ctx.fill();
        }
      }

      // 2. Contour fragments. They are surface level sets revealed by the
      // observation plane, so they appear and disappear with the sweep.
      if (scanEnv > 0.01) {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = 0.68;

        for (let level = 0; level < CONTOURS.length; level++) {
          const segments = CONTOURS[level].segments;

          for (let band = 0; band < 2; band++) {
            const outer = band === 1;
            let hasPath = false;
            ctx.beginPath();

            for (let k = 0; k < segments.length; k += 6) {
              const x0 = segments[k];
              const y0 = segments[k + 1];
              const z0 = segments[k + 2];
              const xb = segments[k + 3];
              const yb = segments[k + 4];
              const zb = segments[k + 5];

              const ax = x0 * cosY + z0 * sinY;
              const az = -x0 * sinY + z0 * cosY;
              const ay = y0 * cosP - az * sinP;
              const az2 = y0 * sinP + az * cosP;

              const bx = xb * cosY + zb * sinY;
              const bz = -xb * sinY + zb * cosY;
              const by = yb * cosP - bz * sinP;
              const bz2 = yb * sinP + bz * cosP;

              if (az2 < 0.045 || bz2 < 0.045) continue;

              const mid =
                ((ax + bx) * scanNx +
                  (ay + by) * scanNy +
                  (az2 + bz2) * scanNz) *
                0.5;
              const distance = Math.abs(mid - scanS);

              if (outer ? distance > 0.34 : distance > 0.2) continue;

              hasPath = true;
              ctx.moveTo(
                cx + ax * R * (1 + az2 * 0.055),
                cy - ay * R * (1 + az2 * 0.055),
              );
              ctx.lineTo(
                cx + bx * R * (1 + bz2 * 0.055),
                cy - by * R * (1 + bz2 * 0.055),
              );
            }

            if (hasPath) {
              ctx.strokeStyle = `rgba(170, 214, 255, ${
                (outer ? 0.09 : 0.22) * scanEnv
              })`;
              ctx.stroke();
            }
          }
        }
      }

      // 3. Sparse relationship lines and short feature trajectories. Drawn
      // above the cloud, but only where the sweep or a local event is active.
      const maxConnections = width < 300 ? 6 : 12;
      let connections = 0;
      ctx.lineWidth = 0.65;
      ctx.strokeStyle = "rgba(158, 202, 250, 1)";

      for (let p = 0; p < g.pairA.length; p++) {
        if (connections >= maxConnections) break;
        const a = g.pairA[p];
        const b = g.pairB[p];
        if (g.sz[a] < 0.12 || g.sz[b] < 0.12) continue;

        const band = (g.scan[a] + g.scan[b]) * 0.5;
        const eventA =
          g.eventWeight[a * EVENT_COUNT] * eventEnv[0] +
          g.eventWeight[a * EVENT_COUNT + 1] * eventEnv[1] +
          g.eventWeight[a * EVENT_COUNT + 2] * eventEnv[2];
        const eventB =
          g.eventWeight[b * EVENT_COUNT] * eventEnv[0] +
          g.eventWeight[b * EVENT_COUNT + 1] * eventEnv[1] +
          g.eventWeight[b * EVENT_COUNT + 2] * eventEnv[2];
        const pulse =
          0.5 + 0.5 * Math.sin(time * 0.42 + g.pairPhase[p]);
        const activity =
          Math.max(band, (eventA + eventB) * 0.35) *
          (0.2 + 0.8 * smoothstep(0.08, 0.82, pulse));
        if (activity < 0.08) continue;

        const depthVisibility = clamp(
          (Math.min(g.sz[a], g.sz[b]) - 0.04) / 0.4,
          0,
          1,
        );
        if (depthVisibility <= 0) continue;

        ctx.globalAlpha = Math.min(0.3, activity * 0.34 * depthVisibility);
        ctx.beginPath();
        ctx.moveTo(g.sx[a], g.sy[a]);
        ctx.lineTo(g.sx[b], g.sy[b]);
        ctx.stroke();
        connections++;
      }

      if (!staticFrame && trailReady) {
        const maxTrails = width < 300 ? 4 : 7;
        let trails = 0;
        ctx.lineWidth = 0.6;
        ctx.strokeStyle = "rgba(180, 220, 255, 1)";

        for (let t = 0; t < TRAIL_COUNT; t++) {
          if (trails >= maxTrails) break;
          const index = g.trailIndices[t];
          const activity = Math.max(
            g.scan[index],
            g.eventWeight[index * EVENT_COUNT] * eventEnv[0] * 0.7,
            g.eventWeight[index * EVENT_COUNT + 1] * eventEnv[1] * 0.7,
          );
          if (activity < 0.16 || g.sz[index] < 0.12) continue;

          for (let chunk = 0; chunk < 3; chunk++) {
            const first = chunk * 4;
            const last = Math.min(TRAIL_SAMPLES - 1, first + 4);
            if (last - first < 1) continue;

            ctx.beginPath();
            for (let s = first; s <= last; s++) {
              const position =
                (trailHead - s + TRAIL_SAMPLES * 2) % TRAIL_SAMPLES;
              const px = trailX[t * TRAIL_SAMPLES + position];
              const py = trailY[t * TRAIL_SAMPLES + position];
              if (s === first) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.globalAlpha = (0.05 + chunk * 0.04) * activity;
            ctx.stroke();
          }

          ctx.globalAlpha = Math.min(0.3, activity * 0.24);
          ctx.fillStyle = SCAN_COLOR;
          ctx.beginPath();
          ctx.arc(g.sx[index], g.sy[index], g.sr[index] * 1.1, 0, TAU_F);
          ctx.fill();
          trails++;
        }
      }

      // 4. A restrained luminous pass for points caught by the sweep or the
      // cursor. Additive blending keeps the highlights from becoming bloom.
      ctx.globalCompositeOperation = "lighter";
      let lastHighlight = -1;

      for (let i = 0; i < g.count; i++) {
        const scanWeight = g.scan[i];
        const cursorWeight = g.cursor[i];
        const energy = Math.max(scanWeight, cursorWeight);
        if (energy < 0.08) continue;

        const highlight =
          energy * energy * (scanWeight >= cursorWeight ? 0.26 : 0.2);
        if (highlight < 0.012) continue;

        const isScan = scanWeight >= cursorWeight;
        const key = isScan ? 1 : 2;
        if (key !== lastHighlight) {
          lastHighlight = key;
          ctx.fillStyle = isScan ? SCAN_COLOR : CURSOR_COLOR;
        }

        const highlightRadius = g.sr[i] * (1 + 0.3 * energy);

        if (energy > 0.55) {
          ctx.globalAlpha = highlight * 0.12;
          ctx.beginPath();
          ctx.arc(
            g.sx[i],
            g.sy[i],
            highlightRadius * 1.9,
            0,
            TAU_F,
          );
          ctx.fill();
        }

        ctx.globalAlpha = Math.min(0.36, highlight);
        ctx.beginPath();
        ctx.arc(g.sx[i], g.sy[i], highlightRadius, 0, TAU_F);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    const frame = (now: number) => {
      if (!running || disposed) return;
      if (lastTimestamp === 0) lastTimestamp = now;
      const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
      lastTimestamp = now;
      clock += dt;
      drawScene(clock, dt, false);
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || disposed || still || !visible || document.hidden) return;
      running = true;
      lastTimestamp = 0;
      raf = requestAnimationFrame(frame);
    };

    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerTargetX = clamp(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -1.4,
        1.4,
      );
      pointerTargetY = clamp(
        ((event.clientY - rect.top) / rect.height) * 2 - 1,
        -1.4,
        1.4,
      );
      pointerActive = true;
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else start();
    };

    let resizeFrame = 0;
    const onResize = () => {
      if (resizeFrame) return;
      resizeFrame = window.requestAnimationFrame(() => {
        resizeFrame = 0;
        resize();
      });
    };

    resize();

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(canvas);
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibilityChange);

    if (finePointer && !still) {
      canvas.addEventListener("pointermove", onPointerMove, {
        passive: true,
      });
      canvas.addEventListener("pointerleave", onPointerLeave, {
        passive: true,
      });
    }

    let observer: IntersectionObserver | null = null;
    if (!still) {
      observer = new IntersectionObserver(
        (entries) => {
          visible = entries[entries.length - 1]?.isIntersecting ?? true;
          if (visible) start();
          else stop();
        },
        { rootMargin: "120px" },
      );
      observer.observe(canvas);
      start();
    } else {
      drawScene(STATIC_TIME, 0, true);
    }

    return () => {
      disposed = true;
      stop();
      if (resizeFrame) cancelAnimationFrame(resizeFrame);
      resizeObserver.disconnect();
      observer?.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [density, dotSize, reducedMotion, size, speed, tilt]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className={className}
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      aria-label={label}
    />
  );
}