import { useEffect, useRef } from "react";
import { ddimSequences } from "../content";
import { alphaBarAt, drawMarginal } from "./diffusionArt";

const STEPS = 8;
const DIGIT = 3;
const FRAMES = ddimSequences[STEPS];

function Frame({ timestep }: { timestep: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      drawMarginal(canvasRef.current, DIGIT, timestep);
    }
  }, [timestep]);

  const alphaBar = alphaBarAt(timestep);

  return (
    <figure className="td-hero-frame">
      <div className="td-hero-frame-window">
        <canvas
          ref={canvasRef}
          width={28}
          height={28}
          role="img"
          aria-label={`Illustrative frame at timestep ${timestep}: forward marginal with square-root alpha bar ${alphaBar.toExponential(2)}.`}
        />
      </div>
      <figcaption>
        <span className="td-hero-frame-t">t {timestep}</span>
        <span className="td-hero-frame-alpha">
          ᾱ {alphaBar < 0.001 ? alphaBar.toExponential(1) : alphaBar.toFixed(3)}
        </span>
      </figcaption>
    </figure>
  );
}

export function HeroDenoise() {
  return (
    <div className="td-hero-panel">
      <div className="td-panel-bar">
        <span className="td-panel-bar-group">
          <span className="td-pulse" aria-hidden="true" />
          Forward marginal · Read right
        </span>
        <span>DDIM 8 steps</span>
      </div>

      <div className="td-hero-strip">
        {FRAMES.map((timestep) => (
          <Frame key={timestep} timestep={timestep} />
        ))}
      </div>

      <div className="td-hero-axis" aria-hidden="true">
        <span>τ = 999 · noise</span>
        <span className="td-hero-axis-line" />
        <span>τ = 0 · x₀</span>
      </div>

      <div className="td-panel-foot">
        <span>Digit 3 · Fixed glyph</span>
        <span>Linear β 1e-4 → 0.02</span>
        <span className="td-panel-foot-accent">Computed, not sampled</span>
      </div>
    </div>
  );
}
