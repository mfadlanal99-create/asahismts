export type LeverClass = 'class-1' | 'class-2' | 'class-3';

export type EquilibriumState = 'balanced' | 'effort-heavy' | 'load-heavy';

export interface LeverInputs {
  leverClass: LeverClass;
  loadMassKg: number;
  loadArmM: number;
  effortArmM: number;
  appliedEffortN: number;
}

export interface LeverAnalysis {
  inputs: LeverInputs;
  loadForceN: number;
  loadTorqueNm: number;
  appliedTorqueNm: number;
  requiredEffortN: number;
  /** Positive when effort torque exceeds load torque; negative when load torque exceeds effort torque. */
  netTorqueNm: number;
  isBalanced: boolean;
  equilibriumState: EquilibriumState;
  /** SVG clockwise rotation in degrees (positive = right end tilts down, negative = right end tilts up). */
  tiltAngleDeg: number;
  /** Ideal Mechanical Advantage (Effort Arm / Load Arm). */
  ima: number;
  /** Actual force ratio (Load Force / Applied Effort Force). */
  forceRatio: number;
  /** Virtual displacement (m) of load and effort for a reference 0.1 rad (5.73 deg) swing. */
  virtualLoadDispM: number;
  virtualEffortDispM: number;
  /** Virtual work (J) at 0.1 rad swing. */
  workOutputJ: number;
  workInputJ: number;
}

export const GRAVITY_MS2 = 9.81;
export const VIRTUAL_ANGLE_RAD = 0.1; // 0.1 rad reference swing for work visualization
export const MAX_TILT_DEG = 12;

export const DEFAULT_LEVER_INPUTS: LeverInputs = {
  leverClass: 'class-1',
  loadMassKg: 25,
  loadArmM: 1.0,
  effortArmM: 2.0,
  appliedEffortN: 122.63,
};

export interface LeverPreset {
  id: string;
  labelEn: string;
  labelId: string;
  labelJa: string;
  inputs: LeverInputs;
}

export const LEVER_PRESETS: LeverPreset[] = [
  {
    id: 'crowbar-balanced',
    labelEn: 'Class 1: Balanced Crowbar (2:1)',
    labelId: 'Kelas 1: Linggis Seimbang (2:1)',
    labelJa: '第1種：釣り合いバール (2:1)',
    inputs: {
      leverClass: 'class-1',
      loadMassKg: 40,
      loadArmM: 0.8,
      effortArmM: 1.6,
      appliedEffortN: 196.2,
    },
  },
  {
    id: 'seesaw-unbalanced',
    labelEn: 'Class 1: Heavy Load Seesaw',
    labelId: 'Kelas 1: Jungkat-Jungkit Berat',
    labelJa: '第1種：荷重優勢シーソー',
    inputs: {
      leverClass: 'class-1',
      loadMassKg: 50,
      loadArmM: 1.5,
      effortArmM: 1.5,
      appliedEffortN: 320,
    },
  },
  {
    id: 'wheelbarrow',
    labelEn: 'Class 2: Wheelbarrow Lift',
    labelId: 'Kelas 2: Gerobak Dorong',
    labelJa: '第2種：一輪車リフト',
    inputs: {
      leverClass: 'class-2',
      loadMassKg: 60,
      loadArmM: 0.6,
      effortArmM: 1.8,
      appliedEffortN: 196.2,
    },
  },
  {
    id: 'forearm-curl',
    labelEn: 'Class 3: Forearm / Tongs',
    labelId: 'Kelas 3: Lengan / Penjepit',
    labelJa: '第3種：前腕・ピンセット',
    inputs: {
      leverClass: 'class-3',
      loadMassKg: 10,
      loadArmM: 2.0,
      effortArmM: 0.5,
      appliedEffortN: 392.4,
    },
  },
];

/**
 * Computes static torque balance, mechanical advantage, virtual work,
 * and dynamic beam tilt angle for Class 1, Class 2, and Class 3 levers.
 */
export function analyzeLever(rawInputs: LeverInputs): LeverAnalysis {
  const loadMassKg = Math.max(0.5, rawInputs.loadMassKg);
  const loadArmM = Math.max(0.1, rawInputs.loadArmM);
  const effortArmM = Math.max(0.1, rawInputs.effortArmM);
  const appliedEffortN = Math.max(0, rawInputs.appliedEffortN);

  const inputs: LeverInputs = {
    leverClass: rawInputs.leverClass,
    loadMassKg,
    loadArmM,
    effortArmM,
    appliedEffortN,
  };

  const loadForceN = loadMassKg * GRAVITY_MS2;
  const loadTorqueNm = loadForceN * loadArmM;
  const appliedTorqueNm = appliedEffortN * effortArmM;
  const requiredEffortN = loadTorqueNm / effortArmM;

  // Positive netTorqueNm means effort torque exceeds load torque
  const netTorqueNm = appliedTorqueNm - loadTorqueNm;

  // Tolerance: within 1.2% of load torque or 0.5 N·m (whichever is larger)
  const toleranceNm = Math.max(0.5, loadTorqueNm * 0.012);
  const isBalanced = Math.abs(netTorqueNm) <= toleranceNm;

  let equilibriumState: EquilibriumState = 'balanced';
  if (!isBalanced) {
    equilibriumState = netTorqueNm > 0 ? 'effort-heavy' : 'load-heavy';
  }

  // Smooth bounded tilt angle using tanh so small imbalances remain legible
  // and large imbalances saturate cleanly at +/- MAX_TILT_DEG.
  const refTorque = Math.max(20, loadTorqueNm * 0.5);
  const normalizedImbalance = isBalanced ? 0 : netTorqueNm / refTorque;
  const magnitudeDeg = MAX_TILT_DEG * Math.tanh(normalizedImbalance);

  // SVG rotation convention: positive = clockwise (right side goes down)
  // Class 1: Load on LEFT, Effort on RIGHT -> effort-heavy tilts right side DOWN (+).
  // Class 2 & 3: Fulcrum on LEFT, Load (down) & Effort (up) on RIGHT -> effort-heavy lifts right side UP (-).
  const tiltAngleDeg =
    inputs.leverClass === 'class-1' ? magnitudeDeg : -magnitudeDeg;

  const ima = effortArmM / loadArmM;
  const forceRatio = appliedEffortN > 0.01 ? loadForceN / appliedEffortN : 0;

  const virtualLoadDispM = loadArmM * VIRTUAL_ANGLE_RAD;
  const virtualEffortDispM = effortArmM * VIRTUAL_ANGLE_RAD;
  const workOutputJ = loadForceN * virtualLoadDispM;
  const workInputJ = appliedEffortN * virtualEffortDispM;

  return {
    inputs,
    loadForceN,
    loadTorqueNm,
    appliedTorqueNm,
    requiredEffortN,
    netTorqueNm,
    isBalanced,
    equilibriumState,
    tiltAngleDeg,
    ima,
    forceRatio,
    virtualLoadDispM,
    virtualEffortDispM,
    workOutputJ,
    workInputJ,
  };
}

/**
 * Returns the exact effort force (N) needed to achieve static equilibrium.
 */
export function computeAutoBalanceEffort(
  loadMassKg: number,
  loadArmM: number,
  effortArmM: number
): number {
  const safeLoadArm = Math.max(0.1, loadArmM);
  const safeEffortArm = Math.max(0.1, effortArmM);
  const loadForceN = Math.max(0.5, loadMassKg) * GRAVITY_MS2;
  return Number(((loadForceN * safeLoadArm) / safeEffortArm).toFixed(2));
}
