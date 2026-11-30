export type CrankSliderMode = 'inline' | 'offset' | 'scotch-yoke';

export interface CrankSliderInputs {
  mode: CrankSliderMode;
  crankRadiusMm: number; // r: 30..100 mm
  rodLengthMm: number; // l: 150..360 mm
  offsetMm: number; // e: -40..+40 mm (used in offset mode)
  rpm: number; // 10..300 RPM
  appliedLoadN: number; // Fp: 0..2000 N
  crankAngleDeg: number; // theta: 0..360 deg
}

export interface CrankSliderMetrics {
  mode: CrankSliderMode;
  thetaRad: number;
  omegaRadS: number;
  rodRatio: number; // lambda = r / l
  obliquityDeg: number; // phi in degrees
  pistonPosMm: number; // x(theta) relative to crank center
  pistonDispFromTdcMm: number; // x_TDC - x(theta)
  tdcMm: number;
  bdcMm: number;
  strokeMm: number;
  velocityMs: number;
  accelerationMs2: number;
  rodForceN: number;
  sidewallForceN: number;
  crankTorqueNm: number;
  quickReturnRatio: number;
  crankPinXMm: number;
  crankPinYMm: number;
  effectiveOffsetMm: number;
}

export interface KinematicSample {
  angleDeg: number;
  posNorm: number; // 0 (BDC) .. 1 (TDC)
  velocityMs: number;
}

function evalRawPositionMm(
  mode: CrankSliderMode,
  rMm: number,
  lMm: number,
  eMm: number,
  thetaRad: number
): number {
  if (mode === 'scotch-yoke') {
    return rMm * Math.cos(thetaRad) + lMm;
  }
  const dy = rMm * Math.sin(thetaRad) - eMm;
  const underRoot = Math.max(1, lMm * lMm - dy * dy);
  return rMm * Math.cos(thetaRad) + Math.sqrt(underRoot);
}

export function evaluateCrankSliderPhysics(
  inputs: CrankSliderInputs
): CrankSliderMetrics {
  const rMm = Math.max(30, Math.min(100, inputs.crankRadiusMm));
  const lMm = Math.max(150, Math.min(360, inputs.rodLengthMm));
  const eMm =
    inputs.mode === 'offset'
      ? Math.max(-40, Math.min(40, inputs.offsetMm))
      : 0;
  const rpm = Math.max(10, Math.min(300, inputs.rpm));
  const fLoad = Math.max(0, Math.min(2000, inputs.appliedLoadN));
  const thetaDeg = ((inputs.crankAngleDeg % 360) + 360) % 360;
  const thetaRad = (thetaDeg * Math.PI) / 180;
  const omegaRadS = (2 * Math.PI * rpm) / 60;
  const rM = rMm / 1000;

  const crankPinXMm = rMm * Math.cos(thetaRad);
  const crankPinYMm = rMm * Math.sin(thetaRad);

  if (inputs.mode === 'scotch-yoke') {
    const pistonPosMm = rMm * Math.cos(thetaRad) + lMm;
    const tdcMm = lMm + rMm;
    const bdcMm = lMm - rMm;
    const strokeMm = 2 * rMm;
    const velocityMs = -omegaRadS * rM * Math.sin(thetaRad);
    const accelerationMs2 = -omegaRadS * omegaRadS * rM * Math.cos(thetaRad);
    const crankTorqueNm = fLoad * rM * Math.sin(thetaRad);

    return {
      mode: 'scotch-yoke',
      thetaRad,
      omegaRadS,
      rodRatio: 0,
      obliquityDeg: 0,
      pistonPosMm,
      pistonDispFromTdcMm: tdcMm - pistonPosMm,
      tdcMm,
      bdcMm,
      strokeMm,
      velocityMs,
      accelerationMs2,
      rodForceN: fLoad,
      sidewallForceN: 0,
      crankTorqueNm,
      quickReturnRatio: 1.0,
      crankPinXMm,
      crankPinYMm,
      effectiveOffsetMm: 0,
    };
  }

  // Inline or Offset Slider-Crank
  const sinPhi = Math.max(-0.95, Math.min(0.95, (crankPinYMm - eMm) / lMm));
  const phiRad = Math.asin(sinPhi);
  const cosPhi = Math.cos(phiRad);
  const obliquityDeg = (phiRad * 180) / Math.PI;

  const pistonPosMm = evalRawPositionMm(inputs.mode, rMm, lMm, eMm, thetaRad);

  // Analytical dx/dtheta in meters/rad
  const dxDthetaM = -(rM * Math.sin(thetaRad + phiRad)) / cosPhi;
  const velocityMs = omegaRadS * dxDthetaM;

  // High-precision central finite difference for d^2x/dtheta^2
  const eps = 1e-4;
  const xPlusM = evalRawPositionMm(inputs.mode, rMm, lMm, eMm, thetaRad + eps) / 1000;
  const xMinusM = evalRawPositionMm(inputs.mode, rMm, lMm, eMm, thetaRad - eps) / 1000;
  const xZeroM = pistonPosMm / 1000;
  const d2xDtheta2M = (xPlusM - 2 * xZeroM + xMinusM) / (eps * eps);
  const accelerationMs2 = omegaRadS * omegaRadS * d2xDtheta2M;

  // TDC & BDC
  const tdcMm = Math.sqrt(Math.max(1, (lMm + rMm) * (lMm + rMm) - eMm * eMm));
  const bdcMm = Math.sqrt(Math.max(1, (lMm - rMm) * (lMm - rMm) - eMm * eMm));
  const strokeMm = tdcMm - bdcMm;

  // Quick-return time ratio
  let quickReturnRatio = 1.0;
  if (Math.abs(eMm) > 0.1) {
    const th1 = Math.asin(eMm / (lMm + rMm));
    const th2 = Math.PI + Math.asin(eMm / (lMm - rMm));
    const stroke1 = th2 - th1;
    const stroke2 = 2 * Math.PI - stroke1;
    quickReturnRatio = Math.max(stroke1, stroke2) / Math.min(stroke1, stroke2);
  }

  // Forces & Crank Torque
  const rodForceN = fLoad / cosPhi;
  const sidewallForceN = fLoad * Math.tan(phiRad);
  const crankTorqueNm = fLoad * ((rM * Math.sin(thetaRad + phiRad)) / cosPhi);

  return {
    mode: inputs.mode,
    thetaRad,
    omegaRadS,
    rodRatio: rMm / lMm,
    obliquityDeg,
    pistonPosMm,
    pistonDispFromTdcMm: tdcMm - pistonPosMm,
    tdcMm,
    bdcMm,
    strokeMm,
    velocityMs,
    accelerationMs2,
    rodForceN,
    sidewallForceN,
    crankTorqueNm,
    quickReturnRatio,
    crankPinXMm,
    crankPinYMm,
    effectiveOffsetMm: eMm,
  };
}

export function sampleKinematicsCurve(
  inputs: CrankSliderInputs,
  steps = 72
): KinematicSample[] {
  const rMm = Math.max(30, Math.min(100, inputs.crankRadiusMm));
  const lMm = Math.max(150, Math.min(360, inputs.rodLengthMm));
  const eMm =
    inputs.mode === 'offset'
      ? Math.max(-40, Math.min(40, inputs.offsetMm))
      : 0;
  const rpm = Math.max(10, Math.min(300, inputs.rpm));
  const omega = (2 * Math.PI * rpm) / 60;
  const rM = rMm / 1000;

  const tdcMm =
    inputs.mode === 'scotch-yoke'
      ? lMm + rMm
      : Math.sqrt(Math.max(1, (lMm + rMm) * (lMm + rMm) - eMm * eMm));
  const bdcMm =
    inputs.mode === 'scotch-yoke'
      ? lMm - rMm
      : Math.sqrt(Math.max(1, (lMm - rMm) * (lMm - rMm) - eMm * eMm));
  const strokeMm = Math.max(1, tdcMm - bdcMm);

  const samples: KinematicSample[] = [];
  for (let i = 0; i <= steps; i++) {
    const angleDeg = (i / steps) * 360;
    const thetaRad = (angleDeg * Math.PI) / 180;
    const xMm = evalRawPositionMm(inputs.mode, rMm, lMm, eMm, thetaRad);
    const posNorm = Math.max(0, Math.min(1, (xMm - bdcMm) / strokeMm));

    let velocityMs = 0;
    if (inputs.mode === 'scotch-yoke') {
      velocityMs = -omega * rM * Math.sin(thetaRad);
    } else {
      const sinPhi = Math.max(
        -0.95,
        Math.min(0.95, (rMm * Math.sin(thetaRad) - eMm) / lMm)
      );
      const phiRad = Math.asin(sinPhi);
      velocityMs = -(omega * rM * Math.sin(thetaRad + phiRad)) / Math.cos(phiRad);
    }
    samples.push({ angleDeg, posNorm, velocityMs });
  }
  return samples;
}
