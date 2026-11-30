import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import type {
  FlywheelResult,
  GovernorResult,
  PendulumGovernorMode,
  PendulumResult,
} from './pendulumGovernorPhysics';

interface PendulumGovernorSvgProps {
  mode: PendulumGovernorMode;
  // Pendulum params
  lengthM: number;
  bobMassKg: number;
  maxAngleDeg: number;
  pendulumCalc: PendulumResult;
  // Governor params
  spindleRpm: number;
  armLengthM: number;
  ballMassKg: number;
  sleeveMassKg: number;
  governorCalc: GovernorResult;
  // Flywheel params
  flywheelMassKg: number;
  rimRadiusM: number;
  flywheelRpm: number;
  appliedTorqueNm: number;
  flywheelCalc: FlywheelResult;
  // Shared continuous rotation angle (deg)
  spinAngleDeg: number;
}

interface ForceVectorProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  glowColor: string;
  label: string;
  labelX: number;
  labelY: number;
  cardFill: string;
  leaderFrom?: 'start' | 'mid' | 'end';
}

/** Custom sculpted geometric SVG vector (zero <marker> arrowheads). */
function ForceVector({
  x1,
  y1,
  x2,
  y2,
  color,
  glowColor,
  label,
  labelX,
  labelY,
  cardFill,
  leaderFrom = 'end',
}: ForceVectorProps) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  const headLen = 13.5;
  const headHalfW = 5.8;
  const notchBack = 3.2;

  const shaftEndX = x2 - ux * (headLen - notchBack);
  const shaftEndY = y2 - uy * (headLen - notchBack);

  const wing1X = x2 - ux * headLen + nx * headHalfW;
  const wing1Y = y2 - uy * headLen + ny * headHalfW;
  const wing2X = x2 - ux * headLen - nx * headHalfW;
  const wing2Y = y2 - uy * headLen - ny * headHalfW;

  const arrowPoints = `${x2},${y2} ${wing1X},${wing1Y} ${shaftEndX},${shaftEndY} ${wing2X},${wing2Y}`;

  const anchorX =
    leaderFrom === 'start' ? x1 : leaderFrom === 'mid' ? (x1 + x2) / 2 : x2;
  const anchorY =
    leaderFrom === 'start' ? y1 : leaderFrom === 'mid' ? (y1 + y2) / 2 : y2;

  const pillW = Math.max(84, label.length * 6.6 + 18);
  const pillH = 22;

  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={shaftEndX}
        y2={shaftEndY}
        stroke={glowColor}
        strokeWidth="6.5"
        strokeLinecap="round"
        opacity="0.26"
      />
      <line
        x1={x1}
        y1={y1}
        x2={shaftEndX}
        y2={shaftEndY}
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <polygon points={arrowPoints} fill={color} />

      <line
        x1={anchorX}
        y1={anchorY}
        x2={labelX}
        y2={labelY}
        stroke={color}
        strokeWidth="1.2"
        strokeDasharray="3 3"
        opacity="0.72"
      />

      <g transform={`translate(${labelX - pillW / 2}, ${labelY - pillH / 2})`}>
        <rect
          x="0"
          y="0"
          width={pillW}
          height={pillH}
          rx="11"
          fill={cardFill}
          stroke={color}
          strokeWidth="1.35"
        />
        <text
          x={pillW / 2}
          y={pillH / 2 + 3.5}
          fill={color}
          fontSize="10.2"
          fontWeight="800"
          textAnchor="middle"
        >
          {label}
        </text>
      </g>
    </g>
  );
}

interface CurvedTorqueArrowProps {
  cx: number;
  cy: number;
  rx: number;
  ry?: number;
  startDeg: number;
  endDeg: number;
  color: string;
  label: string;
  labelX: number;
  labelY: number;
  cardFill: string;
}

function CurvedTorqueArrow({
  cx,
  cy,
  rx,
  ry = rx,
  startDeg,
  endDeg,
  color,
  label,
  labelX,
  labelY,
  cardFill,
}: CurvedTorqueArrowProps) {
  const sRad = (startDeg * Math.PI) / 180;
  const eRad = (endDeg * Math.PI) / 180;

  const sx = cx + rx * Math.cos(sRad);
  const sy = cy + ry * Math.sin(sRad);
  const ex = cx + rx * Math.cos(eRad);
  const ey = cy + ry * Math.sin(eRad);

  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  const sweep = endDeg > startDeg ? 1 : 0;

  const dir = sweep === 1 ? 1 : -1;
  const rawUx = -rx * Math.sin(eRad) * dir;
  const rawUy = ry * Math.cos(eRad) * dir;
  const uLen = Math.hypot(rawUx, rawUy) || 1;
  const ux = rawUx / uLen;
  const uy = rawUy / uLen;
  const nx = -uy;
  const ny = ux;

  const tipX = ex + ux * 4;
  const tipY = ey + uy * 4;
  const baseX = tipX - ux * 11;
  const baseY = tipY - uy * 11;
  const w1X = baseX + nx * 4.8;
  const w1Y = baseY + ny * 4.8;
  const w2X = baseX - nx * 4.8;
  const w2Y = baseY - ny * 4.8;

  const pillW = Math.max(82, label.length * 6.5 + 18);
  const pillH = 21;

  return (
    <g>
      <path
        d={`M ${sx} ${sy} A ${rx} ${ry} 0 ${largeArc} ${sweep} ${ex} ${ey}`}
        fill="none"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.9"
      />
      <polygon
        points={`${tipX},${tipY} ${w1X},${w1Y} ${ex},${ey} ${w2X},${w2Y}`}
        fill={color}
      />
      <g transform={`translate(${labelX - pillW / 2}, ${labelY - pillH / 2})`}>
        <rect
          x="0"
          y="0"
          width={pillW}
          height={pillH}
          rx="10.5"
          fill={cardFill}
          stroke={color}
          strokeWidth="1.25"
        />
        <text
          x={pillW / 2}
          y={pillH / 2 + 3.5}
          fill={color}
          fontSize="10"
          fontWeight="800"
          textAnchor="middle"
        >
          {label}
        </text>
      </g>
    </g>
  );
}

export function PendulumGovernorSvg({
  mode,
  lengthM,
  bobMassKg,
  maxAngleDeg,
  pendulumCalc,
  spindleRpm,
  armLengthM,
  ballMassKg,
  sleeveMassKg,
  governorCalc,
  flywheelMassKg,
  rimRadiusM,
  flywheelRpm,
  appliedTorqueNm,
  flywheelCalc,
  spinAngleDeg,
}: PendulumGovernorSvgProps) {
  const { theme } = useTheme();
  const { pick } = useLanguage();
  const isDark = theme === 'dark';

  const palette = {
    bg: 'var(--md-surface-container-lowest)',
    grid: 'var(--md-outline-variant)',
    cardFill: 'var(--md-surface-container)',
    cardStroke: 'var(--md-outline-variant)',
    textPrimary: 'var(--md-on-surface)',
    textMuted: 'var(--md-on-surface-variant)',
    floorFill: 'var(--md-surface-container)',
    floorStroke: 'var(--md-outline-variant)',
    steelStroke: isDark ? '#94a3b8' : '#475569',
    darkStroke: isDark ? '#0f172a' : '#334155',
    accentBlue: isDark ? '#38bdf8' : '#0284c7',
    accentBlueGlow: isDark ? '#38bdf8' : '#7dd3fc',
    accentAmber: isDark ? '#fbbf24' : '#d97706',
    accentAmberGlow: isDark ? '#fbbf24' : '#fde68a',
    accentEmerald: isDark ? '#34d399' : '#059669',
    accentEmeraldGlow: isDark ? '#34d399' : '#a7f3d0',
    accentViolet: isDark ? '#c084fc' : '#7c3aed',
    accentVioletGlow: isDark ? '#c084fc' : '#ddd6fe',
    accentRose: isDark ? '#fb7185' : '#e11d48',
    accentRoseGlow: isDark ? '#fb7185' : '#fecdd3',
  };

  return (
    <svg
      viewBox="0 0 780 450"
      className="h-auto w-full select-none rounded-[20px]"
      style={{ background: palette.bg }}
      role="img"
      aria-label={pick(
        'Pendulum, Centrifugal Governor & Flywheel CAD Schematic',
        'Skema CAD Bandul, Governor Sentrifugal & Flywheel',
        '振り子・遠心調速機・フライホイール CAD 図面'
      )}
    >
      <defs>
        <pattern id="pgCadGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path
            d="M 24 0 L 0 0 0 24"
            fill="none"
            stroke={palette.grid}
            strokeWidth="0.75"
          />
        </pattern>

        <linearGradient id="pgSteelV" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDark ? '#cbd5e1' : '#f1f5f9'} />
          <stop offset="48%" stopColor={isDark ? '#64748b' : '#cbd5e1'} />
          <stop offset="100%" stopColor={isDark ? '#334155' : '#94a3b8'} />
        </linearGradient>

        <linearGradient id="pgSteelH" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={isDark ? '#334155' : '#94a3b8'} />
          <stop offset="35%" stopColor={isDark ? '#cbd5e1' : '#f8fafc'} />
          <stop offset="70%" stopColor={isDark ? '#64748b' : '#cbd5e1'} />
          <stop offset="100%" stopColor={isDark ? '#1e293b' : '#64748b'} />
        </linearGradient>

        <linearGradient id="pgCastIron" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDark ? '#475569' : '#94a3b8'} />
          <stop offset="55%" stopColor={isDark ? '#334155' : '#64748b'} />
          <stop offset="100%" stopColor={isDark ? '#1e293b' : '#475569'} />
        </linearGradient>

        <radialGradient id="pgBrassSphere" cx="35%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="38%" stopColor="#fbbf24" />
          <stop offset="78%" stopColor="#b45309" />
          <stop offset="100%" stopColor="#78350f" />
        </radialGradient>

        <linearGradient id="pgBronze" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="35%" stopColor="#fbbf24" />
          <stop offset="70%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>

        <linearGradient id="pgFlywheelRim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={isDark ? '#a78bfa' : '#8b5cf6'} />
          <stop offset="55%" stopColor={isDark ? '#6d28d9' : '#6d28d9'} />
          <stop offset="100%" stopColor={isDark ? '#3b0764' : '#4c1d95'} />
        </linearGradient>

        <filter id="pgDropShadow" x="-15%" y="-15%" width="130%" height="135%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="4"
            floodColor="#020617"
            floodOpacity={isDark ? '0.45' : '0.16'}
          />
        </filter>
      </defs>

      {/* Blueprint Background */}
      <rect width="780" height="450" fill={palette.bg} />
      <rect width="780" height="450" fill="url(#pgCadGrid)" opacity="0.32" />

      {/* Ground Datum Slab */}
      <rect
        x="24"
        y="404"
        width="732"
        height="26"
        rx="4"
        fill={palette.floorFill}
        stroke={palette.floorStroke}
        strokeWidth="1.2"
      />
      <line x1="24" y1="404" x2="756" y2="404" stroke={palette.steelStroke} strokeWidth="2" />

      {mode === 'pendulum' && (
        <PendulumScene
          lengthM={lengthM}
          bobMassKg={bobMassKg}
          maxAngleDeg={maxAngleDeg}
          calc={pendulumCalc}
          isDark={isDark}
          palette={palette}
          pick={pick}
        />
      )}

      {mode === 'governor' && (
        <GovernorScene
          spindleRpm={spindleRpm}
          armLengthM={armLengthM}
          ballMassKg={ballMassKg}
          sleeveMassKg={sleeveMassKg}
          calc={governorCalc}
          spinAngleDeg={spinAngleDeg}
          isDark={isDark}
          palette={palette}
          pick={pick}
        />
      )}

      {mode === 'flywheel' && (
        <FlywheelScene
          flywheelMassKg={flywheelMassKg}
          rimRadiusM={rimRadiusM}
          flywheelRpm={flywheelRpm}
          appliedTorqueNm={appliedTorqueNm}
          calc={flywheelCalc}
          spinAngleDeg={spinAngleDeg}
          isDark={isDark}
          palette={palette}
          pick={pick}
        />
      )}
    </svg>
  );
}

interface PaletteType {
  bg: string;
  grid: string;
  cardFill: string;
  cardStroke: string;
  textPrimary: string;
  textMuted: string;
  floorFill: string;
  floorStroke: string;
  steelStroke: string;
  darkStroke: string;
  accentBlue: string;
  accentBlueGlow: string;
  accentAmber: string;
  accentAmberGlow: string;
  accentEmerald: string;
  accentEmeraldGlow: string;
  accentViolet: string;
  accentVioletGlow: string;
  accentRose: string;
  accentRoseGlow: string;
}

function PendulumScene({
  lengthM,
  bobMassKg,
  maxAngleDeg,
  calc,
  palette,
  pick,
}: {
  lengthM: number;
  bobMassKg: number;
  maxAngleDeg: number;
  calc: PendulumResult;
  isDark: boolean;
  palette: PaletteType;
  pick: (en: string, id: string, ja: string) => string;
}) {
  const pivotX = 270;
  const pivotY = 66;
  // Map lengthM (0.3..3.0) -> 132..224 px
  const rodPx = 132 + ((Math.min(3.0, Math.max(0.3, lengthM)) - 0.3) / 2.7) * 92;
  const bobR = 14 + Math.min(11, (bobMassKg / 20) * 11);

  const maxRad = (maxAngleDeg * Math.PI) / 180;
  const theta = calc.angleRad;

  const bobX = pivotX + rodPx * Math.sin(theta);
  const bobY = pivotY + rodPx * Math.cos(theta);

  // Extreme swing ghost endpoints
  const leftEndX = pivotX - rodPx * Math.sin(maxRad);
  const leftEndY = pivotY + rodPx * Math.cos(maxRad);
  const rightEndX = pivotX + rodPx * Math.sin(maxRad);
  const rightEndY = pivotY + rodPx * Math.cos(maxRad);

  // Unit vectors at bob: radial inward (-sin, -cos) and tangential restoring (-sign*cos, sign*sin)
  const radInX = -Math.sin(theta);
  const radInY = -Math.cos(theta);

  const restoreDir = theta >= 0 ? -1 : 1;
  const tangX = restoreDir * Math.cos(theta);
  const tangY = -restoreDir * Math.sin(theta);

  const eTotal = Math.max(0.01, calc.totalEnergyJ);
  const keFrac = Math.min(1, calc.kineticEnergyJ / eTotal);
  const peFrac = Math.min(1, calc.potentialEnergyJ / eTotal);

  return (
    <g>
      {/* Overhead Bolted Steel Gantry Beam */}
      <g filter="url(#pgDropShadow)">
        <rect
          x={pivotX - 110}
          y="36"
          width="220"
          height="20"
          rx="4"
          fill="url(#pgCastIron)"
          stroke={palette.steelStroke}
          strokeWidth="1.6"
        />
        {[-92, -68, 68, 92].map((dx) => (
          <circle
            key={dx}
            cx={pivotX + dx}
            cy="46"
            r="3.2"
            fill="url(#pgBronze)"
            stroke={palette.darkStroke}
            strokeWidth="1"
          />
        ))}
        {/* Clevis Pivot Bracket */}
        <path
          d={`M ${pivotX - 18} 56 L ${pivotX - 12} ${pivotY + 8} L ${pivotX + 12} ${pivotY + 8} L ${pivotX + 18} 56 Z`}
          fill="url(#pgSteelV)"
          stroke={palette.darkStroke}
          strokeWidth="1.5"
        />
      </g>

      {/* Vertical Equilibrium Plumb Line */}
      <line
        x1={pivotX}
        y1={pivotY}
        x2={pivotX}
        y2={pivotY + rodPx + 24}
        stroke={palette.textMuted}
        strokeWidth="1.3"
        strokeDasharray="5 4"
        opacity="0.55"
      />

      {/* Protractor Arc */}
      <path
        d={`M ${pivotX - 58 * Math.sin(maxRad)} ${pivotY + 58 * Math.cos(maxRad)} A 58 58 0 0 0 ${pivotX + 58 * Math.sin(maxRad)} ${pivotY + 58 * Math.cos(maxRad)}`}
        fill="none"
        stroke={palette.accentViolet}
        strokeWidth="2"
        opacity="0.7"
      />
      {/* Angle Pill in dedicated top-left zone */}
      <rect
        x="42"
        y="84"
        width="96"
        height="22"
        rx="11"
        fill={palette.cardFill}
        stroke={palette.accentViolet}
        strokeWidth="1.3"
      />
      <text
        x="90"
        y="98.5"
        fill={palette.accentViolet}
        fontSize="10.5"
        fontWeight="800"
        textAnchor="middle"
      >
        θ = {calc.angleDeg >= 0 ? '+' : ''}
        {calc.angleDeg.toFixed(1)}°
      </text>

      {/* Ghost Swing Envelope & Circular Trajectory Arc */}
      <line
        x1={pivotX}
        y1={pivotY}
        x2={leftEndX}
        y2={leftEndY}
        stroke={palette.textMuted}
        strokeWidth="1.2"
        strokeDasharray="4 4"
        opacity="0.35"
      />
      <line
        x1={pivotX}
        y1={pivotY}
        x2={rightEndX}
        y2={rightEndY}
        stroke={palette.textMuted}
        strokeWidth="1.2"
        strokeDasharray="4 4"
        opacity="0.35"
      />
      <path
        d={`M ${leftEndX} ${leftEndY} A ${rodPx} ${rodPx} 0 0 0 ${rightEndX} ${rightEndY}`}
        fill="none"
        stroke={palette.accentViolet}
        strokeWidth="1.5"
        strokeDasharray="6 4"
        opacity="0.45"
      />

      {/* Machined Steel Pendulum Rod */}
      <line
        x1={pivotX}
        y1={pivotY}
        x2={bobX}
        y2={bobY}
        stroke={palette.darkStroke}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <line
        x1={pivotX}
        y1={pivotY}
        x2={bobX}
        y2={bobY}
        stroke="url(#pgSteelV)"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      {/* Pivot Pin */}
      <circle
        cx={pivotX}
        cy={pivotY}
        r="6"
        fill="url(#pgBronze)"
        stroke={palette.darkStroke}
        strokeWidth="1.5"
      />

      {/* Custom Force Vectors with Dedicated Non-Overlapping Callout Zones */}
      {/* 1. Rod Tension FT (inward along rod) -> Pill at (90, 152) */}
      <ForceVector
        x1={bobX + radInX * (bobR + 2)}
        y1={bobY + radInY * (bobR + 2)}
        x2={bobX + radInX * (bobR + 48)}
        y2={bobY + radInY * (bobR + 48)}
        color={palette.accentEmerald}
        glowColor={palette.accentEmeraldGlow}
        label={`FT = ${calc.tensionForceN.toFixed(1)} N`}
        labelX={90}
        labelY={152}
        cardFill={palette.cardFill}
      />

      {/* 2. Tangential Restoring Force mg sin(theta) -> Pill at (90, 224) */}
      {Math.abs(calc.angleDeg) > 1.5 && (
        <ForceVector
          x1={bobX + tangX * (bobR + 2)}
          y1={bobY + tangY * (bobR + 2)}
          x2={bobX + tangX * (bobR + 42)}
          y2={bobY + tangY * (bobR + 42)}
          color={palette.accentRose}
          glowColor={palette.accentRoseGlow}
          label={`F_t = ${calc.restoringForceN.toFixed(1)} N`}
          labelX={90}
          labelY={224}
          cardFill={palette.cardFill}
        />
      )}

      {/* 3. Gravity Weight mg (straight down) -> Pill at (270, 376) */}
      <ForceVector
        x1={bobX}
        y1={bobY + bobR + 2}
        x2={bobX}
        y2={bobY + bobR + 44}
        color={palette.accentAmber}
        glowColor={palette.accentAmberGlow}
        label={`mg = ${calc.weightN.toFixed(1)} N`}
        labelX={270}
        labelY={376}
        cardFill={palette.cardFill}
      />

      {/* 3D Brass Pendulum Bob */}
      <g filter="url(#pgDropShadow)">
        <circle
          cx={bobX}
          cy={bobY}
          r={bobR}
          fill="url(#pgBrassSphere)"
          stroke={palette.darkStroke}
          strokeWidth="1.8"
        />
      </g>

      {/* Right Top: CAD Telemetry HUD Card */}
      <g transform="translate(514, 24)" filter="url(#pgDropShadow)">
        <rect
          x="0"
          y="0"
          width="242"
          height="164"
          rx="16"
          fill={palette.cardFill}
          stroke={palette.cardStroke}
          strokeWidth="1.3"
        />
        <text x="16" y="26" fill={palette.textPrimary} fontSize="12" fontWeight="800">
          {pick('GRAVITY PENDULUM', 'BANDUL GRAVITASI', '重力振り子')}
        </text>
        <line x1="16" y1="36" x2="226" y2="36" stroke={palette.cardStroke} strokeWidth="1" />

        <text x="16" y="58" fill={palette.accentViolet} fontSize="11.5" fontWeight="700">
          L = {lengthM.toFixed(2)} m · m = {bobMassKg.toFixed(1)} kg
        </text>
        <text x="16" y="79" fill={palette.accentBlue} fontSize="11.5" fontWeight="700">
          {pick('Period T', 'Periode T', '周期 T')} = {calc.periodS.toFixed(2)} s
        </text>
        <text x="16" y="100" fill={palette.accentEmerald} fontSize="11.5" fontWeight="700">
          {pick('Tension FT', 'Tegangan FT', '張力 FT')} = {calc.tensionForceN.toFixed(1)} N
        </text>
        <text x="16" y="121" fill={palette.textMuted} fontSize="11" fontWeight="600">
          {pick('Bob Speed v', 'Laju Beban v', '速度 v')} = {calc.tangentialSpeedMS.toFixed(2)} m/s
        </text>
        <text x="16" y="142" fill={palette.textMuted} fontSize="11" fontWeight="600">
          ω_n = {calc.naturalFreqRadS.toFixed(2)} rad/s
        </text>
      </g>

      {/* Right Bottom: Live KE vs PE Energy Exchange Panel */}
      <g transform="translate(514, 206)" filter="url(#pgDropShadow)">
        <rect
          x="0"
          y="0"
          width="242"
          height="174"
          rx="16"
          fill={palette.cardFill}
          stroke={palette.cardStroke}
          strokeWidth="1.3"
        />
        <text x="16" y="25" fill={palette.textPrimary} fontSize="11.5" fontWeight="800">
          {pick('ENERGY CONSERVATION (J)', 'KEKEKALAN ENERGI (J)', '力学的エネルギー保存 (J)')}
        </text>
        <line x1="16" y1="35" x2="226" y2="35" stroke={palette.cardStroke} strokeWidth="1" />

        {/* Kinetic Energy Bar */}
        <text x="16" y="58" fill={palette.accentBlue} fontSize="10.5" fontWeight="700">
          KE = {calc.kineticEnergyJ.toFixed(1)} J
        </text>
        <rect x="16" y="65" width="210" height="12" rx="6" fill={palette.floorFill} />
        <rect
          x="16"
          y="65"
          width={Math.max(4, 210 * keFrac)}
          height="12"
          rx="6"
          fill={palette.accentBlue}
        />

        {/* Potential Energy Bar */}
        <text x="16" y="101" fill={palette.accentAmber} fontSize="10.5" fontWeight="700">
          PE = {calc.potentialEnergyJ.toFixed(1)} J
        </text>
        <rect x="16" y="108" width="210" height="12" rx="6" fill={palette.floorFill} />
        <rect
          x="16"
          y="108"
          width={Math.max(4, 210 * peFrac)}
          height="12"
          rx="6"
          fill={palette.accentAmber}
        />

        {/* Total Mechanical Energy */}
        <text x="16" y="148" fill={palette.accentEmerald} fontSize="11" fontWeight="800">
          E_total = {calc.totalEnergyJ.toFixed(1)} J
        </text>
      </g>
    </g>
  );
}

function GovernorScene({
  spindleRpm,
  sleeveMassKg,
  calc,
  spinAngleDeg,
  isDark,
  palette,
  pick,
}: {
  spindleRpm: number;
  armLengthM: number;
  ballMassKg: number;
  sleeveMassKg: number;
  calc: GovernorResult;
  spinAngleDeg: number;
  isDark: boolean;
  palette: PaletteType;
  pick: (en: string, id: string, ja: string) => string;
}) {
  const cx = 248;
  const topPivotY = 82;
  const armPx = 128;

  const orbitRx = armPx * Math.sin(calc.coneAngleRad);
  const ballDropPx = armPx * Math.cos(calc.coneAngleRad);
  const orbitCy = topPivotY + ballDropPx;
  const orbitRy = Math.max(10, orbitRx * 0.22);

  // Two flyballs revolving 180 deg apart on the isometric horizontal ellipse
  const spinRad = (spinAngleDeg * Math.PI) / 180;
  const b1X = cx + orbitRx * Math.cos(spinRad);
  const b1Y = orbitCy + orbitRy * Math.sin(spinRad);
  const b2X = cx - orbitRx * Math.cos(spinRad);
  const b2Y = orbitCy - orbitRy * Math.sin(spinRad);

  // Sliding throttle sleeve Y position
  const sleeveY = Math.min(342, topPivotY + ballDropPx * 1.65);

  // Outward centrifugal vector drawn from right-side orbit envelope so it stays crystal-clear
  const rightBallEnvX = cx + orbitRx;

  // Throttle butterfly valve angle (0% -> open vertical 15 deg, 100% -> closed horizontal 85 deg)
  const valveDeg = 15 + (calc.throttleClosurePct / 100) * 70;

  return (
    <g>
      {/* Upper & Lower Spindle Bearings + Vertical Steel Spindle */}
      <g filter="url(#pgDropShadow)">
        <rect
          x={cx - 46}
          y="386"
          width="92"
          height="18"
          rx="4"
          fill="url(#pgCastIron)"
          stroke={palette.steelStroke}
          strokeWidth="1.6"
        />
        <rect
          x={cx - 22}
          y="50"
          width="44"
          height="22"
          rx="4"
          fill="url(#pgCastIron)"
          stroke={palette.steelStroke}
          strokeWidth="1.6"
        />
      </g>
      <rect
        x={cx - 6}
        y="66"
        width="12"
        height="322"
        fill="url(#pgSteelH)"
        stroke={palette.darkStroke}
        strokeWidth="1.5"
      />

      {/* Cone Height h Dimension Bracket on Left */}
      <g>
        <line
          x1="108"
          y1={topPivotY}
          x2="108"
          y2={orbitCy}
          stroke={palette.accentViolet}
          strokeWidth="1.8"
        />
        <line x1="100" y1={topPivotY} x2="116" y2={topPivotY} stroke={palette.accentViolet} strokeWidth="1.4" />
        <line x1="100" y1={orbitCy} x2="116" y2={orbitCy} stroke={palette.accentViolet} strokeWidth="1.4" />
        <rect
          x="32"
          y={(topPivotY + orbitCy) / 2 - 11}
          width="68"
          height="22"
          rx="11"
          fill={palette.cardFill}
          stroke={palette.accentViolet}
          strokeWidth="1.2"
        />
        <text
          x="66"
          y={(topPivotY + orbitCy) / 2 + 3.5}
          fill={palette.accentViolet}
          fontSize="10"
          fontWeight="800"
          textAnchor="middle"
        >
          h = {calc.effectiveHeightM.toFixed(2)}m
        </text>
      </g>

      {/* Isometric Horizontal Orbit Ellipse */}
      <ellipse
        cx={cx}
        cy={orbitCy}
        rx={orbitRx}
        ry={orbitRy}
        fill="none"
        stroke={palette.accentBlue}
        strokeWidth="1.6"
        strokeDasharray="5 4"
        opacity="0.55"
      />

      {/* Pantograph Upper Arms & Lower Sleeve Links */}
      <g>
        {/* Lower links to sliding sleeve */}
        <line
          x1={b1X}
          y1={b1Y}
          x2={cx - 12}
          y2={sleeveY}
          stroke={palette.steelStroke}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <line
          x1={b2X}
          y1={b2Y}
          x2={cx + 12}
          y2={sleeveY}
          stroke={palette.steelStroke}
          strokeWidth="4"
          strokeLinecap="round"
        />
        {/* Upper arms from spindle pivot yoke */}
        <line
          x1={cx}
          y1={topPivotY}
          x2={b1X}
          y2={b1Y}
          stroke="url(#pgSteelV)"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <line
          x1={cx}
          y1={topPivotY}
          x2={b2X}
          y2={b2Y}
          stroke="url(#pgSteelV)"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <circle
          cx={cx}
          cy={topPivotY}
          r="8"
          fill="url(#pgBronze)"
          stroke={palette.darkStroke}
          strokeWidth="1.5"
        />
      </g>

      {/* Sliding Central Sleeve / Dead-Weight Collar */}
      <g filter="url(#pgDropShadow)">
        <rect
          x={cx - 22}
          y={sleeveY - 14}
          width="44"
          height="28"
          rx="5"
          fill="url(#pgBronze)"
          stroke={palette.darkStroke}
          strokeWidth="1.8"
        />
        {sleeveMassKg > 0 && (
          <rect
            x={cx - 28}
            y={sleeveY - 6}
            width="56"
            height="12"
            rx="3"
            fill="url(#pgCastIron)"
            stroke={palette.steelStroke}
            strokeWidth="1.2"
          />
        )}
      </g>

      {/* Bell-Crank Linkage to Cutaway Steam/Process Throttle Valve */}
      <g>
        {/* Horizontal fork rod from sleeve to bell-crank pivot (390, 290) */}
        <polyline
          points={`${cx + 22},${sleeveY} 388,${sleeveY} 436,298`}
          fill="none"
          stroke={palette.accentEmerald}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="388" cy={sleeveY} r="4.5" fill={palette.accentEmerald} />

        {/* Cutaway Steam Pipe & Butterfly Throttle Valve at (436, 298) */}
        <rect
          x="414"
          y="256"
          width="44"
          height="84"
          rx="6"
          fill={isDark ? '#0f172a' : '#f1f5f9'}
          stroke={palette.steelStroke}
          strokeWidth="2"
        />
        <line
          x1="436"
          y1="298"
          x2={436 + 17 * Math.cos((valveDeg * Math.PI) / 180)}
          y2={298 + 17 * Math.sin((valveDeg * Math.PI) / 180)}
          stroke={palette.accentRose}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <line
          x1="436"
          y1="298"
          x2={436 - 17 * Math.cos((valveDeg * Math.PI) / 180)}
          y2={298 - 17 * Math.sin((valveDeg * Math.PI) / 180)}
          stroke={palette.accentRose}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="436" cy="298" r="4" fill="url(#pgBronze)" />

        {/* Dedicated Valve Closure Badge below pipe */}
        <rect
          x="378"
          y="350"
          width="116"
          height="22"
          rx="11"
          fill={palette.cardFill}
          stroke={palette.accentEmerald}
          strokeWidth="1.2"
        />
        <text
          x="436"
          y="364.5"
          fill={palette.accentEmerald}
          fontSize="10"
          fontWeight="800"
          textAnchor="middle"
        >
          {pick('Throttle', 'Katup', '弁閉度')}: {calc.throttleClosurePct.toFixed(0)}%
        </text>
      </g>

      {/* Revolving 3D-Shaded Brass Flyballs */}
      <g filter="url(#pgDropShadow)">
        <circle
          cx={b1X}
          cy={b1Y}
          r="15"
          fill="url(#pgBrassSphere)"
          stroke={palette.darkStroke}
          strokeWidth="1.6"
        />
        <circle
          cx={b2X}
          cy={b2Y}
          r="15"
          fill="url(#pgBrassSphere)"
          stroke={palette.darkStroke}
          strokeWidth="1.6"
        />
      </g>

      {/* Outward Centrifugal Force Vector Fc (anchored cleanly to top-right dedicated pill) */}
      <ForceVector
        x1={rightBallEnvX + 6}
        y1={orbitCy}
        x2={rightBallEnvX + 52}
        y2={orbitCy}
        color={palette.accentAmber}
        glowColor={palette.accentAmberGlow}
        label={`Fc = ${calc.centrifugalForceN.toFixed(1)} N`}
        labelX={418}
        labelY={126}
        cardFill={palette.cardFill}
      />

      {/* Spindle Rotation Torque / Speed Arc at Top */}
      <CurvedTorqueArrow
        cx={cx}
        cy={62}
        rx={34}
        ry={11}
        startDeg={195}
        endDeg={345}
        color={palette.accentBlue}
        label={`${spindleRpm} RPM`}
        labelX={cx - 110}
        labelY={56}
        cardFill={palette.cardFill}
      />

      {/* Right CAD Telemetry HUD Card */}
      <g transform="translate(514, 24)" filter="url(#pgDropShadow)">
        <rect
          x="0"
          y="0"
          width="242"
          height="196"
          rx="16"
          fill={palette.cardFill}
          stroke={palette.cardStroke}
          strokeWidth="1.3"
        />
        <text x="16" y="26" fill={palette.textPrimary} fontSize="12" fontWeight="800">
          {pick('CENTRIFUGAL GOVERNOR', 'GOVERNOR SENTRIFUGAL', '遠心調速機')}
        </text>
        <line x1="16" y1="36" x2="226" y2="36" stroke={palette.cardStroke} strokeWidth="1" />

        <text x="16" y="58" fill={palette.accentBlue} fontSize="11.5" fontWeight="700">
          ω = {calc.omegaRadS.toFixed(2)} rad/s ({spindleRpm} RPM)
        </text>
        <text x="16" y="79" fill={palette.accentViolet} fontSize="11.5" fontWeight="700">
          {pick('Cone Angle α', 'Sudut α', '開き角 α')} = {calc.coneAngleDeg.toFixed(1)}°
        </text>
        <text x="16" y="100" fill={palette.accentAmber} fontSize="11.5" fontWeight="700">
          Fc = {calc.centrifugalForceN.toFixed(1)} N · r = {(calc.orbitRadiusM * 1000).toFixed(0)} mm
        </text>
        <text x="16" y="121" fill={palette.accentEmerald} fontSize="11.5" fontWeight="700">
          {pick('Sleeve Lift', 'Angkat Selongsong', 'スリーブ揚程')} = {calc.sleeveLiftMm.toFixed(0)} mm
        </text>

        {/* Status Pill */}
        <rect
          x="16"
          y="144"
          width="210"
          height="30"
          rx="15"
          fill={
            calc.isLiftedOffStop
              ? isDark
                ? 'rgba(16,185,129,0.2)'
                : '#d1fae5'
              : isDark
              ? 'rgba(251,191,36,0.2)'
              : '#fef3c7'
          }
          stroke={calc.isLiftedOffStop ? palette.accentEmerald : palette.accentAmber}
          strokeWidth="1.2"
        />
        <text
          x="121"
          y="163"
          fill={calc.isLiftedOffStop ? palette.accentEmerald : palette.accentAmber}
          fontSize="10"
          fontWeight="800"
          textAnchor="middle"
        >
          {calc.isLiftedOffStop
            ? pick('ACTIVE SPEED REGULATION', 'REGULASI KECEPATAN AKTIF', '調速制御中')
            : pick('BELOW LIFT-OFF RPM STOP', 'DI BAWAH RPM ANGKAT', '最低回転数以下')}
        </text>
      </g>
    </g>
  );
}

function FlywheelScene({
  flywheelMassKg,
  rimRadiusM,
  flywheelRpm,
  appliedTorqueNm,
  calc,
  spinAngleDeg,
  palette,
  pick,
}: {
  flywheelMassKg: number;
  rimRadiusM: number;
  flywheelRpm: number;
  appliedTorqueNm: number;
  calc: FlywheelResult;
  spinAngleDeg: number;
  isDark: boolean;
  palette: PaletteType;
  pick: (en: string, id: string, ja: string) => string;
}) {
  const cx = 246;
  const cy = 202;
  // Map rimRadiusM (0.20..1.00) -> 68..126 px
  const rimR = 68 + ((Math.min(1.0, Math.max(0.2, rimRadiusM)) - 0.2) / 0.8) * 58;
  const rimStrokeW = 14 + Math.min(10, (flywheelMassKg / 500) * 10);

  const spinRad = (spinAngleDeg * Math.PI) / 180;
  const markerX = cx + rimR * Math.cos(spinRad);
  const markerY = cy + rimR * Math.sin(spinRad);
  const tangX = -Math.sin(spinRad);
  const tangY = Math.cos(spinRad);

  // Energy gauge fraction (normalized against 250 kJ reference scale)
  const ekGaugeFrac = Math.min(1, calc.kineticEnergyKJ / 250);

  return (
    <g>
      {/* Heavy Twin-Leg Cast-Iron Pedestal Cradle */}
      <g filter="url(#pgDropShadow)">
        <path
          d={`M ${cx - 88} 404 L ${cx - 26} ${cy - 10} L ${cx + 26} ${cy - 10} L ${cx + 88} 404 Z`}
          fill="url(#pgCastIron)"
          stroke={palette.steelStroke}
          strokeWidth="1.8"
        />
        <path
          d={`M ${cx - 52} 386 L ${cx - 14} ${cy + 36} L ${cx + 14} ${cy + 36} L ${cx + 52} 386 Z`}
          fill={palette.bg}
          stroke={palette.steelStroke}
          strokeWidth="1.3"
        />
        <rect
          x={cx - 104}
          y="392"
          width="208"
          height="12"
          rx="3"
          fill="url(#pgSteelV)"
          stroke={palette.steelStroke}
          strokeWidth="1.5"
        />
      </g>

      {/* Heavy 6-Spoke Cast-Iron Flywheel */}
      <g filter="url(#pgDropShadow)">
        {/* Thick High-Inertia Outer Rim */}
        <circle
          cx={cx}
          cy={cy}
          r={rimR}
          fill="none"
          stroke="url(#pgFlywheelRim)"
          strokeWidth={rimStrokeW}
        />
        <circle
          cx={cx}
          cy={cy}
          r={rimR + rimStrokeW / 2}
          fill="none"
          stroke={palette.darkStroke}
          strokeWidth="1.6"
        />
        <circle
          cx={cx}
          cy={cy}
          r={rimR - rimStrokeW / 2}
          fill="none"
          stroke={palette.steelStroke}
          strokeWidth="1.4"
        />

        {/* 6 Machined Spokes */}
        {[0, 60, 120, 180, 240, 300].map((offset) => {
          const rad = ((spinAngleDeg + offset) * Math.PI) / 180;
          const x1 = cx + 20 * Math.cos(rad);
          const y1 = cy + 20 * Math.sin(rad);
          const x2 = cx + (rimR - rimStrokeW / 2) * Math.cos(rad);
          const y2 = cy + (rimR - rimStrokeW / 2) * Math.sin(rad);
          return (
            <g key={offset}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={palette.darkStroke}
                strokeWidth="10"
                strokeLinecap="round"
              />
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="url(#pgSteelV)"
                strokeWidth="6.5"
                strokeLinecap="round"
              />
            </g>
          );
        })}

        {/* Keyed Steel Hub & Bronze Bushing */}
        <circle
          cx={cx}
          cy={cy}
          r="22"
          fill="url(#pgCastIron)"
          stroke={palette.steelStroke}
          strokeWidth="2"
        />
        <circle
          cx={cx}
          cy={cy}
          r="10"
          fill="url(#pgBronze)"
          stroke={palette.darkStroke}
          strokeWidth="1.5"
        />
      </g>

      {/* Rim Radius R Dimension Callout (Bottom-Left dedicated zone) */}
      <g>
        <line
          x1={cx}
          y1={cy}
          x2={cx - rimR * 0.707}
          y2={cy + rimR * 0.707}
          stroke={palette.accentViolet}
          strokeWidth="1.6"
          strokeDasharray="4 3"
        />
        <rect
          x="36"
          y="336"
          width="84"
          height="22"
          rx="11"
          fill={palette.cardFill}
          stroke={palette.accentViolet}
          strokeWidth="1.2"
        />
        <text
          x="78"
          y="350.5"
          fill={palette.accentViolet}
          fontSize="10"
          fontWeight="800"
          textAnchor="middle"
        >
          R = {rimRadiusM.toFixed(2)} m
        </text>
      </g>

      {/* Rotating Rim Index Boss & Tangential Velocity Vector (Top-Left dedicated pill) */}
      <circle
        cx={markerX}
        cy={markerY}
        r="5.5"
        fill="#fef08a"
        stroke={palette.darkStroke}
        strokeWidth="1.5"
      />
      <ForceVector
        x1={markerX + tangX * 7}
        y1={markerY + tangY * 7}
        x2={markerX + tangX * 48}
        y2={markerY + tangY * 48}
        color={palette.accentBlue}
        glowColor={palette.accentBlueGlow}
        label={`v = ${calc.rimSpeedMS.toFixed(1)} m/s`}
        labelX={92}
        labelY={64}
        cardFill={palette.cardFill}
      />

      {/* Applied Driving Torque Curved Vector (Top-Right of wheel dedicated pill) */}
      <CurvedTorqueArrow
        cx={cx}
        cy={cy}
        rx={38}
        startDeg={220}
        endDeg={325}
        color={palette.accentAmber}
        label={`τ = ${appliedTorqueNm} N·m`}
        labelX={406}
        labelY={72}
        cardFill={palette.cardFill}
      />

      {/* Right Top: Flywheel Kinematics HUD Card */}
      <g transform="translate(514, 24)" filter="url(#pgDropShadow)">
        <rect
          x="0"
          y="0"
          width="242"
          height="168"
          rx="16"
          fill={palette.cardFill}
          stroke={palette.cardStroke}
          strokeWidth="1.3"
        />
        <text x="16" y="26" fill={palette.textPrimary} fontSize="12" fontWeight="800">
          {pick('CAST-IRON FLYWHEEL', 'RODA GILA (FLYWHEEL)', '鋳鉄フライホイール')}
        </text>
        <line x1="16" y1="36" x2="226" y2="36" stroke={palette.cardStroke} strokeWidth="1" />

        <text x="16" y="58" fill={palette.accentViolet} fontSize="11.5" fontWeight="700">
          I = {calc.momentOfInertiaKgM2.toFixed(1)} kg·m²
        </text>
        <text x="16" y="79" fill={palette.accentBlue} fontSize="11.5" fontWeight="700">
          ω = {calc.omegaRadS.toFixed(1)} rad/s ({flywheelRpm} RPM)
        </text>
        <text x="16" y="100" fill={palette.accentAmber} fontSize="11.5" fontWeight="700">
          α = {calc.angularAccelRadS2.toFixed(2)} rad/s²
        </text>
        <text x="16" y="122" fill={palette.textMuted} fontSize="11" fontWeight="600">
          {pick('Rim Speed v', 'Laju Pelek v', '周速 v')} = {calc.rimSpeedMS.toFixed(1)} m/s
        </text>
        <text x="16" y="143" fill={palette.textMuted} fontSize="11" fontWeight="600">
          {pick('Spin-up Time', 'Waktu Akselerasi', '到達時間')} = {calc.spinUpTimeS.toFixed(1)} s
        </text>
      </g>

      {/* Right Bottom: Stored Rotational Kinetic Energy Gauge */}
      <g transform="translate(514, 210)" filter="url(#pgDropShadow)">
        <rect
          x="0"
          y="0"
          width="242"
          height="170"
          rx="16"
          fill={palette.cardFill}
          stroke={palette.cardStroke}
          strokeWidth="1.3"
        />
        <text x="16" y="26" fill={palette.textPrimary} fontSize="11.5" fontWeight="800">
          {pick('STORED KINETIC ENERGY', 'ENERGI KINETIK TERSIMPAN', '蓄積回転エネルギー')}
        </text>
        <line x1="16" y1="36" x2="226" y2="36" stroke={palette.cardStroke} strokeWidth="1" />

        <text x="16" y="74" fill={palette.accentEmerald} fontSize="24" fontWeight="800">
          {calc.kineticEnergyKJ.toFixed(1)} kJ
        </text>
        <text x="16" y="95" fill={palette.textMuted} fontSize="10.5" fontWeight="600">
          ({Math.round(calc.kineticEnergyJ).toLocaleString()} J = ½ · I · ω²)
        </text>

        <rect x="16" y="114" width="210" height="14" rx="7" fill={palette.floorFill} />
        <rect
          x="16"
          y="114"
          width={Math.max(6, 210 * ekGaugeFrac)}
          height="14"
          rx="7"
          fill={palette.accentEmerald}
        />
        <text x="16" y="148" fill={palette.textMuted} fontSize="10" fontWeight="600">
          {pick('Mass M', 'Massa M', '質量 M')}: {flywheelMassKg} kg · R: {rimRadiusM.toFixed(2)} m
        </text>
      </g>
    </g>
  );
}
