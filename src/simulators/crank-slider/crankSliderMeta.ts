import type { SimulatorMeta } from '../../types/simulator';
import './crankSliderI18n';

export const crankSliderMeta: SimulatorMeta = {
  id: 'crank-slider',
  title: 'Slider-Crank & Reciprocating Linkage',
  shortTitle: 'Slider-Crank',
  category: 'Machine Elements',
  difficulty: 'Intermediate',
  description:
    'Analyze in-line slider-crank, offset quick-return, and Scotch yoke kinematics: piston position, velocity, acceleration, connecting-rod obliquity, cylinder sidewall thrust, and crankshaft torque.',
  iconName: 'Gauge',
  accentColor: 'cyan',
  explore: [
    {
      title: 'Slider-Crank Kinematics & Rod Ratio (λ)',
      summary:
        'A slider-crank linkage converts rotary crank motion of radius r into reciprocating piston motion via a connecting rod of length l. Because the connecting rod obliquity angle φ varies continuously, piston motion is non-harmonic and governed by the rod ratio λ = r / l.',
      equations: [
        {
          label: 'In-Line Piston Position',
          formula: 'x(θ) = r·cos(θ) + √(l² − r²·sin²(θ))  [mm]',
          note: 'Measured from crank center; θ = 0° corresponds to Top Dead Center (TDC)',
        },
        {
          label: 'Connecting Rod Obliquity Angle (φ)',
          formula: 'sin(φ) = (r·sin(θ) − e) / l',
          note: 'e = vertical cylinder offset (e = 0 for in-line crank)',
        },
        {
          label: 'Piston Velocity & Acceleration',
          formula: 'v ≈ −ω·r·[sin(θ) + (λ/2)·sin(2θ)],   a ≈ −ω²·r·[cos(θ) + λ·cos(2θ)]',
          note: 'ω = 2π·RPM / 60 [rad/s]; second-harmonic term arises from λ = r/l',
        },
      ],
      workedExample: {
        title: 'Piston Velocity at θ = 90° with r = 60 mm, l = 240 mm, 120 RPM',
        given: [
          'Crank radius r = 60 mm = 0.060 m, connecting rod l = 240 mm = 0.240 m',
          'Crank speed N = 120 RPM, crank angle θ = 90°',
        ],
        steps: [
          'Angular speed: ω = (2π × 120) / 60 = 12.566 rad/s',
          'Rod obliquity: sin(φ) = 60·sin(90°) / 240 = 0.25 → φ = 14.48°',
          'Exact velocity: v = −ω·r·sin(θ + φ)/cos(φ) = −12.566 × 0.060 × sin(104.48°)/cos(14.48°)',
          'v = −0.754 m/s (moving toward BDC)',
        ],
        answer: 'ω = 12.57 rad/s, φ = 14.48°, v = −0.754 m/s',
      },
    },
    {
      title: 'Force Transmission, Sidewall Thrust, Torque & Scotch Yoke',
      summary:
        'A piston gas or process load F_p transmits axial thrust F_rod = F_p / cos(φ) along the connecting rod while inducing cylinder sidewall normal force F_side = F_p · tan(φ). By contrast, a Scotch Yoke produces pure simple harmonic motion with zero rod obliquity (φ = 0°).',
      equations: [
        {
          label: 'Connecting Rod & Sidewall Forces',
          formula: 'F_rod = F_p / cos(φ),   F_side = F_p · tan(φ)  [N]',
          note: 'Longer connecting rods reduce φ and minimize cylinder liner wear',
        },
        {
          label: 'Instantaneous Crankshaft Torque',
          formula: 'T(θ) = F_p · r · sin(θ + φ) / cos(φ)  [N·m]',
          note: 'Zero at TDC (0°) and BDC (180°), peaking near θ ≈ 75°–90°',
        },
        {
          label: 'Scotch Yoke (Pure Simple Harmonic Motion)',
          formula: 'x(θ) = r·cos(θ),   v(θ) = −ω·r·sin(θ),   a(θ) = −ω²·r·cos(θ)',
          note: 'φ = 0° everywhere, eliminating connecting-rod obliquity',
        },
      ],
      workedExample: {
        title: 'Rod Force, Sidewall Thrust & Crank Torque at θ = 60°',
        given: [
          'Piston load F_p = 1000 N, r = 0.050 m, l = 0.200 m (λ = 0.25)',
          'Crank angle θ = 60°',
        ],
        steps: [
          'sin(φ) = 0.25 × sin(60°) = 0.2165 → φ = 12.50°, cos(φ) = 0.9763',
          'Axial rod force: F_rod = 1000 / 0.9763 = 1024.3 N',
          'Sidewall normal force: F_side = 1000 × tan(12.50°) = 221.7 N',
          'Crank torque: T = 1000 × 0.050 × sin(72.50°) / 0.9763 = 48.8 N·m',
        ],
        answer: 'F_rod = 1024.3 N, F_side = 221.7 N, T = 48.8 N·m',
      },
    },
  ],
  practice: [
    {
      id: 'cs-prac-1',
      prompt:
        'An in-line slider-crank has crank radius r = 65 mm and connecting rod length l = 260 mm. Calculate the total piston stroke length (in mm).',
      hint: 'For an in-line crank (e = 0), stroke S = 2 × r.',
      targetValue: 130,
      unit: 'mm',
      tolerance: 0.5,
      solutionSteps: [
        'TDC = l + r = 260 + 65 = 325 mm',
        'BDC = l − r = 260 − 65 = 195 mm',
        'Stroke S = 325 − 195 = 2 × 65 = 130 mm',
      ],
    },
    {
      id: 'cs-prac-2',
      prompt:
        'With r = 50 mm and l = 200 mm on an in-line slider-crank, calculate the maximum connecting rod obliquity angle φ_max (in degrees) at θ = 90°.',
      hint: 'Use sin(φ_max) = r / l.',
      targetValue: 14.48,
      unit: '°',
      tolerance: 0.2,
      solutionSteps: [
        'sin(φ_max) = 50 / 200 = 0.25',
        'φ_max = arcsin(0.25) = 14.48°',
      ],
    },
    {
      id: 'cs-prac-3',
      prompt:
        'A piston carries an axial gas load F_p = 1200 N when the connecting rod obliquity angle is φ = 15°. Calculate the cylinder sidewall normal force F_side = F_p · tan(φ) (in N).',
      hint: 'Compute 1200 × tan(15°).',
      targetValue: 321.5,
      unit: 'N',
      tolerance: 1.5,
      solutionSteps: [
        'tan(15°) = 0.26795',
        'F_side = 1200 × 0.26795 = 321.5 N',
      ],
    },
    {
      id: 'cs-prac-4',
      prompt:
        'A Scotch Yoke mechanism with crank radius r = 0.08 m rotates at 150 RPM. Calculate the maximum piston speed v_max = ω · r (in m/s).',
      hint: 'Compute ω = 2π × 150 / 60, then multiply by 0.08 m.',
      targetValue: 1.257,
      unit: 'm/s',
      tolerance: 0.02,
      solutionSteps: [
        'ω = 2π × 150 / 60 = 15.708 rad/s',
        'v_max = 15.708 × 0.08 = 1.257 m/s',
      ],
    },
  ],
  quiz: [
    {
      id: 'cs-quiz-1',
      question:
        'At which crank angle does the connecting rod obliquity angle φ reach its maximum magnitude in an in-line slider-crank?',
      options: [
        'At TDC (θ = 0°)',
        'At BDC (θ = 180°)',
        'At θ = 90° and 270°',
        'At θ = 45°',
      ],
      correctIndex: 2,
      explanation:
        'Because sin(φ) = (r/l)·sin(θ), |sin(φ)| peaks when |sin(θ)| = 1, i.e., at θ = 90° and 270°.',
    },
    {
      id: 'cs-quiz-2',
      question:
        'What is the primary mechanical benefit of increasing connecting rod length l (reducing λ = r/l) in a reciprocating engine or compressor?',
      options: [
        'It increases total piston stroke',
        'It reduces rod obliquity φ and cylinder sidewall thrust F_side',
        'It eliminates crankshaft torque completely',
        'It doubles the piston speed at TDC',
      ],
      correctIndex: 1,
      explanation:
        'A smaller rod ratio λ = r/l lowers maximum obliquity φ, reducing F_side = F_p·tan(φ) and cylinder liner friction/wear.',
    },
    {
      id: 'cs-quiz-3',
      question:
        'What is the instantaneous crankshaft torque T(θ) at Top Dead Center (θ = 0°) and Bottom Dead Center (θ = 180°) for an in-line slider-crank?',
      options: [
        'Maximum, equal to F_p × r',
        'Half of the peak torque',
        'Zero (0 N·m)',
        'Infinite',
      ],
      correctIndex: 2,
      explanation:
        'At θ = 0° and 180°, the crank and connecting rod are collinear (φ = 0°), so sin(θ + φ) = 0 and the effective lever arm is zero.',
    },
    {
      id: 'cs-quiz-4',
      question:
        'What type of piston motion does a Scotch Yoke mechanism produce at constant crank RPM?',
      options: [
        'Asymmetric quick-return motion',
        'Pure simple harmonic motion (pure sinusoidal)',
        'Constant-velocity triangular wave motion',
        'High-obliquity jerky motion',
      ],
      correctIndex: 1,
      explanation:
        'A Scotch Yoke obeys x(θ) = r·cos(θ) with no connecting-rod second-harmonic distortion, producing pure simple harmonic motion.',
    },
    {
      id: 'cs-quiz-5',
      question:
        'Why is a vertical cylinder offset e ≠ 0 used in an offset slider-crank mechanism?',
      options: [
        'To create unequal crank rotation angles for forward vs. return strokes (quick-return effect)',
        'To eliminate the need for cylinder lubrication',
        'To dynamically change the connecting rod length',
        'To reduce the stroke to zero',
      ],
      correctIndex: 0,
      explanation:
        'Vertical offset e shifts the TDC and BDC crank angles so the forward and return strokes span unequal crank angles, producing a quick-return time ratio.',
    },
  ],
};
