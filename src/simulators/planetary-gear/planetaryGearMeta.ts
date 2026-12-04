import type { SimulatorMeta } from '../../types/simulator';
import './planetaryGearI18n';

export const planetaryGearMeta: SimulatorMeta = {
  id: 'planetary-gear',
  title: 'Planetary (Epicyclic) Gear Train Simulator',
  shortTitle: 'Planetary Gear',
  category: 'Machine Elements',
  difficulty: 'Intermediate',
  description:
    'Interactive 2D/3D epicyclic gear train simulator featuring Sun, Planets, Carrier, and Internal Ring gear across 8 kinematic operating modes (Reduction, Overdrive, Reversed Star-Gear, Direct Lock, 2-DOF Differential), coaxial/spacing/clearance verification, Willis equation torque balance, and gear mesh diagnostics.',
  iconName: 'Cog',
  accentColor: 'amber',
  explore: [
    {
      title: '1. Epicyclic Kinematics & The Willis Equation',
      summary:
        'A simple planetary gear set consists of a central Sun gear (S), multiple Planet gears (P) mounted on a Carrier (C), and an Internal Ring gear (R). Because all three coaxial members (Sun, Carrier, Ring) can rotate or be held stationary, a single compact stage produces multiple reduction ratios, overdrive ratios, reversal, or 2-DOF differential summing governed by the Willis equation.',
      equations: [
        {
          label: 'Fundamental Willis Equation',
          formula: '(Z_S + Z_R) · ω_C = Z_S · ω_S + Z_R · ω_R',
          note: 'ω_S, ω_C, ω_R are angular speeds (RPM) of Sun, Carrier, and Ring.',
        },
        {
          label: 'Standard High-Reduction Ratio (Ring Fixed, Sun In → Carrier Out)',
          formula: 'i = ω_S / ω_C = 1 + (Z_R / Z_S) = (Z_S + Z_R) / Z_S',
          note: 'Holding the Carrier fixed (ω_C = 0) yields reversed rotation i = −Z_R / Z_S.',
        },
      ],
      workedExample: {
        title: 'Fixed-Ring Reduction Ratio & Output Speed',
        given: [
          'Sun teeth Z_S = 18, Planet teeth Z_P = 12',
          'Ring gear fixed (ω_R = 0), Sun input speed ω_S = 120 RPM',
        ],
        steps: [
          'Enforce coaxial geometry: Z_R = Z_S + 2·Z_P = 18 + 2(12) = 42 teeth.',
          'Compute reduction ratio: i = 1 + (42 / 18) = 3.333 : 1.',
          'Carrier output speed: ω_C = 120 / 3.333 = 36.0 RPM (same direction as Sun).',
        ],
        answer: 'Z_R = 42 teeth, i = 3.333:1, ω_C = 36.0 RPM',
      },
    },
    {
      title: '2. Coaxial, Equal-Spacing & Tip-Clearance Assembly Conditions',
      summary:
        'A planetary gear train can only be assembled cleanly when three geometric rules hold simultaneously: the Ring pitch diameter must match Sun plus two Planets (coaxial condition), total Sun + Ring teeth must divide evenly by planet count N so equally spaced planets mesh simultaneously, and adjacent planet outside diameters must clear each other radially.',
      equations: [
        {
          label: 'Coaxial & Equal-Spacing Rules',
          formula: 'Z_R = Z_S + 2·Z_P,     (Z_S + Z_R) mod N_P = 0',
          note: 'Example: Z_S=18, Z_R=42 gives 60 teeth total, valid for N = 2, 3, 4, 5, or 6 planets (subject to clearance).',
        },
        {
          label: 'Adjacent Planet Tip Clearance',
          formula: '(Z_S + Z_P) · sin(π / N_P) > Z_P + 2.05',
          note: 'Prevents neighboring planet tooth tips from colliding around the carrier orbit.',
        },
      ],
    },
    {
      title: '3. Static Torque Equilibrium & Gear Mesh Frequency (GMF)',
      summary:
        'Under steady power transmission, external torques acting on the Sun, Carrier, and Ring must sum to zero (T_S + T_C + T_R = 0). Splitting the load across N_P parallel mesh paths drastically boosts torque density compared to parallel-shaft spur gears, though bearing clearance or tooth spalling increases the load-sharing factor K_γ and raises Gear Mesh Frequency (GMF) vibration.',
      equations: [
        {
          label: 'Torque Equilibrium & Tangential Mesh Force per Planet',
          formula: 'T_S + T_C + T_R = 0,     F_t = (2000 · |T_S| · K_γ) / (N_P · m · Z_S)',
          note: 'K_γ ≈ 1.05 normally; rises above 1.25 under planet bearing imbalance or uneven load sharing.',
        },
        {
          label: 'Gear Mesh Frequency (GMF)',
          formula: 'f_GMF = Z_S · |ω_S − ω_C| / 60  (Hz)',
          note: 'Used in vibration FFT spectrum monitoring to diagnose spalling or misalignment.',
        },
      ],
    },
  ],
  practice: [
    {
      id: 'pg-p1',
      prompt:
        'A planetary gear set has Sun teeth Z_S = 20 and Planet teeth Z_P = 15 with equal-module standard proportions. Calculate the required internal Ring gear teeth Z_R.',
      hint: 'Use the coaxial assembly equation Z_R = Z_S + 2·Z_P.',
      targetValue: 50,
      unit: 'teeth',
      tolerance: 0.1,
      solutionSteps: ['Z_R = Z_S + 2·Z_P = 20 + 2(15) = 50 teeth.'],
    },
    {
      id: 'pg-p2',
      prompt:
        'With Z_S = 18, Z_R = 42, and Ring fixed (ω_R = 0), the Sun rotates at 180 RPM. Calculate the Carrier output speed ω_C (RPM).',
      hint: 'Use ω_C = ω_S · Z_S / (Z_S + Z_R).',
      targetValue: 54,
      unit: 'RPM',
      tolerance: 0.5,
      solutionSteps: [
        'Ratio i = (18 + 42) / 18 = 60 / 18 = 3.333.',
        'ω_C = 180 / 3.333 = 54.0 RPM.',
      ],
    },
    {
      id: 'pg-p3',
      prompt:
        'A fixed-carrier star gear train has Z_S = 20 and Z_R = 60. If the Sun rotates at +150 RPM, what is the magnitude of Ring speed |ω_R| (RPM) in the opposite direction?',
      hint: 'When Carrier is fixed (ω_C = 0), ω_R = −ω_S · (Z_S / Z_R). Enter positive magnitude.',
      targetValue: 50,
      unit: 'RPM',
      tolerance: 0.5,
      solutionSteps: [
        'ω_R = −150 × (20 / 60) = −50.0 RPM → magnitude 50 RPM.',
      ],
    },
  ],
  quiz: [
    {
      id: 'pg-q1',
      question:
        'Which planetary configuration yields the highest forward (same-direction) reduction ratio from a single stage?',
      options: [
        'Ring fixed, Sun input → Carrier output',
        'Ring fixed, Carrier input → Sun output',
        'Carrier fixed, Sun input → Ring output',
        'Sun fixed, Carrier input → Ring output',
      ],
      correctIndex: 0,
      explanation:
        'Holding the Ring fixed and driving the Sun gives i = 1 + Z_R / Z_S, which is always > 2 and rotates in the same direction as the input.',
    },
    {
      id: 'pg-q2',
      question:
        'What happens to the output direction when the Planet Carrier is held stationary (ω_C = 0) and the Sun drives the Ring?',
      options: [
        'It reverses direction relative to the Sun',
        'It rotates in the same direction as the Sun at 1:1 speed',
        'The Ring cannot rotate if the Carrier is fixed',
        'Efficiency drops below 50%',
      ],
      correctIndex: 0,
      explanation:
        'With ω_C = 0, Willis gives Z_S·ω_S + Z_R·ω_R = 0, so ω_R = −(Z_S / Z_R)·ω_S (opposite rotation).',
    },
    {
      id: 'pg-q3',
      question:
        'Why must (Z_S + Z_R) be evenly divisible by the number of planets N_P for equal spacing?',
      options: [
        'So every planet can mesh simultaneously with both Sun and Ring at symmetric angles 360°/N_P',
        'To reduce the module of the gear teeth',
        'To prevent the Carrier from overheating',
        'To allow the Sun and Ring to rotate independently at 1:1',
      ],
      correctIndex: 0,
      explanation:
        'Equally spaced planets require an integer number of tooth pitches per 360°/N_P around the combined Sun+Ring phasing: (Z_S + Z_R) % N_P = 0.',
    },
    {
      id: 'pg-q4',
      question:
        'How does splitting torque across N = 4 planets (instead of a single mesh path) benefit an industrial planetary reducer?',
      options: [
        'Tangential force per tooth mesh drops roughly by 1/N (scaled by load-sharing factor K_γ), enabling compact high-torque density',
        'It eliminates the need for gear lubrication',
        'It increases Gear Mesh Frequency by 4× automatically',
        'It locks the Ring gear without external housing bolts',
      ],
      correctIndex: 0,
      explanation:
        'Parallel load sharing reduces tangential force per tooth mesh F_t = 2000·T·K_γ / (N·m·Z_S), allowing much higher torque in a smaller package.',
    },
  ],
};
