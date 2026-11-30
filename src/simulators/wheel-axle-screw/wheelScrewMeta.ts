import type { SimulatorMeta } from '../../types/simulator';
import './wheelScrewI18n';

export const wheelScrewMeta: SimulatorMeta = {
  id: 'wheel-axle-screw',
  title: 'Wheel, Axle & Power Screw Simulator',
  shortTitle: 'Wheel & Screw',
  category: 'Machine Elements',
  difficulty: 'Beginner',
  description:
    'Explore mechanical advantage (IMA & AMA), input torque, turns per meter, and self-locking conditions for wheel-and-axle winches and power screw jacks.',
  iconName: 'Cog',
  accentColor: 'sky',
  explore: [
    {
      title: 'Wheel & Axle Winch Mechanical Advantage',
      summary:
        'A wheel and axle consists of two concentric cylinders of different radii locked together on a common shaft. A modest tangential force applied at the large wheel rim (R_wheel) produces a amplified lifting tension at the smaller axle drum (r_axle).',
      equations: [
        {
          label: 'Ideal Mechanical Advantage (IMA)',
          formula: 'IMA = R_wheel / r_axle',
          note: 'Ratio of input wheel radius to output axle drum radius',
        },
        {
          label: 'Turns per Meter of Lift',
          formula: 'N = 1000 / (2π · r_axle)',
          note: 'With r_axle in mm; each revolution winds one axle circumference of rope',
        },
        {
          label: 'Actual Mechanical Advantage (AMA) & Effort Force',
          formula: 'AMA = η · IMA   |   F_effort = F_load / AMA',
          note: 'η = mechanical efficiency (0–1) accounting for bearing friction and rope stiffness',
        },
      ],
      workedExample: {
        title: 'Calculating Effort Force on a Wheel & Axle Winch',
        given: [
          'Wheel radius R_wheel = 300 mm, Axle radius r_axle = 50 mm',
          'Load mass m = 120 kg (F_load = 120 × 9.81 = 1177.2 N)',
          'Mechanical efficiency η = 85%',
        ],
        steps: [
          'Compute IMA = R_wheel / r_axle = 300 / 50 = 6.0',
          'Compute AMA = η × IMA = 0.85 × 6.0 = 5.10',
          'Compute required effort force: F_effort = 1177.2 / 5.10 = 230.8 N',
          'Compute input torque: T = F_effort × R_wheel = 230.8 × 0.30 = 69.2 N·m',
        ],
        answer: 'F_effort = 230.8 N with an input torque of 69.2 N·m',
      },
    },
    {
      title: 'Power Screw Jack & Self-Locking Condition',
      summary:
        'A power screw converts rotary motion of a lever handle (radius R) into linear axial lift equal to one thread pitch (p) per full revolution. Because the handle circumference (2πR) is much larger than the pitch (p), screw jacks achieve very high mechanical advantage.',
      equations: [
        {
          label: 'Screw Jack Ideal Mechanical Advantage (IMA)',
          formula: 'IMA = (2 · π · R) / p',
          note: 'R = handle lever radius (mm), p = thread pitch/lead per revolution (mm)',
        },
        {
          label: 'Turns per Meter of Lift',
          formula: 'N = 1000 / p',
          note: 'One complete revolution advances the load axially by exactly p mm',
        },
        {
          label: 'Self-Locking Condition',
          formula: 'η < 50%  (f ≥ tan λ)',
          note: 'When screw efficiency is below 50%, thread friction holds the load without back-driving when the handle is released',
        },
      ],
      workedExample: {
        title: 'Analyzing a Self-Locking Screw Jack (η = 35%)',
        given: [
          'Handle radius R = 250 mm, Screw pitch p = 8 mm',
          'Load mass m = 500 kg (F_load = 500 × 9.81 = 4905 N), Efficiency η = 35%',
        ],
        steps: [
          'Compute IMA = (2 × π × 250) / 8 = 196.35',
          'Compute AMA = 0.35 × 196.35 = 68.72',
          'Compute required effort force: F_effort = 4905 / 68.72 = 71.4 N',
          'Self-locking check: Since η = 35% < 50%, the screw is self-locking and will not back-drive.',
        ],
        answer: 'F_effort = 71.4 N, AMA = 68.7, and the jack is Self-Locking.',
      },
    },
  ],
  practice: [
    {
      id: 'was-p1',
      prompt:
        'A wheel-and-axle winch has a wheel radius R = 360 mm and an axle radius r = 45 mm. If its mechanical efficiency is 80%, what is the Actual Mechanical Advantage (AMA)?',
      hint: 'First calculate IMA = R / r, then multiply by the efficiency 0.80.',
      targetValue: 6.4,
      unit: 'AMA',
      tolerance: 0.15,
      solutionSteps: [
        'IMA = R / r = 360 / 45 = 8.0',
        'AMA = η × IMA = 0.80 × 8.0 = 6.4',
      ],
    },
    {
      id: 'was-p2',
      prompt:
        'A screw jack has a handle radius R = 200 mm and a thread pitch p = 5 mm. Calculate its Ideal Mechanical Advantage (IMA).',
      hint: 'Use IMA = (2 × π × R) / p.',
      targetValue: 251.3,
      unit: 'IMA',
      tolerance: 2.0,
      solutionSteps: [
        'IMA = (2 × π × 200) / 5 = 400π / 5 ≈ 251.33',
      ],
    },
    {
      id: 'was-p3',
      prompt:
        'How many full turns are required for a screw jack with pitch p = 8 mm to raise a load by 1 meter (1000 mm)?',
      hint: 'Each full turn raises the load by p mm.',
      targetValue: 125,
      unit: 'turns',
      tolerance: 1,
      solutionSteps: [
        'Turns per meter = 1000 mm / 8 mm = 125 turns',
      ],
    },
    {
      id: 'was-p4',
      prompt:
        'A wheel-and-axle winch with IMA = 10 and 75% efficiency lifts a 150 kg load (g = 9.81 m/s²). What effort force (in N) is required?',
      hint: 'Compute F_load = 150 × 9.81, then divide by AMA = 0.75 × 10.',
      targetValue: 196.2,
      unit: 'N',
      tolerance: 2.0,
      solutionSteps: [
        'F_load = 150 × 9.81 = 1471.5 N',
        'AMA = 0.75 × 10 = 7.5',
        'F_effort = 1471.5 / 7.5 = 196.2 N',
      ],
    },
  ],
  quiz: [
    {
      id: 'was-q1',
      question:
        'Why is a power screw jack with an efficiency below 50% considered self-locking?',
      options: [
        'Thread friction exceeds the axial load component trying to unwind the screw',
        'The handle radius drops to zero when motion stops',
        'The thread pitch automatically collapses to zero under load',
        'Gravity does not act on square or trapezoidal threads',
      ],
      correctIndex: 0,
      explanation:
        'Mechanically, self-locking occurs when the friction coefficient f ≥ tan(λ), which corresponds to a screw efficiency η < 50%.',
    },
    {
      id: 'was-q2',
      question:
        'In a wheel-and-axle winch, if you double the wheel radius while keeping the axle radius constant, what happens to the IMA?',
      options: [
        'IMA doubles',
        'IMA is halved',
        'IMA stays the same',
        'IMA quadruples',
      ],
      correctIndex: 0,
      explanation:
        'Since IMA = R_wheel / r_axle, doubling R_wheel directly doubles the Ideal Mechanical Advantage.',
    },
    {
      id: 'was-q3',
      question:
        'A screw jack has a pitch p = 4 mm. If the operator turns the handle 25 full revolutions, how high is the load lifted?',
      options: ['100 mm', '25 mm', '160 mm', '6.25 mm'],
      correctIndex: 0,
      explanation:
        'Each full revolution advances the screw by one pitch (4 mm), so 25 × 4 mm = 100 mm.',
    },
    {
      id: 'was-q4',
      question:
        'Which relationship between IMA, AMA, and efficiency (η) is always true for real machines?',
      options: [
        'AMA is always less than or equal to IMA because η ≤ 100%',
        'AMA is always greater than IMA in real machines',
        'Efficiency has no effect on the required effort force',
        'AMA = IMA / η',
      ],
      correctIndex: 0,
      explanation:
        'Real machines experience friction losses (η < 100%), so AMA = η × IMA ≤ IMA.',
    },
    {
      id: 'was-q5',
      question:
        'If an input torque of 50 N·m is applied to a 0.25 m handle, what perpendicular effort force is applied at the handle tip?',
      options: ['200 N', '12.5 N', '50 N', '100 N'],
      correctIndex: 0,
      explanation:
        'Since T = F_effort × R, F_effort = T / R = 50 / 0.25 = 200 N.',
    },
  ],
};
