import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { formatForce, type PulleyCalculation } from './pulleyPhysics';

interface PulleySvgProps {
  calc: PulleyCalculation;
  progress: number; // 0..1 of target lift height
}

interface SheaveNode {
  x: number;
  y: number;
  r: number;
  rotDeg: number;
}

export function PulleySvg({ calc, progress }: PulleySvgProps) {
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
    ropeOuter: isDark ? '#fbbf24' : '#b45309',
    ropeCore: isDark ? '#fef3c7' : '#fbbf24',
    effortColor: isDark ? '#38bdf8' : '#0284c7',
    weightColor: isDark ? '#fb7185' : '#e11d48',
    rulerColor: isDark ? '#94a3b8' : '#64748b',
    laserColor: isDark ? '#22d3ee' : '#0891b2',
  };

  // Coordinate system: 880 x 510
  const cx = 370;
  const guideX = 590;
  const maxLiftM = 2.5;
  const maxLiftPx = 136;
  const currentLiftM = calc.loadLiftHeightM * progress;
  const currentRopeTravelM = calc.ropePullDistanceM * progress;
  const liftPx = (currentLiftM / maxLiftM) * maxLiftPx;
  const ropeTravelPx = (currentRopeTravelM / maxLiftM) * maxLiftPx;

  const floorY = 474;
  const loadH = 66;
  const loadW = 152;
  const loadBottomY = 454 - liftPx;
  const loadTopY = loadBottomY - loadH;
  const lugPinY = loadTopY - 6;
  const hookSeatY = lugPinY - 12;
  const hookShankTopY = hookSeatY - 28;

  const upperSheaves: SheaveNode[] = [];
  const lowerSheaves: SheaveNode[] = [];
  let ropePathD = '';
  let deadEndAnchor: { x: number; y: number } | null = null;

  let effortLineX = guideX + 18;
  let effortEndY = 260;
  let effortDir: 'down' | 'up' = 'down';
  let hasGuideSheave = false;

  if (calc.mode === 'fixed') {
    const r = 30;
    const uy = 122;
    const rotDeg = (ropeTravelPx / (2 * Math.PI * r)) * 360;
    upperSheaves.push({ x: cx + r, y: uy, r, rotDeg });

    const leftX = cx;
    const rightX = cx + 2 * r;
    effortLineX = rightX;
    effortEndY = 225 + Math.min(130, ropeTravelPx * 0.9);
    effortDir = 'down';

    ropePathD = [
      `M ${leftX} ${hookShankTopY}`,
      `L ${leftX} ${uy}`,
      `A ${r} ${r} 0 0 1 ${rightX} ${uy}`,
      `L ${rightX} ${effortEndY}`,
    ].join(' ');
  } else if (calc.mode === 'movable') {
    const r = 30;
    const ly = hookShankTopY - 26;
    const rotDeg = -(ropeTravelPx / (2 * Math.PI * r)) * 360;
    lowerSheaves.push({ x: cx, y: ly, r, rotDeg });

    const leftX = cx - r;
    const rightX = cx + r;
    deadEndAnchor = { x: leftX, y: 76 };
    effortLineX = rightX;
    effortEndY = Math.max(106, 174 - ropeTravelPx * 0.35);
    effortDir = 'up';

    ropePathD = [
      `M ${leftX} 76`,
      `L ${leftX} ${ly}`,
      `A ${r} ${r} 0 0 0 ${rightX} ${ly}`,
      `L ${rightX} ${effortEndY}`,
    ].join(' ');
  } else {
    // Crane Block & Tackle (n = 2, 3, 4, 6) — continuous reeving from visible dead-end becket + right-side guide sheave
    const n = calc.effectiveFalls;
    const r = n >= 6 ? 15 : n === 4 ? 18 : 20;
    const uy = 122;
    const ly = hookShankTopY - 26;
    const rotDeg = (ropeTravelPx / (2 * Math.PI * r)) * 360;
    hasGuideSheave = true;

    const guideR = 18;
    const guideY = uy;
    upperSheaves.push({ x: guideX, y: guideY, r: guideR, rotDeg });
    effortLineX = guideX + guideR;
    effortEndY = 220 + Math.min(130, ropeTravelPx * (0.65 / Math.max(1, n / 2)));
    effortDir = 'down';

    if (n === 2) {
      const xL0 = cx - 14;
      const xU0 = cx + 24;
      lowerSheaves.push({ x: xL0, y: ly, r, rotDeg: -rotDeg * 0.5 });
      upperSheaves.push({ x: xU0, y: uy, r, rotDeg });

      const deadX = xL0 - r - 12;
      const deadY = uy - 20;
      deadEndAnchor = { x: deadX, y: deadY };

      ropePathD = [
        `M ${deadX} ${deadY}`,
        `L ${xL0 - r} ${ly}`,
        `A ${r} ${r} 0 0 0 ${xL0 + r} ${ly}`,
        `L ${xU0 - r} ${uy}`,
        `A ${r} ${r} 0 0 1 ${xU0} ${uy - r}`,
        `L ${guideX} ${guideY - guideR}`,
        `A ${guideR} ${guideR} 0 0 1 ${guideX + guideR} ${guideY}`,
        `L ${effortLineX} ${effortEndY}`,
      ].join(' ');
    } else if (n === 3) {
      const xU0 = cx - 36;
      const xL0 = cx;
      const xU1 = cx + 36;
      upperSheaves.push({ x: xU0, y: uy, r, rotDeg: rotDeg * 0.67 });
      lowerSheaves.push({ x: xL0, y: ly, r, rotDeg: -rotDeg * 0.67 });
      upperSheaves.push({ x: xU1, y: uy, r, rotDeg });

      const deadX = xU0 - r - 10;
      const deadY = ly - 24;
      deadEndAnchor = { x: deadX, y: deadY };

      ropePathD = [
        `M ${deadX} ${deadY}`,
        `L ${xU0 - r} ${uy}`,
        `A ${r} ${r} 0 0 1 ${xU0 + r} ${uy}`,
        `L ${xL0 - r} ${ly}`,
        `A ${r} ${r} 0 0 0 ${xL0 + r} ${ly}`,
        `L ${xU1 - r} ${uy}`,
        `A ${r} ${r} 0 0 1 ${xU1} ${uy - r}`,
        `L ${guideX} ${guideY - guideR}`,
        `A ${guideR} ${guideR} 0 0 1 ${guideX + guideR} ${guideY}`,
        `L ${effortLineX} ${effortEndY}`,
      ].join(' ');
    } else if (n === 4) {
      const xsL = [cx - 56, cx + 12];
      const xsU = [cx - 22, cx + 46];
      xsL.forEach((x, idx) =>
        lowerSheaves.push({ x, y: ly, r, rotDeg: -rotDeg * ((idx + 0.5) / 2) })
      );
      xsU.forEach((x, idx) =>
        upperSheaves.push({ x, y: uy, r, rotDeg: rotDeg * ((idx + 1) / 2) })
      );

      const deadX = xsL[0] - r - 10;
      const deadY = uy - 20;
      deadEndAnchor = { x: deadX, y: deadY };

      ropePathD = [
        `M ${deadX} ${deadY}`,
        `L ${xsL[0] - r} ${ly}`,
        `A ${r} ${r} 0 0 0 ${xsL[0] + r} ${ly}`,
        `L ${xsU[0] - r} ${uy}`,
        `A ${r} ${r} 0 0 1 ${xsU[0] + r} ${uy}`,
        `L ${xsL[1] - r} ${ly}`,
        `A ${r} ${r} 0 0 0 ${xsL[1] + r} ${ly}`,
        `L ${xsU[1] - r} ${uy}`,
        `A ${r} ${r} 0 0 1 ${xsU[1]} ${uy - r}`,
        `L ${guideX} ${guideY - guideR}`,
        `A ${guideR} ${guideR} 0 0 1 ${guideX + guideR} ${guideY}`,
        `L ${effortLineX} ${effortEndY}`,
      ].join(' ');
    } else {
      // n === 6: 3 lower sheaves + 3 upper sheaves, staggered so each fall is distinct & continuous
      const xsL = [cx - 78, cx - 18, cx + 42];
      const xsU = [cx - 48, cx + 12, cx + 72];
      xsL.forEach((x, idx) =>
        lowerSheaves.push({ x, y: ly, r, rotDeg: -rotDeg * ((idx + 0.5) / 3) })
      );
      xsU.forEach((x, idx) =>
        upperSheaves.push({ x, y: uy, r, rotDeg: rotDeg * ((idx + 1) / 3) })
      );

      const deadX = xsL[0] - r - 10;
      const deadY = uy - 20;
      deadEndAnchor = { x: deadX, y: deadY };

      const segs: string[] = [`M ${deadX} ${deadY}`];
      for (let i = 0; i < 3; i++) {
        segs.push(`L ${xsL[i] - r} ${ly}`);
        segs.push(`A ${r} ${r} 0 0 0 ${xsL[i] + r} ${ly}`);
        segs.push(`L ${xsU[i] - r} ${uy}`);
        if (i < 2) {
          segs.push(`A ${r} ${r} 0 0 1 ${xsU[i] + r} ${uy}`);
        } else {
          segs.push(`A ${r} ${r} 0 0 1 ${xsU[i]} ${uy - r}`);
        }
      }
      segs.push(`L ${guideX} ${guideY - guideR}`);
      segs.push(`A ${guideR} ${guideR} 0 0 1 ${guideX + guideR} ${guideY}`);
      segs.push(`L ${effortLineX} ${effortEndY}`);
      ropePathD = segs.join(' ');
    }
  }

  // Left-margin CAD Elevation Rail coordinates
  const railX = 52;
  const railBottomY = 454;
  const railTopY = railBottomY - maxLiftPx;

  // Custom sleek geometric force vector (no clunky <marker>)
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
    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy;
    const ny = ux;
    const headLen = 12;
    const headWidth = 5.5;
    const baseX = x2 - ux * headLen;
    const baseY = y2 - uy * headLen;
    const p1 = `${x2.toFixed(1)},${y2.toFixed(1)}`;
    const p2 = `${(baseX + nx * headWidth).toFixed(1)},${(baseY + ny * headWidth).toFixed(1)}`;
    const p3 = `${(baseX - ux * 2.5).toFixed(1)},${(baseY - uy * 2.5).toFixed(1)}`;
    const p4 = `${(baseX - nx * headWidth).toFixed(1)},${(baseY - ny * headWidth).toFixed(1)}`;

    return (
      <g filter="url(#cadShadow)">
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

  const renderSheave = (sh: SheaveNode, key: string) => (
    <g key={key} transform={`translate(${sh.x}, ${sh.y})`} filter="url(#cadShadow)">
      <circle r={sh.r} fill="url(#sheaveRimGrad)" stroke="#1e293b" strokeWidth="1.4" />
      <circle r={sh.r - 4} fill="url(#sheaveWebGrad)" stroke="#475569" strokeWidth="1" />
      <g transform={`rotate(${sh.rotDeg})`}>
        {[0, 60, 120].map((deg) => (
          <line
            key={deg}
            x1={-(sh.r - 5)}
            y1="0"
            x2={sh.r - 5}
            y2="0"
            stroke={isDark ? '#94a3b8' : '#334155'}
            strokeWidth="2.4"
            strokeLinecap="round"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx={sh.r - 6.5} cy="0" r="2" fill="#f59e0b" />
      </g>
      <circle r="5.5" fill="#d97706" stroke="#78350f" strokeWidth="1" />
      <circle r="2.8" fill="#e2e8f0" />
    </g>
  );

  // Upper & lower block bounding widths
  const upperBlockHalfW =
    calc.mode === 'fixed'
      ? 48
      : calc.effectiveFalls === 6
        ? 112
        : calc.effectiveFalls === 4
          ? 92
          : 70;
  const lowerBlockHalfW =
    calc.mode === 'movable'
      ? 36
      : calc.effectiveFalls === 6
        ? 106
        : calc.effectiveFalls === 4
          ? 86
          : 56;

  return (
    <svg
      viewBox="0 0 880 510"
      className="h-auto w-full select-none rounded-[24px] border border-[var(--md-outline-variant)]/60"
      role="img"
      aria-label={pick(
        'Interactive Pulley and Crane Hoist Diagram',
        'Diagram Interaktif Katrol dan Hoist Crane',
        '滑車・クレーンホイストインタラクティブ図'
      )}
    >
      <defs>
        <pattern id="pulleyCadGrid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke={palette.grid} strokeWidth="0.7" />
        </pattern>

        <filter id="cadShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000000" floodOpacity="0.26" />
        </filter>

        <linearGradient id="craneBeamGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#facc15" />
          <stop offset="55%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>

        <pattern
          id="pulleyHazardStripes"
          width="14"
          height="14"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="7" height="14" fill="#eab308" />
          <rect x="7" width="7" height="14" fill="#1e293b" />
        </pattern>

        <linearGradient id="steelTrolleyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDark ? '#64748b' : '#cbd5e1'} />
          <stop offset="50%" stopColor={isDark ? '#475569' : '#94a3b8'} />
          <stop offset="100%" stopColor={isDark ? '#1e293b' : '#64748b'} />
        </linearGradient>

        <radialGradient id="sheaveRimGrad" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor={isDark ? '#cbd5e1' : '#f1f5f9'} />
          <stop offset="65%" stopColor={isDark ? '#64748b' : '#94a3b8'} />
          <stop offset="100%" stopColor={isDark ? '#334155' : '#475569'} />
        </radialGradient>

        <radialGradient id="sheaveWebGrad" cx="40%" cy="40%" r="60%">
          <stop offset="0%" stopColor={isDark ? '#334155' : '#cbd5e1'} />
          <stop offset="100%" stopColor={isDark ? '#0f172a' : '#64748b'} />
        </radialGradient>

        <linearGradient id="crateBodyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isDark ? '#334155' : '#e2e8f0'} />
          <stop offset="55%" stopColor={isDark ? '#1e293b' : '#cbd5e1'} />
          <stop offset="100%" stopColor={isDark ? '#0f172a' : '#94a3b8'} />
        </linearGradient>
      </defs>

      {/* CAD Blueprint Background */}
      <rect x="0" y="0" width="880" height="510" fill={palette.bg} />
      <rect x="0" y="0" width="880" height="510" fill="url(#pulleyCadGrid)" opacity="0.32" />

      {/* Floor Datum Slab */}
      <g>
        <rect x="24" y={floorY} width="832" height="18" rx="3" fill="url(#steelTrolleyGrad)" opacity="0.5" />
        <line x1="24" y1={floorY} x2="856" y2={floorY} stroke={palette.forgedSteel} strokeWidth="2.5" />
        <text
          x="36"
          y={floorY + 13}
          fontSize="9.5"
          fontWeight="700"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          DATUM 0.00 m
        </text>
      </g>

      {/* Overhead Safety-Yellow Bridge Crane I-Beam Girder */}
      <g transform="translate(24, 10)" filter="url(#cadShadow)">
        <rect x="0" y="0" width="832" height="5" fill="#854d0e" />
        <rect
          x="0"
          y="5"
          width="832"
          height="24"
          fill="url(#craneBeamGrad)"
          stroke="#713f12"
          strokeWidth="1.2"
        />
        <rect x="0" y="29" width="832" height="5" fill="#854d0e" />
        <rect
          x="4"
          y="6"
          width="42"
          height="22"
          fill="url(#pulleyHazardStripes)"
          stroke="#713f12"
          strokeWidth="1"
        />
        <rect
          x="786"
          y="6"
          width="42"
          height="22"
          fill="url(#pulleyHazardStripes)"
          stroke="#713f12"
          strokeWidth="1"
        />
        <text
          x="416"
          y="21"
          textAnchor="middle"
          fontSize="10.5"
          fontWeight="800"
          fill="#0f172a"
          fontFamily="monospace"
        >
          {pick(
            'OVERHEAD BRIDGE CRANE GIRDER — HOISTING ASSEMBLY',
            'BALOK CRANE OVERHEAD — UNIT HOISTING',
            '天井クレーンガーダ — ホイスト装置'
          )}
        </text>
      </g>

      {/* Bolted Crane Trolley */}
      <g filter="url(#cadShadow)">
        <rect
          x={cx - 98}
          y="44"
          width="196"
          height="30"
          rx="6"
          fill="url(#steelTrolleyGrad)"
          stroke={palette.forgedSteelDark}
          strokeWidth="1.5"
        />
        <circle cx={cx - 74} cy="52" r="7" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
        <circle cx={cx + 74} cy="52" r="7" fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
        {[-48, -24, 0, 24, 48].map((dx) => (
          <circle key={dx} cx={cx + dx} cy="64" r="2.2" fill="#cbd5e1" opacity="0.8" />
        ))}

        {/* Guide Sheave Bracket on Girder (Block & Tackle) */}
        {hasGuideSheave && (
          <g>
            <rect
              x={guideX - 24}
              y="44"
              width="48"
              height="68"
              rx="6"
              fill="url(#steelTrolleyGrad)"
              stroke={palette.forgedSteelDark}
              strokeWidth="1.4"
            />
            <circle cx={guideX - 12} cy="54" r="2.5" fill="#cbd5e1" />
            <circle cx={guideX + 12} cy="54" r="2.5" fill="#cbd5e1" />
          </g>
        )}

        {/* Upper Crown Block Housing */}
        {calc.mode !== 'movable' && (
          <rect
            x={calc.mode === 'fixed' ? cx - 12 : cx - upperBlockHalfW}
            y="74"
            width={calc.mode === 'fixed' ? 84 : upperBlockHalfW * 2}
            height="28"
            rx="6"
            fill="url(#steelTrolleyGrad)"
            stroke={palette.forgedSteelDark}
            strokeWidth="1.5"
          />
        )}
      </g>

      {/* Braided Wire Rope Path + Animated Strand Motion */}
      <path
        d={ropePathD}
        fill="none"
        stroke="#0f172a"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.32"
      />
      <path
        d={ropePathD}
        fill="none"
        stroke={palette.ropeOuter}
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={ropePathD}
        fill="none"
        stroke={palette.ropeCore}
        strokeWidth="2.1"
        strokeDasharray="6 8"
        strokeDashoffset={-ropeTravelPx * 1.45}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.92"
      />

      {/* Upper Sheaves */}
      {upperSheaves.map((sh, idx) => renderSheave(sh, `u-${idx}`))}

      {/* Forged Dead-End Becket Shackle */}
      {deadEndAnchor && (
        <g filter="url(#cadShadow)">
          <circle
            cx={deadEndAnchor.x}
            cy={deadEndAnchor.y}
            r="6.5"
            fill={palette.forgedSteelDark}
            stroke={palette.forgedSteel}
            strokeWidth="1.5"
          />
          <circle cx={deadEndAnchor.x} cy={deadEndAnchor.y} r="3" fill="#ef4444" />
          <text
            x={deadEndAnchor.x - 12}
            y={deadEndAnchor.y + (calc.mode === 'movable' ? 14 : 3.5)}
            textAnchor="end"
            fontSize="9.5"
            fontWeight="700"
            fill={palette.textSecondary}
            fontFamily="monospace"
          >
            {pick('DEAD-END', 'JANGKAR', '固定端')}
          </text>
        </g>
      )}

      {/* Lower Traveling Block Casing */}
      {lowerSheaves.length > 0 && (
        <g filter="url(#cadShadow)">
          <rect
            x={cx - lowerBlockHalfW}
            y={hookShankTopY - 46}
            width={lowerBlockHalfW * 2}
            height="36"
            rx="10"
            fill="url(#steelTrolleyGrad)"
            stroke={palette.forgedSteelDark}
            strokeWidth="1.5"
          />
          <rect
            x={cx - lowerBlockHalfW + 6}
            y={hookShankTopY - 16}
            width={lowerBlockHalfW * 2 - 12}
            height="6"
            rx="2"
            fill="url(#pulleyHazardStripes)"
          />
        </g>
      )}

      {/* Lower Sheaves */}
      {lowerSheaves.map((sh, idx) => renderSheave(sh, `l-${idx}`))}

      {/* Forged Alloy Crane Hook + Safety Latch */}
      <g filter="url(#cadShadow)">
        <rect
          x={cx - 7}
          y={hookShankTopY - 10}
          width="14"
          height="14"
          rx="3"
          fill={palette.forgedSteelDark}
          stroke={palette.forgedSteel}
          strokeWidth="1.2"
        />
        <path
          d={`M ${cx} ${hookShankTopY + 4} C ${cx + 20} ${hookShankTopY + 8}, ${cx + 20} ${
            hookSeatY + 2
          }, ${cx} ${hookSeatY + 4} C ${cx - 16} ${hookSeatY + 4}, ${cx - 16} ${
            hookSeatY - 10
          }, ${cx - 7} ${hookSeatY - 12}`}
          fill="none"
          stroke={palette.forgedSteel}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <line
          x1={cx - 7}
          y1={hookSeatY - 11}
          x2={cx + 5}
          y2={hookShankTopY + 12}
          stroke="#ef4444"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </g>

      {/* Lifting Lug & Crosby Red-Pin Shackle */}
      <g>
        <path
          d={`M ${cx - 11} ${loadTopY} L ${cx - 11} ${lugPinY - 2} A 11 11 0 0 1 ${
            cx + 11
          } ${lugPinY - 2} L ${cx + 11} ${loadTopY} Z`}
          fill={palette.forgedSteelDark}
          stroke={palette.forgedSteel}
          strokeWidth="1.2"
        />
        <circle cx={cx} cy={lugPinY} r="3.5" fill="#ef4444" />
      </g>

      {/* Industrial Load Skid / Machinery Crate */}
      <g filter="url(#cadShadow)">
        <rect
          x={cx - loadW / 2}
          y={loadTopY}
          width={loadW}
          height={loadH}
          rx="8"
          fill="url(#crateBodyGrad)"
          stroke={palette.forgedSteel}
          strokeWidth="2"
        />
        <rect
          x={cx - loadW / 2 + 8}
          y={loadTopY + 8}
          width={loadW - 16}
          height={loadH - 16}
          rx="4"
          fill="none"
          stroke={palette.forgedSteelDark}
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />
        <rect
          x={cx - loadW / 2 - 4}
          y={loadBottomY - 8}
          width={loadW + 8}
          height="8"
          rx="2"
          fill={palette.forgedSteelDark}
        />
        <text
          x={cx}
          y={loadTopY + 27}
          textAnchor="middle"
          fontSize="16"
          fontWeight="800"
          fill={palette.textPrimary}
          fontFamily="monospace"
        >
          {calc.loadMassKg.toFixed(0)} kg
        </text>
        <text
          x={cx}
          y={loadTopY + 46}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="700"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          W = {formatForce(calc.loadWeightN)}
        </text>
      </g>

      {/* Load Weight Force Vector (Downward) */}
      <g>
        {renderForceVector(
          cx,
          loadBottomY + 2,
          cx,
          Math.min(498, loadBottomY + 38),
          palette.weightColor
        )}
        <rect
          x={cx + 14}
          y={Math.min(476, loadBottomY + 6)}
          width="116"
          height="22"
          rx="6"
          fill={palette.cardFill}
          stroke={palette.weightColor}
          strokeWidth="1.3"
        />
        <text
          x={cx + 72}
          y={Math.min(491, loadBottomY + 21)}
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill={palette.weightColor}
          fontFamily="monospace"
        >
          W = {formatForce(calc.loadWeightN)}
        </text>
      </g>

      {/* Effort Hauling Handle & Custom Geometric Force Vector */}
      <g>
        <circle
          cx={effortLineX}
          cy={effortEndY}
          r="5"
          fill={palette.effortColor}
          stroke="#0f172a"
          strokeWidth="1.2"
        />
        {effortDir === 'down'
          ? renderForceVector(
              effortLineX,
              effortEndY + 5,
              effortLineX,
              effortEndY + 52,
              palette.effortColor
            )
          : renderForceVector(
              effortLineX,
              effortEndY - 5,
              effortLineX,
              Math.max(66, effortEndY - 52),
              palette.effortColor
            )}

        <rect
          x={effortLineX + 16}
          y={effortDir === 'down' ? effortEndY + 6 : Math.max(68, effortEndY - 40)}
          width="156"
          height="40"
          rx="8"
          fill={palette.cardFill}
          stroke={palette.effortColor}
          strokeWidth="1.5"
          filter="url(#cadShadow)"
        />
        <text
          x={effortLineX + 94}
          y={effortDir === 'down' ? effortEndY + 23 : Math.max(85, effortEndY - 23)}
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="800"
          fill={palette.effortColor}
          fontFamily="monospace"
        >
          F_in = {formatForce(calc.actualEffortN)}
        </text>
        <text
          x={effortLineX + 94}
          y={effortDir === 'down' ? effortEndY + 38 : Math.max(100, effortEndY - 8)}
          textAnchor="middle"
          fontSize="10"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          {pick('Rope Pull', 'Tarik Tali', '引張距離')}: {currentRopeTravelM.toFixed(2)} m
        </text>
      </g>

      {/* Top-Right CAD Spec Card (clear of sheaves and left rail) */}
      <g transform="translate(658, 56)" filter="url(#cadShadow)">
        <rect
          width="200"
          height="108"
          rx="14"
          fill={palette.cardFill}
          stroke={palette.cardStroke}
          strokeWidth="1.2"
        />
        <text
          x="14"
          y="23"
          fontSize="10"
          fontWeight="800"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          {pick('REEVING & EFFICIENCY', 'GEOMETRI & EFISIENSI', '掛け数・効率')}
        </text>
        <text
          x="14"
          y="46"
          fontSize="13"
          fontWeight="800"
          fill={palette.effortColor}
          fontFamily="monospace"
        >
          IMA = {calc.ima}:1 ({calc.effectiveFalls} {pick('falls', 'jalur', '本')})
        </text>
        <text
          x="14"
          y="66"
          fontSize="13"
          fontWeight="800"
          fill={palette.textPrimary}
          fontFamily="monospace"
        >
          AMA = {calc.ama.toFixed(2)}:1
        </text>
        <text
          x="14"
          y="85"
          fontSize="10.5"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          η = {(calc.efficiencyDecimal * 100).toFixed(0)}% | T_seg ={' '}
          {formatForce(calc.tensionPerSegmentN)}
        </text>
        <text
          x="14"
          y="100"
          fontSize="10"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          {pick('Beam Load:', 'Beban Balok:', '桁荷重:')}{' '}
          {formatForce(calc.anchorReactionN)}
        </text>
      </g>

      {/* Left-Margin Sleek CAD Laser Elevation Rail */}
      <g>
        {/* Rail Title */}
        <text
          x={railX}
          y={railTopY - 22}
          textAnchor="middle"
          fontSize="9.5"
          fontWeight="800"
          fill={palette.textSecondary}
          fontFamily="monospace"
        >
          {pick('ELEVATION', 'KETINGGIAN', '揚程')}
        </text>
        {/* Anodized Aluminum Rail Track */}
        <rect
          x={railX - 5}
          y={railTopY - 8}
          width="10"
          height={maxLiftPx + 14}
          rx="4"
          fill="url(#steelTrolleyGrad)"
          stroke={palette.forgedSteelDark}
          strokeWidth="1.2"
        />
        {/* Active Illuminated Lift Bar */}
        <rect
          x={railX - 2}
          y={loadBottomY}
          width="4"
          height={Math.max(0, railBottomY - loadBottomY)}
          rx="2"
          fill={palette.laserColor}
        />
        {/* Precision Major/Minor Ticks */}
        {[0, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.25, 2.5].map((m) => {
          const ty = railBottomY - (m / maxLiftM) * maxLiftPx;
          const isMajor = Math.abs(m % 0.5) < 0.01;
          return (
            <g key={m}>
              <line
                x1={railX + 6}
                y1={ty}
                x2={railX + (isMajor ? 16 : 11)}
                y2={ty}
                stroke={palette.rulerColor}
                strokeWidth={isMajor ? 1.6 : 1}
              />
              {isMajor && (
                <text
                  x={railX + 20}
                  y={ty + 3.5}
                  fontSize="9.5"
                  fontWeight="600"
                  fontFamily="monospace"
                  fill={palette.textSecondary}
                >
                  {m.toFixed(1)} m
                </text>
              )}
            </g>
          );
        })}

        {/* Laser Datum Guide Line to Crate Skid */}
        <line
          x1={railX + 5}
          y1={loadBottomY}
          x2={cx - loadW / 2 - 6}
          y2={loadBottomY}
          stroke={palette.laserColor}
          strokeWidth="1.4"
          strokeDasharray="6 4"
          opacity="0.7"
        />

        {/* Digital Laser Carriage & Readout Pill */}
        <rect
          x={railX - 10}
          y={loadBottomY - 5}
          width="20"
          height="10"
          rx="3"
          fill={palette.laserColor}
          stroke="#0f172a"
          strokeWidth="1"
        />
        <rect
          x={railX + 68}
          y={loadBottomY - 13}
          width="82"
          height="24"
          rx="7"
          fill={palette.cardFill}
          stroke={palette.laserColor}
          strokeWidth="1.5"
          filter="url(#cadShadow)"
        />
        <text
          x={railX + 109}
          y={loadBottomY + 3}
          textAnchor="middle"
          fontSize="11"
          fontWeight="800"
          fill={palette.laserColor}
          fontFamily="monospace"
        >
          h = {currentLiftM.toFixed(2)} m
        </text>
      </g>
    </svg>
  );
}
