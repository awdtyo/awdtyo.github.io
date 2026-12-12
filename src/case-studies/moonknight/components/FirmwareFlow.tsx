import { RefreshCw, Wrench } from "lucide-react";
import { firmwareStages, i2cAddresses, libraries } from "../content";

export function FirmwareFlow() {
  return (
    <div className="mk-firmware">
      <div className="mk-firmware-head">
        <span className="mk-kicker">Interaction pipeline</span>
        <span className="mk-firmware-head-meta">
          Runs in a loop while the board is powered
        </span>
      </div>

      <ol className="mk-firmware-flow">
        {firmwareStages.map((stage, index) => (
          <li className="mk-firmware-step" key={stage.index}>
            <div className="mk-firmware-node" aria-hidden="true">
              {stage.index}
            </div>
            <div className="mk-firmware-card">
              <span className="mk-firmware-meta">{stage.meta}</span>
              <h3>{stage.title}</h3>
              <p>{stage.detail}</p>
            </div>
            {index < firmwareStages.length - 1 ? (
              <span className="mk-firmware-connector" aria-hidden="true" />
            ) : null}
          </li>
        ))}
      </ol>

      <div className="mk-firmware-loop">
        <RefreshCw size={14} strokeWidth={1.8} aria-hidden="true" />
        <span>
          The loop repeats: sensor read → gesture check → possible state change
          → display refresh.
        </span>
      </div>

      <div className="mk-firmware-grid">
        <section className="mk-firmware-block" aria-labelledby="mk-libraries-title">
          <div className="mk-firmware-block-head">
            <Wrench size={16} strokeWidth={1.8} aria-hidden="true" />
            <h3 id="mk-libraries-title">Documented libraries</h3>
          </div>
          <ul className="mk-library-list">
            {libraries.map((library) => (
              <li key={library.name}>
                <strong>{library.name}</strong>
                <span>{library.role}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mk-firmware-block" aria-labelledby="mk-address-title">
          <div className="mk-firmware-block-head">
            <span className="mk-address-dot" aria-hidden="true" />
            <h3 id="mk-address-title">I²C addresses</h3>
          </div>
          <ul className="mk-address-list">
            {i2cAddresses.map((item) => (
              <li key={item.device}>
                <span>{item.device}</span>
                <strong>{item.address}</strong>
                <small>{item.note}</small>
              </li>
            ))}
          </ul>
          <p className="mk-address-note">
            An MPU6050 can appear at 0x69 if AD0 is high. Pull AD0 to GND for
            the standard 0x68 address.
          </p>
        </section>
      </div>

      <div className="mk-calibration-note">
        <span className="mk-calibration-mark" aria-hidden="true" />
        <div>
          <h3>Calibration is a physical procedure</h3>
          <p>
            <code>mpu.calcOffsets()</code> runs during <code>setup()</code>.
            The board must remain still and approximately level while the
            offsets are calculated; the serial monitor prints when calibration
            starts and finishes.
          </p>
        </div>
      </div>
    </div>
  );
}
