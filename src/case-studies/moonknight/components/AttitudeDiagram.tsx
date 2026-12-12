import { useState } from "react";
import { Compass, Gauge } from "lucide-react";

const MIN_PITCH = -20;
const MAX_PITCH = 30;
const DEFAULT_PITCH = 12;

function formatPitch(pitch: number): string {
  if (pitch === 0) return "0°";
  return `${pitch > 0 ? "+" : ""}${pitch}°`;
}

export function AttitudeDiagram() {
  const [pitch, setPitch] = useState(DEFAULT_PITCH);
  const braking = Math.round(((pitch - MIN_PITCH) / (MAX_PITCH - MIN_PITCH)) * 100);
  const plumeLength = 16 + braking * 0.38;
  const plumeWidth = 10 + braking * 0.07;
  const arcRadians = (pitch * Math.PI) / 180;
  const arcX = 330 + Math.sin(arcRadians) * 62;
  const arcY = 205 - Math.cos(arcRadians) * 62;
  const arcSweep = pitch >= 0 ? 1 : 0;

  return (
    <div className="mk-attitude">
      <div className="mk-attitude-viz">
        <svg
          viewBox="0 0 680 420"
          role="img"
          aria-label={`Simplified lunar lander schematic with the board tilted ${formatPitch(
            pitch,
          )}. The conceptual braking indicator is ${braking} percent.`}
          className="mk-attitude-svg"
        >
          <defs>
            <linearGradient id="mk-surface" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#202830" />
              <stop offset="100%" stopColor="#0a0f14" />
            </linearGradient>
            <marker
              id="mk-descent-arrow"
              markerWidth="8"
              markerHeight="8"
              refX="6"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L6,3 L0,6 Z" fill="currentColor" />
            </marker>
            <marker
              id="mk-thrust-arrow"
              markerWidth="8"
              markerHeight="8"
              refX="6"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L6,3 L0,6 Z" fill="currentColor" />
            </marker>
          </defs>

          <g className="mk-att-grid" aria-hidden="true">
            {[80, 160, 240, 320, 400, 480, 560, 640].map((x) => (
              <line key={`x-${x}`} x1={x} y1={34} x2={x} y2={330} />
            ))}
            {[80, 140, 200, 260, 320].map((y) => (
              <line key={`y-${y}`} x1={28} y1={y} x2={652} y2={y} />
            ))}
          </g>

          <path
            d="M0 338 Q 150 304 322 334 T 680 326 L 680 420 L 0 420 Z"
            fill="url(#mk-surface)"
            className="mk-att-surface"
          />
          <path
            d="M80 360 Q 120 346 160 360"
            className="mk-att-crater"
            fill="none"
          />
          <path
            d="M500 356 Q 548 340 596 358"
            className="mk-att-crater"
            fill="none"
          />

          <path
            d="M118 58 C 178 120 224 214 320 306"
            className="mk-att-descent-path"
            markerEnd="url(#mk-descent-arrow)"
            fill="none"
          />
          <text x="116" y="48" className="mk-att-svg-label">
            conceptual descent path
          </text>

          <line
            x1="330"
            y1="94"
            x2="330"
            y2="306"
            className="mk-att-reference"
          />
          <path
            d={`M 330 143 A 62 62 0 0 ${arcSweep} ${arcX} ${arcY}`}
            className="mk-att-arc"
            fill="none"
          />
          <text
            x={arcX + (pitch >= 0 ? 8 : -8)}
            y={arcY - 2}
            textAnchor={pitch >= 0 ? "start" : "end"}
            className="mk-att-svg-label mk-att-svg-label--green"
          >
            pitch
          </text>

          <g transform={`translate(330 205) rotate(${pitch})`}>
            <g className="mk-lander">
              <path
                d="M -24 -22 L 18 -22 L 30 -8 L 30 18 L 18 30 L -18 30 L -30 18 L -30 -8 Z"
                className="mk-lander-body"
              />
              <rect
                x="-13"
                y="-9"
                width="26"
                height="13"
                rx="2"
                className="mk-lander-window"
              />
              <path d="M -9 -22 L -9 -31 L 7 -31 L 7 -22" className="mk-lander-antenna" />
              <path d="M 7 -31 L 14 -40" className="mk-lander-antenna" />
              <circle cx="14" cy="-40" r="2.5" className="mk-lander-dish" />
              <path d="M -30 18 L -48 44 L -42 46" className="mk-lander-leg" />
              <path d="M 30 18 L 48 44 L 42 46" className="mk-lander-leg" />
              <path d="M -18 30 L -16 52 L -9 52" className="mk-lander-leg" />
              <path d="M 18 30 L 16 52 L 9 52" className="mk-lander-leg" />
              <path d="M -30 2 L -38 2" className="mk-lander-rcs" />
              <path d="M 30 2 L 38 2" className="mk-lander-rcs" />
              <path
                d={`M ${-plumeWidth} 34 L 0 ${34 + plumeLength} L ${plumeWidth} 34 Z`}
                className="mk-lander-plume"
              />
              <path
                d={`M ${-plumeWidth * 0.42} 34 L 0 ${34 + plumeLength * 0.7} L ${plumeWidth * 0.42} 34 Z`}
                className="mk-lander-plume-core"
              />
            </g>
          </g>

          <line
            x1="330"
            y1="316"
            x2="330"
            y2="356"
            className="mk-att-thrust-vector"
            markerEnd="url(#mk-thrust-arrow)"
          />
          <text x="344" y="346" className="mk-att-svg-label mk-att-svg-label--green">
            simulated braking thrust
          </text>

          <text x="40" y="394" className="mk-att-svg-label">
            lunar gravity · 1.62 m/s²
          </text>
          <text x="640" y="394" textAnchor="end" className="mk-att-svg-label">
            simplified lander schematic
          </text>
        </svg>
      </div>

      <div className="mk-attitude-panel">
        <div className="mk-attitude-readout">
          <div>
            <span className="mk-attitude-readout-label">
              <Compass size={13} strokeWidth={1.8} aria-hidden="true" />
              Pitch
            </span>
            <strong>{formatPitch(pitch)}</strong>
          </div>
          <div>
            <span className="mk-attitude-readout-label">
              <Gauge size={13} strokeWidth={1.8} aria-hidden="true" />
              Relative braking
            </span>
            <strong>{braking}%</strong>
          </div>
        </div>

        <label className="mk-attitude-control" htmlFor="mk-tilt">
          <span>Forward tilt</span>
          <output htmlFor="mk-tilt">{formatPitch(pitch)}</output>
        </label>
        <input
          id="mk-tilt"
          className="mk-slider"
          type="range"
          min={MIN_PITCH}
          max={MAX_PITCH}
          step={1}
          value={pitch}
          onChange={(event) => setPitch(Number(event.target.value))}
          aria-describedby="mk-tilt-note"
        />
        <div className="mk-attitude-scale" aria-hidden="true">
          <span>−20°</span>
          <span>0°</span>
          <span>+30°</span>
        </div>

        <div className="mk-attitude-meter" aria-hidden="true">
          <span style={{ width: `${braking}%` }} />
        </div>

        <div className="mk-attitude-hint">
          <span>More forward tilt</span>
          <span>More braking → slower descent</span>
        </div>

        <p className="mk-attitude-note" id="mk-tilt-note">
          The firmware reads pitch and roll through MPU6050_light's{" "}
          <code>getAngleX()</code> and <code>getAngleY()</code> calls. Forward
          tilt is mapped to simulated braking thrust against a modelled lunar
          gravity of 1.62 m/s². The relationship is intentionally simplified
          and is not a validated flight-dynamics or orbital-mechanics model.
        </p>
      </div>
    </div>
  );
}
