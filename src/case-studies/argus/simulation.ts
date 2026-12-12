import { ENV } from "./content";

export interface Target {
  priority: number;
  cloudProb: number;
  size: number;
  cohort: "disaster" | "routine";
}

export interface Decision {
  step: number;
  target: Target;
  action: 0 | 1;
  feasible: boolean;
  reward: number;
  note: string;
  storageBefore: number;
  batteryBefore: number;
  storageAfter: number;
  batteryAfter: number;
  totalValue: number;
  highPriorityMissed: boolean;
  highValue: boolean;
}

export interface EpisodeState {
  index: number;
  storage: number;
  battery: number;
  totalValue: number;
  totalReward: number;
  images: number;
  highPriorityMissed: number;
  decisions: Decision[];
  done: boolean;
}

export type BaselinePolicy = "greedy" | "random" | "fcfs";
export type ScheduleMode = "immediate" | "reserve";

export function effectiveValue(target: Target): number {
  return target.priority * (1 - target.cloudProb);
}

export function isFeasible(target: Target, storage: number, battery: number): boolean {
  return (
    storage >= target.size * ENV.storageCostPerUnit &&
    battery >= ENV.batteryCostPerImage
  );
}

export function createEpisode(targets: Target[]): EpisodeState {
  return {
    index: 0,
    storage: ENV.maxStorage,
    battery: ENV.maxBattery,
    totalValue: 0,
    totalReward: 0,
    images: 0,
    highPriorityMissed: 0,
    decisions: [],
    done: targets.length === 0,
  };
}

/**
 * Applies one action using the exact resource and reward rules documented in
 * eo_scheduling_env.py. Storage and battery deplete first, then regenerate.
 */
export function applyAction(
  targets: Target[],
  state: EpisodeState,
  action: 0 | 1,
): EpisodeState {
  if (state.done || state.index >= targets.length) return state;

  const target = targets[state.index];
  const storageBefore = state.storage;
  const batteryBefore = state.battery;
  const sizeCost = target.size * ENV.storageCostPerUnit;
  const batteryCost = ENV.batteryCostPerImage;
  const feasible = isFeasible(target, state.storage, state.battery);
  const effective = effectiveValue(target);
  const highValue = effective >= ENV.highValueThreshold;

  let reward = 0;
  let note = "Skip";
  let highPriorityMissed = state.highPriorityMissed;
  let storage = state.storage;
  let battery = state.battery;
  let totalValue = state.totalValue;
  let images = state.images;

  if (action === 1) {
    if (feasible) {
      const valueTerm = effective * ENV.valueWeight;
      const resourcePenalty =
        0.05 * (sizeCost / ENV.maxStorage + batteryCost / ENV.maxBattery);
      reward = valueTerm - resourcePenalty;
      storage -= sizeCost;
      battery -= batteryCost;
      totalValue += effective;
      images += 1;
      note = "Image captured";
    } else {
      reward = ENV.invalidActionPenalty;
      note = "Invalid — insufficient resources";
      if (highValue) highPriorityMissed += 1;
    }
  } else {
    if (highValue) {
      reward = ENV.highValueSkipPenalty * effective;
      note = "Skip — high-value target lost";
      highPriorityMissed += 1;
    } else {
      reward = 0;
      note = "Skip";
    }
  }

  storage = Math.min(
    ENV.maxStorage,
    storage + ENV.storageDownlinkPerStep,
  );
  battery = Math.min(ENV.maxBattery, battery + ENV.batteryRegenPerStep);

  const decision: Decision = {
    step: state.index,
    target,
    action,
    feasible,
    reward,
    note,
    storageBefore,
    batteryBefore,
    storageAfter: storage,
    batteryAfter: battery,
    totalValue,
    highPriorityMissed: highPriorityMissed > state.highPriorityMissed,
    highValue,
  };

  const nextIndex = state.index + 1;

  return {
    index: nextIndex,
    storage,
    battery,
    totalValue,
    totalReward: state.totalReward + reward,
    images,
    highPriorityMissed,
    decisions: [...state.decisions, decision],
    done: nextIndex >= targets.length,
  };
}

export function nextActionForBaseline(
  policy: BaselinePolicy,
  target: Target,
  storage: number,
  battery: number,
  random: () => number,
): 0 | 1 {
  const feasible = isFeasible(target, storage, battery);

  if (policy === "greedy") {
    return feasible && effectiveValue(target) >= 0.45 ? 1 : 0;
  }
  if (policy === "fcfs") {
    return feasible ? 1 : 0;
  }
  return feasible && random() < 0.5 ? 1 : 0;
}

export interface BaselineRun {
  policy: BaselinePolicy;
  state: EpisodeState;
  minStorage: number;
  minBattery: number;
}

export function simulateBaseline(
  targets: Target[],
  policy: BaselinePolicy,
  seed = 41,
): BaselineRun {
  const random = mulberry32(seed);
  let state = createEpisode(targets);
  let minStorage: number = ENV.maxStorage;
  let minBattery: number = ENV.maxBattery;

  while (!state.done) {
    const target = targets[state.index];
    const action = nextActionForBaseline(
      policy,
      target,
      state.storage,
      state.battery,
      random,
    );
    state = applyAction(targets, state, action);
    minStorage = Math.min(minStorage, state.storage);
    minBattery = Math.min(minBattery, state.battery);
  }

  return { policy, state, minStorage, minBattery };
}

export interface TraceStep extends Decision {
  cumulativeValue: number;
}

export interface Trace {
  mode: ScheduleMode;
  steps: TraceStep[];
  totalValue: number;
  totalReward: number;
  images: number;
  highPriorityMissed: number;
  minStorage: number;
  minBattery: number;
}

function reserveDecision(
  targets: Target[],
  state: EpisodeState,
): 0 | 1 {
  const target = targets[state.index];
  const value = effectiveValue(target);
  const feasible = isFeasible(target, state.storage, state.battery);
  if (!feasible) return 0;

  const upcoming = targets.slice(state.index + 1, state.index + 5);
  const aHighValueTargetIsClose = upcoming.some(
    (item) => effectiveValue(item) >= 0.7,
  );

  if (value >= 0.68) return 1;
  if (value >= 0.5 && state.storage >= 24 && state.battery >= 24) return 1;
  if (
    value >= 0.38 &&
    !aHighValueTargetIsClose &&
    state.storage >= 42 &&
    state.battery >= 32
  ) {
    return 1;
  }
  return 0;
}

export function simulateSchedule(
  targets: Target[],
  mode: ScheduleMode,
): Trace {
  let state = createEpisode(targets);
  const steps: TraceStep[] = [];
  let minStorage: number = ENV.maxStorage;
  let minBattery: number = ENV.maxBattery;

  while (!state.done) {
    const target = targets[state.index];
    const action: 0 | 1 =
      mode === "immediate"
        ? isFeasible(target, state.storage, state.battery)
          ? 1
          : 0
        : reserveDecision(targets, state);

    state = applyAction(targets, state, action);
    const decision = state.decisions[state.decisions.length - 1];
    steps.push({ ...decision, cumulativeValue: state.totalValue });
    minStorage = Math.min(minStorage, state.storage);
    minBattery = Math.min(minBattery, state.battery);
  }

  return {
    mode,
    steps,
    totalValue: state.totalValue,
    totalReward: state.totalReward,
    images: state.images,
    highPriorityMissed: state.highPriorityMissed,
    minStorage,
    minBattery,
  };
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A deterministic, illustrative target stream. It follows the documented
 * cohort split and rough distribution shape, but it is not the evaluation
 * stream from evaluate.py and it is not used to reproduce the reported table.
 */
export function generateIllustrativeStream(
  count = ENV.defaultOpportunities,
  seed = 4242,
): Target[] {
  const random = mulberry32(seed);
  const targets: Target[] = [];
  const disasterCount = Math.max(3, Math.floor(count * 0.08));

  for (let i = 0; i < disasterCount; i += 1) {
    targets.push({
      priority: 0.75 + 0.25 * random(),
      cloudProb: 0.1 + 0.75 * Math.pow(random(), 1.6),
      size: 4 + 6 * random(),
      cohort: "disaster",
    });
  }

  for (let i = 0; i < count - disasterCount; i += 1) {
    targets.push({
      priority: 0.04 + 0.72 * Math.pow(random(), 2.1),
      cloudProb: 0.05 + 0.9 * random(),
      size: 1 + 6 * random(),
      cohort: "routine",
    });
  }

  for (let i = targets.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [targets[i], targets[j]] = [targets[j], targets[i]];
  }

  return targets;
}

/**
 * The illustrative episode used by both the interactive scheduling lab and
 * the baseline comparison. The same twenty opportunities are presented to
 * every policy and to the visitor. It is deliberately hand-composed to make
 * the spend-early / reserve-late trade-off visible.
 */
export const ILLUSTRATIVE_TARGETS: Target[] = [
  { priority: 0.45, cloudProb: 0.55, size: 9, cohort: "routine" },
  { priority: 0.38, cloudProb: 0.4, size: 8, cohort: "routine" },
  { priority: 0.62, cloudProb: 0.7, size: 10, cohort: "routine" },
  { priority: 0.5, cloudProb: 0.6, size: 8, cohort: "routine" },
  { priority: 0.33, cloudProb: 0.25, size: 9, cohort: "routine" },
  { priority: 0.72, cloudProb: 0.75, size: 10, cohort: "routine" },
  { priority: 0.41, cloudProb: 0.5, size: 8, cohort: "routine" },
  { priority: 0.55, cloudProb: 0.65, size: 9, cohort: "routine" },
  { priority: 0.66, cloudProb: 0.2, size: 7, cohort: "routine" },
  { priority: 0.74, cloudProb: 0.35, size: 8, cohort: "routine" },
  { priority: 0.58, cloudProb: 0.1, size: 6, cohort: "routine" },
  { priority: 0.81, cloudProb: 0.45, size: 9, cohort: "disaster" },
  { priority: 0.62, cloudProb: 0.3, size: 5, cohort: "routine" },
  { priority: 0.69, cloudProb: 0.15, size: 7, cohort: "routine" },
  { priority: 0.88, cloudProb: 0.3, size: 8, cohort: "disaster" },
  { priority: 0.96, cloudProb: 0.15, size: 9, cohort: "disaster" },
  { priority: 0.79, cloudProb: 0.05, size: 7, cohort: "disaster" },
  { priority: 0.93, cloudProb: 0.35, size: 10, cohort: "disaster" },
  { priority: 0.99, cloudProb: 0.1, size: 9, cohort: "disaster" },
  { priority: 0.86, cloudProb: 0.2, size: 8, cohort: "disaster" },
];
