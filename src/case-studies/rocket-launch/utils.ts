export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function formatScore(value: number, digits = 2): string {
  return value.toFixed(digits);
}

export interface CurveGeometry {
  path: string;
  area: string;
  xForTime: (time: number) => number;
  yForError: (error: number) => number;
  xMin: number;
  xMax: number;
  yMax: number;
}

/**
 * Map a real per-frame error sequence into an SVG viewBox with no internal
 * padding. Axis labels live in HTML around the SVG so they stay legible at
 * small widths.
 */
export function createCurveGeometry(
  times: number[],
  errors: number[],
  width: number,
  height: number,
  yMax: number,
  xMin = times[0] ?? 0,
  xMax = times[times.length - 1] ?? 1,
): CurveGeometry {
  const span = Math.max(1e-9, xMax - xMin);
  const scaleY = height / Math.max(1e-9, yMax);
  const xForTime = (time: number) => ((time - xMin) / span) * width;
  const yForError = (error: number) => height - clamp(error, 0, yMax) * scaleY;

  const commands: string[] = [];
  for (let i = 0; i < times.length; i += 1) {
    const x = xForTime(times[i]).toFixed(2);
    const y = yForError(errors[i]).toFixed(2);
    commands.push(`${i === 0 ? "M" : "L"}${x} ${y}`);
  }

  const path = commands.join(" ");
  const area = `${path} L${width} ${height} L0 ${height} Z`;

  return { path, area, xForTime, yForError, xMin, xMax, yMax };
}
