import { useEffect, useRef, useState } from "react";
import { oledStrings, serialLog } from "../content";
import { drawMarginal } from "./diffusionArt";

function OledDigit() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      drawMarginal(canvasRef.current, 7, 0);
    }
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={28}
      height={28}
      className="td-oled-digit"
      role="img"
      aria-label="Illustrative 56 by 56 pixel field showing the digit 7 as it is laid out by the firmware. A glyph, not a model sample."
    />
  );
}

export function DevicePanel() {
  const [view, setView] = useState<"startup" | "digit">("startup");

  return (
    <div className="td-device">
      <div className="td-device-left">
        <div className="td-device-head">
          <span className="td-kicker">SSD1306 · 128 × 64 · I²C</span>
          <div className="td-device-toggle" role="group" aria-label="OLED view">
            <button
              type="button"
              className={view === "startup" ? "is-active" : undefined}
              aria-pressed={view === "startup"}
              onClick={() => setView("startup")}
            >
              Startup
            </button>
            <button
              type="button"
              className={view === "digit" ? "is-active" : undefined}
              aria-pressed={view === "digit"}
              onClick={() => setView("digit")}
            >
              Digit frame
            </button>
          </div>
        </div>

        <div className="td-oled">
          <div className="td-oled-bezel">
            {view === "startup" ? (
              <div className="td-oled-screen td-oled-screen--text">
                {oledStrings.startup.map((line, index) => (
                  <span
                    key={line}
                    className={`td-oled-line td-oled-line--${index}`}
                  >
                    {line}
                  </span>
                ))}
              </div>
            ) : (
              <div className="td-oled-screen">
                <OledDigit />
              </div>
            )}
            <span className="td-oled-glass" aria-hidden="true" />
          </div>
          <div className="td-oled-meta">
            <span>MONOCHROME</span>
            <span>{view === "startup" ? "BOOT" : "56 × 56 VIEW"}</span>
            <span>{view === "startup" ? "4 LINES" : "DIGIT 7"}</span>
          </div>
        </div>

        <p className="td-device-caption">
          Redrawn from <code>esp32/src/oled.cpp</code> draw calls. No photograph
          of the board or display exists in the repository. The digit is the
          same computed glyph used elsewhere on this page — not a model sample.
        </p>

        <p className="td-device-caption td-device-caption--warn">
          In the digit view, the 56 × 56 field occupies y = 2–58. The three text
          lines are drawn at y = 74, 86 and 96, below the 64-pixel frame, so they
          fall outside the visible area as written.
        </p>
      </div>

      <div className="td-console">
        <div className="td-console-bar">
          <span>serial · 115200 baud · Phase 8.3</span>
          <span className="td-console-live">VERBATIM</span>
        </div>
        <pre className="td-console-body" tabIndex={0} aria-label="Verbatim serial log excerpt from the Phase 8.3 hardware test">
          {serialLog.map((line) => (
            <span
              key={line}
              className={
                line.startsWith("ERROR") || line.startsWith("FATAL")
                  ? "td-console-line td-console-line--error"
                  : line.startsWith("WARNING")
                    ? "td-console-line td-console-line--warn"
                    : "td-console-line"
              }
            >
              {line}
            </span>
          ))}
        </pre>
        <p className="td-console-note">
          Excerpt from <code>PHASE8_3_ESP32_FLOAT32_HARDWARE_REPORT.md</code>.
          It is a saved report, not a live console feed.
        </p>
      </div>
    </div>
  );
}
