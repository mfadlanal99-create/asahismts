import type { SimulatorMeta } from '../../types/simulator';
import './pulleyI18n';

export const pulleyMeta: SimulatorMeta = {
  id: 'pulley-system',
  title: 'Pulley & Crane Hoist Systems',
  shortTitle: 'Pulley & Hoist',
  category: 'Machine Elements',
  difficulty: 'Beginner',
  description:
    'Analyze Fixed Pulley (MA = 1), Movable Pulley (MA = 2), and multi-fall Crane Block & Tackle systems (n = 2, 3, 4, 6 falls) including sheave efficiency, actual effort force, rope travel distance, tension per segment, mechanical work, and hoist power.',
  iconName: 'Anchor',
  accentColor: 'sky',
  explore: [
    {
      title: 'Ideal Mechanical Advantage (IMA) & Velocity Ratio',
      summary:
        'A pulley system trades effort force for rope travel distance. A single Fixed Pulley only redirects the pulling force (IMA = 1). A Movable Pulley supports the load with two rope segments (IMA = 2), halving the ideal effort. In a Crane Block & Tackle with n supporting rope falls, the load is shared across n segments so ideal effort drops to W / n, while the hauling line must be pulled n times farther than the load rises.',
      equations: [
        {
          label: 'Ideal Mechanical Advantage (IMA)',
          formula: 'IMA = n = d_in / h_out',
          note: 'n = number of rope falls supporting the movable block (Fixed: 1, Movable: 2, Block & Tackle: 2, 3, 4, 6)',
        },
        {
          label: 'Load Weight Force',
          formula: 'W = m · g',
          note: 'm = payload mass (kg), g = 9.81 m/s²',
        },
        {
          label: 'Rope Pull Distance vs. Load Lift Height',
          formula: 'd_in = IMA · h_out = n · h_out',
          note: 'Lifting a load 1.5 m on a 4-fall reeving requires pulling 6.0 m of wire rope',
        },
      ],
      workedExample: {
        title: 'Hoisting a 240 kg Electric Motor with a 4-Fall Crane Block & Tackle (Ideal)',
        given: [
          'Payload mass m = 240 kg (W = 240 × 9.81 = 2354.4 N)',
          '4-fall Block & Tackle (IMA = 4), target lift height h_out = 1.5 m',
        ],
        steps: [
          'Calculate ideal effort force: F_ideal = W / IMA = 2354.4 / 4 = 588.6 N.',
          'Calculate rope pull distance: d_in = 4 × 1.5 m = 6.0 m.',
          'Verify conservation of work: W_out = 2354.4 × 1.5 = 3531.6 J; W_in = 588.6 × 6.0 = 3531.6 J.',
        ],
        answer: 'F_ideal = 588.6 N  |  Rope travel d_in = 6.0 m',
      },
    },
    {
      title: 'Sheave Efficiency (η), Actual Mechanical Advantage (AMA) & Rope Tension',
      summary:
        'In real industrial hoists, sheave bearing friction and wire-rope bending resistance reduce system efficiency η below 100%. As a result, Actual Mechanical Advantage (AMA) is lower than IMA, and the actual hauling effort F_in must increase to overcome friction losses.',
      equations: [
        {
          label: 'Actual Mechanical Advantage (AMA)',
          formula: 'AMA = η · IMA = W / F_in',
          note: 'η = system sheave efficiency (0.65 – 1.00); roller-bearing sheaves typically achieve 92%–97%',
        },
        {
          label: 'Actual Effort Force',
          formula: 'F_in = W / (IMA · η) = W / AMA',
          note: 'Friction force penalty: F_loss = F_in − F_ideal',
        },
        {
          label: 'Tension per Supporting Rope Segment',
          formula: 'T_seg = W / (n · η)',
          note: 'Used to size wire rope diameter and verify safety factor against breaking strength',
        },
      ],
      workedExample: {
        title: 'Calculating Actual Effort on a 6-Fall Hoist at 88% Efficiency',
        given: [
          'Load mass m = 600 kg → W = 600 × 9.81 = 5886 N',
          'Block & Tackle n = 6 falls (IMA = 6), overall efficiency η = 88% (0.88)',
        ],
        steps: [
          'Calculate AMA: AMA = 6 × 0.88 = 5.28.',
          'Calculate actual effort force: F_in = 5886 / 5.28 = 1114.8 N (1.11 kN).',
          'Compare with ideal effort (5886 / 6 = 981.0 N): friction penalty F_loss = 133.8 N.',
        ],
        answer: 'AMA = 5.28  |  F_in = 1114.8 N (1.11 kN)',
      },
    },
    {
      title: 'Mechanical Work, Energy Conservation & Hoist Power',
      summary:
        'Useful output work (W_out) depends only on the payload weight and vertical lift height. Input work (W_in) is always greater than or equal to W_out because sheave friction dissipates energy as heat. Hoist mechanical power equals the actual effort force multiplied by the rope haul speed.',
      equations: [
        {
          label: 'Useful Output Work',
          formula: 'W_out = W · h_out = m · g · h_out',
          note: 'Measured in Joules (J) or kilojoules (kJ)',
        },
        {
          label: 'Input Work & Friction Loss',
          formula: 'W_in = F_in · d_in = W_out / η',
          note: 'Energy lost to sheave friction: W_loss = W_in − W_out',
        },
        {
          label: 'Hoist Mechanical Power',
          formula: 'P_in = F_in · v_rope = (W · v_load) / η',
          note: 'v_rope = n · v_load; rope line speed is n times the vertical load speed',
        },
      ],
    },
  ],
  practice: [
    {
      id: 'pulley-p1',
      prompt:
        'A 150 kg load (g = 9.81 m/s²) is lifted using a Movable Pulley (IMA = 2) with 90% efficiency. What is the actual effort force F_in (in Newtons) required?',
      hint: 'Compute W = m × 9.81, then use F_in = W / (IMA × η).',
      targetValue: 817.5,
      unit: 'N',
      tolerance: 5,
      solutionSteps: [
        'Load weight W = 150 × 9.81 = 1471.5 N',
        'AMA = IMA × η = 2 × 0.90 = 1.80',
        'Actual effort F_in = 1471.5 / 1.80 = 817.5 N',
      ],
    },
    {
      id: 'pulley-p2',
      prompt:
        'A crane Block & Tackle has 4 supporting rope falls (IMA = 4). To lift a gearbox 1.8 m vertically, how many meters of rope must be pulled?',
      hint: 'Use the rope travel relation d_in = IMA × h_out.',
      targetValue: 7.2,
      unit: 'm',
      tolerance: 0.1,
      solutionSteps: [
        'IMA = number of supporting rope falls = 4',
        'd_in = 4 × 1.8 m = 7.2 m',
      ],
    },
    {
      id: 'pulley-p3',
      prompt:
        'A 6-fall crane hoist lifts a 500 kg pump (g = 9.81 m/s²) at 85% sheave efficiency. What is the Actual Mechanical Advantage (AMA) of the system?',
      hint: 'AMA = IMA × η (dimensionless).',
      targetValue: 5.1,
      unit: 'AMA',
      tolerance: 0.05,
      solutionSteps: [
        'IMA = 6',
        'AMA = 6 × 0.85 = 5.10',
      ],
    },
    {
      id: 'pulley-p4',
      prompt:
        'How much useful output work W_out (in Joules) is done lifting a 200 kg load (g = 9.81 m/s²) by 2.0 m?',
      hint: 'Use W_out = m × g × h_out.',
      targetValue: 3924,
      unit: 'J',
      tolerance: 10,
      solutionSteps: [
        'W = 200 × 9.81 = 1962 N',
        'W_out = 1962 × 2.0 = 3924 J',
      ],
    },
  ],
  quiz: [
    {
      id: 'pulley-q1',
      question: 'What is the primary function of a single Fixed Pulley (IMA = 1)?',
      options: [
        'Doubling the pulling force by 2×',
        'Changing the direction of the pulling force without reducing ideal effort',
        'Reducing the length of rope that must be pulled',
        'Eliminating bearing friction completely',
      ],
      correctIndex: 1,
      explanation:
        'A single fixed pulley has IMA = 1 so ideal effort equals the load weight, but it redirects the pull downward for ergonomic or winch-driven lifting.',
    },
    {
      id: 'pulley-q2',
      question:
        'In a 4-fall Block & Tackle (IMA = 4), if 8 m of rope is hauled in, how high does the load rise?',
      options: ['32 m', '4 m', '2 m', '1 m'],
      correctIndex: 2,
      explanation:
        'Since d_in = n × h_out, the load lift height is h_out = d_in / n = 8 m / 4 = 2 m.',
    },
    {
      id: 'pulley-q3',
      question:
        'How does a decrease in sheave efficiency (η) affect the Actual Mechanical Advantage (AMA)?',
      options: [
        'AMA decreases because AMA = η × IMA',
        'AMA increases to compensate for friction',
        'AMA stays constant because it only depends on rope count',
        'IMA also decreases alongside η',
      ],
      correctIndex: 0,
      explanation:
        'IMA is fixed by reeving geometry (n), whereas AMA = η × IMA drops whenever bearing friction increases (lower η).',
    },
    {
      id: 'pulley-q4',
      question:
        'If the vertical load lift speed on a 6-fall crane hoist is 0.2 m/s, what is the rope speed at the hoist drum?',
      options: ['0.2 m/s', '0.6 m/s', '1.2 m/s', '3.0 m/s'],
      correctIndex: 2,
      explanation:
        'Velocity ratio equals IMA: v_rope = n × v_load = 6 × 0.2 m/s = 1.2 m/s.',
    },
    {
      id: 'pulley-q5',
      question:
        'Which statement is true regarding input work (W_in) and useful output work (W_out) in a real pulley system (η < 100%)?',
      options: [
        'W_in is always less than W_out',
        'W_in is always exactly equal to W_out',
        'W_in is greater than W_out due to sheave friction losses',
        'W_out depends on the number of sheaves used',
      ],
      correctIndex: 2,
      explanation:
        'By conservation of energy, W_in = W_out + W_loss. Bearing and rope bending friction make W_in > W_out.',
    },
  ],
};
