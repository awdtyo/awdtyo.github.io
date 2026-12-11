import { ArrowUpRight } from "lucide-react";
import { REPO_URL, specialists } from "../content";

export function SpecialistRoster() {
  return (
    <div className="sq-roster">
      <div className="sq-roster-head">
        <span className="sq-kicker">Registry roster</span>
        <span className="sq-roster-note">
          4 real · 1 incomplete · source of truth: backend/models/
        </span>
      </div>

      <div className="sq-roster-grid">
        {specialists.map((specialist) => {
          const incomplete = specialist.status === "incomplete";
          return (
            <article
              className={`sq-roster-card${incomplete ? " is-incomplete" : ""}`}
              key={specialist.name}
            >
              <div className="sq-roster-card-head">
                <h3>{specialist.name}</h3>
                <span className={`sq-badge sq-badge--${incomplete ? "stub" : "real"}`}>
                  {incomplete ? "Incomplete" : "Real"}
                </span>
              </div>
              <p className="sq-roster-role">{specialist.role}</p>
              <dl className="sq-roster-meta">
                <div>
                  <dt>Adapter</dt>
                  <dd>
                    <code>{specialist.adapter}</code>
                  </dd>
                </div>
                <div>
                  <dt>Task keys</dt>
                  <dd>{specialist.tasks}</dd>
                </div>
                <div>
                  <dt>Module</dt>
                  <dd>
                    <a
                      className="sq-inline-link"
                      href={`${REPO_URL}/blob/main/${specialist.module}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {specialist.module}
                      <ArrowUpRight size={12} strokeWidth={2} aria-hidden="true" />
                    </a>
                  </dd>
                </div>
              </dl>
            </article>
          );
        })}
      </div>

      <p className="sq-roster-footnote">
        The README's table labels grounding REAL; the module's{" "}
        <code>is_real()</code> returns <code>False</code> and every call returns
        a fixed placeholder box. This page follows the code.
      </p>
    </div>
  );
}
