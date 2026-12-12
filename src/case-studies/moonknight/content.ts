export const REPO_URL = "https://github.com/awdtyo/MoonKnight";
export const README_URL = `${REPO_URL}/blob/master/README.md`;
export const DEMO_GIF_URL = `${REPO_URL}/blob/master/assets/demo.gif`;

export const CASE_STUDY_PATH = "/projects/moonknight";
export const SITE_ORIGIN = "https://awdtyo.github.io";
export const CASE_STUDY_URL = `${SITE_ORIGIN}${CASE_STUDY_PATH}`;
export const PROJECTS_URL = "/#projects";

export const CASE_STUDY_TITLE =
  "MoonKnight — Apollo 11 Lunar Descent DSKY on ESP32 | Aditya Sarkar";

export const CASE_STUDY_DESCRIPTION =
  "A case study of MoonKnight: an ESP32-based reconstruction of the Apollo Guidance Computer's DSKY interface and the Apollo 11 descent program sequence, using an MPU6050, an SSD1306 OLED and tap-gesture input.";

export const caseStudySections = [
  { id: "overview", label: "Overview" },
  { id: "hardware", label: "Hardware" },
  { id: "mission", label: "Mission" },
  { id: "gestures", label: "Gestures" },
  { id: "attitude", label: "Attitude" },
  { id: "alarm", label: "Alarm 1202" },
  { id: "firmware", label: "Firmware" },
  { id: "build", label: "Build" },
  { id: "notes", label: "Notes" },
] as const;

export type CaseStudySectionId = (typeof caseStudySections)[number]["id"];

/* -------------------------------------------------------------------------
   Hero
   ------------------------------------------------------------------------- */

export const projectFacts = [
  {
    label: "Interface",
    value: "VERB / NOUN",
    note: "DSKY-style display convention; V16N63 documented for P63",
  },
  {
    label: "Programs",
    value: "P00 → P68",
    note: "Standby, braking, approach, rate of descent, landing",
  },
  {
    label: "Sensor",
    value: "MPU6050",
    note: "I²C address 0x68 · taps and board attitude",
  },
  {
    label: "Display",
    value: "SSD1306",
    note: "0.96-inch, 128 × 64 monochrome OLED · 0x3C",
  },
  {
    label: "Input",
    value: "Tap gestures",
    note: "Single tap = PRO · double tap = MODE",
  },
  {
    label: "Gravity model",
    value: "1.62 m/s²",
    note: "Simplified lunar descent model, not orbital mechanics",
  },
];

export const provenance = [
  {
    label: "Inherited",
    title: "AGC assembly",
    detail:
      "The fork carries the original Comanche055 and Luminary099 source. It is historical material, not a port target.",
  },
  {
    label: "Original",
    title: "ESP32 simulation",
    detail:
      "The DSKY layout, descent sequence, gesture input and hardware build belong to MoonKnight.",
  },
  {
    label: "On this page",
    title: "Archive + re-creation",
    detail:
      "Browser views are reconstructions. The photographs are repository originals.",
  },
];

export const overviewCaveats = [
  "The original AGC assembly is inherited from chrislgarry/apollo-11; none of it is presented as MoonKnight code.",
  "The project reproduces the interaction model and program flow, not the AGC's flight software.",
  "The descent model is intentionally simplified and is not a validated orbital-mechanics simulator.",
  "Every DSKY display on this page is a browser re-creation, not a live hardware feed.",
];

/* -------------------------------------------------------------------------
   Hardware
   ------------------------------------------------------------------------- */

export interface HardwareComponent {
  key: "sensor" | "mcu" | "display";
  index: string;
  name: string;
  role: string;
  detail: string;
  badge: string;
}

export const hardwareComponents: HardwareComponent[] = [
  {
    key: "sensor",
    index: "01",
    name: "MPU6050",
    role: "Motion reference",
    detail:
      "Accelerometer and gyroscope breakout. Detects sharp accelerometer disturbances for taps and supplies pitch and roll for the descent model.",
    badge: "I²C · 0x68",
  },
  {
    key: "mcu",
    index: "02",
    name: "ESP32 dev board",
    role: "Simulation core",
    detail:
      "Runs the mission state, reads the sensor, distinguishes gestures and renders each display update.",
    badge: "GPIO21 / GPIO22 · I²C",
  },
  {
    key: "display",
    index: "03",
    name: "SSD1306 OLED",
    role: "DSKY display",
    detail:
      "0.96-inch, 128 × 64 monochrome display. Shows the program, verb/noun pair and the register-style readout.",
    badge: "I²C · 0x3C",
  },
];

export interface WiringRow {
  pin: string;
  oled: string;
  mpu: string;
  note: string;
}

export const wiringRows: WiringRow[] = [
  { pin: "3.3V", oled: "VCC", mpu: "VCC", note: "Common 3.3 V rail" },
  { pin: "GND", oled: "GND", mpu: "GND", note: "Common ground" },
  { pin: "GPIO21", oled: "SDA", mpu: "SDA", note: "Shared I²C data" },
  { pin: "GPIO22", oled: "SCL", mpu: "SCL", note: "Shared I²C clock" },
];

/* -------------------------------------------------------------------------
   Mission sequence
   ------------------------------------------------------------------------- */

export interface DskyRow {
  label: string;
  value: string;
  unit?: string;
}

export interface MissionPhase {
  id: string;
  program: string;
  title: string;
  summary: string;
  state: string;
  verb: string;
  noun: string;
  verbNoun: string;
  rows: DskyRow[];
  status: string;
  detail: string;
  note: string;
}

export const missionPhases: MissionPhase[] = [
  {
    id: "p00",
    program: "00",
    title: "Standby",
    summary: "The simulation waits for its first input.",
    state: "Idle",
    verb: "37",
    noun: "00",
    verbNoun: "V37 N00",
    rows: [
      { label: "STATUS", value: "STANDBY" },
      { label: "PROGRAM", value: "P00" },
      { label: "INPUT", value: "AWAITING TAP" },
    ],
    status: "TAP BOARD TO START",
    detail:
      "The sequence begins in standby. The project README describes a tap on the board as the physical input that starts the run.",
    note:
      "No physical buttons are documented in the gesture-based interaction model.",
  },
  {
    id: "p63",
    program: "63",
    title: "Braking phase",
    summary: "Powered descent begins; V16N63 is the documented display.",
    state: "Active",
    verb: "16",
    noun: "63",
    verbNoun: "V16N63",
    rows: [
      { label: "ALT", value: "16945", unit: "M" },
      { label: "RATE", value: "77.5", unit: "M/S" },
      { label: "ATT", value: "-09 / -101", unit: "P/R" },
    ],
    status: "BRAKING · TAP = NEXT",
    detail:
      "The README documents V16N63 for the braking phase: altitude, altitude rate and forward velocity. The numeric values shown here are the ones visible in the repository's demo photograph — ALT 16945 M, RATE 77.5 M/S and the photographed PTCH / ROL angles. The photograph is a V06N63 frame; V16 is the documented code.",
    note:
      "The project's OLED lays out altitude, rate and attitude. This page keeps that layout and does not invent a forward-velocity field the photograph does not show.",
  },
  {
    id: "p64",
    program: "64",
    title: "Approach phase",
    summary: "The next program in the documented descent sequence.",
    state: "Sequenced",
    verb: "06",
    noun: "63",
    verbNoun: "V06N63",
    rows: [
      { label: "ALT", value: "—" },
      { label: "RATE", value: "—" },
      { label: "ATT", value: "—" },
    ],
    status: "APPROACH · TAP = NEXT",
    detail:
      "The README lists P64 as the approach phase. It does not record a separate P64 screen capture, so the re-creation leaves the numeric registers blank instead of filling them with invented data.",
    note:
      "A deliberate gap: the archive shows what the repository documents and marks what it does not.",
  },
  {
    id: "p66",
    program: "66",
    title: "Rate of descent",
    summary: "A manual-style phase in the program flow.",
    state: "Sequenced",
    verb: "06",
    noun: "63",
    verbNoun: "V06N63",
    rows: [
      { label: "MODE", value: "RATE OF DESCENT" },
      { label: "CONTROL", value: "TILT INPUT" },
      { label: "STATUS", value: "P66 ACTIVE" },
    ],
    status: "RATE OF DESCENT · TAP = NEXT",
    detail:
      "P66 is documented as the rate-of-descent, manual-style phase. The simulation keeps the interaction model simple: the crew input advances the state, while board tilt feeds the simplified braking model.",
    note:
      "No dedicated P66 numeric frame is recorded in the repository.",
  },
  {
    id: "p68",
    program: "68",
    title: "Landing confirmed",
    summary: "The sequence closes on a confirmation state.",
    state: "Complete",
    verb: "—",
    noun: "—",
    verbNoun: "CONFIRM",
    rows: [
      { label: "PROGRAM", value: "68" },
      { label: "STATUS", value: "LANDED" },
      { label: "NEXT", value: "TAP = RESET" },
    ],
    status: "TOUCHDOWN · MISSION COMPLETE",
    detail:
      "The simulation marks the landing and stops treating the display as a live descent readout. It becomes a confirmation state, with the next tap resetting the mission.",
    note:
      "This is the end of the simulated sequence, not a reconstruction of every AGC landing routine.",
  },
];

/* -------------------------------------------------------------------------
   Gestures
   ------------------------------------------------------------------------- */

export interface GestureAction {
  title: string;
  subtitle: string;
  detail: string;
  timing: string;
  tone: "green" | "amber";
}

export const gestureActions: Record<"single" | "double", GestureAction> = {
  single: {
    title: "PRO",
    subtitle: "Proceed",
    detail:
      "Advances to the next mission phase. If a program alarm is active, the same gesture acknowledges it instead.",
    timing:
      "Registered only after the 500 ms double-tap window closes, so the firmware can rule out a second tap.",
    tone: "green",
  },
  double: {
    title: "MODE",
    subtitle: "Reset mission",
    detail:
      "Returns the simulation to the start of the program sequence.",
    timing:
      "The second threshold crossing must arrive inside the 500 ms window.",
    tone: "amber",
  },
};

export const gestureSteps = [
  "Read accelerometer magnitude.",
  "Compare against the gravity baseline.",
  "Detect a threshold crossing.",
  "Evaluate the double-tap window.",
  "Trigger PRO or MODE.",
];

export const gestureFacts = [
  {
    label: "Tap threshold",
    value: "4.0 m/s²",
    note: "Above the gravity baseline",
  },
  {
    label: "Double-tap window",
    value: "500 ms",
    note: "Documented default",
  },
  {
    label: "Single-tap delay",
    value: "≈ 500 ms",
    note: "Intentional: the firmware must rule out a double tap",
  },
];

/* -------------------------------------------------------------------------
   Firmware
   ------------------------------------------------------------------------- */

export interface FirmwareStage {
  index: string;
  title: string;
  detail: string;
  meta: string;
}

export const firmwareStages: FirmwareStage[] = [
  {
    index: "01",
    title: "Sensor initialization",
    detail: "The OLED and MPU6050 are brought up on the shared I²C bus.",
    meta: "Wire.begin()",
  },
  {
    index: "02",
    title: "Calibration",
    detail:
      "The board must stay still and approximately level while the sensor offsets are calculated.",
    meta: "mpu.calcOffsets()",
  },
  {
    index: "03",
    title: "Gesture detection",
    detail:
      "Accelerometer magnitude is compared with the gravity baseline and the double-tap window.",
    meta: "tap → PRO / MODE",
  },
  {
    index: "04",
    title: "Mission state",
    detail:
      "PRO advances the program; MODE resets it; an active alarm is acknowledged before advancing.",
    meta: "P00 → P68",
  },
  {
    index: "05",
    title: "OLED rendering",
    detail:
      "The program, verb/noun pair and register-style values are drawn on the 128 × 64 display.",
    meta: "SSD1306 · 0x3C",
  },
];

export const libraries = [
  {
    name: "Adafruit SSD1306",
    role: "OLED driver",
  },
  {
    name: "Adafruit GFX Library",
    role: "Graphics primitives",
  },
  {
    name: "MPU6050_light",
    role: "Sensor fusion and angle readings",
  },
];

export const i2cAddresses = [
  { device: "SSD1306 OLED", address: "0x3C", note: "Display" },
  { device: "MPU6050", address: "0x68", note: "Motion sensor" },
];

/* -------------------------------------------------------------------------
   Field notes
   ------------------------------------------------------------------------- */

export const fieldNotes = [
  {
    index: "01",
    title: "Still and level at boot",
    detail:
      "The MPU6050 calibration needs the board to remain still and approximately level. The serial monitor announces when calibration starts and finishes.",
  },
  {
    index: "02",
    title: "One bus, two addresses",
    detail:
      "The OLED and MPU6050 share SDA and SCL. They coexist because I²C is an addressed bus: 0x3C for the display and 0x68 for the sensor.",
  },
  {
    index: "03",
    title: "Scan before guessing",
    detail:
      "The README recommends a standalone I²C scanner to confirm which addresses the bus actually sees before changing firmware.",
  },
  {
    index: "04",
    title: "0x69 instead of 0x68",
    detail:
      "If the MPU6050's AD0 pin floats high or is tied to VCC, the sensor can appear at 0x69. Pull AD0 to GND for the standard address.",
  },
  {
    index: "05",
    title: "Lower the clock",
    detail:
      "If a scanner sees both devices but the sketch still fails, try lowering Wire.setClock() to 50000. A simple presence ping is less demanding than a register read.",
  },
  {
    index: "06",
    title: "Check the rails",
    detail:
      "Confirm 3.3 V at VCC, not 5 V, and check continuity along the shared power and ground connections.",
  },
];

/* -------------------------------------------------------------------------
   Sources / closing
   ------------------------------------------------------------------------- */

export const sourceNotes = [
  {
    label: "Project documentation",
    detail: "README · mission programs, gestures, libraries and wiring",
  },
  {
    label: "Hardware evidence",
    detail: "assets/demo.jpg · breadboard build and running OLED",
  },
  {
    label: "Inherited source",
    detail: "Comanche055 / Luminary099 · original AGC assembly, not a port",
  },
];
