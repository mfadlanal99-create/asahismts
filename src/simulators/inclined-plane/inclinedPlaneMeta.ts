import type { SimulatorMeta } from '../../types/simulator';
import './inclinedPlaneI18n';

export const inclinedPlaneMeta: SimulatorMeta = {
  id: 'inclined-plane',
  title: 'Inclined Plane & Wedge',
  shortTitle: 'Inclined Plane',
  category: 'Machine Elements',
  difficulty: 'Beginner',
  description:
    'Analyze force decomposition, normal force, static/kinetic friction, ideal and actual mechanical advantage (IMA/AMA), and mechanical efficiency on an adjustable inclined plane and splitting wedge.',
  iconName: 'Triangle',
  accentColor: 'amber',
  explore: [
    {
      title: 'Force Decomposition on an Inclined Plane',
      summary:
        'An inclined plane reduces the effort force required to raise a load by increasing the distance over which the force acts. Gravity (mg) resolves into a parallel component (F_∥) pulling the block down the slope and a perpendicular component balanced by the normal force (N).',
      equations: [
        {
          label: 'Gravity Parallel Component',
          formula: 'F_∥ = m · g · sin(θ)  [N]',
          note: 'Pulls the block down the incline; m = mass (kg), g = 9.81 m/s²',
        },
        {
          label: 'Normal Force',
          formula: 'N = m · g · cos(θ)  [N]',
          note: 'Perpendicular to the inclined surface',
        },
        {
          label: 'Friction Force',
          formula: 'f = μ · N = μ · m · g · cos(θ)  [N]',
          note: 'Opposes motion or impending motion along the ramp',
        },
        {
          label: 'Net Force & Acceleration',
          formula: 'F_net = F_app − F_∥ ± f,   a = F_net / m  [m/s²]',
          note: 'Remains stationary when |F_app − F_∥| ≤ μ·N (static friction lock)',
        },
      ],
      workedExample: {
        title: 'Minimum Push Force Up a Rough Ramp',
        given: [
          'Block mass m = 20 kg, ramp angle θ = 30°',
          'Friction coefficient μ = 0.20, g = 9.81 m/s²',
        ],
        steps: [
          'Compute weight: W = m·g = 20 × 9.81 = 196.2 N',
          'Parallel gravity component: F_∥ = 196.2 × sin(30°) = 98.1 N',
          'Normal force: N = 196.2 × cos(30°) = 169.9 N',
          'Kinetic friction: f = 0.20 × 169.9 = 34.0 N (acting down the ramp)',
          'Minimum uphill force at constant velocity: F_app = 98.1 + 34.0 = 132.1 N',
        ],
        answer: 'F_∥ = 98.1 N, N = 169.9 N, f = 34.0 N, steady uphill force = 132.1 N',
      },
    },
    {
      title: 'Mechanical Advantage (IMA, AMA), Efficiency & Splitting Wedge',
      summary:
        'Ideal Mechanical Advantage (IMA) is the ratio of input distance to output distance in the absence of friction, whereas Actual Mechanical Advantage (AMA) accounts for friction losses. A wedge acts as a moving double inclined plane that converts downward driving force into large lateral splitting forces.',
      equations: [
        {
          label: 'Ideal Mechanical Advantage (Inclined Plane)',
          formula: 'IMA = L / h = 1 / sin(θ)',
          note: 'L = ramp slope length, h = vertical rise height',
        },
        {
          label: 'Actual Mechanical Advantage (Inclined Plane)',
          formula: 'AMA = 1 / (sin(θ) + μ · cos(θ))',
          note: 'Decreases as friction coefficient μ increases',
        },
        {
          label: 'Mechanical Efficiency',
          formula: 'η = (AMA / IMA) × 100% = sin(θ) / (sin(θ) + μ · cos(θ)) × 100%',
          note: 'Equals 100% only on a frictionless surface (μ = 0)',
        },
        {
          label: 'Symmetric Splitting Wedge (Included Angle θ, Half-Angle α = θ/2)',
          formula: 'IMA_wedge = 1 / tan(α),   F_split = F_in · cos(α) / (sin(α) + μ · cos(α))',
          note: 'Sharper wedge angles yield higher lateral splitting force',
        },
      ],
      workedExample: {
        title: 'Ramp Efficiency at θ = 30° and μ = 0.20',
        given: ['Ramp angle θ = 30°, friction coefficient μ = 0.20'],
        steps: [
          'IMA = 1 / sin(30°) = 2.00',
          'AMA = 1 / (sin(30°) + 0.20 × cos(30°)) = 1 / (0.500 + 0.1732) = 1.485',
          'Efficiency η = (1.485 / 2.00) × 100% = 74.3%',
        ],
        answer: 'IMA = 2.00, AMA = 1.49, Efficiency η = 74.3%',
      },
    },
  ],
  practice: [
    {
      id: 'ip-prac-1',
      prompt:
        'A 25 kg crate rests on an inclined plane at angle θ = 30° (g = 9.81 m/s²). Calculate the parallel component of gravity F_∥ pulling the crate down the ramp (in N).',
      hint: 'Use F_∥ = m · g · sin(30°).',
      targetValue: 122.6,
      unit: 'N',
      tolerance: 0.5,
      solutionSteps: [
        'Weight: W = 25 × 9.81 = 245.25 N',
        'F_∥ = 245.25 × sin(30°) = 245.25 × 0.5 = 122.63 N',
      ],
    },
    {
      id: 'ip-prac-2',
      prompt:
        'A 40 kg block sits on a 20° ramp with friction coefficient μ = 0.30 (g = 9.81 m/s²). Calculate the maximum friction force f_max = μ · m · g · cos(θ) (in N).',
      hint: 'Compute N = 40 × 9.81 × cos(20°), then multiply by 0.30.',
      targetValue: 110.6,
      unit: 'N',
      tolerance: 0.8,
      solutionSteps: [
        'Normal force: N = 40 × 9.81 × cos(20°) = 392.4 × 0.9397 = 368.7 N',
        'Maximum friction: f_max = 0.30 × 368.7 = 110.6 N',
      ],
    },
    {
      id: 'ip-prac-3',
      prompt:
        'An inclined plane has a slope length L = 6.0 m and raises cargo to a vertical height h = 1.5 m. Calculate its Ideal Mechanical Advantage (IMA).',
      hint: 'IMA = L / h = 1 / sin(θ).',
      targetValue: 4.0,
      unit: '',
      tolerance: 0.05,
      solutionSteps: ['IMA = L / h = 6.0 / 1.5 = 4.00'],
    },
  ],
  quiz: [
    {
      id: 'ip-quiz-1',
      question:
        'As the ramp angle θ is increased from 15° to 45°, how do the Normal Force (N) and Parallel Gravity Force (F_∥) change?',
      options: [
        'N increases and F_∥ increases',
        'N decreases and F_∥ increases',
        'N decreases and F_∥ decreases',
        'N stays constant and F_∥ increases',
      ],
      correctIndex: 1,
      explanation:
        'Because N = mg cos(θ) and F_∥ = mg sin(θ), increasing θ from 15° to 45° decreases cos(θ) (N decreases) and increases sin(θ) (F_∥ increases).',
    },
    {
      id: 'ip-quiz-2',
      question:
        'With no external push/pull force applied, at what critical ramp angle θ does a block just begin to slide down a ramp with static friction coefficient μ_s?',
      options: [
        'When sin(θ) = μ_s',
        'When cos(θ) = μ_s',
        'When tan(θ) = μ_s',
        'Always at θ = 45°',
      ],
      correctIndex: 2,
      explanation:
        'Sliding begins when F_∥ = f_max, i.e., mg sin(θ) = μ_s mg cos(θ), which simplifies to tan(θ) = μ_s.',
    },
    {
      id: 'ip-quiz-3',
      question:
        'If an inclined plane has slope length L = 5 m, vertical height h = 1 m, and zero friction (μ = 0), what are its IMA and mechanical efficiency?',
      options: [
        'IMA = 5, Efficiency = 100%',
        'IMA = 0.2, Efficiency = 100%',
        'IMA = 5, Efficiency = 50%',
        'IMA = 4, Efficiency = 80%',
      ],
      correctIndex: 0,
      explanation:
        'IMA = L / h = 5 / 1 = 5. With zero friction (μ = 0), AMA = IMA, giving 100% mechanical efficiency.',
    },
    {
      id: 'ip-quiz-4',
      question:
        'Why does a sharper wedge (smaller included angle θ) produce a larger lateral splitting force for the same downward input force F_in?',
      options: [
        'Because the wedge mass drops to zero',
        'Because the downward travel is much larger than the lateral separation, increasing IMA',
        'Because gravity acts horizontally on the wedge',
        'Because friction vanishes at small angles',
      ],
      correctIndex: 1,
      explanation:
        'For a symmetric wedge, IMA = 1 / tan(θ/2). A smaller angle θ increases the ratio of downward input displacement to lateral output displacement, multiplying the splitting force.',
    },
  ],
};
