import type { SimulatorMeta } from '../../types/simulator';
import './leverI18n';

export const leverMeta: SimulatorMeta = {
  id: 'lever-mechanics',
  title: 'Lever & Torque Mechanics (Class 1, 2 & 3)',
  shortTitle: 'Lever & Torque',
  category: 'Machine Elements',
  difficulty: 'Beginner',
  description:
    'Interactive simple-machine physics simulator for Class 1, Class 2, and Class 3 levers. Explore torque (τ = F·r), rotational equilibrium, ideal mechanical advantage (IMA = L_e / L_l), fulcrum placement, and work conservation in real time.',
  iconName: 'Scale',
  accentColor: 'amber',
  explore: [
    {
      title: 'Torque & Rotational Equilibrium (τ = F · r)',
      summary:
        'Torque (moment of force) measures the tendency of a force to rotate a rigid lever about its fulcrum. For a force applied perpendicular to the lever arm, torque equals the product of force magnitude and perpendicular distance from the pivot. Static equilibrium requires the net torque about the fulcrum to be zero.',
      equations: [
        {
          label: 'Torque (Moment of Force)',
          formula: 'τ = F · r · sin(θ)   (τ = F · r when θ = 90°)',
          note: 'F = applied force (N), r = moment arm from fulcrum (m), τ = torque (N·m).',
        },
        {
          label: 'Load Weight from Mass',
          formula: 'F_l = m · g   (g = 9.81 m/s²)',
          note: 'm = load mass (kg), g = standard gravitational acceleration (m/s²).',
        },
        {
          label: 'Static Rotational Equilibrium',
          formula: 'Στ = 0  =>  F_e · L_e = F_l · L_l',
          note: 'Effort torque (F_e · L_e) balances load torque (F_l · L_l) at equilibrium.',
        },
      ],
      workedExample: {
        title: 'Balancing a Class 1 Crowbar',
        given: [
          'Load mass m = 40 kg (F_l = 40 × 9.81 = 392.4 N)',
          'Load arm L_l = 0.8 m from fulcrum',
          'Effort arm L_e = 1.6 m from fulcrum',
        ],
        steps: [
          'Compute load torque: τ_l = F_l · L_l = 392.4 N × 0.8 m = 313.92 N·m.',
          'Apply torque equilibrium: F_e · L_e = τ_l => F_e × 1.6 m = 313.92 N·m.',
          'Solve for required effort force: F_e = 313.92 / 1.6 = 196.2 N.',
        ],
        answer: 'F_e = 196.2 N (half the load force because L_e = 2 · L_l)',
      },
    },
    {
      title: 'Mechanical Advantage (IMA) & Work Conservation',
      summary:
        'Ideal Mechanical Advantage (IMA) is the ratio of the effort arm to the load arm. A lever with IMA > 1 multiplies force at the cost of moving the effort end over a proportionally larger distance. By conservation of energy, an ideal frictionless lever cannot create extra work: input work equals output work.',
      equations: [
        {
          label: 'Ideal Mechanical Advantage (IMA)',
          formula: 'IMA = L_e / L_l = F_l / F_e',
          note: 'L_e = effort arm (m), L_l = load arm (m). IMA > 1 provides force amplification.',
        },
        {
          label: 'Work Conservation (Ideal Lever)',
          formula: 'W_in = F_e · d_e = F_l · d_l = W_out',
          note: 'd_e = L_e · Δθ and d_l = L_l · Δθ are arc displacements for a small swing Δθ.',
        },
      ],
      workedExample: {
        title: 'Mechanical Advantage of a Class 2 Wheelbarrow',
        given: [
          'Load centered at L_l = 0.6 m from the wheel axle (fulcrum)',
          'Handles lifted at L_e = 1.8 m from the wheel axle',
          'Load mass m = 60 kg (F_l = 588.6 N)',
        ],
        steps: [
          'Compute IMA: IMA = L_e / L_l = 1.8 m / 0.6 m = 3.0.',
          'Compute required lifting effort: F_e = F_l / IMA = 588.6 N / 3.0 = 196.2 N.',
          'Check displacement trade-off: handles must be lifted 3× farther than the load rises.',
        ],
        answer: 'IMA = 3.0, Required Effort F_e = 196.2 N',
      },
    },
    {
      title: 'The Three Classes of Levers',
      summary:
        'Levers are classified by the relative arrangement of the Fulcrum (F), Load (L), and Effort (E). Each class trades off between force multiplication, direction reversal, and speed/range of motion.',
      equations: [
        {
          label: 'Class 1 Lever (Fulcrum in Middle: E — F — L)',
          formula: 'IMA = L_e / L_l  (can be < 1, = 1, or > 1)',
          note: 'Reverses force direction. Examples: seesaw, crowbar, pliers, scissors.',
        },
        {
          label: 'Class 2 Lever (Load in Middle: F — L — E)',
          formula: 'L_e > L_l  =>  IMA > 1 (always multiplies force)',
          note: 'Effort and load act in the same direction. Examples: wheelbarrow, nutcracker.',
        },
        {
          label: 'Class 3 Lever (Effort in Middle: F — E — L)',
          formula: 'L_e < L_l  =>  IMA < 1 (multiplies speed & distance)',
          note: 'Requires effort greater than load for rapid tip motion. Examples: tweezers, fishing rod, human forearm.',
        },
      ],
    },
  ],
  practice: [
    {
      id: 'lever-p1',
      prompt:
        'A Class 1 crowbar lifts a 50 kg rock (g = 9.81 m/s²). The rock is 0.4 m from the fulcrum, and you push down 1.6 m from the fulcrum. What minimum effort force (N) is required to balance the rock?',
      hint: 'Compute load force F_l = m × 9.81, then solve F_e = (F_l × L_l) / L_e.',
      targetValue: 122.6,
      unit: 'N',
      tolerance: 1.5,
      solutionSteps: [
        'Calculate load force: F_l = 50 kg × 9.81 m/s² = 490.5 N.',
        'Calculate load torque: τ_l = 490.5 N × 0.4 m = 196.2 N·m.',
        'Divide by effort arm: F_e = 196.2 N·m / 1.6 m = 122.625 N ≈ 122.6 N.',
      ],
    },
    {
      id: 'lever-p2',
      prompt:
        'You apply a perpendicular force of 180 N at the end of a lever arm 0.45 m from the fulcrum. What torque (N·m) do you generate?',
      hint: 'Use τ = F × r.',
      targetValue: 81.0,
      unit: 'N·m',
      tolerance: 0.5,
      solutionSteps: [
        'Multiply force by perpendicular distance: τ = 180 N × 0.45 m = 81.0 N·m.',
      ],
    },
    {
      id: 'lever-p3',
      prompt:
        'A Class 2 wheelbarrow carries a load at 0.5 m from the wheel axle (fulcrum), while the handles are 1.75 m from the axle. What is its Ideal Mechanical Advantage (IMA)?',
      hint: 'IMA = Effort Arm / Load Arm.',
      targetValue: 3.5,
      unit: '×',
      tolerance: 0.05,
      solutionSteps: [
        'IMA = L_e / L_l = 1.75 m / 0.5 m = 3.5.',
      ],
    },
    {
      id: 'lever-p4',
      prompt:
        'A human forearm (Class 3 lever) holds a 60 N weight in the hand at 0.35 m from the elbow joint. The bicep tendon pulls upward at 0.05 m from the elbow. What bicep force (N) is needed to hold the forearm horizontal?',
      hint: 'Equate effort torque and load torque: F_e × 0.05 = 60 × 0.35.',
      targetValue: 420,
      unit: 'N',
      tolerance: 2,
      solutionSteps: [
        'Load torque: τ_l = 60 N × 0.35 m = 21.0 N·m.',
        'Required bicep force: F_e = 21.0 N·m / 0.05 m = 420 N.',
      ],
    },
  ],
  quiz: [
    {
      id: 'lever-q1',
      question:
        'In which lever class is the LOAD located between the fulcrum and the applied effort?',
      options: [
        'Class 1 Lever',
        'Class 2 Lever',
        'Class 3 Lever',
        'None of the lever classes',
      ],
      correctIndex: 1,
      explanation:
        'In a Class 2 lever (such as a wheelbarrow or nutcracker), the load sits between the fulcrum and effort, so L_e > L_l and IMA is always greater than 1.',
    },
    {
      id: 'lever-q2',
      question:
        'If the effort arm is twice as long as the load arm (L_e = 2·L_l) on a balanced ideal lever, which statement is true?',
      options: [
        'Required effort is twice the load force, and it moves half the distance',
        'Required effort is half the load force, and it moves twice the distance',
        'Input work is half of the output work',
        'Net torque equals the load torque',
      ],
      correctIndex: 1,
      explanation:
        'With IMA = L_e / L_l = 2, only half the force is needed (F_e = F_l / 2), but the effort end must travel twice as far so work is conserved (W_in = W_out).',
    },
    {
      id: 'lever-q3',
      question:
        'Why are Class 3 levers (such as tweezers or the human forearm) used even though their IMA is less than 1?',
      options: [
        'To produce more output work than input work',
        'To multiply force for lifting heavy loads',
        'To gain speed and range of motion at the load end',
        'To reverse the direction of the applied force',
      ],
      correctIndex: 2,
      explanation:
        'Class 3 levers trade higher effort force for greater displacement and speed at the load end because L_l > L_e.',
    },
    {
      id: 'lever-q4',
      question:
        'When is a lever in static rotational equilibrium?',
      options: [
        'When applied effort force equals load force',
        'When effort arm equals load arm',
        'When effort torque equals load torque (Στ = 0)',
        'When Ideal Mechanical Advantage is greater than 1',
      ],
      correctIndex: 2,
      explanation:
        'Static rotational equilibrium requires zero net torque about the fulcrum: F_e · L_e = F_l · L_l.',
    },
    {
      id: 'lever-q5',
      question:
        'On a Class 1 lever, if a 100 N load sits 1.2 m left of the fulcrum and you push down with 150 N at 0.8 m right of the fulcrum, what happens?',
      options: [
        'The load side drops (load torque is larger)',
        'The effort side drops (effort torque is larger)',
        'The lever remains balanced (net torque = 0 N·m)',
        'The mechanical advantage becomes negative',
      ],
      correctIndex: 2,
      explanation:
        'Load torque = 100 × 1.2 = 120 N·m. Effort torque = 150 × 0.8 = 120 N·m. Net torque is 0 N·m, so the lever is balanced.',
    },
  ],
};
