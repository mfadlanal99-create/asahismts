export type PendulumGovernorMode = 'pendulum' | 'governor' | 'flywheel';

export interface PendulumInput {
  lengthM: number;
  bobMassKg: number;
  maxAngleDeg: number;
  phaseRad: number;
}

export interface PendulumResult {
  periodS: number;
  naturalFreqRadS: number;
  angleDeg: number;
  angleRad: number;
  angularVelocityRadS: number;
  tangentialSpeedMS: number;
  potentialEnergyJ: number;
  kineticEnergyJ: number;
  totalEnergyJ: number;
  tensionForceN: number;
  restoringForceN: number;
  radialWeightN: number;
  weightN: number;
}

export interface GovernorInput {
  spindleRpm: number;
  armLengthM: number;
  ballMassKg: number;
  sleeveMassKg: number;
}

export interface GovernorResult {
  omegaRadS: number;
  idealWattHeightM: number;
  effectiveHeightM: number;
  coneAngleDeg: number;
  coneAngleRad: number;
  orbitRadiusM: number;
  centrifugalForceN: number;
  sleeveLiftMm: number;
  throttleClosurePct: number;
  isLiftedOffStop: boolean;
}

export interface FlywheelInput {
  flywheelMassKg: number;
  rimRadiusM: number;
  flywheelRpm: number;
  appliedTorqueNm: number;
}

export interface FlywheelResult {
  momentOfInertiaKgM2: number;
  omegaRadS: number;
  rimSpeedMS: number;
  kineticEnergyJ: number;
  kineticEnergyKJ: number;
  angularAccelRadS2: number;
  spinUpTimeS: number;
}

export const GRAVITY_M_S2 = 9.81;

export function calculatePendulum(input: PendulumInput): PendulumResult {
  const L = Math.max(0.2, input.lengthM);
  const m = Math.max(0.1, input.bobMassKg);
  const maxDeg = Math.min(75, Math.max(2, input.maxAngleDeg));
  const maxRad = (maxDeg * Math.PI) / 180;

  // Second-order large-angle period correction: T = 2*pi*sqrt(L/g) * (1 + theta0^2 / 16)
  const smallAnglePeriod = 2 * Math.PI * Math.sqrt(L / GRAVITY_M_S2);
  const periodS = smallAnglePeriod * (1 + (maxRad * maxRad) / 16);
  const naturalFreqRadS = (2 * Math.PI) / periodS;

  const angleRad = maxRad * Math.cos(input.phaseRad);
  const angleDeg = (angleRad * 180) / Math.PI;

  const weightN = m * GRAVITY_M_S2;
  const totalEnergyJ = weightN * L * (1 - Math.cos(maxRad));
  const potentialEnergyJ = weightN * L * (1 - Math.cos(angleRad));
  const kineticEnergyJ = Math.max(0, totalEnergyJ - potentialEnergyJ);

  const tangentialSpeedMS = Math.sqrt((2 * kineticEnergyJ) / m);
  const sign = -Math.sin(input.phaseRad) >= 0 ? 1 : -1;
  const angularVelocityRadS = sign * (tangentialSpeedMS / L);

  const radialWeightN = weightN * Math.cos(angleRad);
  const restoringForceN = weightN * Math.sin(Math.abs(angleRad));
  const tensionForceN = radialWeightN + (m * tangentialSpeedMS * tangentialSpeedMS) / L;

  return {
    periodS,
    naturalFreqRadS,
    angleDeg,
    angleRad,
    angularVelocityRadS,
    tangentialSpeedMS,
    potentialEnergyJ,
    kineticEnergyJ,
    totalEnergyJ,
    tensionForceN,
    restoringForceN,
    radialWeightN,
    weightN,
  };
}

export function calculateGovernor(input: GovernorInput): GovernorResult {
  const rpm = Math.max(5, input.spindleRpm);
  const L = Math.max(0.15, input.armLengthM);
  const m = Math.max(0.2, input.ballMassKg);
  const M = Math.max(0, input.sleeveMassKg);

  const omegaRadS = (2 * Math.PI * rpm) / 60;
  const idealWattHeightM = GRAVITY_M_S2 / (omegaRadS * omegaRadS);

  // Porter / Watt equilibrium height: h = ((m + M) / m) * (g / omega^2)
  const rawHeightM = ((m + M) / m) * idealWattHeightM;

  const minAngleRad = (16 * Math.PI) / 180;
  const maxAngleRad = (74 * Math.PI) / 180;
  const maxHeightM = L * Math.cos(minAngleRad);
  const minHeightM = L * Math.cos(maxAngleRad);

  const isLiftedOffStop = rawHeightM < maxHeightM;
  const effectiveHeightM = Math.min(maxHeightM, Math.max(minHeightM, rawHeightM));

  const coneAngleRad = Math.acos(effectiveHeightM / L);
  const coneAngleDeg = (coneAngleRad * 180) / Math.PI;
  const orbitRadiusM = L * Math.sin(coneAngleRad);

  const centrifugalForceN = m * omegaRadS * omegaRadS * orbitRadiusM;

  // Pantograph sleeve moves 2 * delta_h
  const maxSleeveTravelM = 2 * (maxHeightM - minHeightM);
  const currentSleeveTravelM = Math.max(0, 2 * (maxHeightM - effectiveHeightM));
  const sleeveLiftMm = currentSleeveTravelM * 1000;
  const throttleClosurePct = Math.min(
    100,
    Math.max(0, (currentSleeveTravelM / Math.max(0.001, maxSleeveTravelM)) * 100)
  );

  return {
    omegaRadS,
    idealWattHeightM,
    effectiveHeightM,
    coneAngleDeg,
    coneAngleRad,
    orbitRadiusM,
    centrifugalForceN,
    sleeveLiftMm,
    throttleClosurePct,
    isLiftedOffStop,
  };
}

export function calculateFlywheel(input: FlywheelInput): FlywheelResult {
  const M = Math.max(5, input.flywheelMassKg);
  const R = Math.max(0.1, input.rimRadiusM);
  const rpm = Math.max(0, input.flywheelRpm);
  const tau = Math.max(1, input.appliedTorqueNm);

  // Heavy rim-concentrated flywheel moment of inertia: I = M * R^2
  const momentOfInertiaKgM2 = M * R * R;
  const omegaRadS = (2 * Math.PI * rpm) / 60;
  const rimSpeedMS = omegaRadS * R;

  const kineticEnergyJ = 0.5 * momentOfInertiaKgM2 * omegaRadS * omegaRadS;
  const kineticEnergyKJ = kineticEnergyJ / 1000;

  const angularAccelRadS2 = tau / momentOfInertiaKgM2;
  const spinUpTimeS = omegaRadS / angularAccelRadS2;

  return {
    momentOfInertiaKgM2,
    omegaRadS,
    rimSpeedMS,
    kineticEnergyJ,
    kineticEnergyKJ,
    angularAccelRadS2,
    spinUpTimeS,
  };
}
