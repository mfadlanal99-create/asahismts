export type PlanetaryMode =
  | 'ring-fixed-sun-in'
  | 'ring-fixed-carrier-in'
  | 'carrier-fixed-sun-in'
  | 'carrier-fixed-ring-in'
  | 'sun-fixed-ring-in'
  | 'sun-fixed-carrier-in'
  | 'direct-lock'
  | 'differential';

export type PlanetaryFault =
  | 'none'
  | 'sun-spalling'
  | 'bearing-imbalance'
  | 'low-lube';

export interface PlanetaryInput {
  mode: PlanetaryMode;
  zSun: number;
  zPlanet: number;
  numPlanets: number;
  moduleMm: number;
  inputRpm: number;
  secondaryRpm: number;
  inputTorqueNm: number;
  fault: PlanetaryFault;
}

export interface PlanetaryResult {
  zRing: number;
  ratio: number;
  isReversed: boolean;
  omegaSunRpm: number;
  omegaCarrierRpm: number;
  omegaRingRpm: number;
  omegaPlanetRelRpm: number;
  omegaPlanetAbsRpm: number;
  torqueSunNm: number;
  torqueCarrierNm: number;
  torqueRingNm: number;
  inputPowerKw: number;
  outputPowerKw: number;
  efficiencyPct: number;
  tangentialForcePerPlanetN: number;
  pitchLineVelocityMs: number;
  gmfHz: number;
  loadShareFactor: number;
  sumpTempC: number;
  assemblyValid: boolean;
  spacingValid: boolean;
  clearanceValid: boolean;
  validationMessage: string;
  sunPitchDiaMm: number;
  planetPitchDiaMm: number;
  ringPitchDiaMm: number;
  carrierRadiusMm: number;
}

export const PLANETARY_MODE_LABELS: Record<
  PlanetaryMode,
  { en: string; id: string; ja: string; summary: string }
> = {
  'ring-fixed-sun-in': {
    en: 'Ring Fixed · Sun Input → Carrier Output',
    id: 'Ring Tetap · Input Sun → Output Carrier',
    ja: 'リング固定 · サン入力 → キャリア出力',
    summary: 'High-torque speed reduction (same direction)',
  },
  'ring-fixed-carrier-in': {
    en: 'Ring Fixed · Carrier Input → Sun Output',
    id: 'Ring Tetap · Input Carrier → Output Sun',
    ja: 'リング固定 · キャリア入力 → サン出力',
    summary: 'Speed increaser / overdrive (same direction)',
  },
  'carrier-fixed-sun-in': {
    en: 'Carrier Fixed · Sun Input → Ring Output',
    id: 'Carrier Tetap · Input Sun → Output Ring',
    ja: 'キャリア固定 · サン入力 → リング出力',
    summary: 'Star-gear reducer with reversed rotation',
  },
  'carrier-fixed-ring-in': {
    en: 'Carrier Fixed · Ring Input → Sun Output',
    id: 'Carrier Tetap · Input Ring → Output Sun',
    ja: 'キャリア固定 · リング入力 → サン出力',
    summary: 'Star-gear overdrive with reversed rotation',
  },
  'sun-fixed-ring-in': {
    en: 'Sun Fixed · Ring Input → Carrier Output',
    id: 'Sun Tetap · Input Ring → Output Carrier',
    ja: 'サン固定 · リング入力 → キャリア出力',
    summary: 'Mild reduction (same direction)',
  },
  'sun-fixed-carrier-in': {
    en: 'Sun Fixed · Carrier Input → Ring Output',
    id: 'Sun Tetap · Input Carrier → Output Ring',
    ja: 'サン固定 · キャリア入力 → リング出力',
    summary: 'Mild overdrive (same direction)',
  },
  'direct-lock': {
    en: 'Direct Drive 1:1 (Locked Clutch)',
    id: 'Penggerak Langsung 1:1 (Terkunci)',
    ja: '直結ドライブ 1:1（ロック）',
    summary: 'All elements locked together as a solid shaft',
  },
  differential: {
    en: 'Differential 2-DOF (Sun + Ring Input)',
    id: 'Diferensial 2-DOF (Input Sun + Ring)',
    ja: '差動 2自由度（サン＋リング入力）',
    summary: 'Dual-input speed summing onto Carrier',
  },
};

export function findNearestValidTeeth(
  zSun: number,
  zPlanet: number,
  numPlanets: number
): { zSun: number; zPlanet: number } {
  let bestSun = zSun;
  let bestPlanet = zPlanet;
  let bestDist = Infinity;

  for (let zp = 9; zp <= 36; zp++) {
    for (let zs = 12; zs <= 48; zs++) {
      const zr = zs + 2 * zp;
      const spacing = (zs + zr) % numPlanets === 0;
      const clearance =
        (zs + zp) * Math.sin(Math.PI / numPlanets) > zp + 2.05;
      if (spacing && clearance) {
        const dist = Math.abs(zs - zSun) + Math.abs(zp - zPlanet) * 1.2;
        if (dist < bestDist) {
          bestDist = dist;
          bestSun = zs;
          bestPlanet = zp;
        }
      }
    }
  }

  return { zSun: bestSun, zPlanet: bestPlanet };
}

export function computePlanetaryGear(input: PlanetaryInput): PlanetaryResult {
  const {
    mode,
    zSun,
    zPlanet,
    numPlanets,
    moduleMm,
    inputRpm,
    secondaryRpm,
    inputTorqueNm,
    fault,
  } = input;

  const zRing = zSun + 2 * zPlanet;
  const spacingValid = (zSun + zRing) % numPlanets === 0;
  const clearanceValid =
    numPlanets <= 1 ||
    (zSun + zPlanet) * Math.sin(Math.PI / numPlanets) > zPlanet + 2.05;
  const assemblyValid = spacingValid && clearanceValid;

  let validationMessage = 'Valid coaxial, equal-spacing & tip-clearance geometry';
  if (!spacingValid && !clearanceValid) {
    validationMessage =
      'Violates equal-spacing ((Zs + Zr) % N != 0) and adjacent planet tip clearance';
  } else if (!spacingValid) {
    validationMessage = `(Zs + Zr) = ${zSun + zRing} is not divisible by N = ${numPlanets} planets`;
  } else if (!clearanceValid) {
    validationMessage =
      'Adjacent planets interfere radially — reduce N or increase Sun teeth';
  }

  // Willis equation: (Zs + Zr) * omegaC = Zs * omegaS + Zr * omegaR
  let omegaSunRpm = 0;
  let omegaCarrierRpm = 0;
  let omegaRingRpm = 0;
  let ratio = 1;
  let outputRpmForPower = inputRpm;
  let inputMember: 'sun' | 'carrier' | 'ring' = 'sun';
  let outputMember: 'sun' | 'carrier' | 'ring' = 'carrier';

  switch (mode) {
    case 'ring-fixed-sun-in':
      omegaRingRpm = 0;
      omegaSunRpm = inputRpm;
      omegaCarrierRpm = (omegaSunRpm * zSun) / (zSun + zRing);
      ratio = (zSun + zRing) / zSun;
      outputRpmForPower = omegaCarrierRpm;
      inputMember = 'sun';
      outputMember = 'carrier';
      break;
    case 'ring-fixed-carrier-in':
      omegaRingRpm = 0;
      omegaCarrierRpm = inputRpm;
      omegaSunRpm = (omegaCarrierRpm * (zSun + zRing)) / zSun;
      ratio = zSun / (zSun + zRing);
      outputRpmForPower = omegaSunRpm;
      inputMember = 'carrier';
      outputMember = 'sun';
      break;
    case 'carrier-fixed-sun-in':
      omegaCarrierRpm = 0;
      omegaSunRpm = inputRpm;
      omegaRingRpm = (-omegaSunRpm * zSun) / zRing;
      ratio = -zRing / zSun;
      outputRpmForPower = omegaRingRpm;
      inputMember = 'sun';
      outputMember = 'ring';
      break;
    case 'carrier-fixed-ring-in':
      omegaCarrierRpm = 0;
      omegaRingRpm = inputRpm;
      omegaSunRpm = (-omegaRingRpm * zRing) / zSun;
      ratio = -zSun / zRing;
      outputRpmForPower = omegaSunRpm;
      inputMember = 'ring';
      outputMember = 'sun';
      break;
    case 'sun-fixed-ring-in':
      omegaSunRpm = 0;
      omegaRingRpm = inputRpm;
      omegaCarrierRpm = (omegaRingRpm * zRing) / (zSun + zRing);
      ratio = (zSun + zRing) / zRing;
      outputRpmForPower = omegaCarrierRpm;
      inputMember = 'ring';
      outputMember = 'carrier';
      break;
    case 'sun-fixed-carrier-in':
      omegaSunRpm = 0;
      omegaCarrierRpm = inputRpm;
      omegaRingRpm = (omegaCarrierRpm * (zSun + zRing)) / zRing;
      ratio = zRing / (zSun + zRing);
      outputRpmForPower = omegaRingRpm;
      inputMember = 'carrier';
      outputMember = 'ring';
      break;
    case 'direct-lock':
      omegaSunRpm = inputRpm;
      omegaCarrierRpm = inputRpm;
      omegaRingRpm = inputRpm;
      ratio = 1;
      outputRpmForPower = omegaCarrierRpm;
      inputMember = 'sun';
      outputMember = 'carrier';
      break;
    case 'differential':
      omegaSunRpm = inputRpm;
      omegaRingRpm = secondaryRpm;
      omegaCarrierRpm = (zSun * omegaSunRpm + zRing * omegaRingRpm) / (zSun + zRing);
      ratio = omegaCarrierRpm !== 0 ? omegaSunRpm / omegaCarrierRpm : 0;
      outputRpmForPower = omegaCarrierRpm;
      inputMember = 'sun';
      outputMember = 'carrier';
      break;
  }

  const isReversed = ratio < 0;

  // Planet speeds
  const omegaPlanetRelRpm =
    mode === 'direct-lock'
      ? 0
      : -(zSun / zPlanet) * (omegaSunRpm - omegaCarrierRpm);
  const omegaPlanetAbsRpm = omegaCarrierRpm + omegaPlanetRelRpm;

  // Efficiency & fault effects
  let baseEff = mode === 'direct-lock' ? 0.995 : 0.97;
  let loadShareFactor = 1.05;
  let baseTemp = 54;

  if (fault === 'sun-spalling') {
    baseEff -= 0.04;
    loadShareFactor = 1.2;
    baseTemp = 72;
  } else if (fault === 'bearing-imbalance') {
    baseEff -= 0.02;
    loadShareFactor = 1.35;
    baseTemp = 79;
  } else if (fault === 'low-lube') {
    baseEff -= 0.11;
    loadShareFactor = 1.15;
    baseTemp = 96;
  }

  const efficiencyPct = Number((baseEff * 100).toFixed(1));

  // Power & Torque equilibrium: T_S + T_C + T_R = 0
  // Ideal torque ratio: T_R = (zRing / zSun) * T_S, T_C = -((zSun + zRing) / zSun) * T_S
  let torqueSunNm = 0;
  let torqueCarrierNm = 0;
  let torqueRingNm = 0;

  if (mode === 'direct-lock') {
    torqueSunNm = inputTorqueNm;
    torqueCarrierNm = -inputTorqueNm * baseEff;
    torqueRingNm = 0;
  } else if (inputMember === 'sun') {
    torqueSunNm = inputTorqueNm;
    if (outputMember === 'carrier') {
      torqueCarrierNm = -inputTorqueNm * ((zSun + zRing) / zSun) * baseEff;
      torqueRingNm = -(torqueSunNm + torqueCarrierNm);
    } else {
      torqueRingNm = inputTorqueNm * (zRing / zSun) * baseEff;
      torqueCarrierNm = -(torqueSunNm + torqueRingNm);
    }
  } else if (inputMember === 'carrier') {
    torqueCarrierNm = inputTorqueNm;
    if (outputMember === 'sun') {
      torqueSunNm = -inputTorqueNm * (zSun / (zSun + zRing)) * baseEff;
      torqueRingNm = -(torqueCarrierNm + torqueSunNm);
    } else {
      torqueRingNm = -inputTorqueNm * (zRing / (zSun + zRing)) * baseEff;
      torqueSunNm = -(torqueCarrierNm + torqueRingNm);
    }
  } else {
    // ring input
    torqueRingNm = inputTorqueNm;
    if (outputMember === 'carrier') {
      torqueCarrierNm = -inputTorqueNm * ((zSun + zRing) / zRing) * baseEff;
      torqueSunNm = -(torqueRingNm + torqueCarrierNm);
    } else {
      torqueSunNm = inputTorqueNm * (zSun / zRing) * baseEff;
      torqueCarrierNm = -(torqueRingNm + torqueSunNm);
    }
  }

  const inputPowerKw = (Math.abs(inputTorqueNm * inputRpm) * Math.PI) / 30000;
  const outputPowerKw = inputPowerKw * baseEff;

  // Gear mesh tangent force, pitch-line velocity, and GMF
  const relSunRpm = Math.abs(omegaSunRpm - omegaCarrierRpm);
  const tangentialForcePerPlanetN =
    (2000 * Math.abs(torqueSunNm) * loadShareFactor) /
    (numPlanets * moduleMm * zSun);
  const pitchLineVelocityMs =
    (Math.PI * moduleMm * zSun * relSunRpm) / 60000;
  const gmfHz = (zSun * relSunRpm) / 60;

  const sumpTempC = Number(
    (baseTemp + Math.min(24, inputPowerKw * 0.35 + (fault === 'low-lube' ? 14 : 0))).toFixed(1)
  );

  void outputRpmForPower;

  return {
    zRing,
    ratio,
    isReversed,
    omegaSunRpm,
    omegaCarrierRpm,
    omegaRingRpm,
    omegaPlanetRelRpm,
    omegaPlanetAbsRpm,
    torqueSunNm,
    torqueCarrierNm,
    torqueRingNm,
    inputPowerKw,
    outputPowerKw,
    efficiencyPct,
    tangentialForcePerPlanetN,
    pitchLineVelocityMs,
    gmfHz,
    loadShareFactor,
    sumpTempC,
    assemblyValid,
    spacingValid,
    clearanceValid,
    validationMessage,
    sunPitchDiaMm: moduleMm * zSun,
    planetPitchDiaMm: moduleMm * zPlanet,
    ringPitchDiaMm: moduleMm * zRing,
    carrierRadiusMm: (moduleMm * (zSun + zPlanet)) / 2,
  };
}
