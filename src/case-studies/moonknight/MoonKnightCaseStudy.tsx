import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Code,
  FileText,
  Gauge,
  Monitor,
  TriangleAlert,
} from "lucide-react";
import { AttitudeDiagram } from "./components/AttitudeDiagram";
import { DskyDisplay } from "./components/DskyDisplay";
import { FirmwareFlow } from "./components/FirmwareFlow";
import { GestureExplorer } from "./components/GestureExplorer";
import { HardwareDiagram } from "./components/HardwareDiagram";
import { MissionTimeline } from "./components/MissionTimeline";
import { Reveal } from "./components/Reveal";
import {
  DEMO_GIF_URL,
  PROJECTS_URL,
  README_URL,
  REPO_URL as MK_REPO_URL,
  caseStudySections,
  fieldNotes,
  missionPhases,
  overviewCaveats,
  projectFacts,
  provenance,
  sourceNotes,
} from "./content";
import { useCaseStudyMeta } from "./useCaseStudyMeta";
import {
  GlassHero,
  GlassSection,
  GlassSubblock,
  GlassCallout,
} from "@/components/case-studies/liquid-glass";
import { GlassSubnav, type SubnavSection } from "@/components/case-studies/liquid-glass";
import "./MoonKnight.css";
import "@/components/case-studies/liquid-glass/case-study-glass.css";

const heroRows = [
  { label: "ALT", value: "16945", unit: "M" },
  { label: "RATE", value: "77.5", unit: "M/S" },
  { label: "ATT", value: "-09 / -101", unit: "P/R" },
];

const alarmRows = [
  { label: "ALT", value: "16945", unit: "M" },
  { label: "RATE", value: "77.5", unit: "M/S" },
  { label: "ACTION", value: "TAP TO ACK" },
];

const closingPhase = missionPhases[missionPhases.length - 1];

const provenanceTones = ["inherited", "original", "browser"] as const;

export function MoonKnightCaseStudy() {
  useCaseStudyMeta();

  return (
    <main id="main-content" className="mk-root">
      <span id="top" aria-hidden="true" />
        <GlassSubnav
          sections={[...caseStudySections] as SubnavSection[]}
          projectsUrl={PROJECTS_URL}
          repoUrl={MK_REPO_URL}
          repoLabel="MoonKnight repository"
          accentColor="var(--mk-phos)"
        />

      <article className="mk-article">
        <GlassHero
          eyebrow="Case study / Aerospace interface"
          status="Breadboard build · repository photograph"
          title="MoonKnight"
          titleAccent="Apollo 11 descent, rebuilt on a desk"
          lede="An ESP32 stands in for the Apollo Guidance Computer. A 128 × 64 OLED becomes the DSKY. An MPU6050 turns a tap on the board into the crew&rsquo;s PRO key. This is not a port of the AGC assembly &mdash; it is a physical study of the interface and the shape of the descent."
          actions={[
            {
              label: "Read the descent",
              href: "#mission",
              variant: "primary",
              scrollTo: "mission",
            },
            {
              label: "Hardware",
              href: "#hardware",
              variant: "ghost",
              scrollTo: "hardware",
            },
            {
              label: "Repository",
              href: MK_REPO_URL,
              variant: "ghost",
              external: true,
            },
          ]}
          meta={[
            { label: "Role", value: "Interface, firmware, hardware build" },
            { label: "Stack", value: "ESP32 · Arduino C++ · I²C" },
            { label: "Scope", value: "One board · five descent programs" },
          ]}
          facts={projectFacts}
          visual={
            <div className="mk-hero-panel">
              <div className="mk-panel-bar">
                <span className="mk-panel-bar-group">
                  <span className="mk-pulse" aria-hidden="true" />
                  Re-created DSKY
                </span>
                <span>P63 · V16N63</span>
              </div>

              <div className="mk-hero-dsky">
                <DskyDisplay
                  program="63"
                  verb="16"
                  noun="63"
                  rows={heroRows}
                  status="BRAKING · TAP = NEXT"
                  label="P63 braking phase display"
                  size="hero"
                />
              </div>

              <div className="mk-panel-foot">
                <span>SSD1306 layout · 128 × 64</span>
                <span className="mk-panel-foot-accent">
                  Browser re-creation
                </span>
              </div>
            </div>
          }
          visualClassName="mk-hero-visual"
          accentColor="var(--mk-phos)"
        />

        <GlassSection id="overview" index="01" label="Overview" bordered={false}>
          <Reveal>
            <span className="mk-kicker">The brief</span>
            <h2 id="overview-title" className="mk-h2">
              A spacecraft interface, <em>rebuilt from a desk.</em>
            </h2>
          </Reveal>

          <div className="mk-prose-split">
            <div className="mk-prose">
              <p className="mk-lede">
                The DSKY was the Apollo crew&rsquo;s window into the guidance
                computer: a small keyboard, a row of warning lights and
                numeric displays with a strict verb/noun grammar. MoonKnight
                reduces that interface to the parts an ESP32 can honestly
                drive &mdash; a program number, a verb/noun pair, three
                register-style readouts and a status line.
              </p>
              <p>
                The build follows the documented descent sequence: P00
                standby, P63 braking, P64 approach, P66 rate of descent and
                P68 landing confirmed. A single tap advances the sequence; a
                double tap resets it. There are no physical buttons in the
                gesture-based model. The board itself is the input device.
              </p>
              <p>
                The appeal is not that a microcontroller can imitate a
                1960s spacecraft computer. It cannot. The appeal is that the
                interaction survives the translation: a human taps a machine,
                the machine answers with a verb and a noun, and the mission
                moves one state closer to the surface.
              </p>
            </div>

            <GlassCallout
              kicker={<><TriangleAlert size={15} strokeWidth={2} aria-hidden="true" /> Scope notes</>}
            >
              {overviewCaveats.map((caveat) => (
                <li key={caveat}>{caveat}</li>
              ))}
            </GlassCallout>
          </div>

          <div className="mk-provenance" aria-label="Source provenance">
            {provenance.map((item, index) => (
              <article
                className={`mk-prov-card mk-prov-card--${provenanceTones[index]}`}
                key={item.title}
              >
                <span className="mk-prov-label">{item.label}</span>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </GlassSection>

        <GlassSection id="hardware" index="02" label="Hardware" bordered>
          <Reveal>
            <span className="mk-kicker">Hardware / one addressed bus</span>
            <h2 id="hardware-title" className="mk-h2">
              Three parts, <em>four wires.</em>
            </h2>
          </Reveal>

          <p className="mk-section-lede">
            The ESP32, OLED and IMU share a single I²C bus. The display answers
            at <code>0x3C</code>; the MPU6050 answers at <code>0x68</code>.
            Both devices run from 3.3 V, and the sensor is the only input in the
            documented gesture model.
          </p>

          <HardwareDiagram />

          <GlassSubblock>
            <div className="mk-note-strip">
              <span className="mk-note-strip-mark" aria-hidden="true" />
              <p>
                The README is explicit about the rail: confirm 3.3 V at VCC, not
                5 V. The OLED and sensor share SDA on GPIO21 and SCL on GPIO22,
                with a common ground.
              </p>
            </div>
          </GlassSubblock>
        </GlassSection>

        <GlassSection id="mission" index="03" label="Mission" bordered>
          <Reveal>
            <span className="mk-kicker">Program sequence / P00 → P68</span>
            <h2 id="mission-title" className="mk-h2">
              Five states, <em>one descent.</em>
            </h2>
          </Reveal>

          <p className="mk-section-lede">
            Select a program to move through the documented sequence. Each
            panel pairs the re-created display with what the README records
            about that phase. Where the repository has no screen capture, the
            register values stay blank.
          </p>

          <MissionTimeline />

          <GlassSubblock>
            <div className="mk-mission-explain">
              <div>
                <span className="mk-kicker">Reading V16N63</span>
                <h3>Verb selects the action. Noun selects the data.</h3>
                <p>
                  The README identifies <code>V16N63</code> as the braking-phase
                  display: altitude, altitude rate and forward velocity. The
                  re-creation keeps the project&rsquo;s photographed layout
                  &mdash; altitude, rate and the pitch/roll line &mdash; rather
                  than adding a field the hardware frame does not show.
                </p>
              </div>
              <dl className="mk-mission-keys">
                <div>
                  <dt>VERB 16</dt>
                  <dd>Monitor decimal registers</dd>
                </div>
                <div>
                  <dt>NOUN 63</dt>
                  <dd>Landing-phase variables</dd>
                </div>
                <div>
                  <dt>PHOTO FRAME</dt>
                  <dd>V06N63 · ALT 16945 M</dd>
                </div>
              </dl>
            </div>
          </GlassSubblock>
        </GlassSection>

        <GlassSection id="gestures" index="04" label="Gestures" bordered>
          <Reveal>
            <span className="mk-kicker">Control / accelerometer input</span>
            <h2 id="gestures-title" className="mk-h2">
              No buttons. <em>A tap is the keyboard.</em>
            </h2>
          </Reveal>

          <p className="mk-section-lede">
            The firmware watches the accelerometer magnitude against the
            gravity baseline. A sharp disturbance above the threshold opens a
            timing question: is this one tap, or the first half of two? The
            answer decides whether the mission advances or resets.
          </p>

          <GestureExplorer />

          <GlassSubblock>
            <div className="mk-gesture-aside">
              <div className="mk-gesture-aside-item">
                <span className="mk-aside-index">A</span>
                <div>
                  <h3>The 500 ms cost</h3>
                  <p>
                    A single tap cannot be reported immediately. The firmware
                    waits for the double-tap window to close so it can rule out a
                    second crossing. The delay is deliberate, not lag.
                  </p>
                </div>
              </div>
              <div className="mk-gesture-aside-item">
                <span className="mk-aside-index">B</span>
                <div>
                  <h3>Alarm priority</h3>
                  <p>
                    If a program alarm is active, a single tap acknowledges it
                    instead of advancing the mission. Only the next tap moves the
                    program forward.
                  </p>
                </div>
              </div>
            </div>
          </GlassSubblock>
        </GlassSection>

        <GlassSection id="attitude" index="05" label="Attitude" bordered>
          <Reveal>
            <span className="mk-kicker">Sensor fusion / simulated braking</span>
            <h2 id="attitude-title" className="mk-h2">
              Tilt is the <em>throttle.</em>
            </h2>
          </Reveal>

          <p className="mk-section-lede">
            MPU6050_light supplies pitch and roll through its internal sensor
            fusion. Tilting the board forward raises the simulated braking
            thrust; the model trades that thrust against a lunar gravity of
            1.62 m/s². The direction of the feedback is the point, not the
            fidelity of the trajectory.
          </p>

          <AttitudeDiagram />

          <GlassSubblock>
            <aside className="mk-limit-note">
              <Gauge size={17} strokeWidth={1.8} aria-hidden="true" />
              <p>
                This is a hand-tuned model, not a flight-dynamics simulation.
                There is no mass budget, engine gimbal, fuel consumption, guidance
                equation or six-degree-of-freedom state. It is a physical way to
                feel one relationship: more forward tilt, slower descent.
              </p>
            </aside>
          </GlassSubblock>
        </GlassSection>

        <GlassSection
          id="alarm"
          index="06"
          label="Alarm 1202"
          bordered
          className="mk-section--alarm"
        >
          <Reveal>
            <span className="mk-kicker mk-kicker--amber">
              Apollo 11 / 20 July 1969
            </span>
            <h2 id="alarm-title" className="mk-h2">
              The alarm that <em>bought the crew time.</em>
            </h2>
          </Reveal>

          <div className="mk-alarm-grid">
            <div className="mk-alarm-copy">
              <p className="mk-lede">
                During the powered descent, the AGC began reporting program
                alarms: 1202, then 1201. Both belonged to the same family. The
                computer&rsquo;s executive had run out of spare core sets for
                the jobs it was being asked to run, largely because the
                rendezvous radar and landing radar were feeding it at the same
                time.
              </p>
              <p>
                The executive&rsquo;s priority scheduling kept the critical
                guidance work running and shed lower-priority tasks. In Mission
                Control, Jack Garman recognised the code; Gene Kranz gave the GO
                to continue. The alarms were a sign of saturation, not a
                guidance failure. The crew kept flying.
              </p>
              <p>
                The homage on the board is deliberately smaller than the
                history. During P63 and P64 there is a small random chance of a
                <code>PROG ALARM 1202</code> banner. A single tap acknowledges
                it. Nothing in the ESP32 reproduces the AGC executive, its job
                queue or its 1202/1201 allocator.
              </p>
            </div>

            <div className="mk-alarm-visual">
              <div className="mk-alarm-panel">
                <div className="mk-panel-bar mk-panel-bar--alarm">
                  <span className="mk-panel-bar-group">
                    <TriangleAlert
                      size={13}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    Alarm reference
                  </span>
                  <span>1202 · EXEC OVERFLOW</span>
                </div>
                <div className="mk-alarm-display">
                  <DskyDisplay
                    program="63"
                    verb="16"
                    noun="63"
                    rows={alarmRows}
                    status="BRAKING · TAP = ACK"
                    label="Re-created 1202 program alarm display"
                    size="mission"
                    alarm
                  />
                </div>
                <div className="mk-panel-foot">
                  <span>Amber state · browser re-creation</span>
                  <span className="mk-panel-foot-amber">Not AGC telemetry</span>
                </div>
              </div>
              <p className="mk-caption">
                A visual reference for the alarm state. The real 1202 was an AGC
                executive condition, not an OLED banner.
              </p>
            </div>
          </div>

          <GlassSubblock>
            <div className="mk-alarm-compare">
              <div className="mk-alarm-card mk-alarm-card--kept">
                <span className="mk-kicker">The simulation keeps</span>
                <ul>
                  <li>The program alarm as a moment of interruption.</li>
                  <li>The crew&rsquo;s acknowledgement gesture.</li>
                  <li>The priority of clearing the alarm before advancing.</li>
                </ul>
              </div>
              <div className="mk-alarm-card mk-alarm-card--omitted">
                <span className="mk-kicker mk-kicker--amber">
                  The simulation omits
                </span>
                <ul>
                  <li>The AGC executive and its core-set allocation.</li>
                  <li>The real 1202/1201 trigger conditions.</li>
                  <li>Any claim that the board reproduces AGC timing.</li>
                </ul>
              </div>
            </div>
          </GlassSubblock>
        </GlassSection>

        <GlassSection id="firmware" index="07" label="Firmware" bordered>
          <Reveal>
            <span className="mk-kicker">Firmware / read, decide, draw</span>
            <h2 id="firmware-title" className="mk-h2">
              The loop is <em>the instrument.</em>
            </h2>
          </Reveal>

          <p className="mk-section-lede">
            There is no operating system and no scheduler in the sketch. The
            board reads the sensor, checks for a gesture, possibly changes the
            mission state and redraws the OLED. The same short loop runs for as
            long as the board is powered.
          </p>

          <FirmwareFlow />

          <GlassSubblock>
            <div className="mk-code-card">
              <div className="mk-code-head">
                <span>Documented defaults</span>
                <span>README</span>
              </div>
              <pre>
                <code>{`TAP_THRESHOLD          = 4.0   // m/s² above gravity
DOUBLE_TAP_WINDOW_MS   = 500   // ms
CALIBRATION            = still + roughly level
SERIAL                 = 115200 baud`}</code>
              </pre>
              <p>
                The threshold is the main value to tune. Raise it if ordinary
                handling triggers phase advances; lower it if deliberate taps are
                missed.
              </p>
            </div>
          </GlassSubblock>
        </GlassSection>

        <GlassSection id="build" index="08" label="Build" bordered>
          <Reveal>
            <span className="mk-kicker">Physical build / repository photographs</span>
            <h2 id="build-title" className="mk-h2">
              The build, <em>as photographed.</em>
            </h2>
          </Reveal>

          <p className="mk-section-lede">
            These are the repository&rsquo;s hardware photographs, not renders.
            The full breadboard is running the sketch: the OLED shows a
            V06N63 frame with altitude, rate and the pitch/roll line, and the
            ESP32 is powered over USB.
          </p>

          <div className="mk-build-gallery">
            <figure className="mk-build-main">
              <div className="mk-photo-frame">
                <img
                  src="/case-studies/moonknight/demo-breadboard.jpg"
                  alt="Breadboard build with an ESP32 dev board, an MPU6050 breakout and a blue SSD1306 OLED. The OLED shows VERB 6 NOUN 63, ALT 16945 M, RATE 77.5 M/S, PTCH -9 ROL -101 and the tap prompt."
                  width={1800}
                  height={1350}
                  loading="lazy"
                  decoding="async"
                />
                <span className="mk-photo-tag">Repository photograph</span>
              </div>
              <figcaption>
                <strong>The complete bench build.</strong> The OLED is the
                project&rsquo;s own frame, not a browser mock-up. Wiring runs
                across a full-size breadboard; the MPU6050 sits to the left of
                the display.
              </figcaption>
            </figure>

            <div className="mk-build-side">
              <figure>
                <div className="mk-photo-frame">
                  <img
                    src="/case-studies/moonknight/oled-closeup.jpg"
                    alt="Close-up of the SSD1306 OLED showing the MoonKnight descent readout and tap instructions."
                    width={1000}
                    height={867}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption>
                  <strong>SSD1306.</strong> 0.96-inch, 128 × 64, I²C at 0x3C.
                </figcaption>
              </figure>

              <figure>
                <div className="mk-photo-frame">
                  <img
                    src="/case-studies/moonknight/esp32-closeup.jpg"
                    alt="Close-up of the ESP32 dev board wired to the breadboard and powered over USB."
                    width={1000}
                    height={773}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption>
                  <strong>ESP32.</strong> The simulation core on the shared
                  bus.
                </figcaption>
              </figure>

              <figure>
                <div className="mk-photo-frame">
                  <img
                    src="/case-studies/moonknight/mpu6050-closeup.jpg"
                    alt="Close-up of the MPU6050 breakout board wired to the breadboard."
                    width={800}
                    height={960}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <figcaption>
                  <strong>MPU6050.</strong> Motion reference at 0x68; tap input
                  and board attitude.
                </figcaption>
              </figure>
            </div>
          </div>

          <GlassSubblock>
            <div className="mk-build-lower">
              <div className="mk-build-steps">
                <span className="mk-kicker">Bench sequence</span>
                <ol>
                  <li>Install the ESP32 board package and the three libraries.</li>
                  <li>Open the simulation sketch and select the board and port.</li>
                  <li>Upload, then open the serial monitor at 115200 baud.</li>
                  <li>Keep the board still and level through calibration.</li>
                  <li>Tap once when the display prompts for a start.</li>
                </ol>
              </div>
              <div className="mk-demo-card">
                <span className="mk-kicker">Motion record</span>
                <h3>The repository demo</h3>
                <p>
                  The recorded GIF is a portrait capture of the build. It is linked
                  rather than embedded so the page stays light and the original
                  file stays authoritative.
                </p>
                <a
                  className="mk-text-link"
                  href={DEMO_GIF_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open assets/demo.gif
                  <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
                </a>
              </div>
            </div>
          </GlassSubblock>
        </GlassSection>

        <GlassSection id="notes" index="09" label="Notes" bordered>
          <Reveal>
            <span className="mk-kicker">Field notes / read the edges</span>
            <h2 id="notes-title" className="mk-h2">
              What the archive <em>keeps open.</em>
            </h2>
          </Reveal>

          <p className="mk-section-lede">
            The useful details are the ones that decide whether the build works
            on a bench: calibration posture, bus addresses, clock speed and
            power. They are also the places where a confident-sounding page
            could invent a result. This one does not.
          </p>

          <div className="mk-notes">
            {fieldNotes.map((note) => (
              <article className="mk-note" key={note.index}>
                <span className="mk-note-index" aria-hidden="true">
                  {note.index}
                </span>
                <h3>{note.title}</h3>
                <p>{note.detail}</p>
              </article>
            ))}
          </div>

          <GlassSubblock className="td-subblock--split">
            <div>
              <section className="mk-source-block" aria-labelledby="mk-sources-title">
                <div className="mk-source-head">
                  <FileText size={16} strokeWidth={1.8} aria-hidden="true" />
                  <h3 id="mk-sources-title">Source trail</h3>
                </div>
                <ul>
                  {sourceNotes.map((source) => (
                    <li key={source.label}>
                      <strong>{source.label}</strong>
                      <span>{source.detail}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
            <div className="mk-sources">
              <section className="mk-source-block" aria-labelledby="mk-claims-title">
                <div className="mk-source-head">
                  <TriangleAlert
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <h3 id="mk-claims-title">Not claimed</h3>
                </div>
                <ul>
                  <li>
                    <strong>No AGC port</strong>
                    <span>
                      The inherited assembly is historical source, not code running
                      on the ESP32.
                    </span>
                  </li>
                  <li>
                    <strong>No live telemetry</strong>
                    <span>
                      Every DSKY on this page is a browser re-creation, not a
                      hardware feed.
                    </span>
                  </li>
                  <li>
                    <strong>No flight dynamics</strong>
                    <span>
                      The descent model is simplified and not validated against a
                      mission trajectory.
                    </span>
                  </li>
                </ul>
              </section>
            </div>
          </GlassSubblock>
        </GlassSection>

        <section className="mk-closing" aria-labelledby="closing-title">
          <div className="mk-container mk-closing-inner">
            <div className="mk-closing-copy">
              <span className="mk-kicker">Repository / source trail</span>
              <h2 id="closing-title" className="mk-h2">
                Read the source, <em>not just the screenshot.</em>
              </h2>
              <p>
                The README carries the wiring, the program table, the gesture
                rules and the troubleshooting notes. The repository carries the
                hardware photographs, the inherited AGC source and the demo
                recording. Start there.
              </p>
            </div>

            <div className="mk-closing-visual">
              <div className="mk-closing-panel">
                <div className="mk-panel-bar">
                  <span className="mk-panel-bar-group">
                    <Monitor size={13} strokeWidth={2} aria-hidden="true" />
                    End state
                  </span>
                  <span>P68</span>
                </div>
                <div className="mk-closing-display">
                  <DskyDisplay
                    program={closingPhase.program}
                    verb={closingPhase.verb}
                    noun={closingPhase.noun}
                    rows={closingPhase.rows}
                    status={closingPhase.status}
                    label="Program 68 landing confirmation display"
                    size="compact"
                  />
                </div>
              </div>
            </div>

            <div className="mk-closing-actions">
              <a
                className="btn btn--primary mk-btn"
                href={MK_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Code size={17} strokeWidth={1.9} aria-hidden="true" />
                Source on GitHub
                <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
              </a>
              <a className="btn btn--ghost mk-btn" href={PROJECTS_URL}>
                <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
                Back to projects
              </a>
            </div>

            <div className="mk-closing-links">
              <a href={README_URL} target="_blank" rel="noopener noreferrer">
                README
                <span>Wiring · programs · gestures · troubleshooting</span>
                <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
              </a>
              <a
                href={DEMO_GIF_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                assets/demo.gif
                <span>Portrait recording of the physical build</span>
                <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
              </a>
              <a
                href={`${MK_REPO_URL}/blob/master/esp32-dsky-sim/apollo_dsky_sim/apollo_dsky_sim.ino`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Firmware path
                <span>esp32-dsky-sim/apollo_dsky_sim.ino</span>
                <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
              </a>
              <a
                href="https://github.com/chrislgarry/apollo-11"
                target="_blank"
                rel="noopener noreferrer"
              >
                Inherited AGC source
                <span>chrislgarry/apollo-11 · historical material</span>
                <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
              </a>
            </div>

            <a className="mk-back-top" href="#top">
              <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
              Back to top
            </a>
          </div>
        </section>
      </article>
    </main>
  );
}

export default MoonKnightCaseStudy