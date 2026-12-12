import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useReducedMotion } from "../../../hooks/useReducedMotion";

type MarkerKind = "image" | "skip" | "miss";

interface OrbitMarker {
  theta: number;
  kind: MarkerKind;
}

const START_THETA = -2.75;
const ORBIT_PERIOD = 52000;

const MARKERS: OrbitMarker[] = [
  { theta: -2.56, kind: "image" },
  { theta: -2.2, kind: "skip" },
  { theta: -1.84, kind: "skip" },
  { theta: -1.48, kind: "image" },
  { theta: -1.12, kind: "miss" },
  { theta: -0.76, kind: "image" },
  { theta: -0.4, kind: "skip" },
  { theta: -0.04, kind: "image" },
  { theta: 0.32, kind: "skip" },
  { theta: 0.68, kind: "miss" },
  { theta: 2.45, kind: "miss" },
  { theta: 2.82, kind: "skip" },
  { theta: 3.08, kind: "image" },
];

const TAU = Math.PI * 2;

function positiveModulo(value: number, modulus: number): number {
  return ((value % modulus) + modulus) % modulus;
}

interface Geometry {
  width: number;
  height: number;
  earthX: number;
  earthY: number;
  earthR: number;
  orbitX: number;
  orbitY: number;
  orbitRX: number;
  orbitRY: number;
}

function getGeometry(width: number, height: number): Geometry {
  const earthR = Math.max(width * 0.56, 176);
  return {
    width,
    height,
    earthX: width * 0.55,
    earthY: height * 1.16,
    earthR,
    orbitX: width * 0.53,
    orbitY: height * 0.54,
    orbitRX: width * 0.47,
    orbitRY: height * 0.34,
  };
}

function ellipsePoint(theta: number, geometry: Geometry): { x: number; y: number } {
  return {
    x: geometry.orbitX + geometry.orbitRX * Math.cos(theta),
    y: geometry.orbitY + geometry.orbitRY * Math.sin(theta),
  };
}

function isInsideEarth(x: number, y: number, geometry: Geometry): boolean {
  const dx = x - geometry.earthX;
  const dy = y - geometry.earthY;
  return Math.hypot(dx, dy) < geometry.earthR + 1;
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

interface Star {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  phase: number;
}

function makeStars(width: number, height: number): Star[] {
  const stars: Star[] = [];
  let seed = 913;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const count = Math.min(150, Math.round((width * height) / 4200));
  for (let i = 0; i < count; i += 1) {
    stars.push({
      x: random() * width,
      y: random() * height * 0.82,
      radius: random() < 0.86 ? 0.6 + random() * 0.7 : 1.1 + random() * 0.8,
      alpha: 0.18 + random() * 0.55,
      phase: random() * TAU,
    });
  }
  return stars;
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  geometry: Geometry,
): void {
  const { width, height } = geometry;

  ctx.clearRect(0, 0, width, height);

  const upperGlow = ctx.createRadialGradient(
    width * 0.72,
    height * 0.18,
    0,
    width * 0.72,
    height * 0.18,
    width * 0.62,
  );
  upperGlow.addColorStop(0, "rgba(58, 113, 186, 0.17)");
  upperGlow.addColorStop(0.5, "rgba(33, 68, 119, 0.07)");
  upperGlow.addColorStop(1, "rgba(5, 8, 15, 0)");
  ctx.fillStyle = upperGlow;
  ctx.fillRect(0, 0, width, height);

  const leftGlow = ctx.createRadialGradient(
    width * 0.08,
    height * 0.42,
    0,
    width * 0.08,
    height * 0.42,
    width * 0.52,
  );
  leftGlow.addColorStop(0, "rgba(36, 82, 126, 0.09)");
  leftGlow.addColorStop(1, "rgba(5, 8, 15, 0)");
  ctx.fillStyle = leftGlow;
  ctx.fillRect(0, 0, width, height);
}

function drawStars(
  ctx: CanvasRenderingContext2D,
  stars: Star[],
  time: number,
): void {
  for (const star of stars) {
    const shimmer = 0.82 + 0.18 * Math.sin(time * 0.0013 + star.phase);
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, TAU);
    ctx.fillStyle = `rgba(214, 228, 246, ${(star.alpha * shimmer).toFixed(3)})`;
    ctx.fill();
  }
}

function drawOrbit(
  ctx: CanvasRenderingContext2D,
  geometry: Geometry,
  progress: number,
): void {
  ctx.save();
  ctx.setLineDash([4, 8]);
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(132, 165, 208, 0.35)";
  ctx.beginPath();
  ctx.ellipse(
    geometry.orbitX,
    geometry.orbitY,
    geometry.orbitRX,
    geometry.orbitRY,
    0,
    0,
    TAU,
  );
  ctx.stroke();
  ctx.restore();

  const theta = START_THETA + progress * TAU;
  const trailStart = theta - 0.58;
  ctx.save();
  ctx.lineWidth = 1.7;
  ctx.strokeStyle = "rgba(106, 167, 255, 0.34)";
  ctx.beginPath();
  ctx.ellipse(
    geometry.orbitX,
    geometry.orbitY,
    geometry.orbitRX,
    geometry.orbitRY,
    0,
    trailStart,
    theta,
  );
  ctx.stroke();
  ctx.restore();
}

function drawEarth(
  ctx: CanvasRenderingContext2D,
  geometry: Geometry,
): void {
  const { earthX: cx, earthY: cy, earthR: r } = geometry;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.clip();

  const ocean = ctx.createRadialGradient(
    cx - r * 0.42,
    cy - r * 0.52,
    r * 0.04,
    cx,
    cy,
    r * 1.08,
  );
  ocean.addColorStop(0, "#1d5b87");
  ocean.addColorStop(0.36, "#16486e");
  ocean.addColorStop(0.72, "#0d2e4d");
  ocean.addColorStop(1, "#061627");
  ctx.fillStyle = ocean;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  const land = "#225846";
  const landLight = "#2b6752";

  const blob = (
    points: Array<[number, number]>,
    offsetX: number,
    offsetY: number,
    scale: number,
    rotation: number,
    fill: string,
  ) => {
    ctx.save();
    ctx.translate(cx + offsetX * r, cy + offsetY * r);
    ctx.rotate(rotation);
    ctx.scale(scale * r, scale * r);
    ctx.beginPath();
    const [first, ...rest] = points;
    ctx.moveTo(first[0], first[1]);
    for (let i = 0; i < rest.length; i += 1) {
      const [x, y] = rest[i];
      const [nextX, nextY] = rest[(i + 1) % rest.length];
      ctx.quadraticCurveTo(x, y, (x + nextX) / 2, (y + nextY) / 2);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 0.006;
    ctx.strokeStyle = "rgba(140, 196, 168, 0.2)";
    ctx.stroke();
    ctx.restore();
  };

  blob(
    [
      [-0.26, -0.16],
      [0.02, -0.32],
      [0.32, -0.19],
      [0.26, 0.1],
      [0.08, 0.34],
      [-0.16, 0.2],
      [-0.32, 0.02],
    ],
    -0.2,
    -0.58,
    0.43,
    -0.32,
    land,
  );
  blob(
    [
      [-0.2, -0.24],
      [0.16, -0.28],
      [0.28, 0.02],
      [0.1, 0.3],
      [-0.14, 0.22],
      [-0.28, -0.02],
    ],
    0.35,
    -0.46,
    0.36,
    0.48,
    landLight,
  );
  blob(
    [
      [-0.22, -0.14],
      [0.06, -0.26],
      [0.3, -0.04],
      [0.18, 0.24],
      [-0.08, 0.3],
      [-0.26, 0.08],
    ],
    -0.48,
    -0.4,
    0.27,
    0.2,
    "#1e4f40",
  );
  blob(
    [
      [-0.18, -0.18],
      [0.12, -0.24],
      [0.24, 0.02],
      [0.06, 0.24],
      [-0.16, 0.14],
    ],
    0.06,
    -0.24,
    0.22,
    0.9,
    "#2a624f",
  );

  ctx.strokeStyle = "rgba(155, 202, 218, 0.075)";
  ctx.lineWidth = 0.7;
  for (let i = -4; i <= 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 0.96, r * Math.abs(i) * 0.12, 0, 0, TAU);
    ctx.stroke();
  }
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * Math.abs(i) * 0.16, r * 0.96, 0, 0, TAU);
    ctx.stroke();
  }

  ctx.save();
  ctx.globalAlpha = 0.1;
  ctx.strokeStyle = "rgba(214, 234, 248, 0.9)";
  ctx.lineWidth = r * 0.035;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.82, Math.PI * 1.05, Math.PI * 1.42);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.63, Math.PI * 1.2, Math.PI * 1.65);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.9, Math.PI * 1.45, Math.PI * 1.8);
  ctx.stroke();
  ctx.restore();

  const shade = ctx.createRadialGradient(
    cx + r * 0.45,
    cy + r * 0.4,
    r * 0.15,
    cx + r * 0.25,
    cy + r * 0.2,
    r * 1.12,
  );
  shade.addColorStop(0, "rgba(2, 8, 16, 0.45)");
  shade.addColorStop(0.42, "rgba(2, 8, 16, 0.12)");
  shade.addColorStop(1, "rgba(2, 8, 16, 0)");
  ctx.fillStyle = shade;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  ctx.restore();

  ctx.save();
  const atmosphere = ctx.createRadialGradient(
    cx,
    cy,
    r * 0.96,
    cx,
    cy,
    r * 1.16,
  );
  atmosphere.addColorStop(0, "rgba(103, 173, 240, 0)");
  atmosphere.addColorStop(0.55, "rgba(103, 173, 240, 0.16)");
  atmosphere.addColorStop(0.82, "rgba(80, 145, 216, 0.07)");
  atmosphere.addColorStop(1, "rgba(80, 145, 216, 0)");
  ctx.fillStyle = atmosphere;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.16, 0, TAU);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(144, 198, 246, 0.4)";
  ctx.stroke();
  ctx.restore();
}

function drawMarker(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  kind: MarkerKind,
  decided: boolean,
  recent: number | null,
  theta: number,
): void {
  const tickLength = 5;
  const tx = x + Math.cos(theta) * tickLength;
  const ty = y + Math.sin(theta) * tickLength;

  if (!decided) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tx, ty);
    ctx.strokeStyle = "rgba(145, 184, 242, 0.18)";
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 2.1, 0, TAU);
    ctx.strokeStyle = "rgba(145, 184, 242, 0.38)";
    ctx.lineWidth = 0.9;
    ctx.stroke();
    return;
  }

  if (kind === "skip") {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tx, ty);
    ctx.strokeStyle = "rgba(140, 154, 176, 0.24)";
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 1.7, 0, TAU);
    ctx.fillStyle = "rgba(138, 151, 173, 0.62)";
    ctx.fill();
    return;
  }

  if (kind === "image") {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 9);
    glow.addColorStop(0, "rgba(103, 199, 173, 0.38)");
    glow.addColorStop(1, "rgba(103, 199, 173, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, TAU);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, 2.7, 0, TAU);
    ctx.fillStyle = "#67c7ad";
    ctx.fill();
    ctx.lineWidth = 0.7;
    ctx.strokeStyle = "rgba(8, 46, 39, 0.9)";
    ctx.stroke();

    if (recent !== null) {
      const phase = recent / 2200;
      ctx.beginPath();
      ctx.arc(x, y, 4 + phase * 15, 0, TAU);
      ctx.strokeStyle = `rgba(103, 199, 173, ${(0.42 * (1 - phase)).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tx, ty);
    ctx.strokeStyle = "rgba(217, 123, 115, 0.4)";
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 4.3, 0, TAU);
    ctx.strokeStyle = "rgba(217, 123, 115, 0.78)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 1.5, 0, TAU);
    ctx.fillStyle = "rgba(217, 123, 115, 0.9)";
    ctx.fill();
  }

  // A faint orbital tick remains visible under every decided marker.
  ctx.beginPath();
  ctx.moveTo(x + Math.cos(theta) * 2.8, y + Math.sin(theta) * 2.8);
  ctx.lineTo(tx, ty);
  ctx.strokeStyle = "rgba(145, 184, 242, 0.12)";
  ctx.lineWidth = 0.6;
  ctx.stroke();
}

function drawMarkers(
  ctx: CanvasRenderingContext2D,
  geometry: Geometry,
  progress: number,
): void {
  for (const marker of MARKERS) {
    const point = ellipsePoint(marker.theta, geometry);
    if (
      point.x < -20 ||
      point.x > geometry.width + 20 ||
      point.y < -20 ||
      point.y > geometry.height + 20 ||
      isInsideEarth(point.x, point.y, geometry)
    ) {
      continue;
    }

    const markerProgress = positiveModulo(
      (marker.theta - START_THETA) / TAU,
      1,
    );
    const decided = progress >= markerProgress;
    const isUpcoming =
      !decided && markerProgress - progress < 0.12;
    if (!decided && !isUpcoming) continue;

    const recent =
      decided && (progress - markerProgress) * ORBIT_PERIOD < 2200
        ? (progress - markerProgress) * ORBIT_PERIOD
        : null;
    drawMarker(
      ctx,
      point.x,
      point.y,
      marker.kind,
      decided,
      recent,
      marker.theta,
    );
  }
}

function drawSatellite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  scale: number,
): void {
  ctx.save();
  ctx.translate(x, y);

  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 38 * scale);
  glow.addColorStop(0, "rgba(106, 167, 255, 0.2)");
  glow.addColorStop(1, "rgba(106, 167, 255, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 38 * scale, 0, TAU);
  ctx.fill();

  ctx.rotate(angle);
  ctx.scale(scale, scale);

  ctx.fillStyle = "rgba(16, 73, 67, 0.95)";
  ctx.strokeStyle = "rgba(8, 36, 33, 0.95)";
  ctx.lineWidth = 0.7;

  roundedRect(ctx, -25, -4.6, 15, 9.2, 1.2);
  ctx.fill();
  ctx.stroke();
  roundedRect(ctx, 10, -4.6, 15, 9.2, 1.2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "rgba(78, 153, 139, 0.72)";
  ctx.lineWidth = 0.55;
  for (const offset of [-25, 10]) {
    for (let i = 1; i < 3; i += 1) {
      const gx = offset + (15 / 3) * i;
      ctx.beginPath();
      ctx.moveTo(gx, -4.3);
      ctx.lineTo(gx, 4.3);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(offset, -0.4);
    ctx.lineTo(offset + 15, -0.4);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(171, 190, 212, 0.7)";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.lineTo(-7.5, 0);
  ctx.moveTo(7.5, 0);
  ctx.lineTo(10, 0);
  ctx.stroke();

  roundedRect(ctx, -7, -5.2, 14, 10.4, 1.7);
  ctx.fillStyle = "#dfe8f3";
  ctx.fill();
  ctx.strokeStyle = "rgba(20, 34, 49, 0.92)";
  ctx.lineWidth = 0.8;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0.5, 0.5, 2.4, 0, TAU);
  ctx.fillStyle = "#17324d";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-0.4, -0.4, 0.72, 0, TAU);
  ctx.fillStyle = "rgba(175, 213, 245, 0.9)";
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, -5.2);
  ctx.lineTo(0, -11.5);
  ctx.strokeStyle = "#c7d2df";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -12.8, 1.5, 0, TAU);
  ctx.fillStyle = "#e0b56b";
  ctx.fill();
  ctx.strokeStyle = "rgba(92, 52, 18, 0.8)";
  ctx.lineWidth = 0.45;
  ctx.stroke();

  ctx.restore();
}

function drawNadirBeam(
  ctx: CanvasRenderingContext2D,
  geometry: Geometry,
  satelliteX: number,
  satelliteY: number,
): void {
  const dx = geometry.earthX - satelliteX;
  const dy = geometry.earthY - satelliteY;
  const distance = Math.hypot(dx, dy);
  if (distance <= geometry.earthR + 8) return;

  const groundX = geometry.earthX - (dx / distance) * geometry.earthR;
  const groundY = geometry.earthY - (dy / distance) * geometry.earthR;

  const beam = ctx.createLinearGradient(
    satelliteX,
    satelliteY,
    groundX,
    groundY,
  );
  beam.addColorStop(0, "rgba(103, 199, 173, 0)");
  beam.addColorStop(0.6, "rgba(103, 199, 173, 0.06)");
  beam.addColorStop(1, "rgba(103, 199, 173, 0.22)");

  ctx.save();
  ctx.setLineDash([2, 6]);
  ctx.strokeStyle = beam;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(satelliteX, satelliteY);
  ctx.lineTo(groundX, groundY);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(groundX, groundY);
  ctx.rotate(Math.atan2(groundY - geometry.earthY, groundX - geometry.earthX));
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 2.4, 0, 0, TAU);
  ctx.strokeStyle = "rgba(103, 199, 173, 0.38)";
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.fillStyle = "rgba(103, 199, 173, 0.08)";
  ctx.fill();
  ctx.restore();
}

function drawScene(
  ctx: CanvasRenderingContext2D,
  geometry: Geometry,
  stars: Star[],
  progress: number,
  time: number,
): void {
  drawBackground(ctx, geometry);
  drawStars(ctx, stars, time);
  drawOrbit(ctx, geometry, progress);

  const theta = START_THETA + progress * TAU;
  const satellite = ellipsePoint(theta, geometry);
  const tangentX = -geometry.orbitRX * Math.sin(theta);
  const tangentY = geometry.orbitRY * Math.cos(theta);
  const tangentAngle = Math.atan2(tangentY, tangentX);
  const satelliteVisible = !isInsideEarth(
    satellite.x,
    satellite.y,
    geometry,
  );

  drawEarth(ctx, geometry);
  drawMarkers(ctx, geometry, progress);

  if (satelliteVisible) {
    drawNadirBeam(ctx, geometry, satellite.x, satellite.y);
    const scale = Math.max(0.78, Math.min(1.18, geometry.width / 620));
    drawSatellite(ctx, satellite.x, satellite.y, tangentAngle, scale);
  }
}

export function OrbitalHero() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressBarRef = useRef<HTMLSpanElement | null>(null);
  const progressTextRef = useRef<HTMLSpanElement | null>(null);
  const progressRef = useRef(0.21);
  const prefersReduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (prefersReduced) setPaused(true);
  }, [prefersReduced]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const updateSize = () => {
      const rect = parent.getBoundingClientRect();
      setSize({
        width: Math.max(1, Math.round(rect.width)),
        height: Math.max(1, Math.round(rect.height)),
      });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(parent);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || size.width < 2 || size.height < 2) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(size.width * dpr);
    canvas.height = Math.round(size.height * dpr);
    canvas.style.width = `${size.width}px`;
    canvas.style.height = `${size.height}px`;

    const context = canvas.getContext("2d");
    if (!context) return;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    const geometry = getGeometry(size.width, size.height);
    const stars = makeStars(size.width, size.height);

    let frame = 0;
    let animationStart = 0;

    const paint = (progress: number, time: number) => {
      drawScene(context, geometry, stars, progress, time);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }
      if (progressTextRef.current) {
        progressTextRef.current.textContent = `${Math.round(progress * 100)}%`;
      }
    };

    if (paused) {
      paint(progressRef.current, 12000);
      setReady(true);
      return;
    }

    const tick = (now: number) => {
      if (!animationStart) animationStart = now - progressRef.current * ORBIT_PERIOD;
      const progress = positiveModulo((now - animationStart) / ORBIT_PERIOD, 1);
      progressRef.current = progress;
      paint(progress, now);
      frame = window.requestAnimationFrame(tick);
    };

    setReady(true);
    frame = window.requestAnimationFrame(tick);

    return () => window.cancelAnimationFrame(frame);
  }, [paused, size.height, size.width]);

  return (
    <figure className={`arg-orbit ${ready ? "is-ready" : ""}`}>
      <div className="arg-orbit-stage">
        <canvas ref={canvasRef} aria-hidden="true" />
        <span className="arg-orbit-corner" aria-hidden="true">
          Simulated pass
        </span>
      </div>

      <figcaption className="arg-orbit-caption">
        <div className="arg-orbit-caption-head">
          <span className="arg-orbit-figure-label">
            Figure 01 · orbital decision pass
          </span>
          <button
            type="button"
            className="arg-orbit-toggle"
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? "Play orbital illustration" : "Pause orbital illustration"}
            aria-pressed={paused}
          >
            {paused ? (
              <Play size={12} strokeWidth={2} aria-hidden="true" />
            ) : (
              <Pause size={12} strokeWidth={2} aria-hidden="true" />
            )}
            <span>{paused ? "Play" : "Pause"}</span>
          </button>
        </div>

        <div className="arg-orbit-progress" aria-hidden="true">
          <span ref={progressBarRef} className="arg-orbit-progress-fill" />
        </div>

        <div className="arg-orbit-meta">
          <div className="arg-orbit-legend" aria-label="Marker legend">
            <span className="arg-legend-item">
              <span className="arg-legend-dot arg-legend-dot--image" />
              imaged
            </span>
            <span className="arg-legend-item">
              <span className="arg-legend-dot arg-legend-dot--skip" />
              routine skip
            </span>
            <span className="arg-legend-item">
              <span className="arg-legend-dot arg-legend-dot--miss" />
              high-value missed
            </span>
          </div>
          <span className="arg-orbit-progress-text">
            pass <span ref={progressTextRef}>21%</span>
          </span>
        </div>

        <p className="arg-orbit-note">
          A browser-side representation of the project&rsquo;s simulated
          environment — not live satellite telemetry. Marker states follow an
          illustrative decision history.
        </p>
      </figcaption>
    </figure>
  );
}
