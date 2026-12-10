import { useEffect, useRef, useState } from "react";
import { ddimSequences, inputChannels, samplerNotes } from "../content";
import { alphaBarAt, drawMarginal } from "./diffusionArt";

const STEP_OPTIONS = [8, 16, 32] as const;

function ExplorerCanvas({ digit, timestep }: { digit: number; timestep: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      drawMarginal(canvasRef.current, digit, timestep);
    }
  }, [digit, timestep]);

  return (
    <canvas
      ref={canvasRef}
      width={28}
      height={28}
      className="td-explorer-canvas"
      role="img"
      aria-label={`Forward marginal for digit ${digit} at timestep ${timestep}. Square-root alpha bar ${Math.sqrt(
        alphaBarAt(timestep),
      ).toFixed(4)}.`}
    />
  );
}

function nearestStep(timestep: number, sequence: number[]): number {
  return sequence.reduce((closest, value) =>
    Math.abs(value - timestep) < Math.abs(closest - timestep) ? value : closest,
  );
}

export function DiffusionExplorer() {
  const [digit, setDigit] = useState(3);
  const [timestep, setTimestep] = useState(570);
  const [steps, setSteps] = useState<number>(8);

  const alphaBar = alphaBarAt(timestep);
  const signal = Math.sqrt(alphaBar);
  const noise = Math.sqrt(1 - alphaBar);
  const sequence = ddimSequences[steps];
  const nearest = nearestStep(timestep, sequence);
  const isExact = nearest === timestep;

  return (
    <div className="td-explorer">
      <div className="td-explorer-head">
        <span className="td-explorer-kicker">Interactive · forward process</span>
        <span className="td-explorer-count">
          {sequence.length} network evaluations planned
        </span>
      </div>

      <div className="td-explorer-grid">
        <div className="td-explorer-stage">
          <div className="td-explorer-window">
            <ExplorerCanvas digit={digit} timestep={timestep} />
            <span className="td-explorer-window-label td-explorer-window-label--tl">
              x_t
            </span>
            <span className="td-explorer-window-label td-explorer-window-label--br">
              t {timestep}
            </span>
          </div>
          <p className="td-explorer-caption">
            Forward marginal at 28 × 28. The pixel grid is displayed at 1:1 and
            scaled with nearest-neighbour interpolation.
          </p>
        </div>

        <div className="td-explorer-controls">
          <div className="td-control">
            <span className="td-control-label" id="td-digit-label">
              Class
            </span>
            <div
              className="td-digit-grid"
              role="group"
              aria-labelledby="td-digit-label"
            >
              {Array.from({ length: 10 }, (_, value) => (
                <button
                  key={value}
                  type="button"
                  className={`td-digit${digit === value ? " is-active" : ""}`}
                  aria-pressed={digit === value}
                  onClick={() => setDigit(value)}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>

          <div className="td-control">
            <div className="td-control-head">
              <label className="td-control-label" htmlFor="td-timestep">
                Timestep
              </label>
              <output className="td-control-value" htmlFor="td-timestep">
                t = {timestep}
              </output>
            </div>
            <input
              id="td-timestep"
              className="td-slider"
              type="range"
              min={0}
              max={999}
              step={1}
              value={timestep}
              onChange={(event) => setTimestep(Number(event.target.value))}
              aria-valuetext={`Timestep ${timestep}, alpha bar ${alphaBar.toFixed(
                5,
              )}`}
            />
            <div className="td-slider-scale" aria-hidden="true">
              <span>0 · x₀</span>
              <span>500</span>
              <span>999 · noise</span>
            </div>
          </div>

          <div className="td-control">
            <span className="td-control-label" id="td-steps-label">
              DDIM steps
            </span>
            <div
              className="td-segmented"
              role="group"
              aria-labelledby="td-steps-label"
            >
              {STEP_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`td-segmented-option${
                    steps === option ? " is-active" : ""
                  }`}
                  aria-pressed={steps === option}
                  onClick={() => setSteps(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <dl className="td-readouts">
            <div>
              <dt>ᾱ_t</dt>
              <dd>{alphaBar < 0.001 ? alphaBar.toExponential(3) : alphaBar.toFixed(5)}</dd>
            </div>
            <div>
              <dt>√ᾱ_t · signal</dt>
              <dd>{signal.toFixed(4)}</dd>
            </div>
            <div>
              <dt>√(1 − ᾱ_t) · noise</dt>
              <dd>{noise.toFixed(4)}</dd>
            </div>
            <div>
              <dt>t / 1,000</dt>
              <dd>{(timestep / 1000).toFixed(3)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="td-explorer-stack">
        <span className="td-explorer-stack-label">12-channel model input</span>
        <div className="td-channel-chips">
          {inputChannels.map((channel) => (
            <span className="td-channel-chip" key={channel.label}>
              <strong>{channel.index}</strong>
              <span>{channel.label}</span>
              <small>{channel.detail}</small>
            </span>
          ))}
        </div>
      </div>

      <div className="td-ddim">
        <div className="td-ddim-head">
          <span className="td-control-label">
            DDIM schedule · {steps} steps · endpoint-inclusive
          </span>
          <span className="td-ddim-note">
            {isExact
              ? `t ${timestep} is evaluated`
              : `nearest evaluated step: t ${nearest}`}
          </span>
        </div>
        <div className="td-ddim-track" aria-label="DDIM timestep sequence">
          {sequence.map((value) => (
            <button
              key={value}
              type="button"
              className={`td-ddim-step${
                value === nearest ? " is-near" : ""
              }${value === timestep ? " is-exact" : ""}`}
              onClick={() => setTimestep(value)}
              aria-label={`Set timestep to ${value}`}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      <ul className="td-explorer-notes">
        {samplerNotes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </div>
  );
}
