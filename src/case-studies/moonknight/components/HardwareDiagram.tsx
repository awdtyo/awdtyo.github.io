import { Cpu, Monitor, Radio } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { hardwareComponents, wiringRows } from "../content";
import type { HardwareComponent } from "../content";

const ICONS: Record<HardwareComponent["key"], LucideIcon> = {
  sensor: Radio,
  mcu: Cpu,
  display: Monitor,
};

function HardwareNode({ component }: { component: HardwareComponent }) {
  const Icon = ICONS[component.key];

  return (
    <article className={`mk-hw-node mk-hw-node--${component.key}`}>
      <div className="mk-hw-node-head">
        <span className="mk-hw-index">{component.index}</span>
        <span className="mk-hw-icon" aria-hidden="true">
          <Icon size={19} strokeWidth={1.7} />
        </span>
      </div>
      <h3>{component.name}</h3>
      <p className="mk-hw-role">{component.role}</p>
      <p className="mk-hw-detail">{component.detail}</p>
      <span className="mk-hw-badge">{component.badge}</span>
    </article>
  );
}

function SignalLink({ label }: { label: string }) {
  return (
    <div className="mk-hw-link" aria-hidden="true">
      <span className="mk-hw-link-line" />
      <span className="mk-hw-link-pulse" />
      <span className="mk-hw-link-label">{label}</span>
    </div>
  );
}

export function HardwareDiagram() {
  const sensor = hardwareComponents[0];
  const mcu = hardwareComponents[1];
  const display = hardwareComponents[2];

  return (
    <div className="mk-hardware">
      <div className="mk-hardware-flow">
        <HardwareNode component={sensor} />
        <SignalLink label="I²C" />
        <HardwareNode component={mcu} />
        <SignalLink label="I²C" />
        <HardwareNode component={display} />
      </div>

      <div className="mk-bus" aria-label="Shared I2C bus">
        <div className="mk-bus-head">
          <span className="mk-bus-title">Shared I²C bus</span>
          <span className="mk-bus-meta">SDA · GPIO21 / SCL · GPIO22</span>
        </div>
        <div className="mk-bus-rails">
          <div className="mk-bus-rail">
            <span className="mk-bus-rail-name">SDA</span>
            <span className="mk-bus-track">
              <span className="mk-bus-node">0x3C</span>
              <span className="mk-bus-node">0x68</span>
            </span>
          </div>
          <div className="mk-bus-rail">
            <span className="mk-bus-rail-name">SCL</span>
            <span className="mk-bus-track">
              <span className="mk-bus-node">0x3C</span>
              <span className="mk-bus-node">0x68</span>
            </span>
          </div>
        </div>
        <div className="mk-bus-devices">
          <span>SSD1306 · display</span>
          <span>MPU6050 · sensor</span>
          <span>3.3 V · common ground</span>
        </div>
      </div>

      <div className="mk-wiring">
        <div className="mk-wiring-head">
          <span className="mk-kicker">Documented wiring</span>
          <span className="mk-wiring-meta">4 conductors · one bus</span>
        </div>
        <div className="mk-table-wrap">
          <table className="mk-wiring-table">
            <caption className="sr-only">
              Wiring between the ESP32, SSD1306 OLED and MPU6050 as documented
              in the MoonKnight README.
            </caption>
            <thead>
              <tr>
                <th scope="col">ESP32</th>
                <th scope="col">OLED</th>
                <th scope="col">MPU6050</th>
                <th scope="col">Connection</th>
              </tr>
            </thead>
            <tbody>
              {wiringRows.map((row) => (
                <tr key={row.pin}>
                  <th scope="row" data-label="ESP32">
                    {row.pin}
                  </th>
                  <td data-label="OLED">{row.oled}</td>
                  <td data-label="MPU6050">{row.mpu}</td>
                  <td data-label="Connection">{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
