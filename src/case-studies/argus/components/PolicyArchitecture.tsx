import { useState } from "react";
import { Cpu, GitBranch, Sigma } from "lucide-react";
import { ppoConfig } from "../content";

type Focus = "both" | "policy" | "value";

const LAYERS = [
  { shape: "15 → 128", dots: 12, activation: "Tanh" },
  { shape: "128 → 128", dots: 12, activation: "Tanh" },
  { shape: "128 → 2", dots: 2, activation: "Softmax" },
];

const VALUE_LAYERS = [
  { shape: "15 → 128", dots: 12, activation: "Tanh" },
  { shape: "128 → 128", dots: 12, activation: "Tanh" },
  { shape: "128 → 1", dots: 1, activation: "Linear" },
];

function NeuronStrip({ count }: { count: number }) {
  return (
    <span className="arg-neuron-strip" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className="arg-neuron" />
      ))}
    </span>
  );
}

function BranchLayers({
  layers,
  tone,
}: {
  layers: typeof LAYERS;
  tone: "policy" | "value";
}) {
  return (
    <div className={`arg-branch-layers arg-branch-layers--${tone}`}>
      {layers.map((layer, index) => (
        <div className="arg-branch-layer" key={layer.shape}>
          <span className="arg-branch-layer-index">{String(index + 1).padStart(2, "0")}</span>
          <div className="arg-branch-layer-body">
            <span className="arg-branch-layer-shape">{layer.shape}</span>
            <NeuronStrip count={layer.dots} />
          </div>
          <span className="arg-branch-layer-activation">{layer.activation}</span>
        </div>
      ))}
    </div>
  );
}

export function PolicyArchitecture() {
  const [focus, setFocus] = useState<Focus>("both");

  return (
    <div className="arg-policy">
      <div className="arg-policy-toolbar">
        <span className="arg-kicker">Architecture reveal</span>
        <div className="arg-policy-focus" role="group" aria-label="Highlight a network branch">
          {([
            ["both", "Both trunks"],
            ["policy", "Policy head"],
            ["value", "Value head"],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={focus === id ? "is-active" : undefined}
              onClick={() => setFocus(id)}
              aria-pressed={focus === id}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className={`arg-policy-diagram arg-policy-diagram--${focus}`}>
        <div className="arg-policy-input">
          <span className="arg-policy-input-kicker">input</span>
          <strong>sₜ</strong>
          <span>15 dimensions</span>
          <div className="arg-policy-input-cells" aria-hidden="true">
            {Array.from({ length: 15 }, (_, index) => (
              <span key={index} />
            ))}
          </div>
        </div>

        <div className="arg-policy-fork" aria-hidden="true">
          <span className="arg-fork-left" />
          <span className="arg-fork-right" />
        </div>

        <div className="arg-policy-branches">
          <article className="arg-policy-branch arg-policy-branch--policy">
            <header>
              <div className="arg-branch-title">
                <GitBranch size={15} strokeWidth={1.8} aria-hidden="true" />
                <h4>Policy trunk</h4>
              </div>
              <span className="arg-branch-role">πθ(a | s)</span>
            </header>
            <p>
              Converts the state into two logits. Softmax turns them into the
              probability of <strong>Skip</strong> or <strong>Image</strong>.
            </p>
            <BranchLayers layers={LAYERS} tone="policy" />
            <div className="arg-branch-output">
              <span>Softmax</span>
              <div>
                <span className="arg-output-chip">Skip · 0</span>
                <span className="arg-output-chip arg-output-chip--active">Image · 1</span>
              </div>
            </div>
          </article>

          <article className="arg-policy-branch arg-policy-branch--value">
            <header>
              <div className="arg-branch-title">
                <Sigma size={15} strokeWidth={1.8} aria-hidden="true" />
                <h4>Value trunk</h4>
              </div>
              <span className="arg-branch-role">Vθ(s)</span>
            </header>
            <p>
              Estimates expected future return from the current state. It is
              not used to choose the action; it is used to estimate advantage.
            </p>
            <BranchLayers layers={VALUE_LAYERS} tone="value" />
            <div className="arg-branch-output">
              <span>Scalar</span>
              <div>
                <span className="arg-output-chip">V(s) ∈ ℝ</span>
              </div>
            </div>
          </article>
        </div>

        <div className="arg-policy-foot">
          <span>
            <Cpu size={13} strokeWidth={1.8} aria-hidden="true" />
            Separate feedforward trunks · no shared preprocessing
          </span>
          <span>≈49k parameters reported · CPU inference</span>
        </div>
      </div>

      <div className="arg-policy-roles">
        <div>
          <span className="arg-policy-role-index">01</span>
          <h4>Policy</h4>
          <p>
            Chooses Image or Skip from the 15-D observation. In PPO this is a
            stochastic categorical distribution during training; at evaluation
            the highest-probability action is used.
          </p>
        </div>
        <div>
          <span className="arg-policy-role-index">02</span>
          <h4>Value function</h4>
          <p>
            Predicts the discounted return from a state. The difference between
            the observed return and this prediction becomes the advantage that
            pushes the policy up or down.
          </p>
        </div>
        <div>
          <span className="arg-policy-role-index">03</span>
          <h4>PPO update</h4>
          <p>
            Reuses each rollout for several epochs, but clips the probability
            ratio so a single update cannot move the policy arbitrarily far from
            the one that collected the data.
          </p>
        </div>
      </div>

      <div className="arg-ppo-objective">
        <span className="arg-ppo-objective-label">clipped surrogate objective</span>
        <code>
          L<sup>CLIP</sup>(θ) = E<sub>t</sub>[ min( r<sub>t</sub>(θ) Â<sub>t</sub>,
          clip(r<sub>t</sub>(θ), 1 − ε, 1 + ε) Â<sub>t</sub> ) ]
        </code>
        <span className="arg-ppo-objective-note">ε = 0.2</span>
      </div>

      <div className="arg-policy-config" aria-label="PPO configuration">
        {ppoConfig.slice(0, 8).map((item) => (
          <div key={item.label}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </div>

      <p className="arg-figure-caption">
        The architecture is the Stable-Baselines3 <code>MlpPolicy</code> with{" "}
        <code>net_arch=dict(pi=[128, 128], vf=[128, 128])</code>. The parameter
        count follows the repository README. The trained checkpoint is generated
        locally by <code>train_ppo.py</code> and is not part of the public
        repository; this page does not claim to run it.
      </p>
    </div>
  );
}
