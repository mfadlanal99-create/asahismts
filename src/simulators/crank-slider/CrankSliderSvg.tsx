import { useMemo } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import {
  sampleKinematicsCurve,
  type CrankSliderInputs,
  type CrankSliderMetrics,
} from './crankSliderPhysics';

interface CrankSliderSvgProps {
  inputs: CrankSliderInputs;
  metrics: CrankSliderMetrics;
}

interface ForceVectorProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  label: string;
  labelX?: number;
  labelY?: number;
  labelWidth?: number;
  dashed?: boolean;
}

function ForceVector({
  x1,
  y1,
  x2,
  y2,
  color,
  label,
  labelX,
  labelY,
  labelWidth = 74,
  dashed = false,
}: ForceVectorProps) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 6) return null;

  const ux = dx / len;
  const uy = dy / len;
  const headLen = Math.min(12, Math.max(8, len * 0.28));
  const headWidth = 5.2;

  const tipX = x2;
  const tipY = y2;
  const baseX = tipX - ux * headLen;
  const baseY = tipY - uy * headLen;
  const perpX = -uy * headWidth;
  const perpY = ux * headWidth;
  const notchX = tipX - ux * (headLen * 0.78);
  const notchY = tipY - uy * (headLen * 0.78);

  const lx = labelX ?? tipX + ux * 24;
  const ly = labelY ?? tipY + uy * 20;

  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={notchX}
        y2={notchY}
        stroke="var(--md-surface-container-lowest)"
        strokeOpacity={0.75}
        strokeWidth={5.2}
        strokeLinecap="round"
      />
      <line
        x1={x1}
        y1={y1}
        x2={notchX}
        y2={notchY}
        stroke={color}
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeDasharray={dashed ? '5 4' : undefined}
      />
      <polygon
        points={`${tipX},${tipY} ${baseX + perpX},${baseY + perpY} ${notchX},${notchY} ${baseX - perpX},${baseY - perpY}`}
        fill={color}
      />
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

export function CrankSliderSvg({ inputs, metrics }: CrankSliderSvgProps) {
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

  const samples = useMemo(() => sampleKinematicsCurve(inputs, 72), [inputs]);

  // Mechanism layout coordinates (viewBox 840 x 480)
  const crankX = 185;
  const crankY = 175;
  const pxPerMm = 0.85;

  const rPx = inputs.crankRadiusMm * pxPerMm;
  const pinX = crankX + metrics.crankPinXMm * pxPerMm;
  const pinY = crankY - metrics.crankPinYMm * pxPerMm;

  const lineY = crankY - metrics.effectiveOffsetMm * pxPerMm;
  const pistonX = crankX + metrics.pistonPosMm * pxPerMm;
  const tdcX = crankX + metrics.tdcMm * pxPerMm;
  const bdcX = crankX + metrics.bdcMm * pxPerMm;

  // Crank angle arc
  const arcR = Math.min(34, rPx * 0.52);
  const arcEndX = crankX + arcR * Math.cos(metrics.thetaRad);
  const arcEndY = crankY - arcR * Math.sin(metrics.thetaRad);
  const largeArc = inputs.crankAngleDeg > 180 ? 1 : 0;

  // Kinematic plot coordinates (bottom panel: x=36..804, y=322..462)
  const plotX0 = 54;
  const plotW = 736;
  const plotY0 = 350;
  const plotH = 86;
  const plotMidY = plotY0 + plotH / 2;

  const maxV = Math.max(
    0.1,
    ...samples.map((s) => Math.abs(s.velocityMs))
  );

  const posPath = samples
    .map((s, idx) => {
      const px = plotX0 + (s.angleDeg / 360) * plotW;
      const py = plotY0 + plotH - s.posNorm * plotH;
      return `${idx === 0 ? 'M' : 'L'} ${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join(' ');

  const velPath = samples
    .map((s, idx) => {
      const px = plotX0 + (s.angleDeg / 360) * plotW;
      const py = plotMidY - (s.velocityMs / maxV) * (plotH * 0.44);
      return `${idx === 0 ? 'M' : 'L'} ${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join(' ');

  const cursorX = plotX0 + ((inputs.crankAngleDeg % 360) / 360) * plotW;
  const curPosNorm =
    metrics.strokeMm > 0
      ? Math.max(0, Math.min(1, (metrics.pistonPosMm - metrics.bdcMm) / metrics.strokeMm))
      : 0.5;
  const cursorPosY = plotY0 + plotH - curPosNorm * plotH;
  const cursorVelY = plotMidY - (metrics.velocityMs / maxV) * (plotH * 0.44);

  const modeLabel =
    inputs.mode === 'inline'
      ? pick('IN-LINE SLIDER-CRANK', 'ENGKOL-PELUNCUR SEBARIS', 'インライン・スライダクランク')
      : inputs.mode === 'offset'
        ? pick('OFFSET QUICK-RETURN', 'OFFSET QUICK-RETURN', 'オフセット早戻り機構')
        : pick('SCOTCH YOKE (SHM)', 'SCOTCH YOKE (SHM)', 'スコッチヨーク (単振動)');

  // Velocity vector scaling
  const velArrowLen =
    Math.abs(metrics.velocityMs) > 0.03
      ? Math.sign(metrics.velocityMs) * (24 + (Math.abs(metrics.velocityMs) / maxV) * 42)
      : 0;

  // Sidewall & Load vector scaling
  const sideArrowLen =
    Math.abs(metrics.sidewallForceN) > 5
      ? Math.sign(metrics.sidewallForceN) *
        Math.min(54, 18 + (Math.abs(metrics.sidewallForceN) / 800) * 36)
      : 0;

  const loadArrowLen =
    inputs.appliedLoadN > 10
      ? Math.min(72, 26 + (inputs.appliedLoadN / 2000) * 46)
      : 0;

  return (
    <div className="overflow-hidden rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container-lowest)]">
      {/* CAD Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--md-outline-variant)]/50 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--md-on-surface)]">
            {pick(
              'Reciprocating Linkage & Kinematics CAD',
              'CAD Mekanisme Engkol & Kinematika',
              '往復リンク機構＆運動学 CAD'
            )}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-100 px-2.5 py-0.5 text-[11px] font-bold text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-300">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
            {modeLabel}
          </span>
        </div>

        <div className="text-xs text-[var(--md-on-surface-variant)]">
          {pick('Speed:', 'Putaran:', '回転数:')}{' '}
          <span className="font-mono font-semibold text-[var(--md-on-surface)]">
            {inputs.rpm} RPM
          </span>
          {' · '}
          {pick('Stroke:', 'Langkah:', '行程:')}{' '}
          <span className="font-mono font-semibold text-[var(--md-primary)]">
            {metrics.strokeMm.toFixed(1)} mm
          </span>
          {' · '}
          {pick('Torque:', 'Torsi:', 'トルク:')}{' '}
          <span className="font-mono font-semibold text-sky-600 dark:text-sky-400">
            {metrics.crankTorqueNm.toFixed(1)} N·m
          </span>
        </div>
      </div>

      <svg
        viewBox="0 0 840 480"
        className="h-auto w-full select-none"
        role="img"
        aria-label={pick(
          'Slider-Crank and Scotch Yoke CAD Diagram',
          'Diagram CAD Engkol-Peluncur dan Scotch Yoke',
          'スライダクランク＆スコッチヨーク CAD 図'
        )}
      >
        <defs>
          <pattern id="csCadGrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke={palette.grid} strokeWidth="0.8" />
          </pattern>

          <filter id="csDropShadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow
              dx="0"
              dy="3"
              stdDeviation="3"
              floodColor="#000000"
              floodOpacity={isDark ? 0.45 : 0.16}
            />
          </filter>

          <linearGradient id="csSteelGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isDark ? '#64748b' : '#e2e8f0'} />
            <stop offset="50%" stopColor={isDark ? '#475569' : '#cbd5e1'} />
            <stop offset="100%" stopColor={isDark ? '#334155' : '#94a3b8'} />
          </linearGradient>

          <linearGradient id="csCastIronGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isDark ? '#475569' : '#94a3b8'} />
            <stop offset="100%" stopColor={isDark ? '#1e293b' : '#475569'} />
          </linearGradient>

          <linearGradient id="csBronzeGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>

          <linearGradient id="csPistonGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isDark ? '#94a3b8' : '#f1f5f9'} />
            <stop offset="50%" stopColor={isDark ? '#64748b' : '#cbd5e1'} />
            <stop offset="100%" stopColor={isDark ? '#475569' : '#94a3b8'} />
          </linearGradient>
        </defs>

        {/* Background + Blueprint Grid */}
        <rect width="840" height="480" fill={palette.bg} />
        <rect width="840" height="480" fill="url(#csCadGrid)" />

        {/* Crankcase Pedestal & Base */}
        <g filter="url(#csDropShadow)">
          <path
            d={`M ${crankX - 42},290 L ${crankX - 24},${crankY} A 24,24 0 0,1 ${crankX + 24},${crankY} L ${crankX + 42},290 Z`}
            fill="url(#csCastIronGrad)"
            stroke={palette.steelStroke}
            strokeWidth={1.6}
          />
          <rect
            x={crankX - 58}
            y={288}
            width={116}
            height={12}
            rx={3}
            fill="url(#csSteelGrad)"
            stroke={palette.steelStroke}
            strokeWidth={1.4}
          />
        </g>

        {/* Centerlines (Crank axis + Offset cylinder axis) */}
        <line
          x1={75}
          y1={crankY}
          x2={740}
          y2={crankY}
          stroke={palette.textMuted}
          strokeOpacity={0.35}
          strokeWidth={1}
          strokeDasharray="6 4"
        />
        {Math.abs(metrics.effectiveOffsetMm) > 0.5 && (
          <g>
            <line
              x1={crankX}
              y1={lineY}
              x2={740}
              y2={lineY}
              stroke="#0ea5e9"
              strokeOpacity={0.55}
              strokeWidth={1.2}
              strokeDasharray="5 3"
            />
            <text
              x={92}
              y={lineY + 4}
              fontSize={9.5}
              fontWeight={700}
              fontFamily="monospace"
              fill="#0ea5e9"
            >
              e={metrics.effectiveOffsetMm}mm
            </text>
          </g>
        )}

        {/* Crankpin Orbit Circle */}
        <circle
          cx={crankX}
          cy={crankY}
          r={rPx}
          fill="none"
          stroke={palette.textMuted}
          strokeOpacity={0.4}
          strokeWidth={1.2}
          strokeDasharray="4 4"
        />

        {/* Crank Angle Arc */}
        {inputs.crankAngleDeg > 2 && (
          <path
            d={`M ${crankX + arcR},${crankY} A ${arcR},${arcR} 0 ${largeArc},0 ${arcEndX},${arcEndY}`}
            fill="none"
            stroke="#0ea5e9"
            strokeWidth={2}
          />
        )}
        <rect
          x={crankX - 88}
          y={crankY - 12}
          width={52}
          height={20}
          rx={6}
          fill={palette.panelFill}
          stroke="#0ea5e9"
          strokeOpacity={0.65}
        />
        <text
          x={crankX - 62}
          y={crankY + 1.5}
          textAnchor="middle"
          fontSize={10}
          fontWeight={800}
          fontFamily="monospace"
          fill="#0ea5e9"
        >
          θ={Math.round(inputs.crankAngleDeg)}°
        </text>

        {/* Cutaway Cylinder Liner & TDC/BDC Datum Markers */}
        <g>
          {/* Upper & Lower Cylinder Walls */}
          <rect
            x={bdcX - 38}
            y={lineY - 38}
            width={tdcX - bdcX + 94}
            height={10}
            rx={2}
            fill="url(#csCastIronGrad)"
            stroke={palette.steelStroke}
            strokeWidth={1.3}
          />
          <rect
            x={bdcX - 38}
            y={lineY + 28}
            width={tdcX - bdcX + 94}
            height={10}
            rx={2}
            fill="url(#csCastIronGrad)"
            stroke={palette.steelStroke}
            strokeWidth={1.3}
          />
          {/* BDC & TDC Markers above cylinder */}
          <line
            x1={bdcX}
            y1={lineY - 52}
            x2={bdcX}
            y2={lineY - 38}
            stroke={palette.textMuted}
            strokeWidth={1.2}
            strokeDasharray="2 2"
          />
          <text
            x={bdcX}
            y={lineY - 57}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={800}
            fontFamily="monospace"
            fill={palette.textMuted}
          >
            BDC
          </text>

          <line
            x1={tdcX}
            y1={lineY - 52}
            x2={tdcX}
            y2={lineY - 38}
            stroke={palette.textMuted}
            strokeWidth={1.2}
            strokeDasharray="2 2"
          />
          <text
            x={tdcX}
            y={lineY - 57}
            textAnchor="middle"
            fontSize={9.5}
            fontWeight={800}
            fontFamily="monospace"
            fill={palette.textMuted}
          >
            TDC
          </text>
        </g>

        {/* Rotating Counterweighted Crank Web */}
        <g filter="url(#csDropShadow)">
          <g transform={`translate(${crankX}, ${crankY}) rotate(${-inputs.crankAngleDeg})`}>
            {/* Counterweight lobe */}
            <path
              d={`M -26,-16 A 26,26 0 0,0 -26,16 L 0,10 L 0,-10 Z`}
              fill="url(#csCastIronGrad)"
              stroke={palette.steelStroke}
              strokeWidth={1.4}
            />
            {/* Crank arm */}
            <rect
              x={-8}
              y={-9}
              width={rPx + 16}
              height={18}
              rx={9}
              fill="url(#csSteelGrad)"
              stroke={palette.steelStroke}
              strokeWidth={1.6}
            />
          </g>
          {/* Main Crankshaft Journal */}
          <circle
            cx={crankX}
            cy={crankY}
            r={12}
            fill="url(#csBronzeGrad)"
            stroke={palette.steelDark}
            strokeWidth={1.8}
          />
          <circle cx={crankX} cy={crankY} r={4.5} fill={palette.steelDark} />
        </g>

        {/* Connecting Rod (Inline/Offset) OR Slotted Scotch Yoke */}
        {inputs.mode === 'scotch-yoke' ? (
          <g filter="url(#csDropShadow)">
            {/* Horizontal piston rod from yoke to piston */}
            <rect
              x={pinX}
              y={lineY - 5}
              width={Math.max(10, pistonX - pinX)}
              height={10}
              fill="url(#csSteelGrad)"
              stroke={palette.steelStroke}
              strokeWidth={1.4}
            />
            {/* Vertical slotted yoke */}
            <rect
              x={pinX - 11}
              y={crankY - rPx - 14}
              width={22}
              height={rPx * 2 + 28}
              rx={8}
              fill="url(#csCastIronGrad)"
              stroke={palette.steelStroke}
              strokeWidth={1.6}
            />
            <rect
              x={pinX - 5}
              y={crankY - rPx - 4}
              width={10}
              height={rPx * 2 + 8}
              rx={5}
              fill={palette.bg}
              stroke={palette.steelStroke}
              strokeWidth={1}
            />
          </g>
        ) : (
          <g filter="url(#csDropShadow)">
            {/* Forged Connecting Rod */}
            <line
              x1={pinX}
              y1={pinY}
              x2={pistonX}
              y2={lineY}
              stroke={palette.steelStroke}
              strokeWidth={13}
              strokeLinecap="round"
            />
            <line
              x1={pinX}
              y1={pinY}
              x2={pistonX}
              y2={lineY}
              stroke={isDark ? '#64748b' : '#cbd5e1'}
              strokeWidth={9}
              strokeLinecap="round"
            />
            <line
              x1={pinX}
              y1={pinY}
              x2={pistonX}
              y2={lineY}
              stroke={isDark ? '#334155' : '#94a3b8'}
              strokeWidth={3}
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Crankpin Bronze Bearing */}
        <circle
          cx={pinX}
          cy={pinY}
          r={8}
          fill="url(#csBronzeGrad)"
          stroke={palette.steelDark}
          strokeWidth={1.6}
        />

        {/* Crosshead Piston */}
        <g filter="url(#csDropShadow)">
          <rect
            x={pistonX - 24}
            y={lineY - 26}
            width={48}
            height={52}
            rx={5}
            fill="url(#csPistonGrad)"
            stroke={palette.steelStroke}
            strokeWidth={1.8}
          />
          {/* Compression Rings */}
          <line
            x1={pistonX + 12}
            y1={lineY - 25}
            x2={pistonX + 12}
            y2={lineY + 25}
            stroke={palette.steelDark}
            strokeWidth={2}
          />
          <line
            x1={pistonX + 18}
            y1={lineY - 25}
            x2={pistonX + 18}
            y2={lineY + 25}
            stroke={palette.steelDark}
            strokeWidth={2}
          />
          {/* Wrist Pin */}
          <circle
            cx={pistonX}
            cy={lineY}
            r={7}
            fill="url(#csBronzeGrad)"
            stroke={palette.steelDark}
            strokeWidth={1.5}
          />
        </g>

        {/* Custom Force & Velocity Vectors (Zero Overlapping Labels) */}
        {/* 1. Applied Piston Load Fp (pushing left on piston crown) */}
        {loadArrowLen > 0 && (
          <ForceVector
            x1={pistonX + 26 + loadArrowLen}
            y1={lineY}
            x2={pistonX + 26}
            y2={lineY}
            color="#f43f5e"
            label={`Fp ${inputs.appliedLoadN.toFixed(0)}N`}
            labelX={pistonX + 26 + loadArrowLen + 44}
            labelY={lineY}
            labelWidth={74}
          />
        )}

        {/* 2. Piston Velocity Vector v (above piston, clear of TDC/BDC) */}
        {Math.abs(velArrowLen) > 4 && (
          <ForceVector
            x1={pistonX}
            y1={lineY - 82}
            x2={pistonX + velArrowLen}
            y2={lineY - 82}
            color="#10b981"
            label={`v ${metrics.velocityMs.toFixed(2)}m/s`}
            labelX={pistonX}
            labelY={lineY - 104}
            labelWidth={84}
          />
        )}

        {/* 3. Sidewall Normal Force F_side (below piston) */}
        {Math.abs(sideArrowLen) > 4 && (
          <ForceVector
            x1={pistonX}
            y1={lineY + 30}
            x2={pistonX}
            y2={lineY + 30 + (sideArrowLen > 0 ? -Math.abs(sideArrowLen) : Math.abs(sideArrowLen))}
            color="#8b5cf6"
            label={`Fside ${Math.abs(metrics.sidewallForceN).toFixed(0)}N`}
            labelX={pistonX}
            labelY={lineY + 94}
            labelWidth={86}
          />
        )}

        {/* Live Mini Kinematic Curve Panel (Bottom: x(theta) & v(theta)) */}
        <g transform="translate(0, 0)">
          <rect
            x={26}
            y={316}
            width={788}
            height={148}
            rx={16}
            fill={palette.panelFill}
            stroke={palette.panelStroke}
            strokeWidth={1.2}
          />
          <text
            x={44}
            y={336}
            fontSize={10}
            fontWeight={800}
            letterSpacing={0.7}
            fill={palette.textMuted}
          >
            {pick(
              'LIVE KINEMATIC CYCLE (0°–360°)',
              'SIKLUS KINEMATIKA LANGSUNG (0°–360°)',
              'リアルタイム運動サイクル (0°–360°)'
            )}
          </text>

          {/* Curve Legend */}
          <circle cx={520} cy={332} r={4} fill="#0ea5e9" />
          <text x={529} y={336} fontSize={10} fontWeight={700} fill={palette.textPrimary}>
            {pick('Position x(θ)', 'Posisi x(θ)', '位置 x(θ)')}
          </text>
          <circle cx={635} cy={332} r={4} fill="#10b981" />
          <text x={644} y={336} fontSize={10} fontWeight={700} fill={palette.textPrimary}>
            {pick('Velocity v(θ)', 'Kecepatan v(θ)', '速度 v(θ)')}
          </text>

          {/* Zero velocity midline */}
          <line
            x1={plotX0}
            y1={plotMidY}
            x2={plotX0 + plotW}
            y2={plotMidY}
            stroke={palette.textMuted}
            strokeOpacity={0.35}
            strokeDasharray="4 4"
          />

          {/* Position & Velocity Curves */}
          <path d={posPath} fill="none" stroke="#0ea5e9" strokeWidth={2.4} />
          <path
            d={velPath}
            fill="none"
            stroke="#10b981"
            strokeWidth={2}
            strokeDasharray="5 3"
          />

          {/* Live Cursor Line & Dots */}
          <line
            x1={cursorX}
            y1={plotY0}
            x2={cursorX}
            y2={plotY0 + plotH}
            stroke="#f59e0b"
            strokeWidth={1.6}
          />
          <circle cx={cursorX} cy={cursorPosY} r={4.5} fill="#0ea5e9" stroke="#ffffff" strokeWidth={1.4} />
          <circle cx={cursorX} cy={cursorVelY} r={4.5} fill="#10b981" stroke="#ffffff" strokeWidth={1.4} />

          {/* X-axis Degree Labels */}
          {[0, 90, 180, 270, 360].map((deg) => {
            const ax = plotX0 + (deg / 360) * plotW;
            return (
              <text
                key={deg}
                x={ax}
                y={454}
                textAnchor="middle"
                fontSize={9.5}
                fontWeight={700}
                fontFamily="monospace"
                fill={palette.textMuted}
              >
                {deg === 0 ? '0° TDC' : deg === 180 ? '180° BDC' : `${deg}°`}
              </text>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
