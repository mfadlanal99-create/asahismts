import type { SimulatorMeta } from '../../types/simulator';
import './pendulumGovernorI18n';

export const pendulumGovernorMeta: SimulatorMeta = {
  id: 'pendulum-governor',
  title: 'Pendulum, Centrifugal Governor & Flywheel Simulator',
  shortTitle: 'Pendulum & Governor',
  category: 'Machine Elements',
  difficulty: 'Intermediate',
  description:
    'Explore gravity pendulum harmonic oscillation, Watt/Porter centrifugal flyball governor speed regulation, and cast-iron flywheel rotational energy storage.',
  iconName: 'Compass',
  accentColor: 'violet',
  explore: [
    {
      title: 'Gravity Pendulum & Energy Exchange (KE ↔ PE)',
      summary:
        'A simple gravity pendulum oscillates under the tangential restoring force mg·sin(θ). At small amplitudes, its period depends solely on pendulum length L and gravitational acceleration g, independent of bob mass.',
      equations: [
        {
          label: 'Pendulum Oscillation Period',
          formula: 'T = 2π · √(L / g)',
          note: 'Small-angle period; large-angle 2nd-order correction: T ≈ T₀(1 + θ₀²/16)',
        },
        {
          label: 'Mechanical Energy Conservation',
          formula: 'PE = m·g·L·(1 − cos θ)   |   KE = ½·m·v²',
          note: 'Potential energy at extreme swing converts completely into kinetic energy at bottom dead center',
        },
        {
          label: 'Rod / String Tension Force',
          formula: 'F_T = m·g·cos θ + m·v² / L',
          note: 'Peaks at θ = 0° where centripetal acceleration v²/L is maximum',
        },
      ],
      workedExample: {
        title: 'Calculating Pendulum Period and Peak Rod Tension',
        given: [
          'Pendulum length L = 1.50 m, Bob mass m = 4.0 kg',
          'Maximum swing amplitude θ₀ = 30° (cos 30° = 0.8660)',
        ],
        steps: [
          'Compute period: T ≈ 2π × √(1.50 / 9.81) = 2.46 s',
          'Compute bottom speed: v = √(2·g·L·(1 − cos 30°)) = √(2 × 9.81 × 1.5 × 0.134) = 1.99 m/s',
          'Compute peak tension at θ = 0°: F_T = m·g + m·v²/L = 39.24 + (4 × 3.94 / 1.5) = 49.7 N',
        ],
        answer: 'Period T = 2.46 s and peak tension F_T = 49.7 N',
      },
    },
    {
      title: 'Watt & Porter Centrifugal Flyball Governor',
      summary:
        'A centrifugal flyball governor uses outward centrifugal force F_c = m·ω²·r on revolving brass flyballs to lift a central sliding sleeve and throttle back steam or fuel flow automatically whenever engine RPM rises.',
      equations: [
        {
          label: 'Pure Watt Governor Cone Height',
          formula: 'h = g / ω²',
          note: 'With zero sleeve load (M = 0), equilibrium height h depends only on spindle angular speed ω',
        },
        {
          label: 'Porter Dead-Weight Governor Height',
          formula: 'h = ((m + M) / m) · (g / ω²)',
          note: 'Adding central sleeve mass M raises the operating speed range of the governor',
        },
        {
          label: 'Flyball Centrifugal Force',
          formula: 'F_c = m · ω² · r   (where r = L · sin α)',
          note: 'Balances gravity moments of the flyballs and central sleeve about the upper pivot',
        },
      ],
      workedExample: {
        title: 'Finding Cone Height and Angle of a Watt Governor at 90 RPM',
        given: [
          'Spindle speed N = 90 RPM (ω = 2π × 90 / 60 = 9.425 rad/s)',
          'Arm length L = 0.30 m, Unloaded Watt sleeve (M = 0 kg)',
        ],
        steps: [
          'Compute governor height: h = g / ω² = 9.81 / (9.425)² = 0.1104 m (110.4 mm)',
          'Compute cone angle: cos α = h / L = 0.1104 / 0.30 = 0.368 → α = 68.4°',
        ],
        answer: 'Equilibrium height h = 0.110 m and arm cone angle α = 68.4°',
      },
    },
    {
      title: 'Cast-Iron Flywheel Rotational Energy Storage',
      summary:
        'Concentrating mass in a heavy outer rim gives a flywheel a large moment of inertia I = M·R², smoothing pulsating engine torque and storing substantial rotational kinetic energy.',
      equations: [
        {
          label: 'Rim Flywheel Moment of Inertia',
          formula: 'I = M · R²',
          note: 'M = rim mass (kg), R = effective rim radius (m)',
        },
        {
          label: 'Stored Rotational Kinetic Energy',
          formula: 'E_k = ½ · I · ω²',
          note: 'Doubling rotational RPM quadruples stored kinetic energy',
        },
        {
          label: 'Angular Acceleration Under Torque',
          formula: 'α = τ / I',
          note: 'Larger rotational inertia resists sudden speed fluctuations under load spikes',
        },
      ],
      workedExample: {
        title: 'Stored Energy & Spin-Up Acceleration of a 120 kg Flywheel',
        given: [
          'Flywheel mass M = 120 kg, Rim radius R = 0.50 m, Speed N = 600 RPM',
          'Applied driving torque τ = 90 N·m',
        ],
        steps: [
          'Compute moment of inertia: I = M · R² = 120 × (0.50)² = 30.0 kg·m²',
          'Compute angular velocity: ω = 2π × 600 / 60 = 62.83 rad/s',
          'Compute kinetic energy: E_k = 0.5 × 30 × (62.83)² = 59,218 J ≈ 59.2 kJ',
          'Compute angular acceleration: α = τ / I = 90 / 30 = 3.0 rad/s²',
        ],
        answer: 'Stored energy E_k = 59.2 kJ with angular acceleration α = 3.0 rad/s²',
      },
    },
  ],
  practice: [
    {
      id: 'pg-p1',
      prompt:
        'What is the small-angle oscillation period T (in seconds) of a simple pendulum of length L = 2.45 m on Earth (g = 9.81 m/s²)?',
      hint: 'Use T = 2π × √(L / 9.81).',
      targetValue: 3.14,
      unit: 's',
      tolerance: 0.08,
      solutionSteps: [
        'T = 2π × √(2.45 / 9.81) = 2π × √0.2497 ≈ 2π × 0.50 = 3.14 s',
      ],
    },
    {
      id: 'pg-p2',
      prompt:
        'A pure Watt centrifugal governor (sleeve mass M = 0) rotates at ω = 10 rad/s. What is its vertical cone height h in meters (g = 9.81 m/s²)?',
      hint: 'For a pure Watt governor, h = g / ω².',
      targetValue: 0.098,
      unit: 'm',
      tolerance: 0.005,
      solutionSteps: [
        'h = 9.81 / (10)² = 9.81 / 100 = 0.098 m',
      ],
    },
    {
      id: 'pg-p3',
      prompt:
        'A heavy rim-type flywheel has mass M = 80 kg and effective rim radius R = 0.50 m. Calculate its moment of inertia I (in kg·m²).',
      hint: 'Use I = M × R².',
      targetValue: 20,
      unit: 'kg·m²',
      tolerance: 0.5,
      solutionSteps: [
        'I = 80 × (0.50)² = 80 × 0.25 = 20 kg·m²',
      ],
    },
    {
      id: 'pg-p4',
      prompt:
        'If a flywheel with moment of inertia I = 20 kg·m² spins at ω = 50 rad/s, how much rotational kinetic energy E_k (in kJ) does it store?',
      hint: 'Compute E_k = 0.5 × I × ω² in Joules, then divide by 1000.',
      targetValue: 25,
      unit: 'kJ',
      tolerance: 0.5,
      solutionSteps: [
        'E_k = 0.5 × 20 × (50)² = 10 × 2500 = 25,000 J = 25.0 kJ',
      ],
    },
  ],
  quiz: [
    {
      id: 'pg-q1',
      question:
        'If the bob mass of a simple gravity pendulum is doubled while its length L stays unchanged, what happens to its small-angle period?',
      options: [
        'The period remains unchanged because it is independent of bob mass',
        'The period doubles',
        'The period is halved',
        'The period increases by a factor of √2',
      ],
      correctIndex: 0,
      explanation:
        'From T = 2π√(L/g), mass cancels out between gravitational restoring force and inertia, leaving the period unchanged.',
    },
    {
      id: 'pg-q2',
      question:
        'At which point during a pendulum swing does the rod/string tension reach its maximum value?',
      options: [
        'At the bottom of the swing (θ = 0°)',
        'At the extreme turning points (θ = ±θ_max)',
        'Tension stays constant throughout the swing',
        'Whenever angular velocity equals zero',
      ],
      correctIndex: 0,
      explanation:
        'At θ = 0°, both cos θ = 1 and speed v are at their maxima, making F_T = mg + mv²/L maximum.',
    },
    {
      id: 'pg-q3',
      question:
        'In a Watt centrifugal governor, what happens when engine load drops and spindle RPM increases?',
      options: [
        'Flyballs swing outward, lifting the sleeve and partially closing the throttle valve to reduce speed',
        'Flyballs drop inward and open the throttle valve wider',
        'Governor height h increases proportionally with RPM',
        'Centrifugal force drops to zero',
      ],
      correctIndex: 0,
      explanation:
        'Higher ω increases centrifugal force, decreasing h = g/ω², lifting the sleeve and throttling steam/fuel via negative feedback.',
    },
    {
      id: 'pg-q4',
      question:
        'If the rotational speed (RPM) of a flywheel is doubled, by what factor does its stored rotational kinetic energy increase?',
      options: ['4× (quadruples)', '2× (doubles)', 'Unchanged', '8×'],
      correctIndex: 0,
      explanation:
        'Because E_k = ½ I ω², stored kinetic energy scales with the square of angular speed (2² = 4).',
    },
    {
      id: 'pg-q5',
      question:
        'Why is a flywheel designed with most of its mass concentrated in a thick outer rim rather than near the hub?',
      options: [
        'To maximize moment of inertia I = M·R² for a given total mass',
        'To minimize moment of inertia for faster stopping',
        'To reduce the rim tangential speed to zero',
        'To eliminate shaft bearing loads',
      ],
      correctIndex: 0,
      explanation:
        'Moment of inertia scales with radius squared (R²), so placing mass at the outer rim maximizes stored energy per kilogram.',
    },
  ],
};
