export type WheelScrewMode = 'wheel-axle' | 'screw-jack';

export interface WheelScrewInput {
  mode: WheelScrewMode;
  /** Wheel radius (Winch) or Handle lever radius (Screw Jack) in mm */
  handleRadiusMm: number;
  /** Axle drum radius (Winch) or Screw pitch/lead (Screw Jack) in mm */
  secondaryMm: number;
  /** Hanging or lifted mass in kg */
  loadMassKg: number;
  /** Mechanical efficiency in percent (1..100) */
  efficiencyPct: number;
}

export interface WheelScrewCalculation {
  mode: WheelScrewMode;
  loadForceN: number;
  ima: number;
  ama: number;
  efficiency: number;
  effortForceN: number;
  idealEffortForceN: number;
  inputTorqueNm: number;
  turnsPerMeter: number;
  advancePerTurnMm: number;
  isSelfLocking: boolean;
  usefulWorkPerMeterJ: number;
  inputWorkPerMeterJ: number;
}

const GRAVITY_M_S2 = 9.81;

export function calculateWheelScrew(input: WheelScrewInput): WheelScrewCalculation {
  const handleRadiusMm = Math.max(1, input.handleRadiusMm);
  const secondaryMm = Math.max(0.5, input.secondaryMm);
  const loadMassKg = Math.max(0.1, input.loadMassKg);
  const efficiencyPct = Math.min(100, Math.max(1, input.efficiencyPct));
  const efficiency = efficiencyPct / 100;

  const loadForceN = loadMassKg * GRAVITY_M_S2;

  const ima =
    input.mode === 'wheel-axle'
      ? handleRadiusMm / secondaryMm
      : (2 * Math.PI * handleRadiusMm) / secondaryMm;

  const ama = ima * efficiency;
  const idealEffortForceN = loadForceN / ima;
  const effortForceN = loadForceN / ama;
  const inputTorqueNm = effortForceN * (handleRadiusMm / 1000);

  const advancePerTurnMm =
    input.mode === 'wheel-axle' ? 2 * Math.PI * secondaryMm : secondaryMm;
  const turnsPerMeter = 1000 / advancePerTurnMm;

  // A power screw is self-locking when efficiency < 50% (friction >= helix angle)
  const isSelfLocking = input.mode === 'screw-jack' && efficiencyPct < 50;

  const usefulWorkPerMeterJ = loadForceN * 1;
  const inputWorkPerMeterJ = usefulWorkPerMeterJ / efficiency;

  return {
    mode: input.mode,
    loadForceN,
    ima,
    ama,
    efficiency,
    effortForceN,
    idealEffortForceN,
    inputTorqueNm,
    turnsPerMeter,
    advancePerTurnMm,
    isSelfLocking,
    usefulWorkPerMeterJ,
    inputWorkPerMeterJ,
  };
}
