import { useEffect, useRef, useState, useCallback } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const PI_WIDTH = 420;
const PI_HEIGHT = 420;

const CAMERA = {
  azimuth: 45,
  elevation: 30,
  scale: 1,
};

const SHADES = 4;
const RADIANS = Math.PI / 180;
const UNIT = Math.sqrt(1.6);

interface Point3 { x: number; y: number; z: number }
type Flat = [number, number];
type Projection = { origin: Flat; scale: number; azimuth?: number; elevation?: number };

function cameraOf(projection: Projection) {
  const a = (projection.azimuth ?? CAMERA.azimuth) * RADIANS;
  const e = (projection.elevation ?? CAMERA.elevation) * RADIANS;
  return { 
    sinA: Math.sin(a), 
    cosA: Math.cos(a), 
    sinE: Math.sin(e), 
    cosE: Math.cos(e), 
    k: projection.scale * UNIT 
  };
}

function iso(point: Point3, projection: Projection): Flat {
  const [ox, oy] = projection.origin;
  const { sinA, cosA, sinE, cosE, k } = cameraOf(projection);
  return [
    ox + (point.x * sinA - point.y * cosA) * k,
    oy + ((point.x * cosA + point.y * sinA) * sinE - point.z * cosE) * k,
  ];
}

function signedArea(points: Flat[]): number {
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    area += a[0] * b[1] - b[0] * a[1];
  }
  return area / 2;
}

function convexHull(points: Flat[]): Flat[] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (sorted.length < 3) return sorted;
  const cross = (o: Flat, a: Flat, b: Flat) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Flat[] = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2]!, lower[lower.length - 1]!, p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper: Flat[] = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i]!;
    while (upper.length >= 2 && cross(upper[upper.length - 2]!, upper[upper.length - 1]!, p) <= 0) upper.pop();
    upper.push(p);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

function runsOf(flags: boolean[], want: boolean): number[][] {
  const count = flags.length;
  const start = flags.findIndex((flag, i) => flag !== flags[(i + count - 1) % count]);
  if (start < 0) return flags[0] === want ? [Array.from({ length: count + 1 }, (_, i) => i % count)] : [];
  const runs: number[][] = [];
  let run: number[] | null = null;
  for (let step = 0; step < count; step++) {
    const index = (start + step) % count;
    if (flags[index] === want) {
      if (!run) run = [index];
      run.push((index + 1) % count);
    } else if (run) {
      runs.push(run);
      run = null;
    }
  }
  if (run) runs.push(run);
  return runs;
}

function pathOf(points: Flat[], closed = false): string {
  if (!points.length) return '';
  return points.map((p, i) => `${i ? 'L' : 'M'}${tenth(p[0])} ${tenth(p[1])}`).join('') + (closed ? 'Z' : '');
}

function tenth(value: number): string {
  const text = (Math.round(value * 10) / 10).toFixed(1).replace(/\.0$/, '');
  return text === '-0' ? '0' : text;
}

function roundedPlan(x: number, y: number, w: number, d: number, r: number, steps = 8): Flat[] {
  const radius = Math.max(0, Math.min(r, w / 2, d / 2));
  const corners: [number, number, number][] = [
    [x + w - radius, y + radius, -90],
    [x + w - radius, y + d - radius, 0],
    [x + radius, y + d - radius, 90],
    [x + radius, y + radius, 180],
  ];
  const out: Flat[] = [];
  for (const [cx, cy, start] of corners) {
    const count = radius > 0 ? steps : 0;
    for (let step = 0; step <= count; step++) {
      const angle = (start + (count ? (90 * step) / count : 45)) * RADIANS;
      out.push([cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]);
    }
  }
  return out;
}

function extrude(ring: Flat[], z: number, height: number, projection: Projection, bevel = 0) {
  const count = ring.length;
  const counter = signedArea(ring) > 0;
  const { sinA, cosA } = cameraOf(projection);
  const vx = cosA, vy = sinA;
  
  const normals = ring.map((a, index) => {
    const b = ring[(index + 1) % count];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const length = Math.hypot(dx, dy) || 1;
    if (counter) return [dy / length, -dx / length] as Flat;
    return [-dy / length, dx / length] as Flat;
  });
  
  const facing = normals.map(([nx, ny]) => nx * vx + ny * vy > 1e-9);
  
  const top = ring.map(p => iso({ x: p[0], y: p[1], z: z + height }, projection));
  const bottom = ring.map(p => iso({ x: p[0], y: p[1], z: z }, projection));
  
  let fill = '';
  if (convexHull([...top, ...bottom]).length > 0) {
    fill = pathOf(convexHull([...top, ...bottom]), true);
  }
  
  const outline: string[] = [];
  const crease: string[] = [];
  
  for (const run of runsOf(facing, false)) {
    outline.push(pathOf(run.map(i => top[i]!)));
  }
  
  for (const run of runsOf(facing, true)) {
    crease.push(pathOf(run.map(i => top[i]!)));
    if (height > 0) outline.push(pathOf(run.map(i => bottom[i]!)));
  }
  
  if (height > 0) {
    for (let index = 0; index < count; index++) {
      if (facing[(index + count - 1) % count] !== facing[index]) {
        outline.push(pathOf([top[index]!, bottom[index]!]));
      }
    }
  }
  
  const shades: string[][] = Array.from({ length: SHADES }, () => []);
  if (height > 0) {
    const lx = -sinA, ly = cosA;
    for (let index = 0; index < count; index++) {
      if (!facing[index]) continue;
      const [nx, ny] = normals[index]!;
      const lit = (nx * lx + ny * ly + 1) / 2;
      const shade = Math.min(SHADES - 1, Math.max(0, Math.floor(lit * SHADES)));
      const next = (index + 1) % count;
      shades[shade]!.push(pathOf([top[index]!, top[next]!, bottom[next]!, bottom[index]!], true));
    }
  }
  
  let bevelPath = '';
  if (bevel && bevel > 0) {
    const inset = ring.map((p, index) => {
      const a = normals[(index + count - 1) % count]!;
      const b = normals[index]!;
      const mx = a[0] + b[0];
      const my = a[1] + b[1];
      const length = Math.hypot(mx, my) || 1;
      return [p[0] - (mx / length) * bevel, p[1] - (my / length) * bevel] as Flat;
    });
    const insetTop = inset.map(p => iso({ x: p[0], y: p[1], z: z + height }, projection));
    bevelPath = runsOf(facing, true)
      .map(run => pathOf([top[run[0]!]!, ...run.slice(1, -1).map(i => insetTop[i]!), top[run[run.length - 1]!]!]))
      .join('');
  }
  
  return {
    fill,
    outline: outline.join(''),
    crease: crease.join(''),
    top: pathOf(top, true),
    shades: shades.map(s => s.join('')),
    bevel: bevelPath,
  };
}

function slabOf(x: number, y: number, w: number, d: number, z: number, height: number, projection: Projection, r = 0, bevel = 0) {
  return extrude(roundedPlan(x, y, w, d, r), z, height, projection, bevel);
}

function cylinder(cx: number, cy: number, radius: number, z: number, height: number, projection: Projection, steps = 32, bevel = 0) {
  const ring: Flat[] = [];
  for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    ring.push([cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]);
  }
  return extrude(ring, z, height, projection, bevel);
}

function onTop(points: Flat[], z: number, projection: Projection, closed = false): string {
  return pathOf(points.map(p => iso({ x: p[0], y: p[1], z }, projection)), closed);
}

function ringPath(cx: number, cy: number, radius: number, z: number, projection: Projection, steps = 40): string {
  const points: Flat[] = [];
  for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    points.push([cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]);
  }
  return onTop(points, z, projection, true);
}

const PI_BOARD = { x: -44, y: -28, w: 88, d: 56, r: 3 };
const BOARD_THICKNESS = 1.6;
const BOARD_Z = 0;

interface Component {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  d: number;
  r: number;
  z: number;
  height: number;
  color: 'hi' | 'mid' | 'lo' | 'faint';
  explode: { x: number; y: number; z: number };
  label: string;
  type: 'component' | 'connector';
}

interface Cooler {
  id: 'cooler';
  name: string;
  base: { x: number; y: number; w: number; d: number; r: number; z: number; height: number };
  fan: { x: number; y: number; r: number; z: number; height: number };
  heatsink: { x: number; y: number; w: number; d: number; r: number; z: number; height: number };
  explode: { x: number; y: number; z: number };
  label: string;
  type: 'cooler';
}

const COMPONENTS: Component[] = [
  { id: 'bcm2712', name: 'BCM2712 SoC', x: -8, y: -12, w: 16, d: 16, r: 1.5, z: BOARD_THICKNESS, height: 2.2, color: 'mid', explode: { x: -8, y: -12, z: 28 }, label: 'Broadcom BCM2712\nQuad-core Cortex-A76 @ 2.4 GHz', type: 'component' },
  { id: 'ram', name: 'LPDDR4X RAM', x: 28, y: -18, w: 18, d: 12, r: 1, z: BOARD_THICKNESS, height: 1.2, color: 'lo', explode: { x: 28, y: -18, z: 24 }, label: 'LPDDR4X-4267\n4 GB / 8 GB', type: 'component' },
  { id: 'rp1', name: 'RP1 I/O Controller', x: -32, y: 16, w: 14, d: 10, r: 1, z: BOARD_THICKNESS, height: 1.5, color: 'mid', explode: { x: -32, y: 16, z: 22 }, label: 'RP1 Southbridge\nUSB 3.0, GPIO, MIPI', type: 'component' },
  { id: 'pmic', name: 'PMIC', x: -20, y: -24, w: 10, d: 8, r: 1, z: BOARD_THICKNESS, height: 1.8, color: 'lo', explode: { x: -20, y: -24, z: 20 }, label: 'DA9091 PMIC\nPower Management', type: 'component' },
  { id: 'wifi', name: 'Wireless Module', x: 38, y: 20, w: 12, d: 10, r: 1, z: BOARD_THICKNESS, height: 1.5, color: 'mid', explode: { x: 38, y: 20, z: 20 }, label: 'Infineon CYW43455\nWi-Fi 5 + BT 5.0', type: 'component' },
  { id: 'antenna', name: 'PCB Antenna', x: 40, y: 30, w: 8, d: 4, r: 0.5, z: BOARD_THICKNESS + 0.2, height: 0.3, color: 'faint', explode: { x: 40, y: 30, z: 18 }, label: 'Meandered PCB\nAntenna', type: 'component' },
];

const CONNECTORS: Component[] = [
  { id: 'usb-c', name: 'USB-C Power', x: -44, y: -22, w: 8.5, d: 4.5, r: 1, z: BOARD_THICKNESS, height: 6.5, color: 'mid', explode: { x: -44, y: -22, z: 32 }, label: 'USB-C 5V / 5A\nPower Delivery', type: 'connector' },
  { id: 'hdmi1', name: 'micro-HDMI 0', x: -24, y: -28, w: 12, d: 4.5, r: 1, z: BOARD_THICKNESS, height: 5.2, color: 'mid', explode: { x: -24, y: -28, z: 28 }, label: 'micro-HDMI 0\n4Kp60', type: 'connector' },
  { id: 'hdmi2', name: 'micro-HDMI 1', x: -10, y: -28, w: 12, d: 4.5, r: 1, z: BOARD_THICKNESS, height: 5.2, color: 'mid', explode: { x: -10, y: -28, z: 28 }, label: 'micro-HDMI 1\n4Kp60', type: 'connector' },
  { id: 'usb3-1', name: 'USB 3.0', x: 14, y: -28, w: 12, d: 4.5, r: 1, z: BOARD_THICKNESS, height: 5.2, color: 'mid', explode: { x: 14, y: -28, z: 28 }, label: 'USB 3.0 Type-A\n5 Gbps', type: 'connector' },
  { id: 'usb3-2', name: 'USB 3.0', x: 28, y: -28, w: 12, d: 4.5, r: 1, z: BOARD_THICKNESS, height: 5.2, color: 'mid', explode: { x: 28, y: -28, z: 28 }, label: 'USB 3.0 Type-A\n5 Gbps', type: 'connector' },
  { id: 'ethernet', name: 'Gigabit Ethernet', x: 42, y: -28, w: 14, d: 12, r: 1, z: BOARD_THICKNESS, height: 13, color: 'mid', explode: { x: 42, y: -28, z: 35 }, label: 'Gigabit Ethernet\nRJ45 with magnetics', type: 'connector' },
  { id: 'gpio', name: '40-pin GPIO', x: -44, y: 4, w: 6, d: 42, r: 0.5, z: BOARD_THICKNESS, height: 8.5, color: 'lo', explode: { x: -44, y: 4, z: 30 }, label: '40-pin GPIO\n3.3V logic', type: 'connector' },
  { id: 'cam', name: 'MIPI CSI', x: -18, y: 24, w: 10, d: 2.5, r: 0.5, z: BOARD_THICKNESS, height: 3, color: 'lo', explode: { x: -18, y: 24, z: 18 }, label: 'MIPI CSI-2\n2-lane Camera', type: 'connector' },
  { id: 'disp', name: 'MIPI DSI', x: -4, y: 24, w: 10, d: 2.5, r: 0.5, z: BOARD_THICKNESS, height: 3, color: 'lo', explode: { x: -4, y: 24, z: 18 }, label: 'MIPI DSI\n2-lane Display', type: 'connector' },
  { id: 'microsd', name: 'microSD Slot', x: 44, y: 8, w: 16, d: 4, r: 1, z: -BOARD_THICKNESS, height: 4, color: 'mid', explode: { x: 44, y: 8, z: -15 }, label: 'microSD UHS-I\nSlot (bottom)', type: 'connector' },
  { id: 'pcie', name: 'PCIe FPC', x: 38, y: -8, w: 12, d: 3, r: 0.5, z: BOARD_THICKNESS, height: 2.5, color: 'lo', explode: { x: 38, y: -8, z: 16 }, label: 'PCIe 2.0 x1\nFPC Connector', type: 'connector' },
];

const COOLER: Cooler = {
  id: 'cooler',
  name: 'Active Cooler',
  base: { x: -20, y: -20, w: 40, d: 40, r: 3, z: BOARD_THICKNESS + 5, height: 6 },
  fan: { x: -8, y: -8, r: 12, z: BOARD_THICKNESS + 11, height: 10 },
  heatsink: { x: -16, y: -16, w: 32, d: 32, r: 2, z: BOARD_THICKNESS + 5, height: 6 },
  explode: { x: -8, y: -8, z: 45 },
  label: 'Official Active Cooler\nAluminium heatsink + blower fan',
  type: 'cooler'
};

const MOUNTING_HOLES = [
  { x: -40, y: -24, r: 1.6 },
  { x: 40, y: -24, r: 1.6 },
  { x: -40, y: 24, r: 1.6 },
  { x: 40, y: 24, r: 1.6 },
];

const ALL_ITEMS = [...COMPONENTS, ...CONNECTORS, COOLER];

function interpolate(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function eased(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

interface SolidPaths {
  fill: string;
  outline: string;
  crease: string;
  top: string;
  shades: string[];
  bevel: string;
}

function getItemBasePos(item: Component | Cooler): Point3 {
  if (item.type === 'cooler') {
    return { x: item.base.x, y: item.base.y, z: item.base.z };
  }
  return { x: item.x, y: item.y, z: item.z };
}

function getItemExplodePos(item: Component | Cooler): Point3 {
  return item.explode;
}

function getItemDimensions(item: Component | Cooler) {
  if (item.type === 'cooler') {
    return { w: item.base.w, d: item.base.d, r: item.base.r, height: item.base.height };
  }
  return { w: item.w, d: item.d, r: item.r, height: item.height };
}

function getSolidPaths(item: Component | Cooler, projection: Projection): SolidPaths {
  const pos = getItemBasePos(item);
  const dims = getItemDimensions(item);
  return slabOf(pos.x, pos.y, dims.w, dims.d, pos.z, dims.height, projection, dims.r, 0.3);
}

function getCoolerPaths(projection: Projection) {
  const basePaths = slabOf(
    COOLER.base.x, COOLER.base.y, COOLER.base.w, COOLER.base.d,
    COOLER.base.z, COOLER.base.height, projection, COOLER.base.r, 0.5
  );
  const heatsinkPaths = slabOf(
    COOLER.heatsink.x, COOLER.heatsink.y, COOLER.heatsink.w, COOLER.heatsink.d,
    COOLER.heatsink.z, COOLER.heatsink.height, projection, COOLER.heatsink.r, 0.3
  );
  const fanPaths = cylinder(
    COOLER.fan.x, COOLER.fan.y, COOLER.fan.r,
    COOLER.fan.z, COOLER.fan.height, projection, 24, 0.3
  );
  return { basePaths, heatsinkPaths, fanPaths };
}

function getColorMap(type: 'component' | 'connector' | 'cooler') {
  if (type === 'component') {
    return { hi: '#d4d4d4', mid: '#6a6a6a', lo: '#3e3e3e', faint: '#2a2a2a' };
  }
  if (type === 'connector') {
    return { hi: '#d4d4d4', mid: '#8a8a8a', lo: '#5a5a5a', faint: '#3a3a3a' };
  }
  return { hi: '#d4d4d4', mid: '#5a5a5a', lo: '#3e3e3e', faint: '#2a2a2a' };
}

export function RaspberryPiExplodedView() {
  const prefersReducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'assembled' | 'exploding' | 'floating' | 'assembling'>('assembled');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement>(null);
  const animationRef = useRef<number | null>(null);
  const animateRef = useRef<((time: number) => void) | null>(null);
  const lastTimeRef = useRef(0);
  const projectionRef = useRef<Projection>({ origin: [PI_WIDTH / 2, PI_HEIGHT / 2], scale: 1 });

  useEffect(() => {
    if (!svgRef.current) return;
    const svg = svgRef.current;
    const updateProjection = () => {
      const rect = svg.getBoundingClientRect();
      const scale = Math.min(rect.width, rect.height) / 420 * 0.95;
      projectionRef.current = {
        origin: [rect.width / 2, rect.height / 2],
        scale,
        azimuth: 45,
        elevation: 30,
      };
    };
    updateProjection();
    window.addEventListener('resize', updateProjection);
    return () => window.removeEventListener('resize', updateProjection);
  }, []);

  const animate = useCallback((time: number) => {
    if (!lastTimeRef.current) lastTimeRef.current = time;
    lastTimeRef.current = time;

    if (prefersReducedMotion) {
      setProgress(1);
      setPhase('assembled');
      return;
    }

    const cycleDuration = 20;
    const cycleProgress = (time / 1000) % cycleDuration / cycleDuration;
    
    if (cycleProgress < 0.15) {
      setPhase('exploding');
      setProgress(cycleProgress / 0.15);
    } else if (cycleProgress < 0.65) {
      setPhase('floating');
      setProgress(1);
    } else if (cycleProgress < 0.8) {
      setPhase('assembling');
      setProgress(1 - (cycleProgress - 0.65) / 0.15);
    } else {
      setPhase('assembled');
      setProgress(0);
    }

    animationRef.current = requestAnimationFrame(animateRef.current!);
  }, [prefersReducedMotion]);

  useEffect(() => {
    animateRef.current = animate;
  }, [animate]);

  useEffect(() => {
    if (!prefersReducedMotion) {
      animationRef.current = requestAnimationFrame(animateRef.current!);
    }
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [prefersReducedMotion]);

  const handleMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: (e.clientX - rect.left) / rect.width - 0.5,
      y: (e.clientY - rect.top) / rect.height - 0.5,
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setMousePos({ x: 0, y: 0 });
  }, []);

  const getItemTransform = (item: Component | Cooler, itemProgress: number) => {
    const base = getItemBasePos(item);
    const target = getItemExplodePos(item);
    
    const t = eased(itemProgress);
    const currentX = interpolate(base.x, target.x, t);
    const currentY = interpolate(base.y, target.y, t);
    const currentZ = interpolate(base.z, target.z, t);
    
    const floatAmount = phase === 'floating' ? 0.5 : 0;
    const time = Date.now();
    const floatX = Math.sin(time / 1000 * 0.5) * floatAmount;
    const floatY = Math.cos(time / 1000 * 0.7) * floatAmount;
    const floatZ = Math.sin(time / 1000 * 0.3) * floatAmount * 0.5;
    
    const parallaxX = mousePos.x * 3 * t;
    const parallaxY = mousePos.y * 3 * t;
    
    return {
      x: currentX + floatX + parallaxX,
      y: currentY + floatY + parallaxY,
      z: currentZ + floatZ,
    };
  };

  const projection = projectionRef.current;

  const renderBoard = () => {
    const board = slabOf(
      PI_BOARD.x, PI_BOARD.y, PI_BOARD.w, PI_BOARD.d,
      BOARD_Z, BOARD_THICKNESS, projection, PI_BOARD.r, 0.4
    );
    
    const pads: string[] = [];
    for (let i = 0; i < 12; i++) {
      const x = PI_BOARD.x + 4 + (i % 4) * 20;
      const y = PI_BOARD.y + 4 + Math.floor(i / 4) * 16;
      const ring = roundedPlan(x - 1, y - 1, 2, 2, 0.5);
      pads.push(onTop(ring, BOARD_Z + BOARD_THICKNESS, projection, true));
    }
    
    return (
      <g className="pi-board">
        <path className="iso-halo" d={board.fill} style={{ filter: 'blur(6px)', opacity: 0.3, transform: 'translateY(2px)' }}/>
        <path className="iso-fill" d={board.fill} style={{ fill: '#0d2b1f' }}/>
        {board.shades.map((d, i) => d ? <path key={i} className="iso-shade" data-shade={i} d={d} style={{ fill: '#0a1f16' }}/> : null)}
        <path className="iso-top" d={board.top} style={{ fill: '#123d28' }}/>
        <path className="iso-line iso-crease" data-tone="faint" d={board.crease} style={{ stroke: '#0a1f16' }}/>
        <path className="iso-line iso-edge" data-tone="hi" d={board.outline} style={{ stroke: '#1a4a33' }}/>
        <g className="pi-pads" style={{ fill: '#6b9bff', opacity: 0.15 }}>
          {pads.map((d, i) => <path key={i} d={d} />)}
        </g>
        <g className="pi-traces" style={{ fill: 'none', stroke: '#6b9bff', strokeWidth: 0.3, opacity: 0.08 }}>
          {renderTraces(projection)}
        </g>
        {renderMountingHoles(projection)}
      </g>
    );
  };

  const renderTraces = (proj: Projection) => {
    const traces: string[] = [];
    const cx = PI_BOARD.x + PI_BOARD.w / 2;
    const cy = PI_BOARD.y + PI_BOARD.d / 2;
    
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const r1 = 5 + Math.random() * 15;
      const r2 = r1 + 10 + Math.random() * 20;
      const x1 = cx + r1 * Math.cos(angle);
      const y1 = cy + r1 * Math.sin(angle);
      const x2 = cx + r2 * Math.cos(angle);
      const y2 = cy + r2 * Math.sin(angle);
      traces.push(onTop([[x1, y1], [x2, y2]], BOARD_Z + BOARD_THICKNESS + 0.05, proj));
    }
    
    for (let i = 0; i < 12; i++) {
      const x = PI_BOARD.x + 5 + Math.random() * (PI_BOARD.w - 10);
      const y1 = PI_BOARD.y + 2;
      const y2 = PI_BOARD.y + PI_BOARD.d - 2;
      traces.push(onTop([[x, y1], [x, y2]], BOARD_Z + BOARD_THICKNESS + 0.05, proj));
    }
    
    return traces.map((d, i) => <path key={i} d={d} />);
  };

  const renderMountingHoles = (proj: Projection) => {
    return MOUNTING_HOLES.map((hole, i) => (
      <path key={i} d={ringPath(hole.x, hole.y, hole.r, BOARD_Z + BOARD_THICKNESS, proj, 16)} style={{ fill: 'none', stroke: '#1a4a33', strokeWidth: 0.3 }} />
    ));
  };

  const renderComponent = (comp: Component) => {
    const pos = getItemTransform(comp, progress);
    const paths = getSolidPaths(comp, projection);
    const base = getItemBasePos(comp);
    const dx = pos.x - base.x;
    const dy = pos.y - base.y;
    const transform = `translate(${tenth(dx)} ${tenth(dy)})`;
    
    const colorMap = getColorMap('component');
    const fillColor = colorMap[comp.color] || '#6a6a6a';
    const shadeColors = ['#0a0a0a', '#0f0f0f', '#141414', '#191919'];
    
    return (
      <g 
        className="pi-component" 
        data-id={comp.id} 
        transform={transform} 
        style={{ cursor: 'pointer' }}
        onMouseEnter={() => setHoveredId(comp.id)}
        onMouseLeave={() => setHoveredId(null)}
      >
        <path className="iso-halo" d={paths.fill} style={{ filter: 'blur(4px)', opacity: 0.2, transform: 'translateY(1px)' }}/>
        <path className="iso-fill" d={paths.fill} style={{ fill: fillColor }}/>
        {paths.shades.map((d, i) => d ? <path key={i} className="iso-shade" data-shade={i} d={d} style={{ fill: shadeColors[i] }}/> : null)}
        <path className="iso-top" d={paths.top} style={{ fill: fillColor, filter: 'brightness(1.2)' }}/>
        <path className="iso-line iso-crease" data-tone="faint" d={paths.crease} style={{ stroke: '#1a1a1a' }}/>
        <path className="iso-line iso-edge" data-tone={comp.color} d={paths.outline} style={{ stroke: fillColor }}/>
        {renderComponentDetails(comp, pos, projection)}
      </g>
    );
  };

  const renderConnector = (comp: Component) => {
    const pos = getItemTransform(comp, progress);
    const paths = getSolidPaths(comp, projection);
    const base = getItemBasePos(comp);
    const dx = pos.x - base.x;
    const dy = pos.y - base.y;
    const transform = `translate(${tenth(dx)} ${tenth(dy)})`;
    
    const colorMap = getColorMap('connector');
    const fillColor = colorMap[comp.color] || '#8a8a8a';
    const shadeColors = ['#0a0a0a', '#0f0f0f', '#141414', '#191919'];
    
    return (
      <g 
        className="pi-connector" 
        data-id={comp.id} 
        transform={transform} 
        style={{ cursor: 'pointer' }}
        onMouseEnter={() => setHoveredId(comp.id)}
        onMouseLeave={() => setHoveredId(null)}
      >
        <path className="iso-halo" d={paths.fill} style={{ filter: 'blur(4px)', opacity: 0.2, transform: 'translateY(1px)' }}/>
        <path className="iso-fill" d={paths.fill} style={{ fill: fillColor }}/>
        {paths.shades.map((d, i) => d ? <path key={i} className="iso-shade" data-shade={i} d={d} style={{ fill: shadeColors[i] }}/> : null)}
        <path className="iso-top" d={paths.top} style={{ fill: fillColor, filter: 'brightness(1.3)' }}/>
        <path className="iso-line iso-crease" data-tone="faint" d={paths.crease} style={{ stroke: '#1a1a1a' }}/>
        <path className="iso-line iso-edge" data-tone={comp.color} d={paths.outline} style={{ stroke: fillColor }}/>
        {renderConnectorDetails(comp, pos, projection)}
      </g>
    );
  };

  const renderCooler = () => {
    const pos = getItemTransform(COOLER, progress);
    const { basePaths, heatsinkPaths, fanPaths } = getCoolerPaths(projection);
    
    const dx = pos.x - COOLER.base.x;
    const dy = pos.y - COOLER.base.y;
    const transform = `translate(${tenth(dx)} ${tenth(dy)})`;
    
    const finLines: string[] = [];
    for (let i = 0; i < 12; i++) {
      const fx = COOLER.heatsink.x + 2 + i * 2.4;
      const fy1 = COOLER.heatsink.y + 2;
      const fy2 = COOLER.heatsink.y + COOLER.heatsink.d - 2;
      finLines.push(onTop([[fx, fy1], [fx, fy2]], COOLER.heatsink.z + COOLER.heatsink.height, projection));
    }
    
    const time = Date.now();
    const fanBlades: string[] = [];
    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * Math.PI * 2 + time / 1000 * 8;
      const r1 = 3, r2 = COOLER.fan.r - 1;
      const x1 = COOLER.fan.x + r1 * Math.cos(angle);
      const y1 = COOLER.fan.y + r1 * Math.sin(angle);
      const x2 = COOLER.fan.x + r2 * Math.cos(angle);
      const y2 = COOLER.fan.y + r2 * Math.sin(angle);
      fanBlades.push(onTop([[x1, y1], [x2, y2]], COOLER.fan.z + COOLER.fan.height - 0.5, projection));
    }
    
    return (
      <g 
        className="pi-cooler" 
        data-id="cooler" 
        transform={transform} 
        style={{ cursor: 'pointer' }}
        onMouseEnter={() => setHoveredId('cooler')}
        onMouseLeave={() => setHoveredId(null)}
      >
        <path className="iso-halo" d={basePaths.fill} style={{ filter: 'blur(6px)', opacity: 0.25, transform: 'translateY(2px)' }}/>
        <path className="iso-fill" d={basePaths.fill} style={{ fill: '#3a3a3a' }}/>
        {basePaths.shades.map((d, i) => d ? <path key={i} className="iso-shade" data-shade={i} d={d} style={{ fill: '#1a1a1a' }}/> : null)}
        <path className="iso-top" d={basePaths.top} style={{ fill: '#4a4a4a' }}/>
        <path className="iso-line iso-crease" data-tone="faint" d={basePaths.crease} style={{ stroke: '#1a1a1a' }}/>
        <path className="iso-line iso-edge" data-tone="mid" d={basePaths.outline} style={{ stroke: '#5a5a5a' }}/>
        
        <g className="cooler-heatsink">
          <path className="iso-fill" d={heatsinkPaths.fill} style={{ fill: '#5a5a5a' }}/>
          {heatsinkPaths.shades.map((d, i) => d ? <path key={i} className="iso-shade" data-shade={i} d={d} style={{ fill: '#2a2a2a' }}/> : null)}
          <path className="iso-top" d={heatsinkPaths.top} style={{ fill: '#6a6a6a' }}/>
          <path className="iso-line iso-crease" data-tone="faint" d={heatsinkPaths.crease} style={{ stroke: '#1a1a1a' }}/>
          <path className="iso-line iso-edge" data-tone="mid" d={heatsinkPaths.outline} style={{ stroke: '#5a5a5a' }}/>
          <g style={{ fill: 'none', stroke: '#4a4a4a', strokeWidth: 0.2, opacity: 0.6 }}>
            {finLines.map((d, i) => <path key={i} d={d} />)}
          </g>
        </g>
        
        <g className="cooler-fan">
          <path className="iso-fill" d={fanPaths.fill} style={{ fill: '#2a2a2a' }}/>
          {fanPaths.shades.map((d, i) => d ? <path key={i} className="iso-shade" data-shade={i} d={d} style={{ fill: '#1a1a1a' }}/> : null)}
          <path className="iso-top" d={fanPaths.top} style={{ fill: '#3a3a3a' }}/>
          <path className="iso-line iso-crease" data-tone="faint" d={fanPaths.crease} style={{ stroke: '#1a1a1a' }}/>
          <path className="iso-line iso-edge" data-tone="mid" d={fanPaths.outline} style={{ stroke: '#4a4a4a' }}/>
          <g style={{ fill: 'none', stroke: '#6a6a6a', strokeWidth: 0.4, strokeLinecap: 'round' }}>
            {fanBlades.map((d, i) => <path key={i} d={d} />)}
          </g>
        </g>
      </g>
    );
  };

  const renderComponentDetails = (comp: Component, pos: Point3, proj: Projection) => {
    const details: React.ReactNode[] = [];
    const cz = pos.z + comp.height;
    
    if (comp.id === 'bcm2712') {
      details.push(<path key="detail" d={onTop(roundedPlan(pos.x - 6, pos.y - 6, 12, 12, 0.5), cz, proj, true)} style={{ fill: '#ffb52a', opacity: 0.3 }}/>);
    } else if (comp.id === 'ram') {
      details.push(<path key="detail" d={onTop(roundedPlan(pos.x + 2, pos.y + 2, comp.w - 4, comp.d - 4, 0.5), cz, proj, true)} style={{ fill: '#6b9bff', opacity: 0.2 }}/>);
    }
    
    return <g className="component-details">{details}</g>;
  };

  const renderConnectorDetails = (comp: Component, pos: Point3, proj: Projection) => {
    const details: React.ReactNode[] = [];
    
    if (comp.id === 'ethernet') {
      const led1 = ringPath(pos.x + comp.w - 3, pos.y + 3, 1, pos.z + comp.height + 0.5, proj, 12);
      const led2 = ringPath(pos.x + comp.w - 3, pos.y + comp.d - 3, 1, pos.z + comp.height + 0.5, proj, 12);
      details.push(<g key="leds" style={{ fill: '#6be0a0', opacity: 0.8 }}>{led1}{led2}</g>);
    }
    
    return <g className="connector-details">{details}</g>;
  };

  const renderPulse = () => {
    if (phase !== 'floating') return null;
    
    const pulsePhase = (Date.now() / 1000 * 0.8) % 1;
    const opacity = Math.sin(pulsePhase * Math.PI) * 0.3;
    
    if (opacity <= 0) return null;
    
    const traces: string[] = [];
    const cx = PI_BOARD.x + PI_BOARD.w / 2;
    const cy = PI_BOARD.y + PI_BOARD.d / 2;
    
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Date.now() / 1000 * 0.5;
      const r1 = 8;
      const r2 = 25 + Math.sin(Date.now() / 1000 + i) * 5;
      const x1 = cx + r1 * Math.cos(angle);
      const y1 = cy + r1 * Math.sin(angle);
      const x2 = cx + r2 * Math.cos(angle);
      const y2 = cy + r2 * Math.sin(angle);
      traces.push(onTop([[x1, y1], [x2, y2]], BOARD_Z + BOARD_THICKNESS + 0.1, projection));
    }
    
    return (
      <g className="pi-pulse" style={{ fill: 'none', stroke: '#6b9bff', strokeWidth: 0.6, opacity, filter: 'drop-shadow(0 0 3px #6b9bff)' }}>
        {traces.map((d, i) => <path key={i} d={d} />)}
      </g>
    );
  };

  const renderHighlight = () => {
    if (!hoveredId) return null;
    
    const comp = ALL_ITEMS.find(c => c.id === hoveredId);
    if (!comp) return null;
    
    const pos = getItemTransform(comp, progress);
    const base = getItemBasePos(comp);
    
    let paths;
    if (comp.type === 'cooler') {
      paths = slabOf(COOLER.base.x, COOLER.base.y, COOLER.base.w, COOLER.base.d, COOLER.base.z, COOLER.base.height, projection, COOLER.base.r, 0.5);
    } else {
      paths = getSolidPaths(comp, projection);
    }
    
    const dx = pos.x - base.x;
    const dy = pos.y - base.y;
    const transform = `translate(${tenth(dx)} ${tenth(dy)})`;
    
    return (
      <g className="pi-highlight" transform={transform} style={{ pointerEvents: 'none' }}>
        <path d={paths.outline} style={{ fill: 'none', stroke: '#ffd9a0', strokeWidth: 0.8, filter: 'drop-shadow(0 0 4px #ffd9a0)' }}/>
      </g>
    );
  };

  return (
    <svg
      ref={svgRef}
      width={PI_WIDTH}
      height={PI_HEIGHT}
      viewBox={`0 0 ${PI_WIDTH} ${PI_HEIGHT}`}
      className="raspberry-pi-svg"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        width: '100%',
        height: 'auto',
        maxWidth: '420px',
        aspectRatio: '1 / 1',
        display: 'block',
        filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.4))',
      }}
      aria-label="Animated exploded view of Raspberry Pi 5"
      role="img"
    >
      <defs>
        <style>{`
          .raspberry-pi-svg { background: transparent; }
          .pi-board .iso-fill { fill: #0d2b1f; }
          .pi-board .iso-top { fill: #123d28; }
          .pi-board .iso-edge { stroke: #1a4a33; }
          .pi-board .iso-crease { stroke: #0a1f16; }
          .pi-component .iso-fill { fill: #4a4a4a; }
          .pi-component .iso-top { fill: #5a5a5a; }
          .pi-component .iso-edge { stroke: #6a6a6a; }
          .pi-connector .iso-fill { fill: #3a3a3a; }
          .pi-connector .iso-top { fill: #4a4a4a; }
          .pi-connector .iso-edge { stroke: #5a5a5a; }
          .pi-cooler .iso-fill { fill: #3a3a3a; }
          .pi-cooler .iso-top { fill: #4a4a4a; }
          .pi-cooler .iso-edge { stroke: #5a5a5a; }
          @media (prefers-reduced-motion: reduce) {
            .pi-pulse { display: none; }
            .pi-component, .pi-connector, .pi-cooler { transition: transform 0.01ms; }
          }
        `}</style>
      </defs>
      
      {renderPulse()}
      {renderBoard()}
      
      {CONNECTORS.map(c => renderConnector(c))}
      {COMPONENTS.map(c => renderComponent(c))}
      {renderCooler()}
      {renderHighlight()}
    </svg>
  );
}