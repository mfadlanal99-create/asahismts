import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import type {
  InclinedPlaneInputs,
  InclinedPlaneMetrics,
} from './inclinedPlanePhysics';

interface InclinedPlaneSvgProps {
  inputs: InclinedPlaneInputs;
  metrics: InclinedPlaneMetrics;
  /** 0..1 normalized position along ramp (inclined-plane) or penetration progress (wedge) */
  positionNorm: number;
  velocityMs: number;
}

interface ForceArrowProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  label: string;
  dashed?: boolean;
  labelX?: number;
  labelY?: number;
  labelOffsetX?: number;
  labelOffsetY?: number;
  labelWidth?: number;
}

function ForceArrow({
  x1,
  y1,
  x2,
  y2,
  color,
  label,
  dashed = false,
  labelX,
  labelY,
  labelOffsetX = 0,
  labelOffsetY = 0,
  labelWidth = 66,
}: ForceArrowProps) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 6) return null;

  const ux = dx / len;
  const uy = dy / len;
  const headLen = Math.min(12, Math.max(8, len * 0.28));
  const headWidth = 5.5;

  const tipX = x2;
  const tipY = y2;
  const baseX = tipX - ux * headLen;
  const baseY = tipY - uy * headLen;
  const perpX = -uy * headWidth;
  const perpY = ux * headWidth;

  // Sculpted notched arrowhead polygon for CAD precision
  const notchX = tipX - ux * (headLen * 0.78);
  const notchY = tipY - uy * (headLen * 0.78);

  const lx = (labelX ?? tipX + ux * 18) + labelOffsetX;
  const ly = (labelY ?? tipY + uy * 18) + labelOffsetY;

  return (
    <g>
      {/* Contrast halo */}
      <line
        x1={x1}
        y1={y1}
        x2={notchX}
        y2={notchY}
        stroke="var(--md-surface-container-lowest)"
        strokeOpacity={0.72}
        strokeWidth={5.5}
        strokeLinecap="round"
      />
      {/* Main vector shaft */}
      <line
        x1={x1}
        y1={y1}
        x2={notchX}
        y2={notchY}
        stroke={color}
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeDasharray={dashed ? '5 4' : undefined}
      />
      {/* Sculpted polygon arrowhead */}
      <polygon
        points={`${tipX},${tipY} ${baseX + perpX},${baseY + perpY} ${notchX},${notchY} ${baseX - perpX},${baseY - perpY}`}
        fill={color}
      />
      {/* Leader line if label is offset from tip */}
      {(labelX !== undefined || labelY !== undefined) && (
        <line
          x1={(x1 + tipX) / 2}
          y1={(y1 + tipY) / 2}
          x2={lx}
          y2={ly}
          stroke={color}
          strokeOpacity={0.45}
          strokeWidth={1}
          strokeDasharray="2 2"
        />
      )}
      {/* Rounded callout pill */}
      <rect
        x={lx - labelWidth / 2}
        y={ly - 10}
        width={labelWidth}
        height={20}
        rx={6}
        fill="var(--md-surface-container)"
        fillOpacity={0.96}
        stroke={color}
        strokeOpacity={0.7}
        strokeWidth={1.2}
      />
      <text
        x={lx}
        y={ly + 3.5}
        textAnchor="middle"
        fontSize={10}
        fontWeight={800}
        fontFamily="monospace"
        fill={color}
      >
        {label}
      </text>
    </g>
  );
}

export function InclinedPlaneSvg({
  inputs,
  metrics,
  positionNorm,
  velocityMs,
}: InclinedPlaneSvgProps) {
  const { pick } = useLanguage();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const palette = {
    bg: 'var(--md-surface-container-lowest)',
    grid: isDark ? 'rgba(148,163,184,0.09)' : 'rgba(15,23,42,0.06)',
    panelFill: 'var(--md-surface-container)',
    panelStroke: 'var(--md-outline-variant)',
    textPrimary: 'var(--md-on-surface)',
    textMuted: 'var(--md-on-surface-variant)',
    steelStroke: isDark ? '#94a3b8' : '#475569',
    steelDark: isDark ? '#1e293b' : '#64748b',
  };

  const thetaRad = (inputs.angleDeg * Math.PI) / 180;
  const sinT = Math.sin(thetaRad);
  const cosT = Math.cos(thetaRad);

  const maxRefForce = Math.max(
    metrics.gravityN,
    Math.abs(inputs.appliedForceN),
    metrics.splittingForceN,
    100
  );
  const scaleForce = (f: number) => {
    const absF = Math.abs(f);
    if (absF < 0.5) return 0;
    return 30 + (absF / maxRefForce) * 58;
  };

  const statusBadge =
    metrics.motionState === 'stationary' || metrics.motionState === 'wedge-stalled'
      ? {
          label:
            metrics.motionState === 'stationary'
              ? pick('STATIC EQUILIBRIUM', 'SETIMBANG STATIS', '静止つり合い')
              : pick('WEDGE STALLED', 'BAJI TERTAHAN', 'くさび停止'),
          cls: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
          dot: 'bg-amber-500',
          hex: '#f59e0b',
        }
      : metrics.motionState === 'sliding-up' || metrics.motionState === 'wedge-driving'
        ? {
            label:
              metrics.motionState === 'sliding-up'
                ? pick('SLIDING UP RAMP', 'MELUNCUR NAIK', '斜面を上昇中')
                : pick('SPLITTING BILLET', 'MEMBELAH BENDA', 'ワーク分割中'),
            cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
            dot: 'bg-emerald-500 animate-pulse',
            hex: '#10b981',
          }
        : {
            label: pick('SLIDING DOWN RAMP', 'MELUNCUR TURUN', '斜面を滑降中'),
            cls: 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300',
            dot: 'bg-sky-500 animate-pulse',
            hex: '#0ea5e9',
          };

  // === INCLINED PLANE COORDINATES (viewBox 820 x 430) ===
  // Leave 105px below groundY for mg vector & label even at s=0%
  const hingeX = 128;
  const groundY = 322;
  const rampLenPx = 278;
  const topX = hingeX + rampLenPx * cosT;
  const topY = groundY - rampLenPx * sinT;

  // Hydraulic / Screw Strut attachment at 78% along ramp underside (clear of L label at 45%)
  const strutFrac = 0.78;
  const strutTopY = groundY - rampLenPx * strutFrac * sinT + 10;
  const strutBaseX = hingeX + rampLenPx * strutFrac * cosT;

  // Sliding Crate placement (0.16..0.82 of rampLenPx)
  const blockDistPx = (0.16 + positionNorm * 0.66) * rampLenPx;
  const blockW = 58;
  const blockH = 38;
  const contactX = hingeX + blockDistPx * cosT;
  const contactY = groundY - blockDistPx * sinT;
  const blockCx = contactX - (blockH / 2) * sinT;
  const blockCy = contactY - (blockH / 2) * cosT;

  // Protractor angle arc
  const arcR = 54;
  const arcEndX = hingeX + arcR * cosT;
  const arcEndY = groundY - arcR * sinT;

  // Orthogonal gravity projection point
  const mgLen = scaleForce(metrics.gravityN);
  const mgTipX = blockCx;
  const mgTipY = blockCy + mgLen;
  const perpCompLen = mgLen * cosT;
  const perpTipX = blockCx + perpCompLen * sinT;
  const perpTipY = blockCy + perpCompLen * cosT;

  // === WEDGE MODE COORDINATES ===
  const wedgeCenterX = 305;
  const halfAlphaRad = thetaRad / 2;
  const wedgeHeightPx = Math.min(175, Math.max(92, 56 / Math.tan(halfAlphaRad)));
  const actualHalfTopW = wedgeHeightPx * Math.tan(halfAlphaRad);
  const wedgeDropPx = positionNorm * 48;
  const wedgeTipY = 262 + wedgeDropPx;
  const wedgeTopY = wedgeTipY - wedgeHeightPx;
  const splitGapPx = 10 + positionNorm * 46;

  const gritCount = Math.round(inputs.frictionCoeff * 20);

  return (
    <div className="overflow-hidden rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container-lowest)]">
      {/* CAD Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--md-outline-variant)]/50 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--md-on-surface)]">
            {inputs.mode === 'inclined-plane'
              ? pick(
                  'Inclined Plane — Free-Body Diagram & Kinematics',
                  'Bidang Miring — Diagram Benda Bebas & Kinematika',
                  '斜面 — 自由体図＆運動学 CAD'
                )
              : pick(
                  'Splitting Wedge — Force Multiplication Rig',
                  'Baji Pemisah — Skema Pelipatgandaan Gaya',
                  'くさび分割 — 力倍増 CAD スキーマ'
                )}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusBadge.cls}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusBadge.dot}`} />
            {statusBadge.label}
          </span>
        </div>

        <div className="text-xs text-[var(--md-on-surface-variant)]">
          {pick('Angle:', 'Sudut:', '角度:')}{' '}
          <span className="font-mono font-semibold text-[var(--md-on-surface)]">
            {inputs.angleDeg}°
          </span>
          {' · '}
          {pick('IMA:', 'IMA:', 'IMA:')}{' '}
          <span className="font-mono font-semibold text-[var(--md-primary)]">
            {metrics.ima.toFixed(2)}×
          </span>
          {' · '}
          {pick('Efficiency:', 'Efisiensi:', '効率:')}{' '}
          <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
            {metrics.efficiencyPct.toFixed(1)}%
          </span>
        </div>
      </div>

      <svg
        viewBox="0 0 820 430"
        className="h-auto w-full select-none"
        role="img"
        aria-label={pick(
          'Inclined Plane and Wedge CAD Free-Body Diagram',
          'Diagram Benda Bebas CAD Bidang Miring dan Baji',
          '斜面とくさびの CAD 自由体図'
        )}
      >
        <defs>
          <pattern id="ipCadGrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke={palette.grid}
              strokeWidth="0.8"
            />
          </pattern>

          <filter id="ipDropShadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow
              dx="0"
              dy="3"
              stdDeviation="3.5"
              floodColor="#000000"
              floodOpacity={isDark ? 0.45 : 0.16}
            />
          </filter>

          <linearGradient id="ipSteelBeamGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isDark ? '#64748b' : '#e2e8f0'} />
            <stop offset="50%" stopColor={isDark ? '#475569' : '#cbd5e1'} />
            <stop offset="100%" stopColor={isDark ? '#334155' : '#94a3b8'} />
          </linearGradient>

          <linearGradient id="ipWedgeGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={isDark ? '#475569' : '#94a3b8'} />
            <stop offset="50%" stopColor={isDark ? '#94a3b8' : '#e2e8f0'} />
            <stop offset="100%" stopColor={isDark ? '#334155' : '#64748b'} />
          </linearGradient>

          <linearGradient id="ipCrateGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="55%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>

          <linearGradient id="ipStrutGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={isDark ? '#1e293b' : '#475569'} />
            <stop offset="50%" stopColor={isDark ? '#475569' : '#94a3b8'} />
            <stop offset="100%" stopColor={isDark ? '#0f172a' : '#334155'} />
          </linearGradient>

          <pattern
            id="ipHazardStripes"
            width="12"
            height="12"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="6" height="12" fill="#eab308" />
            <rect x="6" width="6" height="12" fill="#1e293b" />
          </pattern>
        </defs>

        {/* Background + Blueprint Grid */}
        <rect width="820" height="430" fill={palette.bg} />
        <rect width="820" height="430" fill="url(#ipCadGrid)" />

        {/* Machined Base Plate & Floor Datum */}
        <g>
          <rect
            x={36}
            y={groundY}
            width={510}
            height={16}
            rx={3}
            fill="url(#ipSteelBeamGrad)"
            stroke={palette.steelStroke}
            strokeWidth={1.4}
          />
          <rect
            x={36}
            y={groundY + 12}
            width={510}
            height={4}
            fill="url(#ipHazardStripes)"
            opacity={0.75}
          />
          {[56, 196, 356, 526].map((bx) => (
            <g key={bx}>
              <rect
                x={bx - 4}
                y={groundY - 4}
                width={8}
                height={4}
                rx={1}
                fill={palette.steelDark}
              />
              <circle cx={bx} cy={groundY + 7} r={2.2} fill={palette.steelDark} />
            </g>
          ))}
        </g>

        {inputs.mode === 'inclined-plane' ? (
          <g>
            {/* Telescopic Support Strut at 78% */}
            <g>
              <rect
                x={strutBaseX - 12}
                y={groundY - 10}
                width={24}
                height={10}
                rx={2}
                fill="url(#ipStrutGrad)"
                stroke={palette.steelStroke}
                strokeWidth={1.2}
              />
              <rect
                x={strutBaseX - 7}
                y={(groundY + strutTopY) / 2 - 4}
                width={14}
                height={Math.max(12, (groundY - strutTopY) / 2 - 4)}
                rx={2}
                fill="url(#ipStrutGrad)"
                stroke={palette.steelStroke}
                strokeWidth={1.2}
              />
              <rect
                x={strutBaseX - 3.5}
                y={strutTopY}
                width={7}
                height={Math.max(8, (groundY - strutTopY) / 2 + 2)}
                fill={isDark ? '#cbd5e1' : '#f1f5f9'}
                stroke={palette.steelStroke}
                strokeWidth={1}
              />
              <circle
                cx={strutBaseX}
                cy={strutTopY + 3}
                r={4}
                fill={palette.panelFill}
                stroke={palette.steelStroke}
                strokeWidth={1.4}
              />
            </g>

            {/* Vertical Rise (h) Dimension Line */}
            <g opacity={0.88}>
              <line
                x1={topX + 20}
                y1={topY}
                x2={topX + 20}
                y2={groundY}
                stroke={palette.textMuted}
                strokeWidth={1.2}
                strokeDasharray="4 3"
              />
              <line
                x1={topX + 15}
                y1={topY}
                x2={topX + 25}
                y2={topY}
                stroke={palette.textMuted}
                strokeWidth={1.2}
              />
              <line
                x1={topX + 15}
                y1={groundY}
                x2={topX + 25}
                y2={groundY}
                stroke={palette.textMuted}
                strokeWidth={1.2}
              />
              <rect
                x={topX + 26}
                y={(topY + groundY) / 2 - 9}
                width={22}
                height={18}
                rx={4}
                fill={palette.panelFill}
                stroke={palette.panelStroke}
              />
              <text
                x={topX + 37}
                y={(topY + groundY) / 2 + 3.5}
                textAnchor="middle"
                fontSize={10.5}
                fontWeight={800}
                fontFamily="monospace"
                fill={palette.textPrimary}
              >
                h
              </text>
            </g>

            {/* Protractor Angle Arc */}
            <g>
              <path
                d={`M ${hingeX},${groundY} L ${hingeX + arcR},${groundY} A ${arcR},${arcR} 0 0,0 ${arcEndX},${arcEndY} Z`}
                fill="#f59e0b"
                fillOpacity={0.1}
              />
              <path
                d={`M ${hingeX + arcR},${groundY} A ${arcR},${arcR} 0 0,0 ${arcEndX},${arcEndY}`}
                fill="none"
                stroke="#f59e0b"
                strokeWidth={2}
              />
              <rect
                x={hingeX + arcR + 6}
                y={groundY - 22}
                width={48}
                height={18}
                rx={5}
                fill={palette.panelFill}
                stroke="#f59e0b"
                strokeOpacity={0.75}
              />
              <text
                x={hingeX + arcR + 30}
                y={groundY - 9.5}
                textAnchor="middle"
                fontSize={10.5}
                fontWeight={800}
                fontFamily="monospace"
                fill="#f59e0b"
              >
                θ={inputs.angleDeg}°
              </text>
            </g>

            {/* Brushed-Steel Inclined Ramp Beam */}
            <g
              transform={`translate(${hingeX}, ${groundY}) rotate(${-inputs.angleDeg})`}
              filter="url(#ipDropShadow)"
            >
              <rect
                x={-8}
                y={0}
                width={rampLenPx + 18}
                height={14}
                rx={3}
                fill="url(#ipSteelBeamGrad)"
                stroke={palette.steelStroke}
                strokeWidth={1.6}
              />
              <rect
                x={6}
                y={-2}
                width={rampLenPx - 6}
                height={3.5}
                rx={1}
                fill={inputs.frictionCoeff > 0.05 ? '#8b5cf6' : '#38bdf8'}
                fillOpacity={0.25 + inputs.frictionCoeff * 0.75}
              />
              {Array.from({ length: gritCount }).map((_, idx) => {
                const gx = 14 + (idx / Math.max(1, gritCount - 1)) * (rampLenPx - 24);
                return (
                  <line
                    key={idx}
                    x1={gx}
                    y1={-2}
                    x2={gx + 3}
                    y2={1.5}
                    stroke="#a78bfa"
                    strokeWidth={1.2}
                  />
                );
              })}
              <rect
                x={rampLenPx + 2}
                y={-12}
                width={7}
                height={14}
                rx={1.5}
                fill="url(#ipHazardStripes)"
                stroke={palette.steelStroke}
                strokeWidth={1}
              />
              {/* L dimension pill placed cleanly under beam at 48% (away from strut at 78% and FBD above) */}
              <rect
                x={rampLenPx * 0.48 - 28}
                y={18}
                width={56}
                height={16}
                rx={4}
                fill={palette.panelFill}
                stroke={palette.panelStroke}
              />
              <text
                x={rampLenPx * 0.48}
                y={29}
                textAnchor="middle"
                fontSize={9.5}
                fontWeight={800}
                fontFamily="monospace"
                fill={palette.textMuted}
              >
                L (Slope)
              </text>
            </g>

            {/* Precision Hinge Clevis & Pivot Pin */}
            <g filter="url(#ipDropShadow)">
              <path
                d={`M ${hingeX - 14},${groundY} L ${hingeX - 8},${groundY - 14} A 10,10 0 0,1 ${hingeX + 8},${groundY - 14} L ${hingeX + 14},${groundY} Z`}
                fill="url(#ipStrutGrad)"
                stroke={palette.steelStroke}
                strokeWidth={1.4}
              />
              <circle
                cx={hingeX}
                cy={groundY}
                r={7}
                fill="#f59e0b"
                stroke={palette.steelDark}
                strokeWidth={1.8}
              />
              <circle cx={hingeX} cy={groundY} r={2.5} fill={palette.steelDark} />
            </g>

            {/* Detailed Industrial Crate / Block */}
            <g
              transform={`translate(${blockCx}, ${blockCy}) rotate(${-inputs.angleDeg})`}
              filter="url(#ipDropShadow)"
            >
              <rect
                x={-blockW / 2}
                y={-blockH / 2}
                width={blockW}
                height={blockH}
                rx={5}
                fill="url(#ipCrateGrad)"
                stroke="#92400e"
                strokeWidth={1.8}
              />
              <rect
                x={-blockW / 2 + 5}
                y={-blockH / 2 + 5}
                width={blockW - 10}
                height={blockH - 10}
                rx={2}
                fill="none"
                stroke="#78350f"
                strokeOpacity={0.45}
                strokeWidth={1.2}
              />
              <line
                x1={-blockW / 2 + 5}
                y1={-blockH / 2 + 5}
                x2={blockW / 2 - 5}
                y2={blockH / 2 - 5}
                stroke="#78350f"
                strokeOpacity={0.35}
                strokeWidth={1.6}
              />
              <rect
                x={-18}
                y={-9}
                width={36}
                height={18}
                rx={4}
                fill="#1e293b"
                fillOpacity={0.88}
              />
              <text
                x={0}
                y={3.5}
                textAnchor="middle"
                fontSize={10}
                fontWeight={800}
                fontFamily="monospace"
                fill="#fef3c7"
              >
                {inputs.massKg}kg
              </text>
            </g>

            {/* Orthogonal Gravity Decomposition Triangle (dashed) */}
            <g opacity={0.65}>
              <line
                x1={blockCx}
                y1={blockCy}
                x2={perpTipX}
                y2={perpTipY}
                stroke="#10b981"
                strokeWidth={1.4}
                strokeDasharray="4 3"
              />
              <line
                x1={perpTipX}
                y1={perpTipY}
                x2={mgTipX}
                y2={mgTipY}
                stroke="#f59e0b"
                strokeWidth={1.4}
                strokeDasharray="4 3"
              />
            </g>

            {/* Center of Mass Crosshair */}
            <circle cx={blockCx} cy={blockCy} r={4.5} fill="#0f172a" stroke="#ffffff" strokeWidth={1.4} />

            {/* Free-Body Diagram Force Vectors (strictly non-overlapping label placement) */}
            {/* 1. Gravity mg (straight down) */}
            <ForceArrow
              x1={blockCx}
              y1={blockCy}
              x2={mgTipX}
              y2={mgTipY}
              color="#f43f5e"
              label={`mg ${metrics.gravityN.toFixed(0)}N`}
              labelOffsetX={0}
              labelOffsetY={2}
              labelWidth={68}
            />

            {/* 2. Normal Force N (perpendicular up-left) */}
            <ForceArrow
              x1={blockCx}
              y1={blockCy}
              x2={blockCx - scaleForce(metrics.normalForceN) * sinT}
              y2={blockCy - scaleForce(metrics.normalForceN) * cosT}
              color="#10b981"
              label={`N ${metrics.normalForceN.toFixed(0)}N`}
              labelOffsetX={-6}
              labelOffsetY={-4}
              labelWidth={64}
            />

            {/* 3. Parallel Gravity F_p (down-ramp, dashed; label offset slightly down-left) */}
            <ForceArrow
              x1={blockCx}
              y1={blockCy}
              x2={blockCx - scaleForce(metrics.parallelForceN) * cosT}
              y2={blockCy + scaleForce(metrics.parallelForceN) * sinT}
              color="#f59e0b"
              label={`Fp ${metrics.parallelForceN.toFixed(0)}N`}
              dashed
              labelOffsetX={-24}
              labelOffsetY={14}
              labelWidth={64}
            />

            {/* 4. Friction Force f (offset above-left when opposing up, or above-right when opposing down) */}
            {Math.abs(metrics.frictionForceN) >= 0.5 && (
              <ForceArrow
                x1={blockCx}
                y1={blockCy}
                x2={
                  blockCx +
                  Math.sign(metrics.frictionForceN) *
                    scaleForce(metrics.frictionForceN) *
                    cosT
                }
                y2={
                  blockCy -
                  Math.sign(metrics.frictionForceN) *
                    scaleForce(metrics.frictionForceN) *
                    sinT
                }
                color="#8b5cf6"
                label={`f ${Math.abs(metrics.frictionForceN).toFixed(0)}N`}
                labelOffsetX={Math.sign(metrics.frictionForceN) > 0 ? 18 : -24}
                labelOffsetY={-16}
                labelWidth={60}
              />
            )}

            {/* 5. Applied Force F_app (offset clearly ABOVE ramp so it never touches L below ramp) */}
            {Math.abs(inputs.appliedForceN) >= 0.5 && (
              <ForceArrow
                x1={blockCx}
                y1={blockCy}
                x2={
                  blockCx +
                  Math.sign(inputs.appliedForceN) *
                    scaleForce(inputs.appliedForceN) *
                    cosT
                }
                y2={
                  blockCy -
                  Math.sign(inputs.appliedForceN) *
                    scaleForce(inputs.appliedForceN) *
                    sinT
                }
                color="#0ea5e9"
                label={`Fapp ${inputs.appliedForceN.toFixed(0)}N`}
                labelOffsetX={Math.sign(inputs.appliedForceN) > 0 ? 18 : -18}
                labelOffsetY={-22}
                labelWidth={74}
              />
            )}
          </g>
        ) : (
          <g>
            {/* WEDGE SPLITTING MODE */}
            {/* Left & Right Billet Halves on Slide Pads */}
            <g filter="url(#ipDropShadow)">
              <rect
                x={wedgeCenterX - splitGapPx - 134}
                y={groundY - 110}
                width={134}
                height={110}
                rx={6}
                fill="url(#ipCrateGrad)"
                stroke="#92400e"
                strokeWidth={1.8}
              />
              {[groundY - 86, groundY - 62, groundY - 38, groundY - 16].map((gy) => (
                <line
                  key={gy}
                  x1={wedgeCenterX - splitGapPx - 124}
                  y1={gy}
                  x2={wedgeCenterX - splitGapPx - 12}
                  y2={gy}
                  stroke="#78350f"
                  strokeOpacity={0.28}
                  strokeWidth={1.4}
                />
              ))}
              <text
                x={wedgeCenterX - splitGapPx - 67}
                y={groundY - 48}
                textAnchor="middle"
                fontSize={11}
                fontWeight={800}
                fontFamily="monospace"
                fill="#451a03"
              >
                {pick('LEFT BILLET', 'BELAHAN KIRI', '左ワーク')}
              </text>

              <rect
                x={wedgeCenterX + splitGapPx}
                y={groundY - 110}
                width={134}
                height={110}
                rx={6}
                fill="url(#ipCrateGrad)"
                stroke="#92400e"
                strokeWidth={1.8}
              />
              {[groundY - 86, groundY - 62, groundY - 38, groundY - 16].map((gy) => (
                <line
                  key={gy}
                  x1={wedgeCenterX + splitGapPx + 12}
                  y1={gy}
                  x2={wedgeCenterX + splitGapPx + 124}
                  y2={gy}
                  stroke="#78350f"
                  strokeOpacity={0.28}
                  strokeWidth={1.4}
                />
              ))}
              <text
                x={wedgeCenterX + splitGapPx + 67}
                y={groundY - 48}
                textAnchor="middle"
                fontSize={11}
                fontWeight={800}
                fontFamily="monospace"
                fill="#451a03"
              >
                {pick('RIGHT BILLET', 'BELAHAN KANAN', '右ワーク')}
              </text>
            </g>

            {/* Machined Tool-Steel Splitting Wedge */}
            <g filter="url(#ipDropShadow)">
              <rect
                x={wedgeCenterX - actualHalfTopW - 4}
                y={wedgeTopY - 8}
                width={actualHalfTopW * 2 + 8}
                height={9}
                rx={2.5}
                fill="url(#ipStrutGrad)"
                stroke={palette.steelStroke}
                strokeWidth={1.4}
              />
              <polygon
                points={`${wedgeCenterX - actualHalfTopW},${wedgeTopY} ${wedgeCenterX + actualHalfTopW},${wedgeTopY} ${wedgeCenterX},${wedgeTipY}`}
                fill="url(#ipWedgeGrad)"
                stroke={palette.steelStroke}
                strokeWidth={2}
                strokeLinejoin="round"
              />
              <line
                x1={wedgeCenterX}
                y1={wedgeTopY + 4}
                x2={wedgeCenterX}
                y2={wedgeTipY - 12}
                stroke={palette.steelDark}
                strokeDasharray="4 3"
                strokeWidth={1.2}
              />
              <rect
                x={wedgeCenterX - 24}
                y={wedgeTopY + 14}
                width={48}
                height={18}
                rx={5}
                fill="#1e293b"
                fillOpacity={0.88}
              />
              <text
                x={wedgeCenterX}
                y={wedgeTopY + 26.5}
                textAnchor="middle"
                fontSize={10.5}
                fontWeight={800}
                fontFamily="monospace"
                fill="#fbbf24"
              >
                θ={inputs.angleDeg}°
              </text>
            </g>

            {/* Input Force F_in (label placed to the right of the shaft, never over the strike cap) */}
            {inputs.appliedForceN >= 1 && (
              <ForceArrow
                x1={wedgeCenterX}
                y1={Math.max(30, wedgeTopY - 76)}
                x2={wedgeCenterX}
                y2={wedgeTopY - 12}
                color="#0ea5e9"
                label={`Fin ${inputs.appliedForceN.toFixed(0)}N`}
                labelX={wedgeCenterX + 62}
                labelY={Math.max(46, wedgeTopY - 46)}
                labelWidth={72}
              />
            )}

            {/* Left & Right Normal Forces */}
            {metrics.normalForceN >= 1 && (
              <>
                <ForceArrow
                  x1={wedgeCenterX - actualHalfTopW * 0.45}
                  y1={wedgeTipY - wedgeHeightPx * 0.45}
                  x2={
                    wedgeCenterX -
                    actualHalfTopW * 0.45 -
                    scaleForce(metrics.normalForceN) * Math.cos(halfAlphaRad)
                  }
                  y2={
                    wedgeTipY -
                    wedgeHeightPx * 0.45 +
                    scaleForce(metrics.normalForceN) * Math.sin(halfAlphaRad)
                  }
                  color="#10b981"
                  label={`N ${metrics.normalForceN.toFixed(0)}N`}
                  labelOffsetX={-18}
                  labelOffsetY={-22}
                  labelWidth={64}
                />
                <ForceArrow
                  x1={wedgeCenterX + actualHalfTopW * 0.45}
                  y1={wedgeTipY - wedgeHeightPx * 0.45}
                  x2={
                    wedgeCenterX +
                    actualHalfTopW * 0.45 +
                    scaleForce(metrics.normalForceN) * Math.cos(halfAlphaRad)
                  }
                  y2={
                    wedgeTipY -
                    wedgeHeightPx * 0.45 +
                    scaleForce(metrics.normalForceN) * Math.sin(halfAlphaRad)
                  }
                  color="#10b981"
                  label={`N ${metrics.normalForceN.toFixed(0)}N`}
                  labelOffsetX={18}
                  labelOffsetY={-22}
                  labelWidth={64}
                />
              </>
            )}

            {/* Horizontal Splitting Output Forces */}
            {metrics.splittingForceN >= 1 && (
              <>
                <ForceArrow
                  x1={wedgeCenterX - splitGapPx - 24}
                  y1={groundY - 84}
                  x2={
                    wedgeCenterX -
                    splitGapPx -
                    24 -
                    scaleForce(metrics.splittingForceN * 0.5)
                  }
                  y2={groundY - 84}
                  color="#f59e0b"
                  label={`Fsplit ${(metrics.splittingForceN / 2).toFixed(0)}N`}
                  labelOffsetX={-44}
                  labelOffsetY={0}
                  labelWidth={76}
                />
                <ForceArrow
                  x1={wedgeCenterX + splitGapPx + 24}
                  y1={groundY - 84}
                  x2={
                    wedgeCenterX +
                    splitGapPx +
                    24 +
                    scaleForce(metrics.splittingForceN * 0.5)
                  }
                  y2={groundY - 84}
                  color="#f59e0b"
                  label={`Fsplit ${(metrics.splittingForceN / 2).toFixed(0)}N`}
                  labelOffsetX={44}
                  labelOffsetY={0}
                  labelWidth={76}
                />
              </>
            )}
          </g>
        )}

        {/* Top-Right Floating CAD FBD Legend & Live Kinematics Card */}
        <g transform="translate(580, 22)" filter="url(#ipDropShadow)">
          <rect
            x={0}
            y={0}
            width={220}
            height={190}
            rx={16}
            fill={palette.panelFill}
            stroke={palette.panelStroke}
            strokeWidth={1.2}
          />

          <text
            x={14}
            y={22}
            fontSize={10}
            fontWeight={800}
            letterSpacing={0.7}
            fill={palette.textMuted}
          >
            {pick('VECTOR LEGEND & KINEMATICS', 'LEGENDA VEKTOR & KINEMATIKA', 'ベクトル凡例・運動学')}
          </text>

          <rect
            x={12}
            y={32}
            width={196}
            height={24}
            rx={8}
            fill={statusBadge.hex}
            fillOpacity={0.14}
            stroke={statusBadge.hex}
            strokeOpacity={0.45}
          />
          <text
            x={110}
            y={47.5}
            textAnchor="middle"
            fontSize={10.5}
            fontWeight={800}
            fontFamily="monospace"
            fill={statusBadge.hex}
          >
            {inputs.mode === 'inclined-plane'
              ? `v = ${velocityMs.toFixed(2)} m/s  |  s = ${(positionNorm * 100).toFixed(0)}%`
              : `Split = ${(positionNorm * 100).toFixed(0)}%  |  AMA = ${metrics.ama.toFixed(2)}×`}
          </text>

          <g transform="translate(14, 72)" fontSize={10.5} fontWeight={600}>
            <circle cx={6} cy={4} r={4.2} fill="#f43f5e" />
            <text x={18} y={8} fill={palette.textPrimary}>
              {pick('Gravity Weight (mg)', 'Gaya Berat (mg)', '重力 (mg)')}
            </text>

            <circle cx={6} cy={25} r={4.2} fill="#10b981" />
            <text x={18} y={29} fill={palette.textPrimary}>
              {pick('Normal Force (N)', 'Gaya Normal (N)', '垂直抗力 (N)')}
            </text>

            <circle cx={6} cy={46} r={4.2} fill="#f59e0b" />
            <text x={18} y={50} fill={palette.textPrimary}>
              {inputs.mode === 'inclined-plane'
                ? pick('Parallel Gravity (Fp)', 'Gravitasi Sejajar (Fp)', '斜面平行成分 (Fp)')
                : pick('Splitting Force (Fsplit)', 'Gaya Belah (Fsplit)', '分割力 (Fsplit)')}
            </text>

            <circle cx={6} cy={67} r={4.2} fill="#8b5cf6" />
            <text x={18} y={71} fill={palette.textPrimary}>
              {pick('Friction (f = μN)', 'Gesekan (f = μN)', '摩擦力 (f = μN)')}
            </text>

            <circle cx={6} cy={88} r={4.2} fill="#0ea5e9" />
            <text x={18} y={92} fill={palette.textPrimary}>
              {pick('Applied Force (Fapp)', 'Gaya Luar (Fapp)', '外力 (Fapp)')}
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}
