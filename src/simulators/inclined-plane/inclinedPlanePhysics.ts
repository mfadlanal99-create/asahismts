export type SimpleMachineMode = 'inclined-plane' | 'wedge';

export interface InclinedPlaneInputs {
  mode: SimpleMachineMode;
  angleDeg: number; // 5..60 degrees (ramp angle or total wedge angle)
  massKg: number; // 1..100 kg
  frictionCoeff: number; // 0.00..0.80
  appliedForceN: number; // -300..800 N (inclined plane) or 0..1000 N (wedge)
}

export type MotionState =
  | 'stationary'
  | 'sliding-up'
  | 'sliding-down'
  | 'wedge-driving'
  | 'wedge-stalled';

export interface InclinedPlaneMetrics {
  mode: SimpleMachineMode;
  gravityN: number;
  normalForceN: number;
  parallelForceN: number;
  maxStaticFrictionN: number;
  frictionForceN: number; // signed along ramp (+ = up ramp, - = down ramp) or magnitude in wedge
  netForceN: number;
  accelerationMs2: number;
  ima: number;
  ama: number;
  efficiencyPct: number;
  splittingForceN: number; // total horizontal splitting output in wedge mode
  motionState: MotionState;
  criticalAngleDeg: number; // atan(mu) in deg
}

export const GRAVITY_MS2 = 9.81;

export function evaluateInclinedPlanePhysics(
  inputs: InclinedPlaneInputs
): InclinedPlaneMetrics {
  const angleClamped = Math.max(5, Math.min(60, inputs.angleDeg));
  const massClamped = Math.max(1, Math.min(100, inputs.massKg));
  const mu = Math.max(0, Math.min(0.8, inputs.frictionCoeff));
  const thetaRad = (angleClamped * Math.PI) / 180;
  const gravityN = massClamped * GRAVITY_MS2;
  const criticalAngleDeg = (Math.atan(mu) * 180) / Math.PI;

  if (inputs.mode === 'inclined-plane') {
    const sinTheta = Math.sin(thetaRad);
    const cosTheta = Math.cos(thetaRad);

    const normalForceN = gravityN * cosTheta;
    const parallelForceN = gravityN * sinTheta; // pulls down the ramp (-)
    const maxStaticFrictionN = mu * normalForceN;

    // Positive axis = UP the ramp; Negative axis = DOWN the ramp
    // Driving force without friction: F_drive = F_applied - F_parallel
    const drivingForceN = inputs.appliedForceN - parallelForceN;

    let frictionForceN = 0;
    let netForceN = 0;
    let motionState: MotionState = 'stationary';

    if (Math.abs(drivingForceN) <= maxStaticFrictionN + 1e-6) {
      // Static friction holds the block in equilibrium
      frictionForceN = -drivingForceN;
      netForceN = 0;
      motionState = 'stationary';
    } else if (drivingForceN > 0) {
      // Accelerating UP the ramp; kinetic friction opposes motion (acts DOWN ramp, negative)
      frictionForceN = -maxStaticFrictionN;
      netForceN = drivingForceN - maxStaticFrictionN;
      motionState = 'sliding-up';
    } else {
      // Accelerating DOWN the ramp; kinetic friction opposes motion (acts UP ramp, positive)
      frictionForceN = maxStaticFrictionN;
      netForceN = drivingForceN + maxStaticFrictionN;
      motionState = 'sliding-down';
    }

    const accelerationMs2 = netForceN / massClamped;
    const ima = 1 / sinTheta;
    const ama = 1 / (sinTheta + mu * cosTheta);
    const efficiencyPct = (ama / ima) * 100;

    return {
      mode: 'inclined-plane',
      gravityN,
      normalForceN,
      parallelForceN,
      maxStaticFrictionN,
      frictionForceN,
      netForceN,
      accelerationMs2,
      ima,
      ama,
      efficiencyPct,
      splittingForceN: 0,
      motionState,
      criticalAngleDeg,
    };
  }

  // WEDGE SPLITTING MODE
  // Symmetric wedge with total included angle = angleClamped, half-angle alpha = theta / 2
  const alphaRad = thetaRad / 2;
  const sinAlpha = Math.sin(alphaRad);
  const cosAlpha = Math.cos(alphaRad);
  const tanAlpha = Math.tan(alphaRad);

  const fIn = Math.max(0, inputs.appliedForceN);
  // Force balance on symmetric wedge: F_in = 2 * N * (sin(alpha) + mu * cos(alpha))
  const denom = 2 * (sinAlpha + mu * cosAlpha);
  const normalForceN = denom > 0 ? fIn / denom : 0; // Normal force per wedge face
  const frictionPerFaceN = mu * normalForceN;
  const splittingForceN = 2 * normalForceN * cosAlpha; // Total horizontal splitting force

  // Workpiece resistance proportional to block mass (lateral clamp/weight resistance)
  const splittingResistanceN = gravityN * 0.65;
  const netSplittingN = splittingForceN - splittingResistanceN;

  let netForceN = 0;
  let accelerationMs2 = 0;
  let motionState: MotionState = 'wedge-stalled';

  if (fIn > 0 && netSplittingN > 0) {
    // Net downward driving excess mapped to wedge acceleration
    netForceN = netSplittingN * tanAlpha;
    accelerationMs2 = netForceN / massClamped;
    motionState = 'wedge-driving';
  }

  const ima = 1 / tanAlpha; // d_in / d_out_each = cot(alpha)
  const ama = cosAlpha / (sinAlpha + mu * cosAlpha);
  const efficiencyPct = (ama / ima) * 100;

  return {
    mode: 'wedge',
    gravityN,
    normalForceN,
    parallelForceN: 0,
    maxStaticFrictionN: frictionPerFaceN,
    frictionForceN: frictionPerFaceN,
    netForceN,
    accelerationMs2,
    ima,
    ama,
    efficiencyPct,
    splittingForceN,
    motionState,
    criticalAngleDeg,
  };
}
