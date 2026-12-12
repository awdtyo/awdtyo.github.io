import type { DskyRow } from "../content";

interface DskyDisplayProps {
  program: string;
  verb: string;
  noun: string;
  rows: DskyRow[];
  status: string;
  label: string;
  size?: "hero" | "mission" | "compact";
  alarm?: boolean;
  className?: string;
}

export function DskyDisplay({
  program,
  verb,
  noun,
  rows,
  status,
  label,
  size = "mission",
  alarm = false,
  className,
}: DskyDisplayProps) {
  const registerSummary = rows
    .map((row) => `${row.label} ${row.value}${row.unit ? ` ${row.unit}` : ""}`)
    .join(". ");

  return (
    <div
      className={`mk-dsky mk-dsky--${size}${alarm ? " is-alarm" : ""}${
        className ? ` ${className}` : ""
      }`}
      role="img"
      aria-label={`${label}. Program ${program}. Verb ${verb}. Noun ${noun}. ${registerSummary}. ${
        alarm ? "Program alarm 1202." : status
      }`}
    >
      <div className="mk-dsky-housing">
        <span className="mk-dsky-screw mk-dsky-screw--tl" aria-hidden="true" />
        <span className="mk-dsky-screw mk-dsky-screw--tr" aria-hidden="true" />
        <span className="mk-dsky-screw mk-dsky-screw--bl" aria-hidden="true" />
        <span className="mk-dsky-screw mk-dsky-screw--br" aria-hidden="true" />

        <div className="mk-dsky-screen">
          <div className="mk-dsky-scanlines" aria-hidden="true" />
          <div className="mk-dsky-vignette" aria-hidden="true" />

          <div className="mk-dsky-top">
            <span className="mk-dsky-program">
              <span className="mk-dsky-micro">PROG</span>
              <strong>{program}</strong>
            </span>
            <span className="mk-dsky-comp">
              <span className="mk-dsky-comp-lamp" aria-hidden="true" />
              COMP ACTY
            </span>
          </div>

          <div className="mk-dsky-verbrow">
            <span>
              <span className="mk-dsky-micro">VERB</span>
              <strong>{verb}</strong>
            </span>
            <span>
              <span className="mk-dsky-micro">NOUN</span>
              <strong>{noun}</strong>
            </span>
          </div>

          <div className="mk-dsky-registers">
            {rows.map((row) => (
              <div className="mk-dsky-register" key={row.label}>
                <span className="mk-dsky-register-label">{row.label}</span>
                <span className="mk-dsky-register-value">
                  {row.value}
                  {row.unit ? (
                    <span className="mk-dsky-register-unit">{row.unit}</span>
                  ) : null}
                </span>
              </div>
            ))}
          </div>

          <div className="mk-dsky-statusrow">
            {alarm ? (
              <span className="mk-dsky-alarmbanner">PROG ALARM 1202</span>
            ) : (
              <span className="mk-dsky-status">{status}</span>
            )}
            <span className="mk-dsky-cursor" aria-hidden="true" />
          </div>
        </div>

        <div className="mk-dsky-plate" aria-hidden="true">
          <span>DSKY · DISPLAY &amp; KEYBOARD</span>
          <span>{label}</span>
        </div>
      </div>
    </div>
  );
}
