import { CircleCheck, CircleX } from "lucide-react";
import { arenaAttempts } from "../content";

export function ArenaAttempts() {
  return (
    <div className="td-attempts">
      <div className="td-attempts-head">
        <span className="td-kicker">Allocation log</span>
        <span className="td-attempts-count">6 attempts</span>
      </div>

      <div className="td-attempts-table" role="table" aria-label="Tensor arena allocation attempts">
        <div className="td-attempts-row td-attempts-row--head" role="row">
          <span role="columnheader">#</span>
          <span role="columnheader">Size</span>
          <span role="columnheader">Allocation</span>
          <span role="columnheader">Result</span>
        </div>
        {arenaAttempts.map((attempt) => (
          <div className="td-attempts-row" role="row" key={attempt.attempt}>
            <span role="cell" className="td-attempts-index">
              {attempt.attempt}
            </span>
            <span role="cell" className="td-attempts-size">
              {attempt.size}
            </span>
            <span role="cell" className="td-attempts-method">
              <code>{attempt.method}</code>
            </span>
            <span
              role="cell"
              className={`td-attempts-result td-attempts-result--${attempt.outcome}`}
            >
              {attempt.outcome === "pass" ? (
                <CircleCheck size={14} strokeWidth={2} aria-hidden="true" />
              ) : (
                <CircleX size={14} strokeWidth={2} aria-hidden="true" />
              )}
              {attempt.result}
            </span>
          </div>
        ))}
      </div>

      <p className="td-attempts-note">
        The only successful allocation was the smallest one, and it failed the
        next call. A larger arena cannot be requested because the heap has no
        contiguous run that size.
      </p>
    </div>
  );
}
