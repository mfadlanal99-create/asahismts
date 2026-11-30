export type SpringDamperMode = 'single' | 'parallel-series' | 'damped-oscillator';

export type SpringArrangement = 'parallel' | 'series';

export type DampingRegime = 'underdamped' | 'critically-damped' | 'overdamped';

export const GRAVITY_MS2 = 9.81;

export interface SpringDamperInputs {
  mode: SpringDamperMode;
  arrangement: SpringArrangement;
  k1: number; // N/m
  k2: number; // N/m
  massKg: number; // kg
  dampingC: number; // N*s/m
  x0M: number; // initial displacement from equilibrium (m)
  timeSec: number; // elapsed time t (s)
}

export interface SpringDamperCalculation {
  mode: SpringDamperMode;
  arrangement: SpringArrangement;
  kEq: number;
  massKg: number;
  weightN: number;
  staticSagM: number;
  omegaN: number; // rad/s
  freqHz: number; // Hz
  periodSec: number; // s
  dampingC: number;
  zeta: number; // damping ratio
  regime: DampingRegime;
  xM: number; // instantaneous displacement x(t) (m)
  vMs: number; // instantaneous velocity v(t) (m/s)
  aMs2: number; // instantaneous acceleration a(t) (m/s^2)
  springForceN: number; // F_s = -k_eq * x
  damperForceN: number; // F_d = -c * v
  elasticEnergyJ: number; // 0.5 * k_eq * x^2
  kineticEnergyJ: number; // 0.5 * m * v^2
}

export interface WaveformPoint {
  t: number;
  x: number;
}

export function computeEquivalentStiffness(
  mode: SpringDamperMode,
  arrangement: SpringArrangement,
  k1: number,
  k2: number
): number {
  if (mode !== 'parallel-series') return k1;
  if (arrangement === 'parallel') return k1 + k2;
  return (k1 * k2) / Math.max(1e-6, k1 + k2);
}

export function getDampingRegime(zeta: number): DampingRegime {
  if (zeta < 0.995) return 'underdamped';
  if (zeta <= 1.005) return 'critically-damped';
  return 'overdamped';
}

export function evaluateDisplacementAndVelocity(
  x0M: number,
  omegaN: number,
  zeta: number,
  t: number
): { x: number; v: number } {
  if (t <= 0) return { x: x0M, v: 0 };

  if (zeta < 0.995) {
    const sq = Math.sqrt(Math.max(1e-6, 1 - zeta * zeta));
    const omegaD = omegaN * sq;
    const env = Math.exp(-zeta * omegaN * t);
    const x = x0M * env * (Math.cos(omegaD * t) + (zeta / sq) * Math.sin(omegaD * t));
    const v = -x0M * (omegaN / sq) * env * Math.sin(omegaD * t);
    return { x, v };
  }

  if (zeta <= 1.005) {
    const env = Math.exp(-omegaN * t);
    const x = x0M * (1 + omegaN * t) * env;
    const v = -x0M * omegaN * omegaN * t * env;
    return { x, v };
  }

  // Overdamped
  const sq = Math.sqrt(zeta * zeta - 1);
  const r1 = -omegaN * (zeta - sq);
  const r2 = -omegaN * (zeta + sq);
  const denom = r2 - r1;
  const c1 = (r2 * x0M) / denom;
  const c2 = (-r1 * x0M) / denom;
  const e1 = Math.exp(r1 * t);
  const e2 = Math.exp(r2 * t);
  return {
    x: c1 * e1 + c2 * e2,
    v: c1 * r1 * e1 + c2 * r2 * e2,
  };
}

export function calculateSpringDamper(inputs: SpringDamperInputs): SpringDamperCalculation {
  const { mode, arrangement, k1, k2, massKg, dampingC, x0M, timeSec } = inputs;
  const kEq = computeEquivalentStiffness(mode, arrangement, k1, k2);
  const weightN = massKg * GRAVITY_MS2;
  const staticSagM = weightN / kEq;
  const omegaN = Math.sqrt(kEq / massKg);
  const freqHz = omegaN / (2 * Math.PI);
  const periodSec = 1 / freqHz;

  const effectiveC = mode === 'damped-oscillator' ? dampingC : 0;
  const zeta = effectiveC / (2 * Math.sqrt(kEq * massKg));
  const regime = getDampingRegime(zeta);

  const { x: xM, v: vMs } = evaluateDisplacementAndVelocity(x0M, omegaN, zeta, timeSec);
  const springForceN = -kEq * xM;
  const damperForceN = -effectiveC * vMs;
  const aMs2 = (springForceN + damperForceN) / massKg;

  const elasticEnergyJ = 0.5 * kEq * xM * xM;
  const kineticEnergyJ = 0.5 * massKg * vMs * vMs;

  return {
    mode,
    arrangement,
    kEq,
    massKg,
    weightN,
    staticSagM,
    omegaN,
    freqHz,
    periodSec,
    dampingC: effectiveC,
    zeta,
    regime,
    xM,
    vMs,
    aMs2,
    springForceN,
    damperForceN,
    elasticEnergyJ,
    kineticEnergyJ,
  };
}

export function generateWaveform(
  inputs: Omit<SpringDamperInputs, 'timeSec'>,
  durationSec: number,
  numPoints = 140
): WaveformPoint[] {
  const kEq = computeEquivalentStiffness(
    inputs.mode,
    inputs.arrangement,
    inputs.k1,
    inputs.k2
  );
  const omegaN = Math.sqrt(kEq / inputs.massKg);
  const effectiveC = inputs.mode === 'damped-oscillator' ? inputs.dampingC : 0;
  const zeta = effectiveC / (2 * Math.sqrt(kEq * inputs.massKg));

  const pts: WaveformPoint[] = [];
  for (let i = 0; i <= numPoints; i++) {
    const t = (i / numPoints) * durationSec;
    const { x } = evaluateDisplacementAndVelocity(inputs.x0M, omegaN, zeta, t);
    pts.push({ t, x });
  }
  return pts;
}
