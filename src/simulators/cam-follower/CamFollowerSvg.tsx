import { useMemo } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import type { CamFollowerAnalysis } from './camFollowerPhysics';

interface CamFollowerSvgProps {
  analysis: CamFollowerAnalysis;
}

const SVG_W = 860;
const SVG_H = 470;

function CustomForceArrow({
  x1,
  y1,
  x2,
  y2,
  color,
  glowColor,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  glowColor: string;
}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 12) return null;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  const headLen = 12;
  const headHalfW = 6.5;
  const shaftHalfW = 2.2;
  const neckX = x2 - ux * headLen;
  const neckY = y2 - uy * headLen;

  const d = [
    `M ${x1 + nx * shaftHalfW} ${y1 + ny * shaftHalfW}`,
    `L ${neckX + nx * shaftHalfW} ${neckY + ny * shaftHalfW}`,
    `L ${neckX + nx * headHalfW} ${neckY + ny * headHalfW}`,
    `L ${x2} ${y2}`,
    `L ${neckX - nx * headHalfW} ${neckY - ny * headHalfW}`,
    `L ${neckX - nx * shaftHalfW} ${neckY - ny * shaftHalfW}`,
    `L ${x1 - nx * shaftHalfW} ${y1 - ny * shaftHalfW}`,
    'Z',
  ].join(' ');

  return (
    <g>
      <path
        d={d}
        fill={glowColor}
        stroke={glowColor}
        strokeWidth="3"
        strokeLinejoin="round"
        opacity="0.45"
      />
      <path d={d} fill={color} strokeLinejoin="round" />
    </g>
  );
}

export function CamFollowerSvg({ analysis }: CamFollowerSvgProps) {
  const { theme } = useTheme();
  const { pick } = useLanguage();
  const isDark = theme === 'dark';

  const {
    inputs,
    rollerRadiusMm,
    liftMm,
    velocityMmS,
    pressureAngleDeg,
    springForceN,
    normalForceN,
    driveTorqueNm,
    contourPoints,
    pitchCurvePoints,
    kinematicCurve,
    maxVelocityMmS,
  } = analysis;

  const { profile, baseRadiusMm, maxLiftMm, camAngleDeg } = inputs;

  // Theme-aware CAD engineering palette
  const palette = useMemo(
    () => ({
      bg: 'var(--md-surface-container-lowest)',
      grid: 'var(--md-outline-variant)',
      cardFill: 'var(--md-surface-container)',
      cardStroke: 'var(--md-outline-variant)',
      textPrimary: 'var(--md-on-surface)',
      textSecondary: 'var(--md-on-surface-variant)',
      steelStroke: isDark ? '#94a3b8' : '#475569',
      liftColor: isDark ? '#fbbf24' : '#d97706',
      liftGlow: isDark ? 'rgba(251, 191, 36, 0.25)' : 'rgba(217, 119, 6, 0.16)',
      velColor: isDark ? '#38bdf8' : '#0284c7',
      velGlow: isDark ? 'rgba(56, 189, 248, 0.25)' : 'rgba(2, 132, 199, 0.16)',
      normalColor: isDark ? '#fb7185' : '#e11d48',
      normalGlow: isDark ? 'rgba(251, 113, 133, 0.28)' : 'rgba(225, 29, 72, 0.16)',
      safeColor: isDark ? '#34d399' : '#059669',
      dimLine: isDark ? '#64748b' : '#94a3b8',
    }),
    [isDark]
  );

  // Mechanism geometry (Left half)
  const camCx = 228;
  const camCy = 315;
  const pxPerMm = 1.45;

  const rollerRPx = rollerRadiusMm * pxPerMm;
  const baseRPx = baseRadiusMm * pxPerMm;
  const contactY = camCy - (baseRadiusMm + liftMm) * pxPerMm;
  const rollerCenterY = contactY - rollerRPx;

  // Guide bushing housing fixed above max cam reach
  const guideTopY = 122;
  const guideBotY = 166;
  const stemTopY = rollerCenterY - 122;
  const springTopY = guideTopY - 4;
  const springBotY = Math.max(springTopY + 18, rollerCenterY - 38);

  // Build SVG paths for cam contour & pitch curve
  // Local angle a=0 is straight UP (-Y), increasing CCW so CW rotation by camAngleDeg brings angle=camAngleDeg to TOP.
  const camPath = useMemo(() => {
    return (
      contourPoints
        .map((pt, idx) => {
          const rad = (pt.angleDeg * Math.PI) / 180;
          const x = -pt.rMm * pxPerMm * Math.sin(rad);
          const y = -pt.rMm * pxPerMm * Math.cos(rad);
          return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
        })
        .join(' ') + ' Z'
    );
  }, [contourPoints, pxPerMm]);

  const pitchPath = useMemo(() => {
    return (
      pitchCurvePoints
        .map((pt, idx) => {
          const rad = (pt.angleDeg * Math.PI) / 180;
          const x = -pt.rMm * pxPerMm * Math.sin(rad);
          const y = -pt.rMm * pxPerMm * Math.cos(rad);
          return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
        })
        .join(' ') + ' Z'
    );
  }, [pitchCurvePoints, pxPerMm]);

  // Helical return spring path
  const springPath = useMemo(() => {
    const coils = 7;
    const h = springBotY - springTopY;
    const step = h / (coils * 2);
    const w = 13;
    const pts: string[] = [`M 0 ${springTopY.toFixed(1)}`];
    for (let i = 0; i < coils * 2; i++) {
      const y = springTopY + (i + 0.5) * step;
      const x = i % 2 === 0 ? w : -w;
      pts.push(`L ${x} ${y.toFixed(1)}`);
    }
    pts.push(`L 0 ${springBotY.toFixed(1)}`);
    return pts.join(' ');
  }, [springTopY, springBotY]);

  // Normal contact force arrow geometry at pressure angle alpha
  const alphaRad = (pressureAngleDeg * Math.PI) / 180;
  const normalArrowLen = 58;
  const fnEndX = camCx + normalArrowLen * Math.sin(alphaRad);
  const fnEndY = contactY - normalArrowLen * Math.cos(alphaRad);

  // Right-side Kinematic Chart geometry
  const chartX = 486;
  const chartW = 346;
  const liftYTop = 98;
  const liftH = 128;
  const velYTop = 266;
  const velH = 138;
  const velMidY = velYTop + velH / 2;

  const liftChartPath = useMemo(() => {
    return kinematicCurve
      .map((s, idx) => {
        const x = chartX + (s.angleDeg / 360) * chartW;
        const y = liftYTop + liftH - (s.liftMm / Math.max(1, maxLiftMm)) * liftH;
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }, [kinematicCurve, maxLiftMm]);

  const liftAreaPath = useMemo(() => {
    return `${liftChartPath} L ${(chartX + chartW).toFixed(1)} ${liftYTop + liftH} L ${chartX} ${liftYTop + liftH} Z`;
  }, [liftChartPath]);

  const velChartPath = useMemo(() => {
    const scale = (velH / 2 - 10) / Math.max(1, maxVelocityMmS);
    return kinematicCurve
      .map((s, idx) => {
        const x = chartX + (s.angleDeg / 360) * chartW;
        const y = velMidY - s.velocityMmS * scale;
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }, [kinematicCurve, maxVelocityMmS, velMidY]);

  const cursorX = chartX + (camAngleDeg / 360) * chartW;
  const cursorLiftY =
    liftYTop + liftH - (liftMm / Math.max(1, maxLiftMm)) * liftH;
  const cursorVelY =
    velMidY - (velocityMmS / Math.max(1, maxVelocityMmS)) * (velH / 2 - 10);

  const isPressureHigh = Math.abs(pressureAngleDeg) > 30;
  const alphaColor = isPressureHigh ? palette.normalColor : palette.safeColor;

  return (
    <div className="relative w-full overflow-hidden rounded-[24px] border border-[var(--md-outline-variant)] shadow-sm">
      <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} className="block h-auto w-full select-none">
        <defs>
          <pattern id="camCadGrid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke={palette.grid}
              strokeWidth="0.6"
              opacity="0.4"
            />
            <path
              d="M 140 0 L 0 0 0 140"
              fill="none"
              stroke={palette.grid}
              strokeWidth="1"
              opacity="0.55"
            />
          </pattern>

          <linearGradient id="camSteelGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isDark ? '#64748b' : '#e2e8f0'} />
            <stop offset="50%" stopColor={isDark ? '#334155' : '#94a3b8'} />
            <stop offset="100%" stopColor={isDark ? '#1e293b' : '#64748b'} />
          </linearGradient>

          <linearGradient id="bronzeBushGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#92400e" />
            <stop offset="35%" stopColor="#f59e0b" />
            <stop offset="70%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>

          <linearGradient id="liftFillGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={palette.liftColor} stopOpacity="0.32" />
            <stop offset="100%" stopColor={palette.liftColor} stopOpacity="0.02" />
          </linearGradient>

          <filter id="camShadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow
              dx="0"
              dy="3"
              stdDeviation="3"
              floodColor="#000000"
              floodOpacity={isDark ? '0.45' : '0.16'}
            />
          </filter>
        </defs>

        {/* Background */}
        <rect width={SVG_W} height={SVG_H} fill={palette.bg} />
        <rect width={SVG_W} height={SVG_H} fill="url(#camCadGrid)" opacity="0.4" />

        {/* Header Title */}
        <g transform="translate(22, 18)">
          <text
            x="0"
            y="14"
            fill={palette.textPrimary}
            fontSize="13.5"
            fontWeight="800"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            {profile === 'eccentric'
              ? pick('ECCENTRIC SHM CAM & ROLLER FOLLOWER', 'CAM EKSENTRIK SHM & ROLLER FOLLOWER', '偏心単振動カム＆ローラーフォロワー')
              : profile === 'pear'
              ? pick('PEAR DWELL-RISE-FALL CAM', 'CAM PIR DWELL-NAIK-TURUN', '洋ナシ形 停留・上昇・下降カム')
              : profile === 'heart'
              ? pick('HEART CONSTANT-VELOCITY CAM', 'CAM HATI KECEPATAN KONSTAN', 'ハート形 等速カム')
              : pick('SNAIL QUICK-DROP CAM', 'CAM SIPUT JATUH CEPAT', 'うずまき急降下カム')}
          </text>
          <text
            x="0"
            y="32"
            fill={palette.textSecondary}
            fontSize="10.5"
            fontFamily="var(--font-mono), ui-monospace, monospace"
          >
            {`θ = ${camAngleDeg.toFixed(0)}°  |  s(θ) = ${liftMm.toFixed(1)} mm  |  v(θ) = ${velocityMmS.toFixed(0)} mm/s`}
          </text>
        </g>

        {/* Top-Right Status Pill */}
        <g transform={`translate(${SVG_W - 355}, 16)`} filter="url(#camShadow)">
          <rect
            width="335"
            height="42"
            rx="12"
            fill={palette.cardFill}
            stroke={alphaColor}
            strokeWidth="1.4"
          />
          <circle cx="16" cy="21" r="4.5" fill={alphaColor} />
          <text
            x="28"
            y="18"
            fill={alphaColor}
            fontSize="10.5"
            fontWeight="800"
            fontFamily="var(--font-mono), ui-monospace, monospace"
          >
            {`α = ${pressureAngleDeg.toFixed(1)}° ${
              isPressureHigh
                ? pick('(HIGH THRUST)', '(GESEKAN TINGGI)', '(圧力角過大)')
                : pick('(OPTIMAL ≤ 30°)', '(OPTIMAL ≤ 30°)', '(適正範囲)')
            }`}
          </text>
          <text
            x="28"
            y="33"
            fill={palette.textSecondary}
            fontSize="10"
            fontWeight="700"
            fontFamily="var(--font-mono), ui-monospace, monospace"
          >
            {`Fₙ = ${normalForceN.toFixed(0)} N  |  T = ${driveTorqueNm.toFixed(2)} N·m`}
          </text>
        </g>

        {/* === LEFT MECHANISM VIEW === */}
        {/* Vertical follower axis datum */}
        <line
          x1={camCx}
          y1={76}
          x2={camCx}
          y2={445}
          stroke={palette.dimLine}
          strokeWidth="1"
          strokeDasharray="5 4"
          opacity="0.55"
        />

        {/* Rotating Cam Assembly */}
        <g transform={`translate(${camCx}, ${camCy}) rotate(${camAngleDeg})`}>
          {/* Base Circle reference */}
          <circle
            cx="0"
            cy="0"
            r={baseRPx}
            fill="none"
            stroke={palette.dimLine}
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.55"
          />
          {/* Pitch Curve (dashed) */}
          <path
            d={pitchPath}
            fill="none"
            stroke={palette.velColor}
            strokeWidth="1.2"
            strokeDasharray="4 3"
            opacity="0.6"
          />
          {/* Machined Cam Body */}
          <path
            d={camPath}
            fill="url(#camSteelGrad)"
            stroke={palette.steelStroke}
            strokeWidth="2.2"
            filter="url(#camShadow)"
          />
          {/* Cam Hub & Keyway */}
          <circle
            cx="0"
            cy="0"
            r="16"
            fill={isDark ? '#1e293b' : '#cbd5e1'}
            stroke={palette.steelStroke}
            strokeWidth="2"
          />
          <rect
            x="-3.5"
            y="-19"
            width="7"
            height="6"
            rx="1"
            fill={palette.liftColor}
          />
          <circle cx="0" cy="0" r="6" fill={palette.steelStroke} />
        </g>

        {/* Drive Torque Arc around Cam Hub */}
        {Math.abs(driveTorqueNm) > 0.05 && (
          <g transform={`translate(${camCx}, ${camCy})`}>
            <path
              d="M -26 -14 A 30 30 0 0 1 26 -14"
              fill="none"
              stroke={palette.liftColor}
              strokeWidth="2.4"
              opacity="0.9"
            />
            <polygon points="26,-14 19,-18 22,-9" fill={palette.liftColor} />
          </g>
        )}

        {/* Fixed Bronze Guide Bushing Housing */}
        <g transform={`translate(${camCx}, 0)`} filter="url(#camShadow)">
          <rect
            x="-26"
            y={guideTopY}
            width="52"
            height={guideBotY - guideTopY}
            rx="4"
            fill="url(#bronzeBushGrad)"
            stroke="#78350f"
            strokeWidth="1.5"
          />
          {/* Mounting ears */}
          <rect
            x="-42"
            y={guideTopY + 12}
            width="16"
            height="20"
            rx="2"
            fill="url(#camSteelGrad)"
            stroke={palette.steelStroke}
            strokeWidth="1.2"
          />
          <rect
            x="26"
            y={guideTopY + 12}
            width="16"
            height="20"
            rx="2"
            fill="url(#camSteelGrad)"
            stroke={palette.steelStroke}
            strokeWidth="1.2"
          />
          <circle cx="-34" cy={guideTopY + 22} r="2.2" fill={palette.steelStroke} />
          <circle cx="34" cy={guideTopY + 22} r="2.2" fill={palette.steelStroke} />
        </g>

        {/* Reciprocating Follower Stem, Spring & Roller */}
        <g transform={`translate(${camCx}, 0)`}>
          {/* Follower Stem */}
          <rect
            x="-6"
            y={stemTopY}
            width="12"
            height={rollerCenterY - stemTopY}
            rx="3"
            fill="url(#camSteelGrad)"
            stroke={palette.steelStroke}
            strokeWidth="1.5"
          />
          {/* Spring Retainer Collar */}
          <rect
            x="-18"
            y={springBotY}
            width="36"
            height="8"
            rx="2"
            fill={palette.liftColor}
            stroke="#78350f"
            strokeWidth="1.2"
          />
          {/* Helical Return Spring */}
          <path
            d={springPath}
            fill="none"
            stroke={palette.steelStroke}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Roller Clevis & Bearing Wheel */}
          <circle
            cx="0"
            cy={rollerCenterY}
            r={rollerRPx}
            fill="url(#camSteelGrad)"
            stroke={palette.velColor}
            strokeWidth="2.2"
            filter="url(#camShadow)"
          />
          <circle
            cx="0"
            cy={rollerCenterY}
            r={rollerRPx * 0.42}
            fill={palette.velColor}
          />
        </g>

        {/* Custom Sculpted Normal Contact Force Vector (F_n) */}
        <CustomForceArrow
          x1={camCx}
          y1={contactY}
          x2={fnEndX}
          y2={fnEndY}
          color={palette.normalColor}
          glowColor={palette.normalGlow}
        />
        <g transform={`translate(${camCx + 52}, ${contactY - 24})`}>
          <rect
            width="88"
            height="20"
            rx="8"
            fill={palette.cardFill}
            stroke={palette.normalColor}
            strokeWidth="1.2"
          />
          <text
            x="44"
            y="13.5"
            textAnchor="middle"
            fill={palette.normalColor}
            fontSize="10"
            fontWeight="800"
            fontFamily="var(--font-mono), ui-monospace, monospace"
          >
            {`Fₙ = ${normalForceN.toFixed(0)} N`}
          </text>
        </g>

        {/* Spring Force Pill on Left of Stem */}
        <g transform={`translate(${camCx - 134}, ${springBotY - 12})`}>
          <rect
            width="94"
            height="20"
            rx="8"
            fill={palette.cardFill}
            stroke={palette.liftColor}
            strokeWidth="1.2"
          />
          <text
            x="47"
            y="13.5"
            textAnchor="middle"
            fill={palette.liftColor}
            fontSize="10"
            fontWeight="800"
            fontFamily="var(--font-mono), ui-monospace, monospace"
          >
            {`Fₛ = ${springForceN.toFixed(0)} N`}
          </text>
        </g>

        {/* === RIGHT SIDE: SYNCHRONIZED KINEMATIC CHARTS === */}
        {/* Lift Chart Panel */}
        <g>
          <rect
            x={chartX - 10}
            y={liftYTop - 22}
            width={chartW + 20}
            height={liftH + 34}
            rx="12"
            fill={palette.cardFill}
            stroke={palette.cardStroke}
            strokeWidth="1.2"
            opacity="0.85"
          />
          <text
            x={chartX}
            y={liftYTop - 6}
            fill={palette.liftColor}
            fontSize="10.5"
            fontWeight="800"
            fontFamily="var(--font-mono), ui-monospace, monospace"
          >
            {pick('FOLLOWER LIFT s(θ) [mm]', 'ANGKATAN FOLLOWER s(θ) [mm]', 'フォロワー変位 s(θ) [mm]')}
          </text>
          <line
            x1={chartX}
            y1={liftYTop + liftH}
            x2={chartX + chartW}
            y2={liftYTop + liftH}
            stroke={palette.dimLine}
            strokeWidth="1"
          />
          <path d={liftAreaPath} fill="url(#liftFillGrad)" />
          <path
            d={liftChartPath}
            fill="none"
            stroke={palette.liftColor}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </g>

        {/* Velocity Chart Panel */}
        <g>
          <rect
            x={chartX - 10}
            y={velYTop - 22}
            width={chartW + 20}
            height={velH + 46}
            rx="12"
            fill={palette.cardFill}
            stroke={palette.cardStroke}
            strokeWidth="1.2"
            opacity="0.85"
          />
          <text
            x={chartX}
            y={velYTop - 6}
            fill={palette.velColor}
            fontSize="10.5"
            fontWeight="800"
            fontFamily="var(--font-mono), ui-monospace, monospace"
          >
            {pick('FOLLOWER VELOCITY v(θ) [mm/s]', 'KECEPATAN FOLLOWER v(θ) [mm/s]', 'フォロワー速度 v(θ) [mm/s]')}
          </text>
          {/* Zero velocity axis */}
          <line
            x1={chartX}
            y1={velMidY}
            x2={chartX + chartW}
            y2={velMidY}
            stroke={palette.dimLine}
            strokeWidth="1"
            strokeDasharray="4 3"
          />
          <path
            d={velChartPath}
            fill="none"
            stroke={palette.velColor}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* X-axis degree labels */}
          {[0, 90, 180, 270, 360].map((d) => {
            const x = chartX + (d / 360) * chartW;
            return (
              <text
                key={d}
                x={x}
                y={velYTop + velH + 14}
                textAnchor="middle"
                fill={palette.textSecondary}
                fontSize="9.5"
                fontWeight="700"
                fontFamily="var(--font-mono), ui-monospace, monospace"
              >
                {`${d}°`}
              </text>
            );
          })}
        </g>

        {/* Synchronized Angle Cursor across both charts */}
        <line
          x1={cursorX}
          y1={liftYTop - 4}
          x2={cursorX}
          y2={velYTop + velH}
          stroke={palette.normalColor}
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <circle
          cx={cursorX}
          cy={cursorLiftY}
          r="5"
          fill={palette.liftColor}
          stroke={palette.bg}
          strokeWidth="2"
        />
        <circle
          cx={cursorX}
          cy={cursorVelY}
          r="5"
          fill={palette.velColor}
          stroke={palette.bg}
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}
