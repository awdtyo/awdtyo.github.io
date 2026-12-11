import { useEffect, useRef, useState, useCallback } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";

interface Point {
  x: number;
  y: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: "core" | "glow" | "particle";
}

const TRAJECTORY_DURATION = 10000;
const ANOMALY_START_RATIO = 0.35;
const ANOMALY_DETECTION_RATIO = 0.55;
const ANOMALY_END_RATIO = 0.75;
const HOLD_DURATION = 2000;
const RESET_DURATION = 1500;

/* Paths are normalized to the canvas (0–1) and mapped to the live drawing
   surface on every resize. Recomposed for featured presentation: the rocket
   now occupies a much larger portion of the frame, with the Earth horizon
   curving along the bottom third and the ascent arc filling the upper space. */
const PREDICTED_PATH: Point[] = [
  { x: 0.12, y: 0.78 },
  { x: 0.28, y: 0.58 },
  { x: 0.48, y: 0.25 },
  { x: 0.65, y: 0.12 },
  { x: 0.80, y: 0.06 },
  { x: 0.92, y: 0.05 },
  { x: 0.98, y: 0.12 },
];

const ANOMALY_PATH: Point[] = [
  { x: 0.12, y: 0.78 },
  { x: 0.28, y: 0.58 },
  { x: 0.48, y: 0.25 },
  { x: 0.65, y: 0.12 },
  { x: 0.75, y: 0.20 },
  { x: 0.83, y: 0.38 },
  { x: 0.90, y: 0.58 },
  { x: 0.95, y: 0.72 },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpPoint(a: Point, b: Point, t: number): Point {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

function cubicBezier(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const u = 1 - t;
  const uu = u * u;
  const uuu = uu * u;
  const tt = t * t;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
  };
}

function getPathPoints(path: Point[], segments: number): Point[] {
  const points: Point[] = [];
  for (let i = 0; i < path.length - 3; i += 3) {
    const p0 = path[i];
    const p1 = path[i + 1];
    const p2 = path[i + 2];
    const p3 = path[i + 3];
    for (let s = i === 0 ? 0 : 1; s <= segments; s++) {
      const t = s / segments;
      points.push(cubicBezier(p0, p1, p2, p3, t));
    }
  }
  return points;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function RocketTrajectoryCanvas({ isFeatured }: { isFeatured?: boolean }) {
  const prefersReduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);
  const startTimeRef = useRef<number | undefined>(undefined);
  const lastFrameTimeRef = useRef<number>(0);
  const [isVisible, setIsVisible] = useState(true);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const predictedCurvePoints = useRef<Point[]>([]);
  const anomalyCurvePoints = useRef<Point[]>([]);
  const predictedLengths = useRef<number[]>([]);
  const anomalyLengths = useRef<number[]>([]);
  const sizeRef = useRef({ width: 1, height: 1 });

  const initCurves = useCallback((width: number, height: number) => {
    const toCanvas = (point: Point): Point => ({
      x: point.x * width,
      y: point.y * height,
    });

    predictedCurvePoints.current = getPathPoints(PREDICTED_PATH, 80).map(toCanvas);
    anomalyCurvePoints.current = getPathPoints(ANOMALY_PATH, 80).map(toCanvas);

    const computeLengths = (pts: Point[]) => {
      const lengths: number[] = [0];
      for (let i = 1; i < pts.length; i++) {
        const dx = pts[i].x - pts[i - 1].x;
        const dy = pts[i].y - pts[i - 1].y;
        lengths.push(lengths[i - 1] + Math.hypot(dx, dy));
      }
      return lengths;
    };

    predictedLengths.current = computeLengths(predictedCurvePoints.current);
    anomalyLengths.current = computeLengths(anomalyCurvePoints.current);
  }, []);

  const getPointAtProgress = (
    curvePoints: Point[],
    lengths: number[],
    progress: number
  ): { point: Point; angle: number } => {
    const totalLength = lengths[lengths.length - 1];
    const targetLength = totalLength * progress;
    let index = lengths.findIndex((l) => l >= targetLength);
    if (index === -1) index = lengths.length - 1;
    if (index === 0) index = 1;
    const segmentProgress = (targetLength - lengths[index - 1]) / (lengths[index] - lengths[index - 1]);
    const point = lerpPoint(curvePoints[index - 1], curvePoints[index], segmentProgress);

    const tangentIdx = Math.min(index, curvePoints.length - 2);
    const tangent = {
      x: curvePoints[tangentIdx + 1].x - curvePoints[tangentIdx].x,
      y: curvePoints[tangentIdx + 1].y - curvePoints[tangentIdx].y,
    };
    const angle = Math.atan2(tangent.y, tangent.x);

    return { point, angle };
  };

  const drawEarth = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const earthRadius = height * 1.8;
    const earthCenterY = height + earthRadius * 0.35;
    const earthCenterX = width * 0.5;

    const gradient = ctx.createRadialGradient(
      earthCenterX,
      earthCenterY,
      earthRadius * 0.3,
      earthCenterX,
      earthCenterY,
      earthRadius
    );
    gradient.addColorStop(0, "#1A3A5E");
    gradient.addColorStop(0.4, "#0E2A4A");
    gradient.addColorStop(0.7, "#081A30");
    gradient.addColorStop(1, "#051020");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(earthCenterX, earthCenterY, earthRadius, 0, Math.PI * 2);
    ctx.fill();

    const surfaceDetailGradient = ctx.createLinearGradient(0, earthCenterY - earthRadius, 0, earthCenterY + earthRadius);
    surfaceDetailGradient.addColorStop(0, "transparent");
    surfaceDetailGradient.addColorStop(0.6, "rgba(45, 122, 78, 0.15)");
    surfaceDetailGradient.addColorStop(0.8, "rgba(139, 107, 58, 0.12)");
    surfaceDetailGradient.addColorStop(1, "transparent");

    ctx.fillStyle = surfaceDetailGradient;
    ctx.beginPath();
    ctx.arc(earthCenterX, earthCenterY, earthRadius * 0.98, 0, Math.PI * 2);
    ctx.fill();

    const atmGradient = ctx.createRadialGradient(
      earthCenterX,
      earthCenterY,
      earthRadius,
      earthCenterX,
      earthCenterY,
      earthRadius * 1.08
    );
    atmGradient.addColorStop(0, "rgba(145, 184, 242, 0)");
    atmGradient.addColorStop(0.3, "rgba(145, 184, 242, 0.08)");
    atmGradient.addColorStop(0.6, "rgba(145, 184, 242, 0.18)");
    atmGradient.addColorStop(1, "rgba(145, 184, 242, 0)");

    ctx.fillStyle = atmGradient;
    ctx.beginPath();
    ctx.arc(earthCenterX, earthCenterY, earthRadius * 1.08, 0, Math.PI * 2);
    ctx.fill();

    const rimGradient = ctx.createLinearGradient(0, earthCenterY - earthRadius, 0, earthCenterY - earthRadius * 0.9);
    rimGradient.addColorStop(0, "rgba(145, 184, 242, 0)");
    rimGradient.addColorStop(0.5, "rgba(145, 184, 242, 0.35)");
    rimGradient.addColorStop(1, "rgba(145, 184, 242, 0)");

    ctx.strokeStyle = rimGradient;
    ctx.lineWidth = Math.max(1.5, width * 0.002);
    ctx.beginPath();
    ctx.arc(earthCenterX, earthCenterY, earthRadius, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();

    const starCount = Math.floor(width * height / 12000);
    for (let i = 0; i < starCount; i++) {
      const x = Math.random() * width;
      const y = Math.random() * (earthCenterY - earthRadius * 1.1);
      const size = Math.random() * 1.2 + 0.3;
      const opacity = Math.random() * 0.5 + 0.2;
      ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const drawTrajectory = (
    ctx: CanvasRenderingContext2D,
    curvePoints: Point[],
    _lengths: number[],
    progress: number,
    color: string,
    lineWidth: number,
    isDashed: boolean = false,
    dashPattern: [number, number] = [4, 3],
    opacity: number = 1,
    glow: boolean = false
  ) => {
    const totalPoints = Math.floor(curvePoints.length * progress);
    if (totalPoints < 2) return;

    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (isDashed) {
      ctx.setLineDash(dashPattern);
    }

    if (glow) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 6;
    }

    ctx.beginPath();
    ctx.moveTo(curvePoints[0].x, curvePoints[0].y);
    for (let i = 1; i < totalPoints; i++) {
      ctx.lineTo(curvePoints[i].x, curvePoints[i].y);
    }
    ctx.stroke();
    ctx.restore();
  };

  const drawRocket = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    angle: number,
    scale: number,
    anomalyPhase: number
  ) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    const rocketScale = scale * 1.35;
    const bodyColor = anomalyPhase > 0 ? "#E84D4D" : "#91B8F2";
    const bodyGlow = anomalyPhase > 0 ? "#E84D4D" : "#A8C8F5";

    ctx.shadowColor = bodyGlow;
    ctx.shadowBlur = 8;

    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(0, -18 * rocketScale);
    ctx.lineTo(-6.5 * rocketScale, 5 * rocketScale);
    ctx.lineTo(6.5 * rocketScale, 5 * rocketScale);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#1E2430";
    roundRectPath(ctx, -5 * rocketScale, -3 * rocketScale, 10 * rocketScale, 8 * rocketScale, 1.5 * rocketScale);
    ctx.fill();

    ctx.fillStyle = anomalyPhase > 0 ? "#E84D4D" : "#E8A84D";
    roundRectPath(ctx, -7.5 * rocketScale, 5 * rocketScale, 15 * rocketScale, 3.5 * rocketScale, 1.5 * rocketScale);
    ctx.fill();

    ctx.fillStyle = "#0E121A";
    roundRectPath(ctx, -4 * rocketScale, 6.5 * rocketScale, 8 * rocketScale, 2.5 * rocketScale, 1 * rocketScale);
    ctx.fill();

    if (anomalyPhase > 0.5) {
      ctx.fillStyle = "#E84D4D";
      ctx.globalAlpha = 0.4 + 0.3 * Math.sin(performance.now() / 200);
      roundRectPath(ctx, -8 * rocketScale, -2 * rocketScale, 16 * rocketScale, 10 * rocketScale, 2 * rocketScale);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  };

  const particlesRef = useRef<Particle[]>([]);

  const spawnParticles = (
    x: number,
    y: number,
    angle: number,
    speed: number,
    anomalyPhase: number,
    scale: number
  ) => {
    const count = Math.round((anomalyPhase > 0 ? 6 : 3) * Math.min(2, scale));
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * 0.7;
      const particleAngle = angle + Math.PI + spread;
      const baseSpeed = speed * (0.4 + Math.random() * 0.5) * scale;
      const life = 0.5 + Math.random() * 0.5;

      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(particleAngle) * baseSpeed,
        vy: Math.sin(particleAngle) * baseSpeed,
        life,
        maxLife: life,
        size: (1.5 + Math.random() * 2.5) * scale,
        color: Math.random() < 0.35 ? "core" : Math.random() < 0.65 ? "glow" : "particle",
      });
    }

    if (anomalyPhase === 0 && Math.random() < 0.1) {
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle + Math.PI) * speed * 0.15 * scale,
        vy: Math.sin(angle + Math.PI) * speed * 0.15 * scale,
        life: 1.0,
        maxLife: 1.0,
        size: (4 + Math.random() * 3) * scale,
        color: "glow",
      });
    }
  };

  const updateParticles = (dt: number, _anomalyPhase: number, scale: number) => {
    for (let i = particlesRef.current.length - 1; i >= 0; i--) {
      const p = particlesRef.current[i];
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      p.vx *= 0.97;
      p.vy *= 0.97;
      p.vy += 0.03 * scale * dt * 60;
      p.life -= dt;
      if (p.life <= 0) {
        particlesRef.current.splice(i, 1);
      }
    }
  };

  const drawParticles = (ctx: CanvasRenderingContext2D, anomalyPhase: number) => {
    for (const p of particlesRef.current) {
      const alpha = p.life / p.maxLife;
      const size = p.size * alpha;

      ctx.save();
      ctx.globalAlpha = alpha;

      if (p.color === "core") {
        ctx.fillStyle = "#FFFFFF";
        ctx.shadowColor = "#FFFFFF";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, size * 0.7, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.color === "glow") {
        const color = anomalyPhase > 0 ? "#E84D4D" : "#91B8F2";
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const color = anomalyPhase > 0 ? "#E84D4D" : "#A8C8F5";
        ctx.fillStyle = color;
        ctx.globalAlpha = alpha * 0.7;
        ctx.beginPath();
        ctx.arc(p.x, p.y, size * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };

  const drawFlame = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    angle: number,
    thrust: number,
    anomalyPhase: number,
    scale: number
  ) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    const flameLength = (16 + thrust * 24 + (Math.random() - 0.5) * 6) * scale;
    const flameWidth = (5 + thrust * 4) * scale;
    const isAnomaly = anomalyPhase > 0;

    const coreGradient = ctx.createLinearGradient(0, 0, 0, flameLength);
    coreGradient.addColorStop(0, isAnomaly ? "#FF7A5A" : "#FFFFFF");
    coreGradient.addColorStop(0.25, isAnomaly ? "#FF502A" : "#FFF0B0");
    coreGradient.addColorStop(0.6, isAnomaly ? "#E84D4D" : "#FFC850");
    coreGradient.addColorStop(1, "transparent");

    const glowGradient = ctx.createLinearGradient(0, 0, 0, flameLength * 1.8);
    glowGradient.addColorStop(0, isAnomaly ? "#FF9977" : "#B8D8F5");
    glowGradient.addColorStop(0.4, isAnomaly ? "#E84D4D" : "#91B8F2");
    glowGradient.addColorStop(1, "transparent");

    ctx.shadowColor = isAnomaly ? "#E84D4D" : "#91B8F2";
    ctx.shadowBlur = 16;

    ctx.fillStyle = glowGradient;
    ctx.beginPath();
    ctx.moveTo(-flameWidth * 1.3, 0);
    ctx.quadraticCurveTo(0, flameLength * 0.25, 0, flameLength * 0.55);
    ctx.quadraticCurveTo(0, flameLength, -flameWidth * 0.25, flameLength);
    ctx.quadraticCurveTo(0, flameLength * 0.55, flameWidth * 1.3, 0);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 8;
    ctx.fillStyle = coreGradient;
    ctx.beginPath();
    ctx.moveTo(-flameWidth * 0.6, 0);
    ctx.quadraticCurveTo(0, flameLength * 0.35, 0, flameLength * 0.75);
    ctx.quadraticCurveTo(0, flameLength * 0.95, -flameWidth * 0.2, flameLength * 0.95);
    ctx.quadraticCurveTo(0, flameLength * 0.35, flameWidth * 0.6, 0);
    ctx.closePath();
    ctx.fill();

    if (thrust > 0.5) {
      ctx.fillStyle = isAnomaly ? "#FF502A" : "#FFFFFF";
      ctx.shadowColor = isAnomaly ? "#FF502A" : "#FFFFFF";
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.ellipse(0, flameLength * 0.18, flameWidth * 0.35, flameWidth * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  const drawAnomalyMarkers = (
    ctx: CanvasRenderingContext2D,
    curvePoints: Point[],
    lengths: number[],
    anomalyPhase: number,
    time: number,
    scale: number
  ) => {
    if (anomalyPhase === 0) return;

    const deviationStart = getPointAtProgress(curvePoints, lengths, ANOMALY_START_RATIO);
    const detectionPoint = getPointAtProgress(curvePoints, lengths, ANOMALY_DETECTION_RATIO);
    const deviationEnd = getPointAtProgress(curvePoints, lengths, ANOMALY_END_RATIO);

    const pulsePhase = (time * 2) % (Math.PI * 2);
    const pulse = 0.5 + 0.5 * Math.sin(pulsePhase);
    const markerRadius = (4 + 4 * pulse) * scale;
    const labelSize = Math.max(9, Math.min(13, scale * 5));

    ctx.save();
    ctx.globalAlpha = anomalyPhase;

    ctx.strokeStyle = "#E84D4D";
    ctx.lineWidth = Math.max(1.8, scale * 1.1);
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(deviationStart.point.x, deviationStart.point.y);
    ctx.lineTo(deviationEnd.point.x, deviationEnd.point.y);
    ctx.stroke();

    const markerAlpha = 0.5 + 0.3 * pulse * anomalyPhase;
    ctx.globalAlpha = markerAlpha;
    ctx.fillStyle = "#E84D4D";
    ctx.beginPath();
    ctx.arc(detectionPoint.point.x, detectionPoint.point.y, markerRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.35 * anomalyPhase;
    ctx.font = `${labelSize}px monospace`;
    ctx.fillStyle = "#E84D4D";
    ctx.textAlign = "center";
    ctx.fillText("ANOMALY", detectionPoint.point.x, detectionPoint.point.y - markerRadius - labelSize);
    ctx.restore();
  };

  const drawErrorIndicator = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    errorLevel: number,
    anomalyPhase: number,
    width: number,
    scale: number
  ) => {
    if (anomalyPhase === 0 && errorLevel === 0) return;

    ctx.save();
    ctx.globalAlpha = 0.6 + 0.4 * anomalyPhase;

    const barWidth = Math.max(72, width * 0.2);
    const barHeight = Math.max(4, scale * 2);
    const barX = Math.min(Math.max(x - barWidth / 2, 12), width - barWidth - 12);
    const barY = y + 32 * scale;
    const barCenter = barX + barWidth / 2;
    const labelSize = Math.max(9, Math.min(12, scale * 4.8));

    ctx.fillStyle = "#1E2430";
    roundRectPath(ctx, barX, barY, barWidth, barHeight, 1.5);
    ctx.fill();

    const errorColor = errorLevel > 0.5 ? "#E84D4D" : "#E8A84D";
    ctx.fillStyle = errorColor;
    ctx.shadowColor = errorColor;
    ctx.shadowBlur = 8;
    roundRectPath(ctx, barX, barY, barWidth * errorLevel, barHeight, 1.5);
    ctx.fill();

    ctx.font = `${labelSize}px monospace`;
    ctx.fillStyle = errorColor;
    ctx.textAlign = "center";
    ctx.globalAlpha = 0.8;
    ctx.fillText(
      errorLevel > 0 ? `~${Math.round(1 + errorLevel * 15)}× error` : "nominal",
      barCenter,
      barY + labelSize + 4
    );

    ctx.restore();
  };

  const animate = useCallback(
    (timestamp: number) => {
      if (!canvasRef.current) return;

      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      const dt = (timestamp - lastFrameTimeRef.current) / 1000;
      lastFrameTimeRef.current = timestamp;

      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const width = sizeRef.current.width;
      const height = sizeRef.current.height;
      const scale = Math.max(2.0, Math.min(3.0, Math.min(width, height) / 120));
      const predictedLineWidth = Math.max(1.5, scale * 0.9);
      const actualLineWidth = Math.max(2.2, scale * 1.4);
      const anomalyLineWidth = Math.max(2.8, scale * 1.7);

      const cycleDuration = TRAJECTORY_DURATION + HOLD_DURATION + RESET_DURATION;
      const cycleTime = elapsed % cycleDuration;

      let progress: number;
      let anomalyPhase = 0;
      let errorLevel = 0;
      let thrust = 1;
      let rocketProgress: number;

      if (cycleTime < TRAJECTORY_DURATION) {
        progress = cycleTime / TRAJECTORY_DURATION;
        rocketProgress = easeInOutCubic(progress);
        thrust = 0.5 + 0.5 * easeOutCubic(progress);

        if (progress >= ANOMALY_START_RATIO && progress < ANOMALY_DETECTION_RATIO) {
          anomalyPhase = (progress - ANOMALY_START_RATIO) / (ANOMALY_DETECTION_RATIO - ANOMALY_START_RATIO);
          errorLevel = anomalyPhase * 0.5;
        } else if (progress >= ANOMALY_DETECTION_RATIO && progress < ANOMALY_END_RATIO) {
          anomalyPhase = 1;
          errorLevel = 0.5 + 0.5 * ((progress - ANOMALY_DETECTION_RATIO) / (ANOMALY_END_RATIO - ANOMALY_DETECTION_RATIO));
        } else if (progress >= ANOMALY_END_RATIO) {
          anomalyPhase = 1;
          errorLevel = 1;
        }
      } else if (cycleTime < TRAJECTORY_DURATION + HOLD_DURATION) {
        progress = 1;
        rocketProgress = 1;
        anomalyPhase = 1;
        errorLevel = 1;
        thrust = 0.15;
      } else {
        const resetProgress = (cycleTime - TRAJECTORY_DURATION - HOLD_DURATION) / RESET_DURATION;
        progress = 1 - easeOutCubic(resetProgress);
        rocketProgress = progress;
        anomalyPhase = 1 - resetProgress;
        errorLevel = 1 - resetProgress;
        thrust = 0.15 + 0.35 * (1 - resetProgress);
      }

      const predictedProgress = Math.min(progress / ANOMALY_START_RATIO, 1);
      const actualProgress = rocketProgress;

      ctx.clearRect(0, 0, width, height);

      drawEarth(ctx, width, height);

      drawTrajectory(
        ctx,
        predictedCurvePoints.current,
        predictedLengths.current,
        predictedProgress,
        "#91B8F2",
        predictedLineWidth,
        true,
        [5, 4],
        0.35
      );

      const actualColor = anomalyPhase > 0.5 ? "#E84D4D" : "#91B8F2";
      const actualOpacity = anomalyPhase > 0 ? 0.7 + 0.3 * anomalyPhase : 1;
      drawTrajectory(
        ctx,
        anomalyCurvePoints.current,
        anomalyLengths.current,
        actualProgress,
        actualColor,
        anomalyPhase > 0 ? anomalyLineWidth : actualLineWidth,
        false,
        [0, 0],
        actualOpacity,
        anomalyPhase > 0
      );

      const { point: rocketPoint, angle: rocketAngle } = getPointAtProgress(
        anomalyCurvePoints.current,
        anomalyLengths.current,
        rocketProgress
      );

      drawFlame(ctx, rocketPoint.x, rocketPoint.y, rocketAngle, thrust, anomalyPhase, scale);
      spawnParticles(rocketPoint.x, rocketPoint.y, rocketAngle, thrust, anomalyPhase, scale);
      updateParticles(dt, anomalyPhase, scale);
      drawParticles(ctx, anomalyPhase);
      drawRocket(ctx, rocketPoint.x, rocketPoint.y, rocketAngle, scale, anomalyPhase);

      drawAnomalyMarkers(
        ctx,
        anomalyCurvePoints.current,
        anomalyLengths.current,
        anomalyPhase,
        elapsed / 1000,
        scale
      );

      drawErrorIndicator(
        ctx,
        rocketPoint.x,
        rocketPoint.y,
        errorLevel,
        anomalyPhase,
        width,
        scale
      );

      if (prefersReduced) {
        return;
      }

      animationRef.current = requestAnimationFrame(animate);
    },
    [prefersReduced]
  );

  useEffect(() => {
    void isFeatured;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const drawStaticFrame = () => {
      if (!prefersReduced) return;
      const now = performance.now();
      startTimeRef.current = now - TRAJECTORY_DURATION * 0.55;
      lastFrameTimeRef.current = now;
      animate(now);
    };

    const resize = () => {
      const container = canvas.parentElement;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));

      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      sizeRef.current = { width, height };
      initCurves(width, height);
      particlesRef.current = [];
    };

    const handleResize = () => {
      resize();
      drawStaticFrame();
    };

    resize();
    window.addEventListener("resize", handleResize);

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsVisible(entry.isIntersecting);
        });
      },
      { rootMargin: "100px" }
    );
    observerRef.current.observe(canvas);

    if (!prefersReduced && isVisible) {
      startTimeRef.current = performance.now();
      lastFrameTimeRef.current = startTimeRef.current;
      animationRef.current = requestAnimationFrame(animate);
    } else if (prefersReduced) {
      drawStaticFrame();
    }

    return () => {
      window.removeEventListener("resize", handleResize);
      observerRef.current?.disconnect();
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [animate, initCurves, isVisible, prefersReduced, isFeatured]);

  return (
    <canvas
      ref={canvasRef}
      className="visual-canvas"
      aria-hidden="true"
      style={{ width: "100%", height: "100%", display: "block" }}
    />
  );
}