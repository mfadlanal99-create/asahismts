import { useRef, useState, useCallback, useMemo } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import type { LeverAnalysis } from './leverPhysics';

interface LeverSvgProps {
  analysis: LeverAnalysis;
  onChangeLoadArm: (armM: number) => void;
  onChangeEffortArm: (armM: number) => void;
}

const SVG_W = 860;
const SVG_H = 480;
const MAX_ARM_M = 2.5;
const MIN_ARM_M = 0.2;

interface ForceVectorProps {
  x: number;
  y1: number;
  y2: number;
  color: string;
  glowColor: string;
}

/** Custom sculpted SVG force vector arrow with subtle glow backing (no <marker>). */
function ForceVector({ x, y1, y2, color, glowColor }: ForceVectorProps) {
  const dy = y2 - y1;
  const dir = dy >= 0 ? 1 : -1;
  const len = Math.abs(dy);
  if (len < 12) return null;

  const headLen = 13;
  const headHalfW = 7;
  const shaftHalfW = 2.3;
  const neckY = y2 - dir * headLen;

  const d = [
    `M ${x - shaftHalfW} ${y1}`,
    `L ${x + shaftHalfW} ${y1}`,
    `L ${x + shaftHalfW} ${neckY}`,
    `L ${x + headHalfW} ${neckY}`,
    `L ${x} ${y2}`,
    `L ${x - headHalfW} ${neckY}`,
    `L ${x - shaftHalfW} ${neckY}`,
    'Z',
  ].join(' ');

  return (
    <g>
      <path d={d} fill={glowColor} transform="scale(1)" opacity="0.45" stroke={glowColor} strokeWidth="3" strokeLinejoin="round" />
      <path d={d} fill={color} strokeLinejoin="round" />
    </g>
  );
}

export function LeverSvg({
  analysis,
  onChangeLoadArm,
  onChangeEffortArm,
}: LeverSvgProps) {
  const { theme } = useTheme();
  const { pick } = useLanguage();
  const isDark = theme === 'dark';

  const svgRef = useRef<SVGSVGElement>(null);
  const [dragging, setDragging] = useState<'load' | 'effort' | null>(null);

  const {
    inputs,
    loadForceN,
    loadTorqueNm,
    appliedTorqueNm,
    netTorqueNm,
    isBalanced,
    equilibriumState,
    tiltAngleDeg,
  } = analysis;

  const { leverClass, loadMassKg, loadArmM, effortArmM, appliedEffortN } = inputs;
  const isClass1 = leverClass === 'class-1';

  // Fulcrum screen coordinates & scale
  const fulcrumX = isClass1 ? 430 : 128;
  const fulcrumY = 192;
  const floorY = 326;
  const pxPerM = isClass1 ? 128 : 250;

  // Bar local extents relative to fulcrumX
  const barLeftLocal = isClass1 ? -344 : -30;
  const barRightLocal = isClass1 ? 344 : 655;

  // Positions in bar-local X coordinates
  const loadLocalX = isClass1 ? -loadArmM * pxPerM : loadArmM * pxPerM;
  const effortLocalX = effortArmM * pxPerM;

  // Force arrow lengths (bounded cleanly above dimension tiers)
  const loadArrowLen = Math.min(62, Math.max(34, 26 + loadForceN * 0.04));
  const rawEffortArrowLen =
    appliedEffortN <= 0.5 ? 0 : Math.min(64, Math.max(34, 26 + appliedEffortN * 0.04));

  // Calibration weight block size
  const blockW = Math.min(54, Math.max(36, 30 + loadMassKg * 0.24));
  const blockH = Math.min(48, Math.max(32, 26 + loadMassKg * 0.2));

  // Ensure upward Effort arrow pill clears the Load block when Effort & Load are close in Class 2/3
  const armsCloseSameSide = !isClass1 && Math.abs(effortLocalX - loadLocalX) < 92;
  const effortArrowLen =
    rawEffortArrowLen === 0
      ? 0
      : armsCloseSameSide
      ? Math.max(rawEffortArrowLen, blockH + 28)
      : rawEffortArrowLen;

  // In Class 1, if both arms are very short, stagger bottom force pills outward
  const armsCloseClass1 = isClass1 && loadArmM + effortArmM < 0.75;
  const loadPillDx = armsCloseClass1 ? -24 : 0;
  const effortPillDx = armsCloseClass1 ? 24 : 0;

  // World-space X coordinates of Load and Effort collars (for CAD extension lines)
  const tiltRad = (tiltAngleDeg * Math.PI) / 180;
  const loadWorldX = fulcrumX + loadLocalX * Math.cos(tiltRad);
  const loadWorldY = fulcrumY + loadLocalX * Math.sin(tiltRad);
  const effortWorldX = fulcrumX + effortLocalX * Math.cos(tiltRad);
  const effortWorldY = fulcrumY + effortLocalX * Math.sin(tiltRad);

  // Theme-aware Material You CAD engineering palette
  const palette = useMemo(
    () => ({
      bg: 'var(--md-surface-container-lowest)',
      grid: 'var(--md-outline-variant)',
      cardFill: 'var(--md-surface-container)',
      cardStroke: 'var(--md-outline-variant)',
      textPrimary: 'var(--md-on-surface)',
      textSecondary: 'var(--md-on-surface-variant)',
      floorFill: 'var(--md-surface-container)',
      floorStroke: 'var(--md-outline-variant)',
      barStroke: isDark ? '#94a3b8' : '#475569',
      pedestalStroke: isDark ? '#64748b' : '#334155',
      tick: isDark ? '#e2e8f0' : '#1e293b',
      tickText: isDark ? '#94a3b8' : '#475569',
      loadColor: isDark ? '#fbbf24' : '#d97706',
      loadDark: isDark ? '#b45309' : '#92400e',
      loadGlow: isDark ? 'rgba(251, 191, 36, 0.28)' : 'rgba(217, 119, 6, 0.18)',
      loadBg: isDark ? 'rgba(245, 158, 11, 0.16)' : 'rgba(217, 119, 6, 0.12)',
      effortColor: isDark ? '#38bdf8' : '#0284c7',
      effortDark: isDark ? '#0369a1' : '#075985',
      effortGlow: isDark ? 'rgba(56, 189, 248, 0.28)' : 'rgba(2, 132, 199, 0.18)',
      effortBg: isDark ? 'rgba(56, 189, 248, 0.16)' : 'rgba(2, 132, 199, 0.12)',
      balancedColor: isDark ? '#34d399' : '#059669',
      balancedBg: isDark ? 'rgba(16, 185, 129, 0.16)' : 'rgba(5, 150, 105, 0.12)',
      dimLine: isDark ? '#64748b' : '#94a3b8',
    }),
    [isDark]
  );

  // Convert pointer event to arm length in meters along the tilted bar
  const pointerToArmM = useCallback(
    (clientX: number, clientY: number, target: 'load' | 'effort') => {
      const svg = svgRef.current;
      if (!svg) return null;
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;

      const svgX = ((clientX - rect.left) / rect.width) * SVG_W;
      const svgY = ((clientY - rect.top) / rect.height) * SVG_H;

      const dx = svgX - fulcrumX;
      const dy = svgY - fulcrumY;
      const rad = (tiltAngleDeg * Math.PI) / 180;
      const localX = dx * Math.cos(rad) + dy * Math.sin(rad);

      const rawM = isClass1 && target === 'load' ? -localX / pxPerM : localX / pxPerM;
      const clamped = Math.max(MIN_ARM_M, Math.min(MAX_ARM_M, rawM));
      return Math.round(clamped * 20) / 20;
    },
    [fulcrumX, fulcrumY, tiltAngleDeg, isClass1, pxPerM]
  );

  const handlePointerDown = useCallback(
    (target: 'load' | 'effort') => (e: React.PointerEvent<SVGGElement>) => {
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(target);
    },
    []
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      if (!dragging) return;
      const armM = pointerToArmM(e.clientX, e.clientY, dragging);
      if (armM === null) return;
      if (dragging === 'load') {
        onChangeLoadArm(armM);
      } else {
        onChangeEffortArm(armM);
      }
    },
    [dragging, pointerToArmM, onChangeLoadArm, onChangeEffortArm]
  );

  const handlePointerUp = useCallback(() => {
    setDragging(null);
  }, []);

  // Ruler graduation ticks (hide label if within 26px of Load or Effort collar)
  const ticks = useMemo(() => {
    const items: { x: number; label: string; major: boolean; showLabel: boolean }[] = [];
    const addTick = (m: number) => {
      const rounded = Math.round(m * 100) / 100;
      if (Math.abs(rounded) < 0.01) return;
      const major = Math.abs(rounded % 0.5) < 0.01;
      const x = rounded * pxPerM;
      const nearLoad = Math.abs(x - loadLocalX) < 26;
      const nearEffort = Math.abs(x - effortLocalX) < 26;
      items.push({
        x,
        label: `${Math.abs(rounded).toFixed(1)}`,
        major,
        showLabel: major && !nearLoad && !nearEffort,
      });
    };

    if (isClass1) {
      for (let m = -2.5; m <= 2.501; m += 0.25) addTick(m);
    } else {
      for (let m = 0.25; m <= 2.501; m += 0.25) addTick(m);
    }
    return items;
  }, [isClass1, pxPerM, loadLocalX, effortLocalX]);

  const statusColor = isBalanced
    ? palette.balancedColor
    : equilibriumState === 'effort-heavy'
    ? palette.effortColor
    : palette.loadColor;

  const statusBg = isBalanced
    ? palette.balancedBg
    : equilibriumState === 'effort-heavy'
    ? palette.effortBg
    : palette.loadBg;

  const statusLabel = isBalanced
    ? pick('EQUILIBRIUM (Στ ≈ 0)', 'SEIMBANG (Στ ≈ 0)', '釣り合い (Στ ≈ 0)')
    : equilibriumState === 'effort-heavy'
    ? pick('EFFORT DOMINANT', 'KUASA DOMINAN', '力点優勢')
    : pick('LOAD DOMINANT', 'BEBAN DOMINAN', '作用点優勢');

  return (
    <div className="relative w-full overflow-hidden rounded-[24px] border border-[var(--md-outline-variant)] shadow-sm">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        className="block h-auto w-full select-none touch-none"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <defs>
          {/* CAD Blueprint Grid */}
          <pattern id="leverCadGrid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke={palette.grid}
              strokeWidth="0.6"
              opacity="0.45"
            />
            <path
              d="M 140 0 L 0 0 0 140"
              fill="none"
              stroke={palette.grid}
              strokeWidth="1"
              opacity="0.55"
            />
          </pattern>

          {/* Machined Brushed-Steel Lever Bar Gradient */}
          <linearGradient id="leverBeamGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isDark ? '#94a3b8' : '#f1f5f9'} />
            <stop offset="28%" stopColor={isDark ? '#475569' : '#cbd5e1'} />
            <stop offset="72%" stopColor={isDark ? '#334155' : '#94a3b8'} />
            <stop offset="100%" stopColor={isDark ? '#1e293b' : '#64748b'} />
          </linearGradient>

          {/* Cast-Iron A-Frame Fulcrum Gradient */}
          <linearGradient id="fulcrumIronGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isDark ? '#475569' : '#94a3b8'} />
            <stop offset="50%" stopColor={isDark ? '#334155' : '#64748b'} />
            <stop offset="100%" stopColor={isDark ? '#1e293b' : '#475569'} />
          </linearGradient>

          {/* Brass / Bronze Pivot Bushing Gradient */}
          <radialGradient id="brassPinGrad" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="55%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#78350f" />
          </radialGradient>

          {/* Cast-Iron Calibration Mass Gradient */}
          <linearGradient id="massBlockGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isDark ? '#78350f' : '#fef3c7'} />
            <stop offset="45%" stopColor={isDark ? '#451a03' : '#fde68a'} />
            <stop offset="100%" stopColor={isDark ? '#291509' : '#f59e0b'} />
          </linearGradient>

          {/* Subtle CAD Drop Shadow */}
          <filter id="cadShadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow
              dx="0"
              dy="3"
              stdDeviation="3"
              floodColor="#000000"
              floodOpacity={isDark ? '0.45' : '0.15'}
            />
          </filter>

          {/* Small arrowheads ONLY for subtle torque arc indicators */}
          <marker
            id="torqueArcLoad"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={palette.loadColor} />
          </marker>
          <marker
            id="torqueArcEffort"
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={palette.effortColor} />
          </marker>
        </defs>

        {/* CAD Blueprint Background */}
        <rect width={SVG_W} height={SVG_H} fill={palette.bg} />
        <rect width={SVG_W} height={SVG_H} fill="url(#leverCadGrid)" opacity="0.4" />

        {/* Compact Cast-Iron Pedestal Plinth (directly beneath fulcrum so beam never clips) */}
        <g transform={`translate(${fulcrumX}, ${floorY})`} filter="url(#cadShadow)">
          <rect
            x="-72"
            y="0"
            width="144"
            height="14"
            rx="4"
            fill="url(#leverBeamGrad)"
            stroke={palette.pedestalStroke}
            strokeWidth="1.4"
          />
          <rect
            x="-82"
            y="14"
            width="164"
            height="8"
            rx="3"
            fill={palette.floorFill}
            stroke={palette.pedestalStroke}
            strokeWidth="1.2"
          />
          <circle cx="-60" cy="7" r="2.2" fill={palette.pedestalStroke} />
          <circle cx="60" cy="7" r="2.2" fill={palette.pedestalStroke} />
        </g>

        {/* Top-Left CAD Title Block */}
        <g transform="translate(22, 18)">
          <text
            x="0"
            y="14"
            fill={palette.textPrimary}
            fontSize="13.5"
            fontWeight="800"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            {leverClass === 'class-1'
              ? pick(
                  'CLASS 1 LEVER — FULCRUM BETWEEN EFFORT & LOAD',
                  'TUAS KELAS 1 — TITIK TUMPU DI TENGAH',
                  '第1種てこ — 支点が中央'
                )
              : leverClass === 'class-2'
              ? pick(
                  'CLASS 2 LEVER — LOAD BETWEEN FULCRUM & EFFORT',
                  'TUAS KELAS 2 — BEBAN DI TENGAH',
                  '第2種てこ — 作用点が中央'
                )
              : pick(
                  'CLASS 3 LEVER — EFFORT BETWEEN FULCRUM & LOAD',
                  'TUAS KELAS 3 — KUASA DI TENGAH',
                  '第3種てこ — 力点が中央'
                )}
          </text>
          <text
            x="0"
            y="32"
            fill={palette.textSecondary}
            fontSize="10.5"
            fontFamily="var(--font-mono), ui-monospace, monospace"
          >
            {pick(
              'Drag Load or Effort collars along the graduated beam to adjust moment arms',
              'Geser kerah Beban atau Kuasa di sepanjang batang berskala',
              '目盛り付きバー上の荷重・力点カラーをドラッグして腕の長さを調整'
            )}
          </text>
        </g>

        {/* Top-Right HUD: Torque Cards + Equilibrium Pill (keeps pivot completely clutter-free!) */}
        <g transform={`translate(${SVG_W - 418}, 16)`} filter="url(#cadShadow)">
          {/* Torque HUD Pill */}
          <rect
            x="0"
            y="0"
            width="168"
            height="46"
            rx="12"
            fill={palette.cardFill}
            stroke={palette.cardStroke}
            strokeWidth="1.2"
          />
          <text
            x="12"
            y="18"
            fill={palette.loadColor}
            fontSize="10.5"
            fontWeight="800"
            fontFamily="var(--font-mono), ui-monospace, monospace"
          >
            {`τₗ = ${loadTorqueNm.toFixed(1)} N·m`}
          </text>
          <text
            x="12"
            y="36"
            fill={palette.effortColor}
            fontSize="10.5"
            fontWeight="800"
            fontFamily="var(--font-mono), ui-monospace, monospace"
          >
            {`τₑ = ${appliedTorqueNm.toFixed(1)} N·m`}
          </text>

          {/* Equilibrium Pill */}
          <g transform="translate(178, 0)">
            <rect
              x="0"
              y="0"
              width="222"
              height="46"
              rx="12"
              fill={palette.cardFill}
              stroke={statusColor}
              strokeWidth="1.5"
            />
            <rect x="0" y="0" width="222" height="46" rx="12" fill={statusBg} />
            <circle cx="16" cy="17" r="4.5" fill={statusColor} />
            <text
              x="28"
              y="20.5"
              fill={statusColor}
              fontSize="10.8"
              fontWeight="800"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
            >
              {statusLabel}
            </text>
            <text
              x="14"
              y="36.5"
              fill={palette.textSecondary}
              fontSize="10"
              fontWeight="700"
              fontFamily="var(--font-mono), ui-monospace, monospace"
            >
              {`Στ = ${netTorqueNm >= 0 ? '+' : ''}${netTorqueNm.toFixed(1)} N·m | θ = ${tiltAngleDeg >= 0 ? '+' : ''}${tiltAngleDeg.toFixed(1)}°`}
            </text>
          </g>
        </g>

        {/* Horizontal 0° Reference Datum Line */}
        <line
          x1={26}
          y1={fulcrumY}
          x2={SVG_W - 26}
          y2={fulcrumY}
          stroke={palette.dimLine}
          strokeWidth="1"
          strokeDasharray="5 5"
          opacity={0.45}
        />

        {/* Subtle Engraved Protractor & Torque Arcs around Fulcrum (no text labels!) */}
        <g transform={`translate(${fulcrumX}, ${fulcrumY})`}>
          <path
            d={
              isClass1
                ? 'M -76 -22 A 80 80 0 0 1 76 -22'
                : 'M 64 -44 A 78 78 0 0 1 64 44'
            }
            fill="none"
            stroke={palette.dimLine}
            strokeWidth="1"
            strokeDasharray="2 3"
            opacity="0.55"
          />

          {loadTorqueNm > 1 && (
            <path
              d={
                isClass1
                  ? 'M -46 -18 A 50 50 0 0 0 -46 18'
                  : 'M 46 -18 A 50 50 0 0 1 46 18'
              }
              fill="none"
              stroke={palette.loadColor}
              strokeWidth="2.4"
              opacity="0.85"
              markerEnd="url(#torqueArcLoad)"
            />
          )}

          {appliedTorqueNm > 1 && (
            <path
              d={
                isClass1
                  ? 'M 46 -18 A 50 50 0 0 1 46 18'
                  : 'M 62 20 A 65 65 0 0 0 62 -20'
              }
              fill="none"
              stroke={palette.effortColor}
              strokeWidth="2.4"
              opacity="0.85"
              markerEnd="url(#torqueArcEffort)"
            />
          )}
        </g>

        {/* Heavy Bolted A-Frame Cast-Iron Fulcrum Pedestal */}
        <g transform={`translate(${fulcrumX}, ${fulcrumY})`} filter="url(#cadShadow)">
          <path
            d={`M -14 0 L -36 ${floorY - fulcrumY - 12} L -18 ${floorY - fulcrumY - 12} L -6 26 L 6 26 L 18 ${floorY - fulcrumY - 12} L 36 ${floorY - fulcrumY - 12} L 14 0 Z`}
            fill="url(#fulcrumIronGrad)"
            stroke={palette.pedestalStroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <rect
            x="-20"
            y="62"
            width="40"
            height="10"
            rx="2"
            fill={isDark ? '#1e293b' : '#475569'}
            stroke={palette.pedestalStroke}
            strokeWidth="1.2"
          />
          <circle
            cx="0"
            cy="0"
            r="14"
            fill="url(#fulcrumIronGrad)"
            stroke={palette.pedestalStroke}
            strokeWidth="1.8"
          />
          <rect
            x="-50"
            y={floorY - fulcrumY - 12}
            width="100"
            height="12"
            rx="3"
            fill="url(#leverBeamGrad)"
            stroke={palette.pedestalStroke}
            strokeWidth="1.5"
          />
          <circle cx="-40" cy={floorY - fulcrumY - 6} r="2.5" fill={palette.pedestalStroke} />
          <circle cx="40" cy={floorY - fulcrumY - 6} r="2.5" fill={palette.pedestalStroke} />

          {/* Pedestal Label */}
          <rect
            x="-38"
            y={floorY - fulcrumY + 2}
            width="76"
            height="16"
            rx="5"
            fill={palette.cardFill}
            stroke={palette.cardStroke}
            strokeWidth="1"
          />
          <text
            x="0"
            y={floorY - fulcrumY + 13}
            textAnchor="middle"
            fill={palette.textSecondary}
            fontSize="9"
            fontWeight="800"
            fontFamily="var(--font-mono), ui-monospace, monospace"
          >
            {pick('FULCRUM', 'TUMPUAN', '支点')}
          </text>
        </g>

        {/* CAD Extension Lines dropping from Fulcrum, Load & Effort to Two-Tier Dimension Rails */}
        <g opacity="0.55">
          <line
            x1={fulcrumX}
            y1={floorY + 20}
            x2={fulcrumX}
            y2={444}
            stroke={palette.dimLine}
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <line
            x1={loadWorldX}
            y1={loadWorldY + 14}
            x2={loadWorldX}
            y2={416}
            stroke={palette.loadColor}
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <line
            x1={effortWorldX}
            y1={effortWorldY + 14}
            x2={effortWorldX}
            y2={442}
            stroke={palette.effortColor}
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        </g>

        {/* Tier 1 Dimension Rail (y = 408): Load Arm (L_l) */}
        <g transform="translate(0, 408)">
          <line
            x1={fulcrumX}
            y1="0"
            x2={loadWorldX}
            y2="0"
            stroke={palette.loadColor}
            strokeWidth="1.8"
          />
          <line x1={fulcrumX} y1="-5" x2={fulcrumX} y2="5" stroke={palette.loadColor} strokeWidth="1.8" />
          <line x1={loadWorldX} y1="-5" x2={loadWorldX} y2="5" stroke={palette.loadColor} strokeWidth="1.8" />
          <g transform={`translate(${(fulcrumX + loadWorldX) / 2 - 42}, -9)`}>
            <rect
              width="84"
              height="18"
              rx="6"
              fill={palette.cardFill}
              stroke={palette.loadColor}
              strokeWidth="1.2"
            />
            <text
              x="42"
              y="12.5"
              textAnchor="middle"
              fill={palette.loadColor}
              fontSize="9.8"
              fontWeight="800"
              fontFamily="var(--font-mono), ui-monospace, monospace"
            >
              {`Lₗ = ${loadArmM.toFixed(2)} m`}
            </text>
          </g>
        </g>

        {/* Tier 2 Dimension Rail (y = 434): Effort Arm (L_e) */}
        <g transform="translate(0, 434)">
          <line
            x1={fulcrumX}
            y1="0"
            x2={effortWorldX}
            y2="0"
            stroke={palette.effortColor}
            strokeWidth="1.8"
          />
          <line x1={fulcrumX} y1="-5" x2={fulcrumX} y2="5" stroke={palette.effortColor} strokeWidth="1.8" />
          <line x1={effortWorldX} y1="-5" x2={effortWorldX} y2="5" stroke={palette.effortColor} strokeWidth="1.8" />
          <g transform={`translate(${(fulcrumX + effortWorldX) / 2 - 42}, -9)`}>
            <rect
              width="84"
              height="18"
              rx="6"
              fill={palette.cardFill}
              stroke={palette.effortColor}
              strokeWidth="1.2"
            />
            <text
              x="42"
              y="12.5"
              textAnchor="middle"
              fill={palette.effortColor}
              fontSize="9.8"
              fontWeight="800"
              fontFamily="var(--font-mono), ui-monospace, monospace"
            >
              {`Lₑ = ${effortArmM.toFixed(2)} m`}
            </text>
          </g>
        </g>

        {/* Tilting Graduated Steel Lever Assembly */}
        <g
          transform={`translate(${fulcrumX}, ${fulcrumY}) rotate(${tiltAngleDeg})`}
          style={{
            transition: dragging ? 'none' : 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Main Machined Lever Bar */}
          <g filter="url(#cadShadow)">
            <rect
              x={barLeftLocal}
              y={-11}
              width={barRightLocal - barLeftLocal}
              height={22}
              rx={7}
              fill="url(#leverBeamGrad)"
              stroke={palette.barStroke}
              strokeWidth="1.8"
            />
            <line
              x1={barLeftLocal + 12}
              y1={0}
              x2={barRightLocal - 12}
              y2={0}
              stroke={palette.barStroke}
              strokeWidth="1"
              opacity="0.45"
            />
          </g>

          {/* Precision Meter Graduation Ticks */}
          {ticks.map((t, i) => (
            <g key={i} transform={`translate(${t.x}, 0)`}>
              <line
                x1="0"
                y1={t.major ? -11 : -6}
                x2="0"
                y2={t.major ? 11 : 6}
                stroke={palette.tick}
                strokeWidth={t.major ? 1.6 : 1}
                opacity={t.major ? 0.85 : 0.45}
              />
              {t.showLabel && (
                <text
                  x="0"
                  y="24"
                  textAnchor="middle"
                  fill={palette.tickText}
                  fontSize="9"
                  fontWeight="700"
                  fontFamily="var(--font-mono), ui-monospace, monospace"
                >
                  {t.label}m
                </text>
              )}
            </g>
          ))}

          {/* Draggable LOAD Assembly */}
          <g
            transform={`translate(${loadLocalX}, 0)`}
            onPointerDown={handlePointerDown('load')}
            style={{ cursor: 'ew-resize' }}
          >
            <rect x="-32" y="-70" width="64" height="140" fill="transparent" />

            {/* Calibration Weight Block with Top Lifting Handle */}
            <g filter="url(#cadShadow)">
              <path
                d={`M -10 ${-11 - blockH} L -10 ${-17 - blockH} Q 0 ${-22 - blockH} 10 ${-17 - blockH} L 10 ${-11 - blockH}`}
                fill="none"
                stroke={palette.loadColor}
                strokeWidth="2.4"
              />
              <rect
                x={-blockW / 2}
                y={-11 - blockH}
                width={blockW}
                height={blockH}
                rx="6"
                fill="url(#massBlockGrad)"
                stroke={palette.loadColor}
                strokeWidth="2"
              />
              <line
                x1={-blockW / 2 + 5}
                y1={-7 - blockH}
                x2={blockW / 2 - 5}
                y2={-7 - blockH}
                stroke="#ffffff"
                strokeWidth="1.4"
                opacity="0.35"
              />
              <text
                x="0"
                y={-11 - blockH / 2 + 4}
                textAnchor="middle"
                fill={isDark ? '#fef3c7' : '#78350f'}
                fontSize="11"
                fontWeight="900"
                fontFamily="var(--font-mono), ui-monospace, monospace"
              >
                {`${loadMassKg.toFixed(0)} kg`}
              </text>
            </g>

            {/* Machined Slide Collar */}
            <rect
              x="-8"
              y="-14"
              width="16"
              height="28"
              rx="4"
              fill={palette.loadColor}
              stroke={palette.loadDark}
              strokeWidth="1.5"
            />
            <circle cx="0" cy="0" r="3" fill="#ffffff" opacity="0.85" />

            {/* Custom Sculpted Downward Load Force Vector */}
            <ForceVector
              x={0}
              y1={15}
              y2={15 + loadArrowLen}
              color={palette.loadColor}
              glowColor={palette.loadGlow}
            />
            <g transform={`translate(${-48 + loadPillDx}, ${19 + loadArrowLen})`}>
              <rect
                width="96"
                height="20"
                rx="8"
                fill={palette.cardFill}
                stroke={palette.loadColor}
                strokeWidth="1.3"
              />
              <text
                x="48"
                y="13.5"
                textAnchor="middle"
                fill={palette.loadColor}
                fontSize="10"
                fontWeight="800"
                fontFamily="var(--font-mono), ui-monospace, monospace"
              >
                {`Fₗ = ${loadForceN.toFixed(0)} N`}
              </text>
            </g>
          </g>

          {/* Draggable EFFORT Assembly */}
          <g
            transform={`translate(${effortLocalX}, 0)`}
            onPointerDown={handlePointerDown('effort')}
            style={{ cursor: 'ew-resize' }}
          >
            <rect x="-32" y="-70" width="64" height="140" fill="transparent" />

            {/* Machined Slide Collar */}
            <rect
              x="-8"
              y="-14"
              width="16"
              height="28"
              rx="4"
              fill={palette.effortColor}
              stroke={palette.effortDark}
              strokeWidth="1.5"
            />
            <circle cx="0" cy="0" r="3" fill="#ffffff" opacity="0.85" />

            {effortArrowLen > 0 ? (
              <>
                <ForceVector
                  x={0}
                  y1={isClass1 ? 15 : -15}
                  y2={isClass1 ? 15 + effortArrowLen : -15 - effortArrowLen}
                  color={palette.effortColor}
                  glowColor={palette.effortGlow}
                />
                <g
                  transform={`translate(${-51 + effortPillDx}, ${
                    isClass1 ? 19 + effortArrowLen : -39 - effortArrowLen
                  })`}
                >
                  <rect
                    width="102"
                    height="20"
                    rx="8"
                    fill={palette.cardFill}
                    stroke={palette.effortColor}
                    strokeWidth="1.3"
                  />
                  <text
                    x="51"
                    y="13.5"
                    textAnchor="middle"
                    fill={palette.effortColor}
                    fontSize="10"
                    fontWeight="800"
                    fontFamily="var(--font-mono), ui-monospace, monospace"
                  >
                    {`Fₑ = ${appliedEffortN.toFixed(1)} N`}
                  </text>
                </g>
              </>
            ) : (
              <g transform={`translate(${-38 + effortPillDx}, ${isClass1 ? 19 : -39})`}>
                <rect
                  width="76"
                  height="20"
                  rx="8"
                  fill={palette.cardFill}
                  stroke={palette.effortColor}
                  strokeWidth="1.2"
                />
                <text
                  x="38"
                  y="13.5"
                  textAnchor="middle"
                  fill={palette.effortColor}
                  fontSize="10"
                  fontWeight="800"
                  fontFamily="var(--font-mono), ui-monospace, monospace"
                >
                  Fₑ = 0 N
                </text>
              </g>
            )}
          </g>

          {/* Precision Brass Fulcrum Pivot Pin */}
          <circle
            cx="0"
            cy="0"
            r="7.5"
            fill="url(#brassPinGrad)"
            stroke={palette.pedestalStroke}
            strokeWidth="1.8"
          />
          <circle cx="0" cy="0" r="2.5" fill="#1e293b" opacity="0.6" />
        </g>

        {/* Bottom Legend Strip */}
        <g transform={`translate(24, ${SVG_H - 14})`}>
          <circle cx="6" cy="-4" r="4.5" fill={palette.loadColor} />
          <text
            x="16"
            y="0"
            fill={palette.textSecondary}
            fontSize="10"
            fontWeight="600"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            {pick('Load Mass & Moment Arm (L_l)', 'Massa Beban & Lengan (L_l)', '荷重質量・作用点腕 (L_l)')}
          </text>

          <circle cx="220" cy="-4" r="4.5" fill={palette.effortColor} />
          <text
            x="230"
            y="0"
            fill={palette.textSecondary}
            fontSize="10"
            fontWeight="600"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            {pick('Applied Effort & Moment Arm (L_e)', 'Gaya Kuasa & Lengan (L_e)', '操作力・力点腕 (L_e)')}
          </text>
        </g>
      </svg>
    </div>
  );
}
