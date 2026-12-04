import { useEffect, useMemo, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import type { PlanetaryFault, PlanetaryMode, PlanetaryResult } from './planetaryGearPhysics';

interface PlanetaryGear2DSvgProps {
  mode: PlanetaryMode;
  zSun: number;
  zPlanet: number;
  zRing: number;
  numPlanets: number;
  result: PlanetaryResult;
  fault: PlanetaryFault;
  isPlaying: boolean;
  simSpeed: 0.25 | 0.5 | 1;
  cutawayCarrier: boolean;
}

/**
 * Generate an accurate involute-style external gear SVG path centered at (0, 0).
 * Tooth #0 crest is centered at angle 0; valleys sit at (k + 0.5) * (2*pi / teeth).
 */
function buildExternalGearPath(teeth: number, pitchR: number, modulePx: number): string {
  const step = (2 * Math.PI) / teeth;
  const rOut = pitchR + 0.85 * modulePx;
  const rRoot = Math.max(8, pitchR - 1.05 * modulePx);
  const halfRoot = step * 0.30;
  const halfPitch = step * 0.23;
  const halfTip = step * 0.14;

  const pts: string[] = [];
  for (let k = 0; k < teeth; k++) {
    const a = k * step;
    const coords: Array<[number, number]> = [
      [rRoot, a - halfRoot],
      [pitchR, a - halfPitch],
      [rOut, a - halfTip],
      [rOut, a + halfTip],
      [pitchR, a + halfPitch],
      [rRoot, a + halfRoot],
    ];
    for (let j = 0; j < coords.length; j++) {
      const [r, ang] = coords[j];
      const x = (r * Math.cos(ang)).toFixed(2);
      const y = (r * Math.sin(ang)).toFixed(2);
      pts.push(k === 0 && j === 0 ? `M ${x} ${y}` : `L ${x} ${y}`);
    }
  }
  pts.push('Z');
  return pts.join(' ');
}

/**
 * Generate an internal Ring gear SVG path (outer circular housing + inner toothed profile).
 * Inner valleys sit at k * (2*pi / teeth); inner tooth tips sit at (k + 0.5) * (2*pi / teeth).
 */
function buildInternalRingPath(
  teeth: number,
  pitchR: number,
  modulePx: number,
  housingR: number
): string {
  const step = (2 * Math.PI) / teeth;
  const rTip = pitchR - 0.85 * modulePx; // inward tooth tip
  const rRoot = pitchR + 1.05 * modulePx; // outer dedendum valley
  const halfRoot = step * 0.30;
  const halfPitch = step * 0.23;
  const halfTip = step * 0.14;

  // Outer circle (CW)
  const outer = `M ${housingR} 0 A ${housingR} ${housingR} 0 1 0 ${-housingR} 0 A ${housingR} ${housingR} 0 1 0 ${housingR} 0 Z`;

  // Inner toothed cutout (wound opposite direction for evenodd fill-rule)
  const innerPts: string[] = [];
  for (let k = teeth - 1; k >= 0; k--) {
    const a = (k + 0.5) * step; // tooth tip center
    const coords: Array<[number, number]> = [
      [rRoot, a + halfRoot],
      [pitchR, a + halfPitch],
      [rTip, a + halfTip],
      [rTip, a - halfTip],
      [pitchR, a - halfPitch],
      [rRoot, a - halfRoot],
    ];
    for (let j = 0; j < coords.length; j++) {
      const [r, ang] = coords[j];
      const x = (r * Math.cos(ang)).toFixed(2);
      const y = (r * Math.sin(ang)).toFixed(2);
      innerPts.push(k === teeth - 1 && j === 0 ? `M ${x} ${y}` : `L ${x} ${y}`);
    }
  }
  innerPts.push('Z');
  return `${outer} ${innerPts.join(' ')}`;
}

function buildCarrierPath(carrierR: number, numPlanets: number, planetHubR: number): string {
  const armW = Math.max(14, planetHubR * 1.15);
  const parts: string[] = [];
  for (let i = 0; i < numPlanets; i++) {
    const ang = (i * 2 * Math.PI) / numPlanets;
    const nx = -Math.sin(ang) * (armW / 2);
    const ny = Math.cos(ang) * (armW / 2);
    const ex = Math.cos(ang) * carrierR;
    const ey = Math.sin(ang) * carrierR;
    parts.push(
      `M ${nx.toFixed(1)} ${ny.toFixed(1)} L ${(ex + nx).toFixed(1)} ${(ey + ny).toFixed(1)} L ${(ex - nx).toFixed(1)} ${(ey - ny).toFixed(1)} L ${(-nx).toFixed(1)} ${(-ny).toFixed(1)} Z`
    );
  }
  return parts.join(' ');
}

function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

function DirectionArrow({
  r,
  rpm,
  color,
  startDeg = -35,
  spanDeg = 55,
}: {
  r: number;
  rpm: number;
  color: string;
  startDeg?: number;
  spanDeg?: number;
}) {
  if (Math.abs(rpm) < 0.05) return null;
  // Positive RPM = counter-clockwise in standard math, which in SVG (y-down) is decreasing angle
  const ccw = rpm > 0;
  const a0 = (startDeg * Math.PI) / 180;
  const a1 = ((ccw ? startDeg - spanDeg : startDeg + spanDeg) * Math.PI) / 180;
  const x0 = r * Math.cos(a0);
  const y0 = r * Math.sin(a0);
  const x1 = r * Math.cos(a1);
  const y1 = r * Math.sin(a1);
  const sweep = ccw ? 0 : 1;

  // Tangent direction at tip
  const tang = ccw ? a1 - Math.PI / 2 : a1 + Math.PI / 2;
  const headLen = 8;
  const tipX = x1 + Math.cos(tang) * 2;
  const tipY = y1 + Math.sin(tang) * 2;
  const p1x = tipX - headLen * Math.cos(tang - 0.45);
  const p1y = tipY - headLen * Math.sin(tang - 0.45);
  const p2x = tipX - headLen * Math.cos(tang + 0.45);
  const p2y = tipY - headLen * Math.sin(tang + 0.45);

  return (
    <g>
      <path
        d={`M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 0 ${sweep} ${x1.toFixed(1)} ${y1.toFixed(1)}`}
        fill="none"
        stroke={color}
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <polygon
        points={`${tipX.toFixed(1)},${tipY.toFixed(1)} ${p1x.toFixed(1)},${p1y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)}`}
        fill={color}
      />
    </g>
  );
}

export function PlanetaryGear2DSvg({
  mode,
  zSun,
  zPlanet,
  zRing,
  numPlanets,
  result,
  fault,
  isPlaying,
  simSpeed,
  cutawayCarrier,
}: PlanetaryGear2DSvgProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [angles, setAngles] = useState({ sun: 0, carrier: 0, ring: 0 });
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isPlaying) {
      lastTimeRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
      }
      const dt = Math.min(0.05, (now - lastTimeRef.current) / 1000);
      lastTimeRef.current = now;

      // Scale RPM to smooth visual angular velocity (rad/s)
      const scale = ((2 * Math.PI) / 60) * 0.28 * simSpeed;
      setAngles((prev) => ({
        sun: prev.sun + result.omegaSunRpm * scale * dt,
        carrier: prev.carrier + result.omegaCarrierRpm * scale * dt,
        ring: prev.ring + result.omegaRingRpm * scale * dt,
      }));
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      lastTimeRef.current = null;
    };
  }, [isPlaying, simSpeed, result.omegaSunRpm, result.omegaCarrierRpm, result.omegaRingRpm]);

  const cx = 278;
  const cy = 266;
  const maxRingPitchR = 178;
  const modulePx = (maxRingPitchR * 2) / Math.max(24, zRing);
  const sunPitchR = (zSun * modulePx) / 2;
  const planetPitchR = (zPlanet * modulePx) / 2;
  const ringPitchR = (zRing * modulePx) / 2;
  const carrierR = sunPitchR + planetPitchR;
  const housingR = ringPitchR + 20;

  const sunPath = useMemo(() => buildExternalGearPath(zSun, sunPitchR, modulePx), [zSun, sunPitchR, modulePx]);
  const planetPath = useMemo(
    () => buildExternalGearPath(zPlanet, planetPitchR, modulePx),
    [zPlanet, planetPitchR, modulePx]
  );
  const ringPath = useMemo(
    () => buildInternalRingPath(zRing, ringPitchR, modulePx, housingR),
    [zRing, ringPitchR, modulePx, housingR]
  );
  const carrierArmPath = useMemo(
    () => buildCarrierPath(carrierR, numPlanets, Math.max(10, planetPitchR * 0.35)),
    [carrierR, numPlanets, planetPitchR]
  );

  // Exact phase offset for internal ring teeth so Planet valleys mesh with Ring tips
  const ringPhaseRad = zPlanet % 2 === 0 ? Math.PI / zRing : 0;

  // Compute exact SVG rotation (in degrees). Note: in SVG rotate(deg), positive is clockwise,
  // whereas positive RPM in physics is counter-clockwise -> negate angles for SVG rotation.
  const sunDeg = -radToDeg(angles.sun);
  const carrierDeg = -radToDeg(angles.carrier);
  const ringDeg = -radToDeg(angles.ring + ringPhaseRad);

  const planetInstances = useMemo(() => {
    const arr = [];
    for (let i = 0; i < numPlanets; i++) {
      const psi = angles.carrier + (i * 2 * Math.PI) / numPlanets;
      const px = cx + carrierR * Math.cos(-psi);
      const py = cy + carrierR * Math.sin(-psi);
      // Exact zero-slip planet absolute angle in CCW math coordinates:
      const planetAbsMath = psi + Math.PI + (zSun / zPlanet) * (psi - angles.sun) - Math.PI / zPlanet;
      arr.push({
        idx: i,
        x: px,
        y: py,
        svgRotDeg: -radToDeg(planetAbsMath),
      });
    }
    return arr;
  }, [numPlanets, angles.carrier, angles.sun, carrierR, zSun, zPlanet]);

  const boltAngles = useMemo(() => {
    const list: number[] = [];
    for (let i = 0; i < 8; i++) list.push((i * 2 * Math.PI) / 8);
    return list;
  }, []);

  const ringFixed = Math.abs(result.omegaRingRpm) < 0.05;
  const sunFixed = Math.abs(result.omegaSunRpm) < 0.05;
  const carrierFixed = Math.abs(result.omegaCarrierRpm) < 0.05;

  return (
    <div className="glass-panel overflow-hidden rounded-2xl p-2">
      <svg
        viewBox="0 0 760 520"
        className="h-auto w-full select-none"
        role="img"
        aria-label="2D Planetary Epicyclic Gear Train CAD Diagram"
      >
        <defs>
          <pattern id="pgCadGrid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke={isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.055)'}
              strokeWidth="0.8"
            />
          </pattern>

          <filter id="pgShadow" x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#0F172A" floodOpacity={isDark ? '0.45' : '0.14'} />
          </filter>

          <linearGradient id="pgRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isDark ? '#475569' : '#CBD5E1'} />
            <stop offset="50%" stopColor={isDark ? '#334155' : '#94A3B8'} />
            <stop offset="100%" stopColor={isDark ? '#1E293B' : '#64748B'} />
          </linearGradient>

          <radialGradient id="pgSunGrad" cx="35%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </radialGradient>

          <radialGradient id="pgPlanetGrad" cx="35%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="55%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#0369A1" />
          </radialGradient>

          <linearGradient id="pgCarrierGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isDark ? 'rgba(148,163,184,0.45)' : 'rgba(100,116,139,0.28)'} />
            <stop offset="100%" stopColor={isDark ? 'rgba(71,85,105,0.45)' : 'rgba(71,85,105,0.34)'} />
          </linearGradient>
        </defs>

        {/* CAD Grid Canvas */}
        <rect
          x="0"
          y="0"
          width="760"
          height="520"
          rx="14"
          fill={isDark ? '#0B1120' : '#F8FAFC'}
        />
        <rect x="0" y="0" width="760" height="520" rx="14" fill="url(#pgCadGrid)" />

        {/* Crosshair Centerlines */}
        <line
          x1={cx - housingR - 22}
          y1={cy}
          x2={cx + housingR + 22}
          y2={cy}
          stroke={isDark ? 'rgba(148,163,184,0.22)' : 'rgba(100,116,139,0.24)'}
          strokeDasharray="6 5"
          strokeWidth="1"
        />
        <line
          x1={cx}
          y1={cy - housingR - 22}
          x2={cx}
          y2={cy + housingR + 22}
          stroke={isDark ? 'rgba(148,163,184,0.22)' : 'rgba(100,116,139,0.24)'}
          strokeDasharray="6 5"
          strokeWidth="1"
        />

        {/* Pitch Reference Circles */}
        <circle
          cx={cx}
          cy={cy}
          r={carrierR}
          fill="none"
          stroke={isDark ? 'rgba(148,163,184,0.28)' : 'rgba(71,85,105,0.26)'}
          strokeDasharray="4 4"
          strokeWidth="1.1"
        />
        <circle
          cx={cx}
          cy={cy}
          r={sunPitchR}
          fill="none"
          stroke="rgba(245,158,11,0.35)"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        <circle
          cx={cx}
          cy={cy}
          r={ringPitchR}
          fill="none"
          stroke="rgba(100,116,139,0.35)"
          strokeDasharray="3 3"
          strokeWidth="1"
        />

        {/* Internal Ring Gear */}
        <g transform={`translate(${cx}, ${cy}) rotate(${ringDeg})`} filter="url(#pgShadow)">
          <path
            d={ringPath}
            fill="url(#pgRingGrad)"
            fillRule="evenodd"
            stroke={isDark ? '#94A3B8' : '#334155'}
            strokeWidth="1.4"
          />
          {boltAngles.map((ang, idx) => {
            const br = housingR - 10;
            return (
              <circle
                key={idx}
                cx={(br * Math.cos(ang)).toFixed(1)}
                cy={(br * Math.sin(ang)).toFixed(1)}
                r={3.5}
                fill={isDark ? '#0F172A' : '#E2E8F0'}
                stroke={isDark ? '#64748B' : '#475569'}
                strokeWidth="1"
              />
            );
          })}
        </g>

        {/* Sun Gear */}
        <g transform={`translate(${cx}, ${cy}) rotate(${sunDeg})`} filter="url(#pgShadow)">
          <path
            d={sunPath}
            fill="url(#pgSunGrad)"
            stroke={fault === 'sun-spalling' ? '#EF4444' : '#78350F'}
            strokeWidth={fault === 'sun-spalling' ? 2 : 1.3}
          />
          <circle
            cx={0}
            cy={0}
            r={Math.max(7, sunPitchR * 0.42)}
            fill={isDark ? '#1E293B' : '#F8FAFC'}
            stroke="#78350F"
            strokeWidth="1.4"
          />
          {/* Keyway indicator so rotation is super clear */}
          <rect
            x={-2.5}
            y={-Math.max(7, sunPitchR * 0.42) - 2}
            width={5}
            height={6}
            rx={1}
            fill="#78350F"
          />
        </g>

        {/* Planet Gears */}
        {planetInstances.map((p) => (
          <g key={p.idx} transform={`translate(${p.x.toFixed(2)}, ${p.y.toFixed(2)})`} filter="url(#pgShadow)">
            <g transform={`rotate(${p.svgRotDeg.toFixed(3)})`}>
              <path
                d={planetPath}
                fill="url(#pgPlanetGrad)"
                stroke={fault === 'bearing-imbalance' && p.idx === 0 ? '#EF4444' : '#0C4A6E'}
                strokeWidth={fault === 'bearing-imbalance' && p.idx === 0 ? 2 : 1.2}
              />
              {/* Timing dot on tooth #0 so mesh rotation is unmistakable */}
              <circle cx={planetPitchR * 0.65} cy={0} r={2.8} fill="#FFFFFF" opacity={0.9} />
            </g>
            {/* Planet bearing journal */}
            <circle
              cx={0}
              cy={0}
              r={Math.max(5, planetPitchR * 0.32)}
              fill={isDark ? '#0F172A' : '#F1F5F9'}
              stroke={fault === 'bearing-imbalance' && p.idx === 0 ? '#EF4444' : '#334155'}
              strokeWidth="1.5"
            />
          </g>
        ))}

        {/* Carrier Spider Overlay */}
        <g
          transform={`translate(${cx}, ${cy}) rotate(${carrierDeg})`}
          opacity={cutawayCarrier ? 0.48 : 0.92}
        >
          <path
            d={carrierArmPath}
            fill="url(#pgCarrierGrad)"
            stroke={isDark ? '#CBD5E1' : '#334155'}
            strokeWidth="1.3"
          />
          <circle
            cx={0}
            cy={0}
            r={Math.max(11, sunPitchR * 0.3)}
            fill="none"
            stroke={isDark ? '#CBD5E1' : '#334155'}
            strokeWidth="1.4"
          />
          {Array.from({ length: numPlanets }, (_, i) => {
            const ang = (i * 2 * Math.PI) / numPlanets;
            return (
              <circle
                key={i}
                cx={(carrierR * Math.cos(ang)).toFixed(1)}
                cy={(carrierR * Math.sin(ang)).toFixed(1)}
                r={4}
                fill={isDark ? '#E2E8F0' : '#1E293B'}
              />
            );
          })}
        </g>

        {/* Direction Arrows on Sun, Carrier, Ring */}
        <g transform={`translate(${cx}, ${cy})`}>
          <DirectionArrow r={sunPitchR * 0.65} rpm={result.omegaSunRpm} color="#F59E0B" startDeg={-55} spanDeg={65} />
          <DirectionArrow r={carrierR + 18} rpm={result.omegaCarrierRpm} color="#0EA5E9" startDeg={125} spanDeg={45} />
          <DirectionArrow r={housingR + 12} rpm={result.omegaRingRpm} color="#64748B" startDeg={-25} spanDeg={35} />
        </g>

        {/* Top-Left Title & Mode Status */}
        <text
          x="18"
          y="26"
          fontSize="11.5"
          fontWeight="700"
          fill={isDark ? '#E2E8F0' : '#0F172A'}
          letterSpacing="0.04em"
        >
          2D EPICYCLIC GEAR TRAIN · {mode.toUpperCase()}
        </text>
        <text x="18" y="42" fontSize="10.5" fill={isDark ? '#94A3B8' : '#64748B'}>
          Z_S = {zSun} · Z_P = {zPlanet} · Z_R = {zRing} ({numPlanets} planets)
        </text>

        {/* Right-Hand CAD Readout Panel (no overlap with gear housing) */}
        <g transform="translate(520, 22)">
          <rect
            x="0"
            y="0"
            width="222"
            height="476"
            rx="14"
            fill={isDark ? 'rgba(15,23,42,0.88)' : 'rgba(255,255,255,0.94)'}
            stroke={isDark ? 'rgba(148,163,184,0.22)' : 'rgba(15,23,42,0.12)'}
            strokeWidth="1"
            filter="url(#pgShadow)"
          />

          <text x="16" y="26" fontSize="10.5" fontWeight="700" fill={isDark ? '#94A3B8' : '#64748B'} letterSpacing="0.06em">
            MEMBER KINEMATICS
          </text>

          {/* Sun Card */}
          <rect x="14" y="38" width="194" height="58" rx="10" fill={isDark ? 'rgba(245,158,11,0.12)' : 'rgba(245,158,11,0.08)'} />
          <text x="24" y="57" fontSize="11" fontWeight="700" fill="#D97706">
            SUN GEAR (Z_S = {zSun})
          </text>
          <text x="24" y="74" fontSize="14" fontWeight="700" fontFamily="monospace" fill={isDark ? '#F8FAFC' : '#0F172A'}>
            {sunFixed ? 'FIXED (0 RPM)' : `${result.omegaSunRpm.toFixed(1)} RPM`}
          </text>
          <text x="24" y="89" fontSize="10" fontFamily="monospace" fill={isDark ? '#94A3B8' : '#64748B'}>
            T_S = {result.torqueSunNm.toFixed(1)} N·m
          </text>

          {/* Carrier Card */}
          <rect x="14" y="106" width="194" height="58" rx="10" fill={isDark ? 'rgba(14,165,233,0.12)' : 'rgba(14,165,233,0.08)'} />
          <text x="24" y="125" fontSize="11" fontWeight="700" fill="#0284C7">
            CARRIER ({numPlanets} PLANETS)
          </text>
          <text x="24" y="142" fontSize="14" fontWeight="700" fontFamily="monospace" fill={isDark ? '#F8FAFC' : '#0F172A'}>
            {carrierFixed ? 'FIXED (0 RPM)' : `${result.omegaCarrierRpm.toFixed(1)} RPM`}
          </text>
          <text x="24" y="157" fontSize="10" fontFamily="monospace" fill={isDark ? '#94A3B8' : '#64748B'}>
            T_C = {result.torqueCarrierNm.toFixed(1)} N·m
          </text>

          {/* Ring Card */}
          <rect x="14" y="174" width="194" height="58" rx="10" fill={isDark ? 'rgba(100,116,139,0.18)' : 'rgba(100,116,139,0.10)'} />
          <text x="24" y="193" fontSize="11" fontWeight="700" fill={isDark ? '#CBD5E1' : '#475569'}>
            RING GEAR (Z_R = {zRing})
          </text>
          <text x="24" y="210" fontSize="14" fontWeight="700" fontFamily="monospace" fill={isDark ? '#F8FAFC' : '#0F172A'}>
            {ringFixed ? 'FIXED (0 RPM)' : `${result.omegaRingRpm.toFixed(1)} RPM`}
          </text>
          <text x="24" y="225" fontSize="10" fontFamily="monospace" fill={isDark ? '#94A3B8' : '#64748B'}>
            T_R = {result.torqueRingNm.toFixed(1)} N·m
          </text>

          {/* Planet Spin */}
          <rect x="14" y="242" width="194" height="54" rx="10" fill={isDark ? 'rgba(30,41,59,0.75)' : '#F1F5F9'} />
          <text x="24" y="261" fontSize="10.5" fontWeight="700" fill={isDark ? '#38BDF8' : '#0369A1'}>
            PLANET SPIN (Z_P = {zPlanet})
          </text>
          <text x="24" y="278" fontSize="12.5" fontWeight="700" fontFamily="monospace" fill={isDark ? '#F8FAFC' : '#0F172A'}>
            Rel: {result.omegaPlanetRelRpm.toFixed(1)} RPM
          </text>
          <text x="24" y="291" fontSize="10" fontFamily="monospace" fill={isDark ? '#94A3B8' : '#64748B'}>
            Abs: {result.omegaPlanetAbsRpm.toFixed(1)} RPM
          </text>

          <line x1="14" y1="310" x2="208" y2="310" stroke={isDark ? 'rgba(148,163,184,0.18)' : 'rgba(15,23,42,0.1)'} />

          {/* Willis & Mesh Summary */}
          <text x="16" y="330" fontSize="10.5" fontWeight="700" fill={isDark ? '#94A3B8' : '#64748B'} letterSpacing="0.06em">
            WILLIS &amp; MESH CHECK
          </text>

          <text x="16" y="352" fontSize="11.5" fill={isDark ? '#CBD5E1' : '#334155'}>
            Gear Ratio:
          </text>
          <text x="206" y="352" textAnchor="end" fontSize="12" fontWeight="700" fontFamily="monospace" fill={isDark ? '#F8FAFC' : '#0F172A'}>
            {result.ratio.toFixed(2)} : 1
          </text>

          <text x="16" y="374" fontSize="11.5" fill={isDark ? '#CBD5E1' : '#334155'}>
            Efficiency:
          </text>
          <text x="206" y="374" textAnchor="end" fontSize="12" fontWeight="700" fontFamily="monospace" fill="#10B981">
            {result.efficiencyPct}%
          </text>

          <text x="16" y="396" fontSize="11.5" fill={isDark ? '#CBD5E1' : '#334155'}>
            Mesh Freq (GMF):
          </text>
          <text x="206" y="396" textAnchor="end" fontSize="12" fontWeight="700" fontFamily="monospace" fill={isDark ? '#F8FAFC' : '#0F172A'}>
            {result.gmfHz.toFixed(1)} Hz
          </text>

          <text x="16" y="418" fontSize="11.5" fill={isDark ? '#CBD5E1' : '#334155'}>
            Pitch Vel:
          </text>
          <text x="206" y="418" textAnchor="end" fontSize="12" fontWeight="700" fontFamily="monospace" fill={isDark ? '#F8FAFC' : '#0F172A'}>
            {result.pitchLineVelocityMs.toFixed(2)} m/s
          </text>

          <rect
            x="14"
            y="434"
            width="194"
            height="28"
            rx="8"
            fill={result.assemblyValid ? 'rgba(16,185,129,0.14)' : 'rgba(239,68,68,0.14)'}
          />
          <text
            x="111"
            y="452"
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill={result.assemblyValid ? '#10B981' : '#EF4444'}
          >
            {result.assemblyValid ? '✓ VALID COAXIAL & SPACING' : '⚠ INVALID TOOTH GEOMETRY'}
          </text>
        </g>
      </svg>
    </div>
  );
}
