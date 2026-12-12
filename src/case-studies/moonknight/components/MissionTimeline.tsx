import { useState } from "react";
import type { KeyboardEvent } from "react";
import { ArrowRight, CircleDot } from "lucide-react";
import { missionPhases } from "../content";
import { DskyDisplay } from "./DskyDisplay";

const DEFAULT_PHASE = "p63";

export function MissionTimeline() {
  const [activeId, setActiveId] = useState(DEFAULT_PHASE);

  const active =
    missionPhases.find((phase) => phase.id === activeId) ?? missionPhases[0];

  const selectPhase = (index: number) => {
    const next = missionPhases[index];
    if (!next) return;
    setActiveId(next.id);
    document.getElementById(`mk-program-${next.id}`)?.focus();
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const lastIndex = missionPhases.length - 1;
    let nextIndex: number | null = null;

    switch (event.key) {
      case "ArrowDown":
      case "ArrowRight":
        nextIndex = index === lastIndex ? 0 : index + 1;
        break;
      case "ArrowUp":
      case "ArrowLeft":
        nextIndex = index === 0 ? lastIndex : index - 1;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = lastIndex;
        break;
      default:
        return;
    }

    event.preventDefault();
    selectPhase(nextIndex);
  };

  return (
    <div className="mk-mission">
      <div className="mk-mission-log">
        <div className="mk-mission-log-head">
          <span className="mk-kicker">Program sequence</span>
          <span className="mk-mission-log-meta">5 states · select a phase</span>
        </div>

        <div
          className="mk-mission-tabs"
          role="tablist"
          aria-label="Apollo 11 descent program sequence"
          aria-orientation="vertical"
        >
          {missionPhases.map((phase, index) => {
            const isActive = phase.id === active.id;

            return (
              <button
                type="button"
                key={phase.id}
                id={`mk-program-${phase.id}`}
                className={`mk-mission-tab${isActive ? " is-active" : ""}`}
                role="tab"
                aria-selected={isActive}
                aria-controls="mk-mission-panel"
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveId(phase.id)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                <span className="mk-mission-tab-node" aria-hidden="true">
                  <CircleDot size={11} strokeWidth={1.8} />
                </span>
                <span className="mk-mission-tab-main">
                  <span className="mk-mission-tab-code">P{phase.program}</span>
                  <span className="mk-mission-tab-copy">
                    <strong>{phase.title}</strong>
                    <small>{phase.summary}</small>
                  </span>
                </span>
                <span className="mk-mission-tab-state">{phase.state}</span>
              </button>
            );
          })}
        </div>

        <p className="mk-mission-log-note">
          The sequence is a simulation of the documented program flow, not a
          replay of original AGC flight software.
        </p>
      </div>

      <div
        className="mk-mission-panel"
        id="mk-mission-panel"
        role="tabpanel"
        aria-labelledby={`mk-program-${active.id}`}
      >
        <div className="mk-mission-panel-bar">
          <span className="mk-panel-label">
            <CircleDot size={12} strokeWidth={1.8} aria-hidden="true" />
            Recreated mission display
          </span>
          <span className="mk-panel-meta">SSD1306 · 128 × 64</span>
        </div>

        <div className="mk-mission-display" key={active.id}>
          <DskyDisplay
            program={active.program}
            verb={active.verb}
            noun={active.noun}
            rows={active.rows}
            status={active.status}
            label={`Program ${active.program} display`}
            size="mission"
          />
        </div>

        <div className="mk-mission-detail" key={`${active.id}-detail`}>
          <div className="mk-mission-detail-head">
            <div>
              <span className="mk-kicker">Program {active.program}</span>
              <h3>{active.title}</h3>
            </div>
            <span className="mk-mission-vn">{active.verbNoun}</span>
          </div>
          <p>{active.detail}</p>
          <p className="mk-mission-note">{active.note}</p>
        </div>

        <div className="mk-mission-panel-foot">
          <span>Browser re-creation · not live hardware</span>
          <a href="#gestures">
            How the phase advances
            <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
