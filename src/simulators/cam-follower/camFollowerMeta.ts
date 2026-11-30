import type { SimulatorMeta } from '../../types/simulator';
import './camFollowerI18n';

export const camFollowerMeta: SimulatorMeta = {
  id: 'cam-follower',
  title: 'Cam & Follower Kinematics (Eccentric, Pear, Heart & Snail)',
  shortTitle: 'Cam & Follower',
  category: 'Machine Elements',
  difficulty: 'Intermediate',
  description:
    'Interactive CAD-grade cam and roller-follower simulator. Analyze Eccentric SHM, Pear dwell-rise-fall, Heart constant-velocity, and Snail drop cams with live lift s(θ) and velocity v(θ) curves, pressure angle α, spring contact force, and drive torque.',
  iconName: 'Cog',
  accentColor: 'amber',
  explore: [
    {
      title: 'Cam Profile Geometry & Follower Kinematics s(θ)',
      summary:
        'A cam mechanism converts continuous rotary motion of the camshaft into controlled reciprocating motion of the follower according to its polar contour r(θ) = R_b + s(θ). Instantaneous follower velocity is proportional to the slope of the displacement curve (ds/dθ) multiplied by camshaft angular velocity ω.',
      equations: [
        {
          label: 'Polar Cam Contour',
          formula: 'r(θ) = R_b + s(θ)',
          note: 'R_b = base circle radius (mm), s(θ) = instantaneous follower lift (mm).',
        },
        {
          label: 'Follower Velocity & Acceleration',
          formula: 'v(θ) = (ds/dθ) · ω,   a(θ) = (d²s/dθ²) · ω²',
          note: 'ω = 2π · RPM / 60 (rad/s).',
        },
      ],
      workedExample: {
        title: 'Peak Velocity of an Eccentric SHM Cam',
        given: [
          'Maximum lift / stroke H = 24 mm',
          'Camshaft angular speed ω = 10 rad/s',
        ],
        steps: [
          'For an Eccentric SHM cam: s(θ) = 0.5 · H · (1 - cos θ).',
          'Maximum slope occurs at θ = 90°: (ds/dθ)_max = 0.5 · H = 12 mm/rad.',
          'Multiply by ω: v_max = 12 mm/rad × 10 rad/s = 120 mm/s.',
        ],
        answer: 'v_max = 120 mm/s',
      },
    },
    {
      title: 'Pressure Angle (α), Spring Force & Drive Torque',
      summary:
        'The pressure angle α is the angle between the follower line of action and the normal at the cam-roller contact point. Keeping α_max ≤ 30° prevents excessive side thrust and guide bushing jamming.',
      equations: [
        {
          label: 'Pressure Angle',
          formula: 'tan(α) = (ds/dθ) / (R_b + R_r + s(θ))',
          note: 'R_r = roller radius (mm). Increasing R_b reduces pressure angle.',
        },
        {
          label: 'Normal Contact Force & Drive Torque',
          formula: 'F_n = F_spring / cos(α),   T = F_spring · (ds/dθ)',
          note: 'F_spring = F_preload + k · s(θ).',
        },
      ],
    },
  ],
  practice: [
    {
      id: 'cam-p1',
      prompt:
        'An eccentric SHM cam has a maximum lift H = 24 mm and rotates at ω = 10 rad/s. What is the peak follower velocity (mm/s)?',
      hint: 'For SHM, v_max = 0.5 × H × ω.',
      targetValue: 120,
      unit: 'mm/s',
      tolerance: 2,
      solutionSteps: [
        '(ds/dθ)_max = 0.5 × 24 mm = 12 mm/rad.',
        'v_max = 12 × 10 = 120 mm/s.',
      ],
    },
    {
      id: 'cam-p2',
      prompt:
        'At a given cam angle, the lift slope is ds/dθ = 18 mm/rad and the pitch radius is R_p = R_b + R_r + s = 54 mm. What is the pressure angle α (degrees)?',
      hint: 'Use α = arctan((ds/dθ) / R_p).',
      targetValue: 18.4,
      unit: '°',
      tolerance: 0.4,
      solutionSteps: [
        'tan(α) = 18 / 54 = 0.3333.',
        'α = arctan(0.3333) ≈ 18.4°.',
      ],
    },
    {
      id: 'cam-p3',
      prompt:
        'A return spring has a preload of 15 N and stiffness k = 6 N/mm. At lift s = 20 mm and pressure angle α = 0°, what is the normal contact force F_n (N)?',
      hint: 'F_spring = F_preload + k × s, and F_n = F_spring / cos(0°).',
      targetValue: 135,
      unit: 'N',
      tolerance: 1,
      solutionSteps: [
        'F_spring = 15 + 6 × 20 = 135 N.',
        'Since cos(0°) = 1, F_n = 135 N.',
      ],
    },
    {
      id: 'cam-p4',
      prompt:
        'If the spring force is F_spring = 150 N and the cam slope is ds/dθ = 12 mm/rad (0.012 m/rad), what is the instantaneous camshaft drive torque T (N·m)?',
      hint: 'T = F_spring × (ds/dθ in m/rad).',
      targetValue: 1.8,
      unit: 'N·m',
      tolerance: 0.05,
      solutionSteps: [
        'Convert ds/dθ = 12 mm/rad = 0.012 m/rad.',
        'T = 150 N × 0.012 m/rad = 1.80 N·m.',
      ],
    },
  ],
  quiz: [
    {
      id: 'cam-q1',
      question: 'What happens if the pressure angle α becomes too large (e.g. > 35°)?',
      options: [
        'Side thrust on the follower guide increases sharply, risking jamming',
        'Maximum lift H drops to zero',
        'Angular velocity ω doubles automatically',
        'The return spring is no longer required',
      ],
      correctIndex: 0,
      explanation:
        'A large pressure angle produces a high lateral force F_n·sin(α) against the guide bushing, increasing friction and risking binding.',
    },
    {
      id: 'cam-q2',
      question: 'Which cam profile features a flat lower dwell period before rising?',
      options: [
        'Eccentric Cam',
        'Pear Dwell-Rise-Fall Cam',
        'Heart Constant-Velocity Cam',
        'All cam profiles',
      ],
      correctIndex: 1,
      explanation:
        'The Pear cam maintains a constant base radius (dwell) for 180° before executing a smooth cycloidal rise and fall.',
    },
    {
      id: 'cam-q3',
      question: 'How can you reduce the peak pressure angle without changing the stroke H?',
      options: [
        'Decrease the base circle radius R_b',
        'Increase the base circle radius R_b',
        'Increase return spring stiffness k',
        'Lower the camshaft RPM',
      ],
      correctIndex: 1,
      explanation:
        'Because tan(α) = (ds/dθ) / (R_b + R_r + s), increasing R_b increases the denominator and lowers α.',
    },
    {
      id: 'cam-q4',
      question: 'On a Heart (constant-velocity) cam, when is the follower speed constant?',
      options: [
        'Throughout the linear rise and fall phases (except at reversal points)',
        'Only at maximum lift',
        'Only at θ = 0°',
        'Never',
      ],
      correctIndex: 0,
      explanation:
        'A linear displacement ramp gives a constant slope ds/dθ, producing constant follower speed during rise and fall.',
    },
    {
      id: 'cam-q5',
      question: 'Why is a return spring needed on a non-positive roller follower?',
      options: [
        'To maintain contact between the roller and cam surface during deceleration and fall',
        'To reverse camshaft rotation direction',
        'To reduce the base circle radius',
        'To eliminate drive torque',
      ],
      correctIndex: 0,
      explanation:
        'Without a return spring, follower inertia during deceleration or fall can cause the roller to lose contact (cam jump).',
    },
  ],
};
