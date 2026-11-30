export type CamProfile = 'eccentric' | 'pear' | 'heart' | 'snail';

export interface CamFollowerInputs {
  profile: CamProfile;
  baseRadiusMm: number;
  maxLiftMm: number;
  rpm: number;
  springStiffnessNmm: number;
  camAngleDeg: number;
}

export interface PolarPoint {
  angleDeg: number;
  rMm: number;
  xMm: number;
  yMm: number;
}

export interface KinematicSample {
  angleDeg: number;
  liftMm: number;
  velocityMmS: number;
  accelMS2: number;
}

export interface CamFollowerAnalysis {
  inputs: CamFollowerInputs;
  rollerRadiusMm: number;
  omegaRadS: number;
  liftMm: number;
  velocityMmS: number;
  accelMS2: number;
  pressureAngleDeg: number;
  springForceN: number;
  normalForceN: number;
  driveTorqueNm: number;
  contourPoints: PolarPoint[];
  pitchCurvePoints: PolarPoint[];
  kinematicCurve: KinematicSample[];
  maxVelocityMmS: number;
}

export const ROLLER_RADIUS_MM = 8;
export const SPRING_PRELOAD_N = 15;

export const DEFAULT_CAM_INPUTS: CamFollowerInputs = {
  profile: 'eccentric',
  baseRadiusMm: 36,
  maxLiftMm: 22,
  rpm: 60,
  springStiffnessNmm: 6,
  camAngleDeg: 45,
};

export interface CamPreset {
  id: string;
  labelEn: string;
  labelId: string;
  labelJa: string;
  inputs: CamFollowerInputs;
}

export const CAM_PRESETS: CamPreset[] = [
  {
    id: 'eccentric-shm',
    labelEn: 'Eccentric SHM (60 RPM)',
    labelId: 'Eksentrik SHM (60 RPM)',
    labelJa: '偏心カム 単振動 (60 RPM)',
    inputs: {
      profile: 'eccentric',
      baseRadiusMm: 36,
      maxLiftMm: 22,
      rpm: 60,
      springStiffnessNmm: 6,
      camAngleDeg: 60,
    },
  },
  {
    id: 'pear-dwell',
    labelEn: 'Pear Dwell-Rise-Fall (90 RPM)',
    labelId: 'Pir Dwell-Naik-Turun (90 RPM)',
    labelJa: '洋ナシ形カム 停留-上昇-下降 (90 RPM)',
    inputs: {
      profile: 'pear',
      baseRadiusMm: 34,
      maxLiftMm: 24,
      rpm: 90,
      springStiffnessNmm: 8,
      camAngleDeg: 215,
    },
  },
  {
    id: 'heart-const-vel',
    labelEn: 'Heart Constant Velocity (45 RPM)',
    labelId: 'Hati Kecepatan Konstan (45 RPM)',
    labelJa: 'ハートカム 等速運動 (45 RPM)',
    inputs: {
      profile: 'heart',
      baseRadiusMm: 38,
      maxLiftMm: 20,
      rpm: 45,
      springStiffnessNmm: 5,
      camAngleDeg: 110,
    },
  },
  {
    id: 'snail-drop',
    labelEn: 'Snail Drop Cam (40 RPM)',
    labelId: 'Siput Jatuh Cepat (40 RPM)',
    labelJa: 'うずまき急降下カム (40 RPM)',
    inputs: {
      profile: 'snail',
      baseRadiusMm: 35,
      maxLiftMm: 26,
      rpm: 40,
      springStiffnessNmm: 7,
      camAngleDeg: 250,
    },
  },
];

function wrapDeg(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

/**
 * Evaluates displacement s(θ), first derivative ds/dθ (mm/rad),
 * and second derivative d²s/dθ² (mm/rad²) at cam angle θ (deg).
 */
export function evaluateProfileAtAngle(
  profile: CamProfile,
  maxLiftMm: number,
  angleDeg: number
): { sMm: number; dsDphi: number; d2sDphi2: number } {
  const deg = wrapDeg(angleDeg);
  const phi = (deg * Math.PI) / 180;
  const H = maxLiftMm;

  if (profile === 'eccentric') {
    const sMm = 0.5 * H * (1 - Math.cos(phi));
    const dsDphi = 0.5 * H * Math.sin(phi);
    const d2sDphi2 = 0.5 * H * Math.cos(phi);
    return { sMm, dsDphi, d2sDphi2 };
  }

  if (profile === 'pear') {
    // 0..180 deg: Dwell at 0; 180..270 deg: Cycloidal Rise; 270..360 deg: Cycloidal Fall
    if (deg < 180) {
      return { sMm: 0, dsDphi: 0, d2sDphi2: 0 };
    }
    const beta = Math.PI / 2; // 90 deg in rad
    if (deg < 270) {
      const u = (deg - 180) / 90;
      const twoPiU = 2 * Math.PI * u;
      const sMm = H * (u - Math.sin(twoPiU) / (2 * Math.PI));
      const dsDphi = (H / beta) * (1 - Math.cos(twoPiU));
      const d2sDphi2 = ((2 * Math.PI * H) / (beta * beta)) * Math.sin(twoPiU);
      return { sMm, dsDphi, d2sDphi2 };
    }
    const u = (deg - 270) / 90;
    const twoPiU = 2 * Math.PI * u;
    const sMm = H * (1 - u + Math.sin(twoPiU) / (2 * Math.PI));
    const dsDphi = -(H / beta) * (1 - Math.cos(twoPiU));
    const d2sDphi2 = -((2 * Math.PI * H) / (beta * beta)) * Math.sin(twoPiU);
    return { sMm, dsDphi, d2sDphi2 };
  }

  if (profile === 'heart') {
    // Constant velocity rise 0..180 deg, constant velocity fall 180..360 deg
    if (deg <= 180) {
      const sMm = H * (deg / 180);
      const dsDphi = H / Math.PI;
      return { sMm, dsDphi, d2sDphi2: 0 };
    }
    const sMm = H * ((360 - deg) / 180);
    const dsDphi = -H / Math.PI;
    return { sMm, dsDphi, d2sDphi2: 0 };
  }

  // 'snail': linear spiral rise 0..315 deg, rapid drop 315..360 deg
  if (deg <= 315) {
    const betaRise = (315 * Math.PI) / 180;
    const sMm = H * (deg / 315);
    const dsDphi = H / betaRise;
    return { sMm, dsDphi, d2sDphi2: 0 };
  }
  const betaDrop = (45 * Math.PI) / 180;
  const u = (deg - 315) / 45;
  const sMm = H * (1 - u);
  const dsDphi = -H / betaDrop;
  return { sMm, dsDphi, d2sDphi2: 0 };
}

export function analyzeCamFollower(raw: CamFollowerInputs): CamFollowerAnalysis {
  const inputs: CamFollowerInputs = {
    profile: raw.profile,
    baseRadiusMm: Math.max(20, Math.min(65, raw.baseRadiusMm)),
    maxLiftMm: Math.max(8, Math.min(50, raw.maxLiftMm)),
    rpm: Math.max(5, Math.min(360, raw.rpm)),
    springStiffnessNmm: Math.max(0.5, Math.min(30, raw.springStiffnessNmm)),
    camAngleDeg: wrapDeg(raw.camAngleDeg),
  };

  const omegaRadS = (2 * Math.PI * inputs.rpm) / 60;
  const { sMm, dsDphi, d2sDphi2 } = evaluateProfileAtAngle(
    inputs.profile,
    inputs.maxLiftMm,
    inputs.camAngleDeg
  );

  const velocityMmS = dsDphi * omegaRadS;
  const accelMS2 = (d2sDphi2 * omegaRadS * omegaRadS) / 1000;

  const pitchRadiusMm = inputs.baseRadiusMm + ROLLER_RADIUS_MM + sMm;
  const pressureAngleRad = Math.atan2(dsDphi, pitchRadiusMm);
  const pressureAngleDeg = (pressureAngleRad * 180) / Math.PI;

  const springForceN = SPRING_PRELOAD_N + inputs.springStiffnessNmm * sMm;
  const cosAlpha = Math.max(0.25, Math.cos(pressureAngleRad));
  const normalForceN = springForceN / cosAlpha;

  // Torque T = F_spring * ds/dtheta (convert mm to m -> divide by 1000)
  const driveTorqueNm = (springForceN * dsDphi) / 1000;

  // Generate 120-point cam contour & pitch curve in cam-local frame
  // Note: When cam rotates CW by camAngleDeg, angle alpha on cam aligns with top follower (+90 deg)
  const steps = 120;
  const contourPoints: PolarPoint[] = [];
  const pitchCurvePoints: PolarPoint[] = [];
  for (let i = 0; i < steps; i++) {
    const aDeg = (i / steps) * 360;
    const { sMm: localS } = evaluateProfileAtAngle(inputs.profile, inputs.maxLiftMm, aDeg);
    const rCam = inputs.baseRadiusMm + localS;
    const rPitch = rCam + ROLLER_RADIUS_MM;
    const rad = (aDeg * Math.PI) / 180;
    contourPoints.push({
      angleDeg: aDeg,
      rMm: rCam,
      xMm: rCam * Math.cos(rad),
      yMm: rCam * Math.sin(rad),
    });
    pitchCurvePoints.push({
      angleDeg: aDeg,
      rMm: rPitch,
      xMm: rPitch * Math.cos(rad),
      yMm: rPitch * Math.sin(rad),
    });
  }

  // Generate 0..360 deg kinematic chart samples
  const kinematicCurve: KinematicSample[] = [];
  let maxVelocityMmS = 1;
  for (let deg = 0; deg <= 360; deg += 5) {
    const ev = evaluateProfileAtAngle(inputs.profile, inputs.maxLiftMm, deg);
    const v = ev.dsDphi * omegaRadS;
    const a = (ev.d2sDphi2 * omegaRadS * omegaRadS) / 1000;
    if (Math.abs(v) > maxVelocityMmS) maxVelocityMmS = Math.abs(v);
    kinematicCurve.push({
      angleDeg: deg,
      liftMm: ev.sMm,
      velocityMmS: v,
      accelMS2: a,
    });
  }

  return {
    inputs,
    rollerRadiusMm: ROLLER_RADIUS_MM,
    omegaRadS,
    liftMm: sMm,
    velocityMmS,
    accelMS2,
    pressureAngleDeg,
    springForceN,
    normalForceN,
    driveTorqueNm,
    contourPoints,
    pitchCurvePoints,
    kinematicCurve,
    maxVelocityMmS,
  };
}
