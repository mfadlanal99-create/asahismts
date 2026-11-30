import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import type { WheelScrewCalculation, WheelScrewMode } from './wheelScrewPhysics';

interface WheelScrewSvgProps {
  mode: WheelScrewMode;
  handleRadiusMm: number;
  secondaryMm: number;
  loadMassKg: number;
  efficiencyPct: number;
  angleDeg: number;
  liftProgress: number; // 0..1 cyclic lift animation
  calc: WheelScrewCalculation;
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

/** Custom precision geometric SVG force vector (no <marker> arrowheads). */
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

  const headLen = 14;
  const headHalfW = 6.2;
  const notchBack = 3.5;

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

  const pillW = Math.max(82, label.length * 6.8 + 18);
  const pillH = 22;

  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={shaftEndX}
        y2={shaftEndY}
        stroke={glowColor}
        strokeWidth="7"
        strokeLinecap="round"
        opacity="0.28"
      />
      <line
        x1={x1}
        y1={y1}
        x2={shaftEndX}
        y2={shaftEndY}
        stroke={color}
        strokeWidth="3.2"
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
        opacity="0.75"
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
          strokeWidth="1.4"
        />
        <text
          x={pillW / 2}
          y={pillH / 2 + 3.5}
          fill={color}
          fontSize="10.5"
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

/** Custom curved rotational torque vector with sculpted polygon tip (supports circular & elliptical arcs). */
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

  const pillW = Math.max(78, label.length * 6.5 + 16);
  const pillH = 20;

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
          rx="10"
          fill={cardFill}
          stroke={color}
          strokeWidth="1.2"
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

export function WheelScrewSvg({
  mode,
  handleRadiusMm,
  secondaryMm,
  loadMassKg,
  efficiencyPct,
  angleDeg,
  liftProgress,
  calc,
}: WheelScrewSvgProps) {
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
    accentRose: isDark ? '#fb7185' : '#e11d48',
  };

  const angleRad = (angleDeg * Math.PI) / 180;

  return (
    <svg
      viewBox="0 0 760 440"
      className="h-auto w-full select-none rounded-[20px]"
      style={{ background: palette.bg }}
      role="img"
      aria-label={
        mode === 'wheel-axle'
          ? pick(
              'CAD Schematic of Wheel and Axle Winch',
              'Skema CAD Derek Roda dan Poros',
              '輪軸ウインチ CAD 図面'
            )
          : pick(
              'CAD Schematic of Power Screw Jack',
              'Skema CAD Dongkrak Ulir Daya',
              '送りねじジャッキ CAD 図面'
            )
      }
    >
      <defs>
        <pattern id="wasCadGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path
            d="M 24 0 L 0 0 0 24"
            fill="none"
            stroke={palette.grid}
            strokeWidth="0.75"
          />
        </pattern>

        <pattern
          id="wasHazardStripes"
          width="14"
          height="14"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="7" height="14" fill="#eab308" />
          <rect x="7" width="7" height="14" fill="#1e293b" />
        </pattern>

        <linearGradient id="wasSteelV" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDark ? '#cbd5e1' : '#f1f5f9'} />
          <stop offset="45%" stopColor={isDark ? '#64748b' : '#cbd5e1'} />
          <stop offset="100%" stopColor={isDark ? '#334155' : '#94a3b8'} />
        </linearGradient>

        <linearGradient id="wasSteelH" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={isDark ? '#334155' : '#94a3b8'} />
          <stop offset="32%" stopColor={isDark ? '#cbd5e1' : '#f8fafc'} />
          <stop offset="68%" stopColor={isDark ? '#64748b' : '#cbd5e1'} />
          <stop offset="100%" stopColor={isDark ? '#1e293b' : '#64748b'} />
        </linearGradient>

        <linearGradient id="wasCastIron" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDark ? '#475569' : '#94a3b8'} />
          <stop offset="50%" stopColor={isDark ? '#334155' : '#64748b'} />
          <stop offset="100%" stopColor={isDark ? '#1e293b' : '#475569'} />
        </linearGradient>

        <linearGradient id="wasWheelRim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={isDark ? '#38bdf8' : '#0ea5e9'} />
          <stop offset="55%" stopColor={isDark ? '#0284c7' : '#0369a1'} />
          <stop offset="100%" stopColor={isDark ? '#0c4a6e' : '#075985'} />
        </linearGradient>

        <linearGradient id="wasBronze" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="35%" stopColor="#fbbf24" />
          <stop offset="70%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>

        <linearGradient id="wasBronzeV" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#78350f" />
          <stop offset="35%" stopColor="#fbbf24" />
          <stop offset="70%" stopColor="#d97706" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>

        <linearGradient id="wasCrateGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDark ? '#334155' : '#e2e8f0'} />
          <stop offset="100%" stopColor={isDark ? '#1e293b' : '#cbd5e1'} />
        </linearGradient>

        <filter id="wasDropShadow" x="-15%" y="-15%" width="130%" height="135%">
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
      <rect width="760" height="440" fill={palette.bg} />
      <rect width="760" height="440" fill="url(#wasCadGrid)" opacity="0.32" />

      {/* Ground Floor Slab */}
      <rect
        x="24"
        y="394"
        width="712"
        height="28"
        rx="4"
        fill={palette.floorFill}
        stroke={palette.floorStroke}
        strokeWidth="1.2"
      />
      <line x1="24" y1="394" x2="736" y2="394" stroke={palette.steelStroke} strokeWidth="2" />

      {mode === 'wheel-axle' ? (
        <WheelAxleScene
          handleRadiusMm={handleRadiusMm}
          secondaryMm={secondaryMm}
          loadMassKg={loadMassKg}
          efficiencyPct={efficiencyPct}
          angleDeg={angleDeg}
          angleRad={angleRad}
          liftProgress={liftProgress}
          calc={calc}
          isDark={isDark}
          palette={palette}
          pick={pick}
        />
      ) : (
        <ScrewJackScene
          handleRadiusMm={handleRadiusMm}
          secondaryMm={secondaryMm}
          loadMassKg={loadMassKg}
          efficiencyPct={efficiencyPct}
          angleDeg={angleDeg}
          angleRad={angleRad}
          liftProgress={liftProgress}
          calc={calc}
          isDark={isDark}
          palette={palette}
          pick={pick}
        />
      )}
    </svg>
  );
}

interface SceneProps {
  handleRadiusMm: number;
  secondaryMm: number;
  loadMassKg: number;
  efficiencyPct: number;
  angleDeg: number;
  angleRad: number;
  liftProgress: number;
  calc: WheelScrewCalculation;
  isDark: boolean;
  palette: {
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
    accentRose: string;
  };
  pick: (en: string, id: string, ja: string) => string;
}

function WheelAxleScene({
  handleRadiusMm,
  secondaryMm,
  loadMassKg,
  efficiencyPct,
  angleDeg,
  angleRad,
  liftProgress,
  calc,
  isDark,
  palette,
  pick,
}: SceneProps) {
  // Side-view / offset shaft assembly:
  // Handwheel on LEFT (cx = 156, cy = 176), horizontal drive shaft through two wide-set
  // pillow-block stanchions (276 and 446) with grooved Winch Barrel centered at x = 361!
  const wheelCx = 156;
  const shaftY = 176;
  // Map handleRadiusMm (100..500) -> 54..96 px
  const wheelR = 54 + ((Math.min(500, Math.max(100, handleRadiusMm)) - 100) / 400) * 42;
  // Map axle radius (15..150) -> 16..40 px
  const axleR = 16 + ((Math.min(150, Math.max(15, secondaryMm)) - 15) / 135) * 24;

  const knobX = wheelCx + (wheelR - 5) * Math.cos(angleRad);
  const knobY = shaftY + (wheelR - 5) * Math.sin(angleRad);
  const tangentX = -Math.sin(angleRad);
  const tangentY = Math.cos(angleRad);

  const outX = Math.cos(angleRad);
  const outY = Math.sin(angleRad);
  const feTipX = knobX + tangentX * 48;
  const feTipY = knobY + tangentY * 48;
  // Keep Fe callout pill cleanly in open space around the wheel (never touching T below wheel)
  const rawFePillX = feTipX + outX * 36 + tangentX * 14;
  const rawFePillY = feTipY + outY * 26 + tangentY * 12;
  const fePillX = Math.max(68, Math.min(248, rawFePillX));
  const fePillY = Math.max(30, Math.min(shaftY + wheelR - 10, rawFePillY));

  // Bearing stanchions with wide 126px clear span between inner faces (298..424)
  const bearing1X = 276;
  const bearing2X = 446;

  // Winch barrel & centered rope drop (x = 361 -> 27px clear of both stanchions!)
  const barrelLeftX = 318;
  const barrelW = 86;
  const ropeX = 361;
  const crateW = 72;
  const crateH = 52;
  // Crate travels smoothly in open space above floor (y = 224..262, bottom <= 314)
  const loadTopY = 262 - liftProgress * 38;
  const liftMm = Math.round(liftProgress * 1000);

  // Radial R_wheel callout at 145 deg (top-left)
  const dimRRad = (145 * Math.PI) / 180;
  const dimRX = wheelCx + (wheelR - 6.5) * Math.cos(dimRRad);
  const dimRY = shaftY + (wheelR - 6.5) * Math.sin(dimRRad);

  const wrapCount = 8;

  return (
    <g>
      {/* Left & Right Pillow-Block Bearing Stanchions supporting the Winch Shaft */}
      {[bearing1X, bearing2X].map((bx) => (
        <g key={bx} filter="url(#wasDropShadow)">
          <path
            d={`M ${bx - 20} 394 L ${bx - 11} ${shaftY - 12} L ${bx + 11} ${shaftY - 12} L ${bx + 20} 394 Z`}
            fill="url(#wasCastIron)"
            stroke={palette.steelStroke}
            strokeWidth="1.6"
          />
          <rect
            x={bx - 26}
            y="382"
            width="52"
            height="12"
            rx="3"
            fill="url(#wasSteelV)"
            stroke={palette.steelStroke}
            strokeWidth="1.4"
          />
          <rect
            x={bx - 14}
            y={shaftY - 18}
            width="28"
            height="36"
            rx="5"
            fill="url(#wasSteelV)"
            stroke={palette.darkStroke}
            strokeWidth="1.6"
          />
          <circle
            cx={bx}
            cy={shaftY}
            r="7"
            fill="url(#wasBronze)"
            stroke={palette.darkStroke}
            strokeWidth="1.2"
          />
        </g>
      ))}

      {/* Horizontal Brushed-Steel Drive Shaft */}
      <rect
        x={wheelCx}
        y={shaftY - 9}
        width={bearing2X - wheelCx + 12}
        height="18"
        rx="4"
        fill="url(#wasSteelV)"
        stroke={palette.darkStroke}
        strokeWidth="1.6"
      />

      {/* Grooved Bronze Winch Barrel (centered between bearings) */}
      <g filter="url(#wasDropShadow)">
        <rect
          x={barrelLeftX}
          y={shaftY - axleR}
          width={barrelW}
          height={axleR * 2}
          rx="5"
          fill="url(#wasBronzeV)"
          stroke={palette.darkStroke}
          strokeWidth="1.8"
        />
        <rect
          x={barrelLeftX - 5}
          y={shaftY - axleR - 5}
          width="7"
          height={axleR * 2 + 10}
          rx="2"
          fill="url(#wasSteelV)"
          stroke={palette.darkStroke}
          strokeWidth="1.4"
        />
        <rect
          x={barrelLeftX + barrelW - 2}
          y={shaftY - axleR - 5}
          width="7"
          height={axleR * 2 + 10}
          rx="2"
          fill="url(#wasSteelV)"
          stroke={palette.darkStroke}
          strokeWidth="1.4"
        />
        {Array.from({ length: wrapCount }).map((_, idx) => {
          const wx = barrelLeftX + 9 + idx * 9.5;
          return (
            <line
              key={idx}
              x1={wx}
              y1={shaftY - axleR + 2}
              x2={wx + 4}
              y2={shaftY + axleR - 2}
              stroke="#fef08a"
              strokeWidth="2.4"
              opacity="0.75"
            />
          );
        })}
      </g>

      {/* r_axle Dimension Bracket above Winch Barrel */}
      <g>
        <line
          x1={ropeX}
          y1={shaftY}
          x2={ropeX}
          y2={shaftY - axleR}
          stroke={palette.accentAmber}
          strokeWidth="1.8"
        />
        <rect
          x={ropeX - 36}
          y={shaftY - axleR - 28}
          width="72"
          height="20"
          rx="10"
          fill={palette.cardFill}
          stroke={palette.accentAmber}
          strokeWidth="1.2"
        />
        <text
          x={ropeX}
          y={shaftY - axleR - 14.5}
          fill={palette.accentAmber}
          fontSize="10"
          fontWeight="800"
          textAnchor="middle"
        >
          r = {secondaryMm} mm
        </text>
      </g>

      {/* Large 3D-Shaded Spoked Handwheel (Left) */}
      <g filter="url(#wasDropShadow)">
        <circle
          cx={wheelCx}
          cy={shaftY}
          r={wheelR}
          fill="none"
          stroke="url(#wasWheelRim)"
          strokeWidth="13"
        />
        <circle
          cx={wheelCx}
          cy={shaftY}
          r={wheelR - 6.5}
          fill="none"
          stroke={isDark ? '#7dd3fc' : '#bae6fd'}
          strokeWidth="1.4"
          opacity="0.7"
        />
        <circle
          cx={wheelCx}
          cy={shaftY}
          r={wheelR + 6.5}
          fill="none"
          stroke={palette.darkStroke}
          strokeWidth="1.4"
        />

        {[0, 60, 120, 180, 240, 300].map((offsetDeg) => {
          const rad = ((angleDeg + offsetDeg) * Math.PI) / 180;
          const x1 = wheelCx + 15 * Math.cos(rad);
          const y1 = shaftY + 15 * Math.sin(rad);
          const x2 = wheelCx + (wheelR - 6.5) * Math.cos(rad);
          const y2 = shaftY + (wheelR - 6.5) * Math.sin(rad);
          return (
            <g key={offsetDeg}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={palette.darkStroke}
                strokeWidth="8.5"
                strokeLinecap="round"
              />
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="url(#wasSteelV)"
                strokeWidth="5.5"
                strokeLinecap="round"
              />
            </g>
          );
        })}

        <circle
          cx={wheelCx}
          cy={shaftY}
          r="17"
          fill="url(#wasCastIron)"
          stroke={palette.steelStroke}
          strokeWidth="1.8"
        />
        <circle
          cx={wheelCx}
          cy={shaftY}
          r="8"
          fill="url(#wasBronze)"
          stroke={palette.darkStroke}
          strokeWidth="1.4"
        />
      </g>

      {/* R_wheel Dimension Callout (Bottom-Left) */}
      <g>
        <line
          x1={wheelCx}
          y1={shaftY}
          x2={dimRX}
          y2={dimRY}
          stroke={palette.accentBlue}
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <rect
          x="36"
          y={shaftY + wheelR + 14}
          width="74"
          height="20"
          rx="10"
          fill={palette.cardFill}
          stroke={palette.accentBlue}
          strokeWidth="1.1"
        />
        <text
          x="73"
          y={shaftY + wheelR + 27.5}
          fill={palette.accentBlue}
          fontSize="10"
          fontWeight="800"
          textAnchor="middle"
        >
          R = {handleRadiusMm}
        </text>
      </g>

      {/* Curved Torque Arrow below Handwheel Hub (completely separate from Fe pill!) */}
      <CurvedTorqueArrow
        cx={wheelCx}
        cy={shaftY}
        rx={32}
        startDeg={40}
        endDeg={140}
        color={palette.accentBlue}
        label={`T = ${calc.inputTorqueNm.toFixed(1)} N·m`}
        labelX={wheelCx + 24}
        labelY={shaftY + wheelR + 46}
        cardFill={palette.cardFill}
      />

      {/* Knurled Crank Handle Knob & Custom Effort ForceVector */}
      <circle
        cx={knobX}
        cy={knobY}
        r="8.5"
        fill="url(#wasSteelV)"
        stroke={palette.accentBlue}
        strokeWidth="2.5"
      />
      <circle cx={knobX} cy={knobY} r="3.2" fill={palette.accentBlue} />
      <ForceVector
        x1={knobX + tangentX * 10}
        y1={knobY + tangentY * 10}
        x2={feTipX}
        y2={feTipY}
        color={palette.accentBlue}
        glowColor={palette.accentBlueGlow}
        label={`Fe = ${calc.effortForceN.toFixed(0)} N`}
        labelX={fePillX}
        labelY={fePillY}
        cardFill={palette.cardFill}
      />

      {/* Braided Wire Rope dropping cleanly down the center between the stanchions */}
      <line
        x1={ropeX}
        y1={shaftY + axleR - 2}
        x2={ropeX}
        y2={loadTopY - 12}
        stroke={palette.darkStroke}
        strokeWidth="5.5"
      />
      <line
        x1={ropeX}
        y1={shaftY + axleR - 2}
        x2={ropeX}
        y2={loadTopY - 12}
        stroke={palette.accentAmber}
        strokeWidth="3.5"
      />
      <line
        x1={ropeX}
        y1={shaftY + axleR - 2}
        x2={ropeX}
        y2={loadTopY - 12}
        stroke={isDark ? '#0f172a' : '#ffffff'}
        strokeWidth="1.2"
        strokeDasharray="5 4"
        opacity="0.7"
      />

      {/* Industrial Load Crate (centered cleanly between stanchions!) */}
      <g transform={`translate(${ropeX - crateW / 2}, ${loadTopY})`} filter="url(#wasDropShadow)">
        <path
          d={`M ${crateW / 2 - 8} 0 L ${crateW / 2 - 8} -9 A 8 8 0 0 1 ${crateW / 2 + 8} -9 L ${crateW / 2 + 8} 0`}
          fill="none"
          stroke="url(#wasSteelV)"
          strokeWidth="3.5"
        />
        <circle cx={crateW / 2} cy="-11" r="3" fill={palette.accentRose} />
        <rect
          x="0"
          y="0"
          width={crateW}
          height={crateH}
          rx="6"
          fill="url(#wasCrateGrad)"
          stroke={palette.steelStroke}
          strokeWidth="2"
        />
        <rect
          x="2"
          y={crateH - 10}
          width={crateW - 4}
          height="8"
          rx="2"
          fill="url(#wasHazardStripes)"
        />
        <text
          x={crateW / 2}
          y="21"
          fill={palette.textPrimary}
          fontSize="13"
          fontWeight="800"
          textAnchor="middle"
        >
          {loadMassKg} kg
        </text>
        <text
          x={crateW / 2}
          y="36"
          fill={palette.textMuted}
          fontSize="10"
          fontWeight="700"
          textAnchor="middle"
        >
          {calc.loadForceN.toFixed(0)} N
        </text>
      </g>

      {/* Custom Load ForceVector directly beneath crate (pill centered between stanchions, well above floor!) */}
      <ForceVector
        x1={ropeX}
        y1={loadTopY + crateH + 3}
        x2={ropeX}
        y2={loadTopY + crateH + 36}
        color={palette.accentAmber}
        glowColor={palette.accentAmberGlow}
        label={`FL = ${calc.loadForceN.toFixed(0)} N`}
        labelX={ropeX}
        labelY={loadTopY + crateH + 54}
        cardFill={palette.cardFill}
        leaderFrom="end"
      />

      {/* Precision Vertical Lift Ruler (in open right margin below HUD card) */}
      <g transform="translate(534, 218)">
        <line x1="0" y1="0" x2="0" y2="144" stroke={palette.textMuted} strokeWidth="1.3" />
        {[0, 36, 72, 108, 144].map((yTick) => (
          <line
            key={yTick}
            x1="-5"
            y1={yTick}
            x2="5"
            y2={yTick}
            stroke={palette.textMuted}
            strokeWidth="1.3"
          />
        ))}
        <text x="12" y="76" fill={palette.textMuted} fontSize="10.5" fontWeight="700">
          h = {liftMm} mm
        </text>
      </g>

      {/* CAD Telemetry HUD Card (Top Right) */}
      <g transform="translate(502, 24)" filter="url(#wasDropShadow)">
        <rect
          x="0"
          y="0"
          width="234"
          height="164"
          rx="16"
          fill={palette.cardFill}
          stroke={palette.cardStroke}
          strokeWidth="1.3"
        />
        <text x="16" y="26" fill={palette.textPrimary} fontSize="12.5" fontWeight="800">
          {pick('WHEEL & AXLE WINCH', 'DEREK RODA & POROS', '輪軸ウインチ')}
        </text>
        <line x1="16" y1="36" x2="218" y2="36" stroke={palette.cardStroke} strokeWidth="1" />

        <text x="16" y="58" fill={palette.accentBlue} fontSize="11.5" fontWeight="700">
          R_wheel = {handleRadiusMm} mm
        </text>
        <text x="16" y="78" fill={palette.accentAmber} fontSize="11.5" fontWeight="700">
          r_axle = {secondaryMm} mm
        </text>
        <text x="16" y="99" fill={palette.textMuted} fontSize="11.5" fontWeight="600">
          IMA = {calc.ima.toFixed(2)} : 1
        </text>
        <text x="16" y="119" fill={palette.accentEmerald} fontSize="11.5" fontWeight="700">
          AMA = {calc.ama.toFixed(2)} : 1 (η = {efficiencyPct}%)
        </text>
        <text x="16" y="142" fill={palette.textMuted} fontSize="11" fontWeight="600">
          {pick('Rope/rev', 'Tali/putaran', '巻取/回転')}: {calc.advancePerTurnMm.toFixed(0)} mm
        </text>
      </g>
    </g>
  );
}

function ScrewJackScene({
  handleRadiusMm,
  secondaryMm,
  loadMassKg,
  efficiencyPct,
  angleDeg,
  angleRad,
  liftProgress,
  calc,
  isDark,
  palette,
  pick,
}: SceneProps) {
  const cx = 250;
  const baseBottomY = 394;
  const baseHeight = 96;
  const baseTopY = baseBottomY - baseHeight;

  const screwExtension = 30 + liftProgress * 64;
  const collarY = baseTopY - screwExtension;

  const threadSpacing = 7 + ((Math.min(20, Math.max(2, secondaryMm)) - 2) / 18) * 11;
  const threadPhase = ((angleDeg % 360) / 360) * threadSpacing;

  // Isometric horizontal orbit around screw axis
  const orbitRx = 78 + ((Math.min(500, Math.max(100, handleRadiusMm)) - 100) / 400) * 76;
  const orbitRy = 24;
  const orbitCy = collarY + 12;

  const gripX = cx + orbitRx * Math.cos(angleRad);
  const gripY = orbitCy + orbitRy * Math.sin(angleRad);

  // Horizontal tangential velocity vector along the elliptical orbit
  const rawTx = -orbitRx * Math.sin(angleRad);
  const rawTy = orbitRy * Math.cos(angleRad);
  const tLen = Math.hypot(rawTx, rawTy) || 1;
  const tx = rawTx / tLen;
  const ty = rawTy / tLen;

  const feTipX = gripX + tx * 56;
  const feTipY = gripY + ty * 56;
  // Always place Fe callout pill radially OUTWARD in open air (never inward over the jack base!)
  const fePillX =
    gripX >= cx
      ? Math.min(444, Math.max(cx + 144, feTipX + 54))
      : Math.max(68, Math.min(cx - 144, feTipX - 54));
  const fePillY = Math.max(orbitCy + 34, Math.min(362, feTipY + 18));

  const loadW = 132;
  const loadH = 62;
  const shaftHalfW = 20;
  const threadCount = Math.ceil((baseTopY - collarY + 28) / threadSpacing) + 2;

  return (
    <g>
      <defs>
        <clipPath id="wasScrewShaftClip">
          <rect
            x={cx - shaftHalfW}
            y={collarY}
            width={shaftHalfW * 2}
            height={baseTopY - collarY}
          />
        </clipPath>
      </defs>

      {/* Threaded Acme Power Screw Shaft */}
      <rect
        x={cx - shaftHalfW}
        y={collarY}
        width={shaftHalfW * 2}
        height={baseTopY - collarY}
        fill="url(#wasSteelH)"
        stroke={palette.darkStroke}
        strokeWidth="2"
      />
      <g clipPath="url(#wasScrewShaftClip)">
        {Array.from({ length: threadCount }).map((_, idx) => {
          const tyLine = collarY - threadSpacing + idx * threadSpacing + threadPhase;
          return (
            <g key={idx}>
              <line
                x1={cx - shaftHalfW - 2}
                y1={tyLine}
                x2={cx + shaftHalfW + 2}
                y2={tyLine + threadSpacing * 0.42}
                stroke={palette.darkStroke}
                strokeWidth="3.4"
              />
              <line
                x1={cx - shaftHalfW - 2}
                y1={tyLine - 1.2}
                x2={cx + shaftHalfW + 2}
                y2={tyLine + threadSpacing * 0.42 - 1.2}
                stroke={isDark ? '#e2e8f0' : '#f8fafc'}
                strokeWidth="1.4"
                opacity="0.85"
              />
            </g>
          );
        })}
      </g>

      {/* Pitch p Callout on left of screw shaft */}
      <g>
        <line
          x1={cx - shaftHalfW - 14}
          y1={baseTopY - 36}
          x2={cx - shaftHalfW - 14}
          y2={baseTopY - 36 + threadSpacing}
          stroke={palette.accentAmber}
          strokeWidth="2"
        />
        <line
          x1={cx - shaftHalfW - 22}
          y1={baseTopY - 36}
          x2={cx - shaftHalfW - 6}
          y2={baseTopY - 36}
          stroke={palette.accentAmber}
          strokeWidth="1.4"
        />
        <line
          x1={cx - shaftHalfW - 22}
          y1={baseTopY - 36 + threadSpacing}
          x2={cx - shaftHalfW - 6}
          y2={baseTopY - 36 + threadSpacing}
          stroke={palette.accentAmber}
          strokeWidth="1.4"
        />
        <rect
          x={cx - shaftHalfW - 92}
          y={baseTopY - 44 + threadSpacing / 2}
          width="66"
          height="20"
          rx="10"
          fill={palette.cardFill}
          stroke={palette.accentAmber}
          strokeWidth="1.2"
        />
        <text
          x={cx - shaftHalfW - 59}
          y={baseTopY - 30.5 + threadSpacing / 2}
          fill={palette.accentAmber}
          fontSize="10"
          fontWeight="800"
          textAnchor="middle"
        >
          p = {secondaryMm} mm
        </text>
      </g>

      {/* Heavy-Duty Flanged Cast-Iron Jack Housing */}
      <g filter="url(#wasDropShadow)">
        <path
          d={`M ${cx - 68} ${baseBottomY - 12} L ${cx - 44} ${baseTopY} L ${cx + 44} ${baseTopY} L ${cx + 68} ${baseBottomY - 12} Z`}
          fill="url(#wasCastIron)"
          stroke={palette.steelStroke}
          strokeWidth="2"
        />
        <line
          x1={cx - 32}
          y1={baseTopY + 14}
          x2={cx - 44}
          y2={baseBottomY - 16}
          stroke={palette.darkStroke}
          strokeWidth="3"
          opacity="0.5"
        />
        <line
          x1={cx + 32}
          y1={baseTopY + 14}
          x2={cx + 44}
          y2={baseBottomY - 16}
          stroke={palette.darkStroke}
          strokeWidth="3"
          opacity="0.5"
        />
        <rect
          x={cx - 86}
          y={baseBottomY - 12}
          width="172"
          height="12"
          rx="3"
          fill="url(#wasSteelV)"
          stroke={palette.steelStroke}
          strokeWidth="1.6"
        />
        {[-74, -56, 56, 74].map((dx) => (
          <rect
            key={dx}
            x={cx + dx - 4}
            y={baseBottomY - 18}
            width="8"
            height="6"
            rx="1.5"
            fill="url(#wasBronze)"
            stroke={palette.darkStroke}
            strokeWidth="1"
          />
        ))}
        {/* Bronze Thrust Nut Collar */}
        <rect
          x={cx - 36}
          y={baseTopY - 16}
          width="72"
          height="16"
          rx="4"
          fill="url(#wasBronze)"
          stroke={palette.darkStroke}
          strokeWidth="1.8"
        />
        {/* Compact engraved nameplate */}
        <rect
          x={cx - 34}
          y={baseTopY + 28}
          width="68"
          height="20"
          rx="4"
          fill={isDark ? '#0f172a' : '#1e293b'}
          stroke={palette.steelStroke}
          strokeWidth="1"
        />
        <text
          x={cx}
          y={baseTopY + 41.5}
          fill="#f8fafc"
          fontSize="9"
          fontWeight="800"
          textAnchor="middle"
        >
          JACK BASE
        </text>
      </g>

      {/* Isometric Elliptical Horizontal Orbit Ring around Screw Axis */}
      <ellipse
        cx={cx}
        cy={orbitCy}
        rx={orbitRx}
        ry={orbitRy}
        fill="none"
        stroke={palette.accentBlue}
        strokeWidth="1.4"
        strokeDasharray="5 4"
        opacity="0.45"
      />

      {/* Rotating Ratchet / Tommy Lever Bar */}
      <g>
        <line
          x1={cx}
          y1={orbitCy}
          x2={gripX}
          y2={gripY}
          stroke={palette.darkStroke}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <line
          x1={cx}
          y1={orbitCy}
          x2={gripX}
          y2={gripY}
          stroke={palette.accentBlue}
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <circle
          cx={gripX}
          cy={gripY}
          r={8 + Math.sin(angleRad) * 1.5}
          fill="url(#wasSteelV)"
          stroke={palette.accentBlue}
          strokeWidth="2.5"
        />

        {/* Horizontal Tangential Effort ForceVector along the Orbit */}
        <ForceVector
          x1={gripX + tx * 8}
          y1={gripY + ty * 8}
          x2={feTipX}
          y2={feTipY}
          color={palette.accentBlue}
          glowColor={palette.accentBlueGlow}
          label={`Fe = ${calc.effortForceN.toFixed(0)} N`}
          labelX={fePillX}
          labelY={fePillY}
          cardFill={palette.cardFill}
          leaderFrom="end"
        />
      </g>

      {/* Elliptical Curved Torque Arrow around Screw Collar */}
      <CurvedTorqueArrow
        cx={cx}
        cy={orbitCy}
        rx={54}
        ry={16}
        startDeg={195}
        endDeg={335}
        color={palette.accentBlue}
        label={`T = ${calc.inputTorqueNm.toFixed(1)} N·m`}
        labelX={cx - 126}
        labelY={collarY - 26}
        cardFill={palette.cardFill}
      />

      {/* Machined Steel Thrust Collar & Saddle */}
      <rect
        x={cx - 32}
        y={collarY - 12}
        width="64"
        height="22"
        rx="4"
        fill="url(#wasSteelV)"
        stroke={palette.darkStroke}
        strokeWidth="2"
      />

      {/* Heavy Machine Load Block */}
      <g
        transform={`translate(${cx - loadW / 2}, ${collarY - 12 - loadH})`}
        filter="url(#wasDropShadow)"
      >
        <rect
          x="0"
          y="0"
          width={loadW}
          height={loadH}
          rx="8"
          fill="url(#wasCrateGrad)"
          stroke={palette.steelStroke}
          strokeWidth="2.2"
        />
        <rect
          x="2"
          y={loadH - 10}
          width={loadW - 4}
          height="8"
          rx="2"
          fill="url(#wasHazardStripes)"
        />
        <text
          x={loadW / 2}
          y="25"
          fill={palette.textPrimary}
          fontSize="14"
          fontWeight="800"
          textAnchor="middle"
        >
          {loadMassKg} kg
        </text>
        <text
          x={loadW / 2}
          y="42"
          fill={palette.textMuted}
          fontSize="10.5"
          fontWeight="700"
          textAnchor="middle"
        >
          {calc.loadForceN.toFixed(0)} N
        </text>
      </g>

      {/* Custom Load ForceVector above load block */}
      <ForceVector
        x1={cx}
        y1={collarY - 12 - loadH - 46}
        x2={cx}
        y2={collarY - 12 - loadH - 4}
        color={palette.accentAmber}
        glowColor={palette.accentAmberGlow}
        label={`FL = ${calc.loadForceN.toFixed(0)} N`}
        labelX={cx + 114}
        labelY={collarY - 12 - loadH - 28}
        cardFill={palette.cardFill}
        leaderFrom="start"
      />

      {/* CAD Telemetry & Self-Locking HUD Card (Top Right) */}
      <g transform="translate(502, 24)" filter="url(#wasDropShadow)">
        <rect
          x="0"
          y="0"
          width="234"
          height="186"
          rx="16"
          fill={palette.cardFill}
          stroke={palette.cardStroke}
          strokeWidth="1.3"
        />
        <text x="16" y="26" fill={palette.textPrimary} fontSize="12.5" fontWeight="800">
          {pick('POWER SCREW JACK', 'DONGKRAK ULIR DAYA', '送りねじジャッキ')}
        </text>
        <line x1="16" y1="36" x2="218" y2="36" stroke={palette.cardStroke} strokeWidth="1" />

        <text x="16" y="58" fill={palette.accentBlue} fontSize="11.5" fontWeight="700">
          R_handle = {handleRadiusMm} mm
        </text>
        <text x="16" y="78" fill={palette.accentAmber} fontSize="11.5" fontWeight="700">
          Pitch p = {secondaryMm} mm/rev
        </text>
        <text x="16" y="99" fill={palette.textMuted} fontSize="11.5" fontWeight="600">
          IMA = {calc.ima.toFixed(1)} : 1
        </text>
        <text x="16" y="119" fill={palette.accentEmerald} fontSize="11.5" fontWeight="700">
          AMA = {calc.ama.toFixed(1)} : 1 (η = {efficiencyPct}%)
        </text>

        <rect
          x="16"
          y="138"
          width="202"
          height="30"
          rx="15"
          fill={
            calc.isSelfLocking
              ? isDark
                ? 'rgba(16,185,129,0.2)'
                : '#d1fae5'
              : isDark
              ? 'rgba(244,63,94,0.2)'
              : '#ffe4e6'
          }
          stroke={calc.isSelfLocking ? palette.accentEmerald : palette.accentRose}
          strokeWidth="1.3"
        />
        <text
          x="117"
          y="157"
          fill={calc.isSelfLocking ? palette.accentEmerald : palette.accentRose}
          fontSize="10.5"
          fontWeight="800"
          textAnchor="middle"
        >
          {calc.isSelfLocking
            ? pick('SELF-LOCKING (η < 50%)', 'SELF-LOCKING (η < 50%)', 'セルフロック (η < 50%)')
            : pick('BACK-DRIVE RISK (η ≥ 50%)', 'RISIKO TURUN SENDIRI (η ≥ 50%)', '逆転リスク (η ≥ 50%)')}
        </text>
      </g>
    </g>
  );
}
