const SCALE = 327680;

const rows = [
  {
    id: "free",
    label: "Free heap at boot",
    value: 327460,
    display: "327,460 B · 319.79 KB",
    tone: "capacity",
  },
  {
    id: "block",
    label: "Largest contiguous free block",
    value: 110580,
    display: "110,580 B · 107.99 KB",
    tone: "capacity",
  },
  {
    id: "arena",
    label: "100 KB arena that did allocate",
    value: 102400,
    display: "102,400 B · 100 KB",
    tone: "allocated",
  },
  {
    id: "usable",
    label: "Usable after TFLM overhead",
    value: 87200,
    display: "87,200 B",
    tone: "usable",
  },
  {
    id: "need",
    label: "AllocateTensors() requirement",
    value: 101184,
    display: "101,184 B",
    tone: "need",
  },
] as const;

const REQUIREMENT_PERCENT = (101184 / SCALE) * 100;

export function MemoryBudget() {
  return (
    <div className="td-memory">
      <div className="td-memory-head">
        <div>
          <span className="td-kicker">Phase 8.3 · measured on device</span>
          <h3 className="td-h3">The arena is the wall</h3>
        </div>
        <div className="td-memory-deficit">
          <span>shortfall</span>
          <strong>−13,984 B</strong>
        </div>
      </div>

      <div className="td-memory-chart">
        <div className="td-memory-axis" aria-hidden="true">
          <span>0 B</span>
          <span>163,840 B</span>
          <span>327,680 B</span>
        </div>

        {rows.map((row) => (
          <div className={`td-memory-row td-memory-row--${row.tone}`} key={row.id}>
            <span className="td-memory-label">{row.label}</span>
            <span className="td-memory-track">
              <span
                className="td-memory-fill"
                style={{ width: `${(row.value / SCALE) * 100}%` }}
              />
              <span
                className="td-memory-marker"
                style={{ left: `${REQUIREMENT_PERCENT}%` }}
                aria-hidden="true"
              />
            </span>
            <span className="td-memory-value">{row.display}</span>
          </div>
        ))}
      </div>

      <div className="td-memory-legend">
        <span>
          <i className="td-memory-swatch td-memory-swatch--need" />
          dashed marker: 101,184 B required
        </span>
        <span>
          <i className="td-memory-swatch td-memory-swatch--usable" />
          red: usable capacity falls short
        </span>
      </div>

      <p className="td-memory-note">
        These bars share a byte scale but are not additive. The largest free
        block (110,580 B) is larger than the request, yet the arena's internal
        overhead leaves only 87,200 B for tensors. The allocator asked for
        101,184 B and stopped.
      </p>
    </div>
  );
}
