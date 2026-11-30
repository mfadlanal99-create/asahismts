export type PulleyMode = 'fixed' | 'movable' | 'block-tackle';

export type BlockTackleFalls = 2 | 3 | 4 | 6;

export const GRAVITY_MS2 = 9.81;

export interface PulleyInputs {
  mode: PulleyMode;
  loadMassKg: number;
  falls: BlockTackleFalls;
  efficiencyPct: number;
  liftHeightM: number;
  liftSpeedMs?: number;
}

export interface PulleyCalculation {
  mode: PulleyMode;
  effectiveFalls: number;
  loadMassKg: number;
  loadWeightN: number;
  ima: number;
  efficiencyDecimal: number;
  ama: number;
  idealEffortN: number;
  actualEffortN: number;
  frictionLossN: number;
  tensionPerSegmentN: number;
  anchorReactionN: number;
  loadLiftHeightM: number;
  ropePullDistanceM: number;
  workOutputJ: number;
  workInputJ: number;
  energyLossJ: number;
  loadSpeedMs: number;
  ropeSpeedMs: number;
  outputPowerW: number;
  inputPowerW: number;
}

export function getEffectiveFalls(mode: PulleyMode, falls: BlockTackleFalls): number {
  if (mode === 'fixed') return 1;
  if (mode === 'movable') return 2;
  return falls;
}

export function calculatePulleySystem(inputs: PulleyInputs): PulleyCalculation {
  const {
    mode,
    loadMassKg,
    falls,
    efficiencyPct,
    liftHeightM,
    liftSpeedMs = 0.25,
  } = inputs;

  const effectiveFalls = getEffectiveFalls(mode, falls);
  const ima = effectiveFalls;
  const efficiencyDecimal = Math.min(1, Math.max(0.1, efficiencyPct / 100));
  const ama = ima * efficiencyDecimal;

  const loadWeightN = loadMassKg * GRAVITY_MS2;
  const idealEffortN = loadWeightN / ima;
  const actualEffortN = loadWeightN / ama;
  const frictionLossN = Math.max(0, actualEffortN - idealEffortN);

  // Average tension in each supporting rope segment under load
  const tensionPerSegmentN = loadWeightN / (effectiveFalls * efficiencyDecimal);

  // Total downward force on overhead beam / anchor
  // Fixed pulley: beam supports Load + Effort (plus effort direction down)
  // Movable pulley (1 fixed anchor + 1 upward effort): overhead anchor supports W/2
  // Block & tackle: overhead trolley supports Load + downward hauling Effort (or Load if hauling up)
  const anchorReactionN =
    mode === 'fixed'
      ? loadWeightN + actualEffortN
      : mode === 'movable'
        ? loadWeightN / 2
        : loadWeightN + actualEffortN;

  const ropePullDistanceM = ima * liftHeightM;
  const workOutputJ = loadWeightN * liftHeightM;
  const workInputJ = actualEffortN * ropePullDistanceM;
  const energyLossJ = Math.max(0, workInputJ - workOutputJ);

  const ropeSpeedMs = ima * liftSpeedMs;
  const outputPowerW = loadWeightN * liftSpeedMs;
  const inputPowerW = actualEffortN * ropeSpeedMs;

  return {
    mode,
    effectiveFalls,
    loadMassKg,
    loadWeightN,
    ima,
    efficiencyDecimal,
    ama,
    idealEffortN,
    actualEffortN,
    frictionLossN,
    tensionPerSegmentN,
    anchorReactionN,
    loadLiftHeightM: liftHeightM,
    ropePullDistanceM,
    workOutputJ,
    workInputJ,
    energyLossJ,
    loadSpeedMs: liftSpeedMs,
    ropeSpeedMs,
    outputPowerW,
    inputPowerW,
  };
}

export function formatForce(newtons: number): string {
  if (newtons >= 1000) {
    return `${(newtons / 1000).toFixed(2)} kN`;
  }
  return `${newtons.toFixed(1)} N`;
}

export function formatEnergy(joules: number): string {
  if (joules >= 1000) {
    return `${(joules / 1000).toFixed(2)} kJ`;
  }
  return `${joules.toFixed(0)} J`;
}
