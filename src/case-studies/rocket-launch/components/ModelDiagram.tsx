function MiniMatrix({ idPrefix }: { idPrefix: string }) {
  return (
    <div className="cs-matrix" aria-hidden="true">
      {Array.from({ length: 128 }, (_, index) => {
        const active = (index * 7) % 13 < 3;
        return (
          <span
            key={`${idPrefix}-${index}`}
            className={active ? "is-active" : undefined}
          />
        );
      })}
    </div>
  );
}

function LatentVector() {
  return (
    <div className="cs-latent" aria-hidden="true">
      {Array.from({ length: 32 }, (_, index) => (
        <span key={index} />
      ))}
    </div>
  );
}

export function ModelDiagram() {
  return (
    <div className="cs-model-diagram">
      <div className="cs-model-flow">
        <div className="cs-model-node">
          <span className="cs-model-kicker">Input window</span>
          <MiniMatrix idPrefix="input" />
          <span className="cs-model-spec">16 timesteps × 33 features</span>
        </div>

        <span className="cs-model-arrow" aria-hidden="true">
          →
        </span>

        <div className="cs-model-node">
          <span className="cs-model-kicker">GRU encoder</span>
          <div className="cs-model-bars" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <span className="cs-model-spec">33 → 64 hidden</span>
          <span className="cs-model-detail">last hidden state</span>
        </div>

        <span className="cs-model-arrow" aria-hidden="true">
          →
        </span>

        <div className="cs-model-node cs-model-node--latent">
          <span className="cs-model-kicker">Latent z</span>
          <LatentVector />
          <span className="cs-model-spec">32 dimensions</span>
          <span className="cs-model-detail">tanh bottleneck</span>
        </div>

        <span className="cs-model-arrow" aria-hidden="true">
          →
        </span>

        <div className="cs-model-node">
          <span className="cs-model-kicker">GRU decoder</span>
          <div className="cs-model-bars cs-model-bars--reverse" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
          <span className="cs-model-spec">32 → 64 hidden</span>
          <span className="cs-model-detail">teacher-forced input</span>
        </div>

        <span className="cs-model-arrow" aria-hidden="true">
          →
        </span>

        <div className="cs-model-node">
          <span className="cs-model-kicker">Reconstruction</span>
          <MiniMatrix idPrefix="output" />
          <span className="cs-model-spec">16 × 33 again</span>
        </div>

        <span className="cs-model-arrow" aria-hidden="true">
          →
        </span>

        <div className="cs-model-node cs-model-node--score">
          <span className="cs-model-kicker">Score</span>
          <span className="cs-model-formula">MSE(x, x̂)</span>
          <span className="cs-model-spec">mean over 528 values</span>
          <span className="cs-model-detail">higher = less normal</span>
        </div>
      </div>
    </div>
  );
}
