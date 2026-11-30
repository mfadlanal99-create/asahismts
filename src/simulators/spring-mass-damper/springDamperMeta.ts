import type { SimulatorMeta } from '../../types/simulator';
import './springDamperI18n';

export const springDamperMeta: SimulatorMeta = {
  id: 'spring-mass-damper',
  title: "Spring, Hooke's Law & Damper Oscillator",
  shortTitle: 'Spring & Damper',
  category: 'Machine Elements',
  difficulty: 'Intermediate',
  description:
    "Analyze Hooke's Law (F = -kx), parallel & series spring combinations (k_eq), elastic potential energy, natural frequency (ω_n), damping ratio (ζ), and Underdamped / Critically Damped / Overdamped oscillator responses.",
  iconName: 'Activity',
  accentColor: 'cyan',
  explore: [
    {
      title: "Hooke's Law & Elastic Potential Energy",
      summary:
        'A linear helical coil spring generates a restoring force proportional to its displacement from equilibrium and opposite in direction. Work done stretching or compressing the spring is stored as elastic potential energy.',
      equations: [
        {
          label: "Hooke's Law (Restoring Force)",
          formula: 'F_s = -k · x',
          note: 'k = spring stiffness (N/m); x = displacement from equilibrium (m)',
        },
        {
          label: 'Static Deflection Under Mass',
          formula: 'Δx_stat = m · g / k',
          note: 'Downward static sag when mass rests at equilibrium',
        },
        {
          label: 'Elastic Potential Energy',
          formula: 'U_e = ½ · k · x²',
          note: 'Stored mechanical energy in Joules (J) exchanged with kinetic energy during oscillation',
        },
      ],
      workedExample: {
        title: 'Computing Force & Energy in a 400 N/m Suspension Spring',
        given: ['Spring stiffness k = 400 N/m, displacement x = 0.15 m'],
        steps: [
          'Compute restoring force magnitude: |F_s| = k · x = 400 × 0.15 = 60.0 N.',
          'Compute elastic potential energy: U_e = 0.5 × 400 × (0.15)² = 4.50 J.',
        ],
        answer: '|F_s| = 60.0 N  |  U_e = 4.50 J',
      },
    },
    {
      title: 'Parallel & Series Spring Combinations (k_eq)',
      summary:
        'Springs mounted in parallel share the applied load and deflect equally, increasing total stiffness (k_eq = k1 + k2). Springs mounted in series carry the same force while their deflections add, yielding an equivalent stiffness softer than the weakest spring.',
      equations: [
        {
          label: 'Parallel Equivalent Stiffness',
          formula: 'k_eq = k₁ + k₂',
          note: 'Equal deflection across both springs; total force equals sum of spring forces',
        },
        {
          label: 'Series Equivalent Stiffness',
          formula: '1 / k_eq = 1 / k₁ + 1 / k₂   ⇒   k_eq = (k₁ · k₂) / (k₁ + k₂)',
          note: 'Equal force through both springs; total deflection equals sum of deflections',
        },
      ],
      workedExample: {
        title: 'Comparing 300 N/m and 600 N/m Springs in Parallel vs. Series',
        given: ['k₁ = 300 N/m, k₂ = 600 N/m'],
        steps: [
          'Parallel: k_eq = 300 + 600 = 900 N/m (stiffer).',
          'Series: k_eq = (300 × 600) / (300 + 600) = 180000 / 900 = 200 N/m (softer).',
        ],
        answer: 'k_parallel = 900 N/m  |  k_series = 200 N/m',
      },
    },
    {
      title: 'Mass-Spring-Damper Oscillator & Damping Ratio (ζ)',
      summary:
        'Adding a hydraulic dashpot damper introduces a viscous force F_d = -c·v that dissipates vibrational energy. The damping ratio ζ determines whether the system oscillates (Underdamped, ζ < 1), settles fastest without overshoot (Critically Damped, ζ = 1), or returns sluggishly (Overdamped, ζ > 1).',
      equations: [
        {
          label: 'Natural Frequency (ω_n)',
          formula: 'ω_n = √(k / m)   |   f_n = ω_n / (2π)',
          note: 'Angular frequency in rad/s and cyclic frequency in Hz',
        },
        {
          label: 'Damping Ratio (ζ)',
          formula: 'ζ = c / (2 · √(k · m)) = c / c_crit',
          note: 'ζ < 1: Underdamped | ζ = 1: Critically Damped | ζ > 1: Overdamped',
        },
        {
          label: 'Viscous Damper Force',
          formula: 'F_d = -c · v',
          note: 'c = damping coefficient (N·s/m), v = mass velocity (m/s)',
        },
      ],
    },
  ],
  practice: [
    {
      id: 'sd-p1',
      prompt:
        'A coil spring with stiffness k = 500 N/m is compressed by 0.12 m. What is the restoring force magnitude (in Newtons)?',
      hint: "Use Hooke's Law |F_s| = k × x.",
      targetValue: 60,
      unit: 'N',
      tolerance: 1,
      solutionSteps: ['|F_s| = 500 N/m × 0.12 m = 60 N'],
    },
    {
      id: 'sd-p2',
      prompt:
        'Two springs with k₁ = 300 N/m and k₂ = 600 N/m are connected in SERIES. What is the equivalent stiffness k_eq (in N/m)?',
      hint: 'Use k_eq = (k₁ × k₂) / (k₁ + k₂).',
      targetValue: 200,
      unit: 'N/m',
      tolerance: 2,
      solutionSteps: ['k_eq = (300 × 600) / (300 + 600) = 180000 / 900 = 200 N/m'],
    },
    {
      id: 'sd-p3',
      prompt:
        'A mass-spring system has k = 400 N/m and mass m = 4 kg. What is its angular natural frequency ω_n (in rad/s)?',
      hint: 'Use ω_n = √(k / m).',
      targetValue: 10,
      unit: 'rad/s',
      tolerance: 0.2,
      solutionSteps: ['ω_n = √(400 / 4) = √100 = 10 rad/s'],
    },
    {
      id: 'sd-p4',
      prompt:
        'For a system with k = 400 N/m, m = 4 kg, and damping c = 80 N·s/m, calculate the damping ratio ζ.',
      hint: 'Use ζ = c / (2√(k·m)).',
      targetValue: 1.0,
      unit: 'ζ',
      tolerance: 0.05,
      solutionSteps: [
        'c_crit = 2 × √(400 × 4) = 2 × 40 = 80 N·s/m',
        'ζ = 80 / 80 = 1.00 (Critically Damped)',
      ],
    },
  ],
  quiz: [
    {
      id: 'sd-q1',
      question: "What does the minus sign in Hooke's Law F_s = -k·x signify?",
      options: [
        'The spring force always acts downward',
        'The restoring force always opposes the displacement x',
        'Spring stiffness is negative',
        'Potential energy decreases when stretched',
      ],
      correctIndex: 1,
      explanation:
        'The negative sign indicates the restoring force always points back toward equilibrium, opposite to the displacement x.',
    },
    {
      id: 'sd-q2',
      question: 'Two identical springs (each of stiffness k) are mounted in PARALLEL. What is k_eq?',
      options: ['0.5 k', 'k', '2 k', '4 k'],
      correctIndex: 2,
      explanation: 'In parallel, spring stiffnesses add directly: k_eq = k + k = 2k.',
    },
    {
      id: 'sd-q3',
      question: 'Which damping regime returns the mass to equilibrium fastest without overshooting?',
      options: [
        'Underdamped (ζ < 1)',
        'Critically Damped (ζ = 1)',
        'Overdamped (ζ > 1)',
        'Undamped (ζ = 0)',
      ],
      correctIndex: 1,
      explanation:
        'Critical damping (ζ = 1) achieves the fastest decay to zero displacement without oscillation or overshoot.',
    },
    {
      id: 'sd-q4',
      question: 'If the suspended mass m is quadrupled (4×) on the same spring, how does ω_n change?',
      options: [
        'Doubles (2×)',
        'Halves (0.5×)',
        'Quarters (0.25×)',
        'Remains unchanged',
      ],
      correctIndex: 1,
      explanation: 'Since ω_n = √(k/m), increasing m by 4× scales ω_n by √(1/4) = 0.5×.',
    },
    {
      id: 'sd-q5',
      question: 'If spring displacement x is doubled (2×), by what factor does elastic energy U_e increase?',
      options: ['2×', '3×', '4×', '8×'],
      correctIndex: 2,
      explanation: 'Since U_e = ½ k x², doubling x increases stored elastic energy by 2² = 4×.',
    },
  ],
};
