import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import {
  type SpringDamperCalculation,
  type WaveformPoint,
} from './springDamperPhysics';

interface SpringDamperSvgProps {
  calc: SpringDamperCalculation;
  waveform: WaveformPoint[];
  timeSec: number;
  durationSec: number;
  x0M: number;
}

function buildHelicalSpringPath(
  cx: number,
  yTop: number,
  yBottom: number,
  coils: number,
  halfWidth: number
): string {
  const lead = 12;
  const activeTop = yTop + lead;
  const activeBottom = yBottom - lead;
  const span = Math.max(24, activeBottom - activeTop);
  const step = span / (coils * 2);

  const pts: string[] = [`M ${cx} ${yTop}`, `L ${cx} ${activeTop}`];
  for (let i = 0; i < coils * 2; i++) {
    const y = activeTop + (i + 0.5) * step;
    const x = i % 2 === 0 ? cx + halfWidth : cx - halfWidth;
    pts.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  pts.push(`L ${cx} ${activeBottom}`);
  pts.push(`L ${cx} ${yBottom}`);
  return pts.join(' ');
}

export function SpringDamperSvg({
  calc,
  waveform,
  timeSec,
  durationSec,
  x0M,
}: SpringDamperSvgProps) {
  const { pick } = useLanguage();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const palette = {
    bg: 'var(--md-surface-container-lowest)',
    grid: 'var(--md-outline-variant)',
    cardFill: 'var(--md-surface-container)',
    cardStroke: 'var(--md-outline-variant)',
    textPrimary: 'var(--md-on-surface)',
    textSecondary: 'var(--md-on-surface-variant)',
    forgedSteel: isDark ? '#94a3b8' : '#475569',
    forgedSteelDark: isDark ? '#475569' : '#334155',
    springMetal: isDark ? '#cbd5e1' : '#64748b',
    springHighlight: isDark ? '#f8fafc' : '#e2e8f0',
    effortColor: isDark ? '#38bdf8' : '#0284c7',
    damperColor: isDark ? '#fbbf24' : '#d97706',
    weightColor: isDark ? '#fb7185' : '#e11d48',
    laserColor: isDark ? '#22d3ee' : '#0891b2',
    rulerColor: isDark ? '#94a3b8' : '#64748b',
    fluidColor: isDark ? '#0ea5e9' : '#38bdf8',
  };

  // Layout coordinates (840 x 500)
  const cx = 278;
  const frameBottomY = 66;
  const eqY = 264; // equilibrium mass top Y
  const maxVisualDispM = 0.28;
  const maxVisualDispPx = 78;
  const dispPx = Math.max(
    -maxVisualDispPx,
    Math.min(maxVisualDispPx, (calc.xM / maxVisualDispM) * maxVisualDispPx)
  );

  const massW = 138;
  const massH = 62;
  const massTopY = eqY + dispPx;
  const massBottomY = massTopY + massH;
  const massCenterY = massTopY + massH / 2;
  const spreaderY = massTopY - 14;

  // Custom sleek geometric force vector (no <marker>)
  const renderForceVector = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string
  ) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    if (len < 6) return null;
    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy;
    const ny = ux;
    const headLen = Math.min(12, len * 0.45);
    const headWidth = 5.5;
    const baseX = x2 - ux * headLen;
    const baseY = y2 - uy * headLen;
    const p1 = `${x2.toFixed(1)},${y2.toFixed(1)}`;
    const p2 = `${(baseX + nx * headWidth).toFixed(1)},${(baseY + ny * headWidth).toFixed(1)}`;
    const p3 = `${(baseX - ux * 2.5).toFixed(1)},${(baseY - uy * 2.5).toFixed(1)}`;
    const p4 = `${(baseX - nx * headWidth).toFixed(1)},${(baseY - ny * headWidth).toFixed(1)}`;

    return (
      <g filter="url(#sdShadow)">
        <line
          x1={x1}
          y1={y1}
          x2={baseX}
          y2={baseY}
          stroke={color}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <polygon points={`${p1} ${p2} ${p3} ${p4}`} fill={color} />
      </g>
    );
  };

  const renderSpring = (x: number, yTop: number, yBottom: number, coils: number, halfW: number) => {
    const d = buildHelicalSpringPath(x, yTop, yBottom, coils, halfW);
    return (
      <g>
        <path
          d={d}
          fill="none"
          stroke="#0f172a"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.35"
        />
        <path
          d={d}
          fill="none"
          stroke={palette.springMetal}
          strokeWidth="4.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={d}
          fill="none"
          stroke={palette.springHighlight}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.7"
        />
      </g>
    );
  };

  // Left-margin laser displacement rail
  const railX = 48;
  const railTopY = eqY - maxVisualDispPx;
  const railBottomY = eqY + maxVisualDispPx;

  // Waveform plot panel (Right side)
  const plotX = 472;
  const plotY = 176;
  const plotW = 344;
  const plotH = 258;
  const plotMidY = plotY + plotH / 2 + 10;
  const plotAmpPx = 88;
  const ampScale = Math.max(0.05, Math.abs(x0M));

  const wavePathD = waveform
    .map((pt, idx) => {
      const px = plotX + 18 + (pt.t / Math.max(0.1, durationSec)) * (plotW - 36);
      const py = plotMidY + (pt.x / ampScale) * plotAmpPx * -1; // upward positive or downward? Let's plot +x downward or upward: standard x(t) positive UP
      return `${idx === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
    })
    .join(' ');

  const cursorX =
    plotX + 18 + (Math.min(durationSec, Math.max(0, timeSec)) / Math.max(0.1, durationSec)) * (plotW - 36);
  const cursorY = plotMidY + (calc.xM / ampScale) * plotAmpPx * -1;

  // Force vector lengths (scaled cleanly)
  const springArrowLen = Math.min(62, Math.max(18, Math.abs(calc.springForceN) * 0.45));
  const springDirY = calc.springForceN >= 0 ? 1 : -1; // +F_s is downward if x < 0, upward if x > 0
  const damperArrowLen = Math.min(54, Math.max(16, Math.abs(calc.damperForceN) * 0.6));
  const damperDirY = calc.damperForceN >= 0 ? 1 : -1;

  const regimeBadge =
    calc.regime === 'underdamped'
      ? { label: pick('UNDERDAMPED', 'TEREDAM KURANG', '不足減衰'), color: '#0ea5e9' }
      : calc.regime === 'critically-damped'
        ? { label: pick('CRITICALLY DAMPED', 'REDAMAN KRITIS', '臨界減衰'), color: '#10b981' }
        : { label: pick('OVERDAMPED', 'TEREDAM BERLEBIH', '過減衰'), color: '#f59e0b' };

  return (
    <svg
      viewBox="0 0 840 500"
      className="h-auto w-full select-none rounded-[24px] border border-[var(--md-outline-variant)]/60"
      role="img"
      aria-label={pick(
        "Spring, Hooke's Law and Damper Oscillator Diagram",
        'Diagram Pegas, Hukum Hooke dan Osilator Peredam',
        'ばね・フックの法則・ダンパ振動子図'
      )}
    >
      <defs>
        <pattern id="sdCadGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke={palette.grid} strokeWidth="0.7" />
        </pattern>
        <filter id="sdShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000000" floodOpacity="0.25" />
        </filter>
        <linearGradient id="sdSteelGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDark ? '#64748b' : '#cbd5e1'} />
          <stop offset="50%" stopColor={isDark ? '#475569' : '#94a3b8'} />
          <stop offset="100%" stopColor={isDark ? '#1e293b' : '#64748b'} />
        </linearGradient>
        <linearGradient id="sdMassGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDark ? '#334155' : '#e2e8f0'} />
          <stop offset="55%" stopColor={isDark ? '#1e293b' : '#cbd5e1'} />
          <stop offset="100%" stopColor={isDark ? '#0f172a' : '#94a3b8'} />
        </linearGradient>
        <pattern
          id="sdHazard"
          width="14"
          height="14"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="7" height="14" fill="#eab308" />
          <rect x="7" width="7" height="14" fill="#1e293b" />
        </pattern>
      </defs>

      {/* Background */}
      <rect x="0" y="0" width="840" height="500" fill={palette.bg} />
      <rect x="0" y="0" width="840" height="500" fill="url(#sdCadGrid)" opacity="0.32" />

      {/* Overhead Bolted Steel Mounting Frame */}
      <g filter="url(#sdShadow)">
        <rect
          x="130"
          y="22"
          width="296"
          height="32"
          rx="6"
          fill="url(#sdSteelGrad)"
          stroke={palette.forgedSteelDark}
          strokeWidth="1.5"
        />
        <rect x="134" y="25" width="26" height="26" rx="2" fill="url(#sdHazard)" />
        <rect x="396" y="25" width="26" height="26" rx="2" fill="url(#sdHazard)" />
        <text
          x={cx}
          y="42"
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="800"
          fill={palette.textPrimary}
          fontFamily="monospace"
        >
          {pick('RIGID MOUNTING FRAME', 'RANGKA PENUMPU KAKU', '剛体固定フレーム')}
        </text>
        {/* Bottom mounting flange */}
        <rect
          x="160"
          y="54"
          width="236"
          height="12"
          rx="3"
          fill="url(#sdSteelGrad)"
          stroke={palette.forgedSteelDark}
          strokeWidth="1.2"
        />
      </g>

      {/* Equilibrium Datum Line x = 0 */}
      <line
        x1={railX + 6}
        y1={eqY}
        x2={cx + massW / 2 + 54}
        y2={eqY}
        stroke={palette.laserColor}
        strokeWidth="1.2"
        strokeDasharray="6 4"
        opacity="0.55"
      />
      <text
        x={cx + massW / 2 + 58}
        y={eqY + 3.5}
        fontSize="9.5"
        fontWeight="700"
        fill={palette.laserColor}
        fontFamily="monospace"
      >
        x = 0
      </text>

      {/* Springs & Damper Geometry */}
      {calc.mode === 'single' && (
        <g>
          {renderSpring(cx, frameBottomY, massTopY, 9, 22)}
        </g>
      )}

      {calc.mode === 'parallel-series' && calc.arrangement === 'parallel' && (
        <g>
          {renderSpring(cx - 42, frameBottomY, spreaderY, 8, 17)}
          {renderSpring(cx + 42, frameBottomY, spreaderY, 8, 17)}
          {/* Spreader Bar */}
          <rect
            x={cx - 60}
            y={spreaderY}
            width="120"
            height="8"
            rx="3"
            fill="url(#sdSteelGrad)"
            stroke={palette.forgedSteelDark}
            strokeWidth="1.2"
          />
          <line x1={cx} y1={spreaderY + 8} x2={cx} y2={massTopY} stroke={palette.forgedSteel} strokeWidth="4" />
        </g>
      )}

      {calc.mode === 'parallel-series' && calc.arrangement === 'series' && (
        <g>
          {(() => {
            const midY = (frameBottomY + massTopY) / 2;
            return (
              <>
                {renderSpring(cx, frameBottomY, midY - 6, 5, 20)}
                {/* Coupling Collar */}
                <rect
                  x={cx - 24}
                  y={midY - 6}
                  width="48"
                  height="12"
                  rx="4"
                  fill="#d97706"
                  stroke="#78350f"
                  strokeWidth="1.2"
                />
                {renderSpring(cx, midY + 6, massTopY, 5, 17)}
              </>
            );
          })()}
        </g>
      )}

      {calc.mode === 'damped-oscillator' && (
        <g>
          {/* Left Helical Spring */}
          {renderSpring(cx - 44, frameBottomY, spreaderY, 8, 17)}

          {/* Right Hydraulic Dashpot Damper */}
          {(() => {
            const dx = cx + 44;
            const cylTop = frameBottomY + 28;
            const cylH = 92;
            const pistonY = spreaderY - 56;
            return (
              <g>
                {/* Top mount rod */}
                <line x1={dx} y1={frameBottomY} x2={dx} y2={cylTop} stroke={palette.forgedSteel} strokeWidth="5" />
                {/* Damper Cylinder Body */}
                <rect
                  x={dx - 16}
                  y={cylTop}
                  width="32"
                  height={cylH}
                  rx="5"
                  fill="url(#sdSteelGrad)"
                  stroke={palette.forgedSteelDark}
                  strokeWidth="1.5"
                />
                {/* Cutaway Fluid Window */}
                <rect
                  x={dx - 10}
                  y={cylTop + 8}
                  width="20"
                  height={cylH - 16}
                  rx="3"
                  fill={palette.fluidColor}
                  opacity="0.28"
                />
                {/* Moving Piston Head */}
                <rect
                  x={dx - 11}
                  y={Math.max(cylTop + 10, Math.min(cylTop + cylH - 18, pistonY))}
                  width="22"
                  height="8"
                  rx="2"
                  fill={palette.damperColor}
                  stroke="#78350f"
                  strokeWidth="1"
                />
                {/* Piston Rod down to spreader bar */}
                <line
                  x1={dx}
                  y1={Math.max(cylTop + 18, Math.min(cylTop + cylH - 10, pistonY + 8))}
                  x2={dx}
                  y2={spreaderY}
                  stroke="#e2e8f0"
                  strokeWidth="4"
                />
              </g>
            );
          })()}

          {/* Spreader Bar */}
          <rect
            x={cx - 60}
            y={spreaderY}
            width="120"
            height="8"
            rx="3"
            fill="url(#sdSteelGrad)"
            stroke={palette.forgedSteelDark}
            strokeWidth="1.2"
          />
          <line x1={cx} y1={spreaderY + 8} x2={cx} y2={massTopY} stroke={palette.forgedSteel} strokeWidth="4" />
        </g>
      )}

      {/* Machined Suspended Mass Block */}
      <g filter="url(#sdShadow)">
        <rect
          x={cx - massW / 2}
          y={massTopY}
          width={massW}
          height={massH}
          rx="8"
          fill="url(#sdMassGrad)"
          stroke={palette.forgedSteel}
          strokeWidth="2"
        />
        <rect
          x={cx - massW / 2 + 8}
          y={massTopY + 8}
          width={massW - 16}
          height={massH - 16}
          rx="4"
          fill="none"
          stroke={palette.forgedSteelDark}
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />
        <text
          x={cx}
          y={massTopY + 27}
          textAnchor="middle"
          fontSize="15"
          fontWeight="800"
          fill={palette.textPrimary}
          fontFamily="monospace"
        >
          m = {calc.massKg.toFixed(1)} kg
        </text>
        <text
          x={cx}
          y={massTopY + 46}
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          W = {calc.weightN.toFixed(1)} N
        </text>
      </g>

      {/* Force Vectors: Weight mg (downward) */}
      <g>
        {renderForceVector(cx, massBottomY + 2, cx, massBottomY + 38, palette.weightColor)}
        <rect
          x={cx + 14}
          y={massBottomY + 12}
          width="96"
          height="22"
          rx="6"
          fill={palette.cardFill}
          stroke={palette.weightColor}
          strokeWidth="1.2"
        />
        <text
          x={cx + 62}
          y={massBottomY + 27}
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="700"
          fill={palette.weightColor}
          fontFamily="monospace"
        >
          mg = {calc.weightN.toFixed(0)} N
        </text>
      </g>

      {/* Force Vector: Spring Restoring Force F_s */}
      {Math.abs(calc.springForceN) > 0.5 && (
        <g>
          {renderForceVector(
            cx - massW / 2 - 14,
            massCenterY,
            cx - massW / 2 - 14,
            massCenterY + springDirY * springArrowLen,
            palette.effortColor
          )}
          <rect
            x={cx - massW / 2 - 118}
            y={massCenterY - 12}
            width="96"
            height="24"
            rx="6"
            fill={palette.cardFill}
            stroke={palette.effortColor}
            strokeWidth="1.3"
            filter="url(#sdShadow)"
          />
          <text
            x={cx - massW / 2 - 70}
            y={massCenterY + 4}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="800"
            fill={palette.effortColor}
            fontFamily="monospace"
          >
            Fs = {calc.springForceN.toFixed(1)} N
          </text>
        </g>
      )}

      {/* Force Vector: Damper Viscous Force F_d */}
      {calc.mode === 'damped-oscillator' && Math.abs(calc.damperForceN) > 0.5 && (
        <g>
          {renderForceVector(
            cx + massW / 2 + 14,
            massCenterY,
            cx + massW / 2 + 14,
            massCenterY + damperDirY * damperArrowLen,
            palette.damperColor
          )}
          <rect
            x={cx + massW / 2 + 24}
            y={massCenterY - 12}
            width="92"
            height="24"
            rx="6"
            fill={palette.cardFill}
            stroke={palette.damperColor}
            strokeWidth="1.3"
            filter="url(#sdShadow)"
          />
          <text
            x={cx + massW / 2 + 70}
            y={massCenterY + 4}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="800"
            fill={palette.damperColor}
            fontFamily="monospace"
          >
            Fd = {calc.damperForceN.toFixed(1)} N
          </text>
        </g>
      )}

      {/* Left-Margin Laser Displacement Scale */}
      <g>
        <text
          x={railX}
          y={railTopY - 18}
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="800"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          {pick('DISP (x)', 'SIMPANGAN', '変位')}
        </text>
        <rect
          x={railX - 4}
          y={railTopY - 6}
          width="8"
          height={railBottomY - railTopY + 12}
          rx="4"
          fill="url(#sdSteelGrad)"
          stroke={palette.forgedSteelDark}
          strokeWidth="1.2"
        />
        <rect
          x={railX - 8}
          y={massTopY - 4}
          width="16"
          height="8"
          rx="2.5"
          fill={palette.laserColor}
        />
        <rect
          x={railX + 14}
          y={massTopY - 11}
          width="74"
          height="22"
          rx="6"
          fill={palette.cardFill}
          stroke={palette.laserColor}
          strokeWidth="1.3"
        />
        <text
          x={railX + 51}
          y={massTopY + 3.5}
          textAnchor="middle"
          fontSize="10"
          fontWeight="800"
          fill={palette.laserColor}
          fontFamily="monospace"
        >
          {calc.xM >= 0 ? '+' : ''}
          {(calc.xM * 100).toFixed(1)} cm
        </text>
      </g>

      {/* Top-Right HUD Spec Card */}
      <g transform="translate(472, 22)" filter="url(#sdShadow)">
        <rect
          width="344"
          height="136"
          rx="14"
          fill={palette.cardFill}
          stroke={palette.cardStroke}
          strokeWidth="1.2"
        />
        <text
          x="16"
          y="24"
          fontSize="10"
          fontWeight="800"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          {pick('SYSTEM PARAMETERS', 'PARAMETER SISTEM', 'システム諸元')}
        </text>
        <rect x="196" y="10" width="134" height="22" rx="11" fill={regimeBadge.color} opacity="0.18" />
        <text
          x="263"
          y="24.5"
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="800"
          fill={regimeBadge.color}
          fontFamily="monospace"
        >
          {regimeBadge.label}
        </text>

        <text
          x="16"
          y="54"
          fontSize="13"
          fontWeight="800"
          fill={palette.effortColor}
          fontFamily="monospace"
        >
          k_eq = {calc.kEq.toFixed(0)} N/m
        </text>
        <text
          x="184"
          y="54"
          fontSize="13"
          fontWeight="800"
          fill={palette.textPrimary}
          fontFamily="monospace"
        >
          ω_n = {calc.omegaN.toFixed(2)} rad/s
        </text>

        <text
          x="16"
          y="80"
          fontSize="11.5"
          fontWeight="700"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          f_n = {calc.freqHz.toFixed(2)} Hz
        </text>
        <text
          x="184"
          y="80"
          fontSize="11.5"
          fontWeight="700"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          ζ = {calc.zeta.toFixed(3)}
        </text>

        <text
          x="16"
          y="104"
          fontSize="11"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          U_e = {calc.elasticEnergyJ.toFixed(2)} J
        </text>
        <text
          x="184"
          y="104"
          fontSize="11"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          E_k = {calc.kineticEnergyJ.toFixed(2)} J
        </text>
        <text
          x="16"
          y="124"
          fontSize="10.5"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          {pick('Static Sag:', 'Lendutan Statis:', '静的たわみ:')}{' '}
          {(calc.staticSagM * 100).toFixed(1)} cm
        </text>
      </g>

      {/* Right-Side Real-Time x(t) Response Waveform Panel */}
      <g filter="url(#sdShadow)">
        <rect
          x={plotX}
          y={plotY}
          width={plotW}
          height={plotH}
          rx="14"
          fill={palette.cardFill}
          stroke={palette.cardStroke}
          strokeWidth="1.2"
        />
        <text
          x={plotX + 16}
          y={plotY + 23}
          fontSize="10.5"
          fontWeight="800"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          {pick('DISPLACEMENT RESPONSE x(t)', 'RESPONS SIMPANGAN x(t)', '変位応答波形 x(t)')}
        </text>
        <text
          x={plotX + plotW - 16}
          y={plotY + 23}
          textAnchor="end"
          fontSize="10"
          fontWeight="700"
          fill={palette.effortColor}
          fontFamily="monospace"
        >
          t = {timeSec.toFixed(2)} s
        </text>

        {/* Zero Axis & Envelope */}
        <line
          x1={plotX + 18}
          y1={plotMidY}
          x2={plotX + plotW - 18}
          y2={plotMidY}
          stroke={palette.forgedSteel}
          strokeWidth="1.2"
        />
        <line
          x1={plotX + 18}
          y1={plotMidY - plotAmpPx}
          x2={plotX + plotW - 18}
          y2={plotMidY - plotAmpPx}
          stroke={palette.grid}
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <line
          x1={plotX + 18}
          y1={plotMidY + plotAmpPx}
          x2={plotX + plotW - 18}
          y2={plotMidY + plotAmpPx}
          stroke={palette.grid}
          strokeWidth="1"
          strokeDasharray="4 4"
        />

        {/* Response Curve */}
        <path
          d={wavePathD}
          fill="none"
          stroke={palette.effortColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Live Time Cursor */}
        <line
          x1={cursorX}
          y1={plotY + 36}
          x2={cursorX}
          y2={plotY + plotH - 18}
          stroke={palette.laserColor}
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
        <circle
          cx={cursorX}
          cy={cursorY}
          r="5"
          fill={palette.laserColor}
          stroke="#0f172a"
          strokeWidth="1.5"
        />

        <text
          x={plotX + 18}
          y={plotY + plotH - 8}
          fontSize="9.5"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          0.0 s
        </text>
        <text
          x={plotX + plotW - 18}
          y={plotY + plotH - 8}
          textAnchor="end"
          fontSize="9.5"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          {durationSec.toFixed(1)} s
        </text>
      </g>
    </svg>
  );
}
