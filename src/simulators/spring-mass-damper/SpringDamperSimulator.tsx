import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowUpDown,
  Gauge,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Scale,
  Waves,
  Zap,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  calculateSpringDamper,
  generateWaveform,
  type SpringArrangement,
  type SpringDamperMode,
} from './springDamperPhysics';
import { SpringDamperSvg } from './SpringDamperSvg';

const DURATION_SEC = 5.0;

export function SpringDamperSimulator() {
  const { pick } = useLanguage();

  const [mode, setMode] = useState<SpringDamperMode>('damped-oscillator');
  const [arrangement, setArrangement] = useState<SpringArrangement>('parallel');
  const [k1, setK1] = useState<number>(360);
  const [k2, setK2] = useState<number>(240);
  const [massKg, setMassKg] = useState<number>(8);
  const [dampingC, setDampingC] = useState<number>(18);
  const [x0M, setX0M] = useState<number>(0.18);

  const [timeSec, setTimeSec] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  const calc = useMemo(
    () =>
      calculateSpringDamper({
        mode,
        arrangement,
        k1,
        k2,
        massKg,
        dampingC,
        x0M,
        timeSec,
      }),
    [mode, arrangement, k1, k2, massKg, dampingC, x0M, timeSec]
  );

  const waveform = useMemo(
    () =>
      generateWaveform(
        {
          mode,
          arrangement,
          k1,
          k2,
          massKg,
          dampingC,
          x0M,
        },
        DURATION_SEC,
        140
      ),
    [mode, arrangement, k1, k2, massKg, dampingC, x0M]
  );

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      lastTimeRef.current = null;
      return;
    }

    const step = (timestamp: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = timestamp;
      }
      const dt = (timestamp - lastTimeRef.current) / 1000;
      lastTimeRef.current = timestamp;

      setTimeSec((prev) => {
        const next = prev + dt;
        if (next >= DURATION_SEC) {
          setIsPlaying(false);
          return DURATION_SEC;
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying]);

  const handlePluck = () => {
    setTimeSec(0);
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    if (timeSec >= DURATION_SEC) {
      setTimeSec(0);
    }
    setIsPlaying((p) => !p);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setTimeSec(0);
  };

  const modeCards: Array<{
    id: SpringDamperMode;
    title: string;
    subtitle: string;
    badge: string;
  }> = [
    {
      id: 'single',
      title: pick("Single Spring (Hooke's Law)", 'Pegas Tunggal (Hukum Hooke)', '単一ばね (フックの法則)'),
      subtitle: pick('F = -kx & elastic energy', 'F = -kx & energi elastis', 'F = -kx と弾性エネルギー'),
      badge: 'F = -kx',
    },
    {
      id: 'parallel-series',
      title: pick('Parallel & Series Springs', 'Pegas Paralel & Seri', '並列・直列ばね'),
      subtitle: pick('Compare k_eq combinations', 'Bandingkan kombinasi k_eq', '合成ばね定数 k_eq 比較'),
      badge: arrangement === 'parallel' ? 'k₁ + k₂' : 'k₁∥k₂',
    },
    {
      id: 'damped-oscillator',
      title: pick('Mass-Spring-Damper', 'Osilator Massa-Pegas-Peredam', 'ばね・質量・ダンパ系'),
      subtitle: pick('ζ regimes & x(t) response', 'Regime ζ & respons x(t)', '減衰比 ζ と過渡応答'),
      badge: `ζ = ${calc.zeta.toFixed(2)}`,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Mode Selector Strip */}
      <div className="glass-panel rounded-[28px] p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--md-outline-variant)]/50 pb-2.5">
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--md-on-surface)]">
            <Activity className="h-4 w-4 text-[var(--md-primary)]" />
            {pick('Oscillator Configuration', 'Konfigurasi Osilator', '振動系構成')}
          </span>
          <span className="font-mono text-xs text-[var(--md-on-surface-variant)]">
            k_eq:{' '}
            <strong className="text-[var(--md-on-surface)]">{calc.kEq.toFixed(0)} N/m</strong> | ω_n:{' '}
            <strong className="text-[var(--md-primary)]">{calc.omegaN.toFixed(2)} rad/s</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {modeCards.map((item) => {
            const active = item.id === mode;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={`flex flex-col justify-between rounded-[20px] border p-3.5 text-left transition ${
                  active
                    ? 'border-[var(--md-primary)] bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)] ring-1 ring-[var(--md-primary)]/30'
                    : 'border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{item.title}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                      active
                        ? 'bg-[var(--md-on-primary-container)]/15 text-[var(--md-on-primary-container)]'
                        : 'bg-[var(--md-primary)]/10 text-[var(--md-primary)]'
                    }`}
                  >
                    {item.badge}
                  </span>
                </div>
                <p
                  className={`mt-1 text-[11px] leading-snug ${
                    active ? 'opacity-85' : 'text-[var(--md-on-surface-variant)]'
                  }`}
                >
                  {item.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Canvas Left (7 cols) + Controls Right (5 cols) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 sim-equal-grid">
        {/* Left: SVG Canvas + Telemetry Cards */}
        <div className="space-y-4 lg:col-span-7 lg:order-1">
          <SpringDamperSvg
            calc={calc}
            waveform={waveform}
            timeSec={timeSec}
            durationSec={DURATION_SEC}
            x0M={x0M}
          />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="glass-panel rounded-[22px] p-3.5">
              <div className="text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
                {pick('Equivalent Stiffness', 'Kekakuan Ekuivalen', '合成ばね定数')}
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-sky-600 dark:text-sky-400">
                {calc.kEq.toFixed(0)} N/m
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                {pick('Static sag:', 'Lendutan:', '静的たわみ:')}{' '}
                {(calc.staticSagM * 100).toFixed(1)} cm
              </div>
            </div>

            <div className="glass-panel rounded-[22px] p-3.5">
              <div className="text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
                {pick('Natural Frequency', 'Frekuensi Alami', '固有角振動数')}
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-[var(--md-on-surface)]">
                {calc.omegaN.toFixed(2)} rad/s
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                f_n = {calc.freqHz.toFixed(2)} Hz • T = {calc.periodSec.toFixed(2)} s
              </div>
            </div>

            <div className="glass-panel rounded-[22px] p-3.5">
              <div className="text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
                {pick('Damping Ratio (ζ)', 'Rasio Redaman (ζ)', '減衰比 (ζ)')}
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-amber-600 dark:text-amber-400">
                {calc.zeta.toFixed(3)}
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                c = {calc.dampingC.toFixed(0)} N·s/m
              </div>
            </div>

            <div className="glass-panel rounded-[22px] p-3.5">
              <div className="text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
                {pick('Restoring Force (F_s)', 'Gaya Pegas (F_s)', '復元力 (F_s)')}
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-[var(--md-on-surface)]">
                {calc.springForceN.toFixed(1)} N
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                x = {(calc.xM * 100).toFixed(1)} cm
              </div>
            </div>

            <div className="glass-panel rounded-[22px] p-3.5">
              <div className="text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
                {pick('Elastic Energy (U_e)', 'Energi Elastis (U_e)', '弾性エネルギー')}
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                {calc.elasticEnergyJ.toFixed(2)} J
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                E_k = {calc.kineticEnergyJ.toFixed(2)} J
              </div>
            </div>

            <div className="glass-panel rounded-[22px] p-3.5">
              <div className="flex items-center gap-1 text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
                <Zap className="h-3.5 w-3.5 text-[var(--md-primary)]" />
                {pick('Velocity & Accel', 'Kecepatan & Percepatan', '速度・加速度')}
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-[var(--md-on-surface)]">
                {calc.vMs.toFixed(2)} m/s
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                a = {calc.aMs2.toFixed(1)} m/s²
              </div>
            </div>
          </div>
        </div>

        {/* Right: Parameter Controls */}
        <div className="space-y-4 lg:col-span-5 lg:order-2">
          {/* Parallel / Series Toggle */}
          {mode === 'parallel-series' && (
            <div className="glass-panel rounded-[28px] p-4 sm:p-5">
              <div className="mb-2.5 flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--md-on-surface)]">
                  <Layers className="h-4 w-4 text-[var(--md-primary)]" />
                  {pick('Spring Arrangement', 'Susunan Pegas', 'ばね配置')}
                </label>
                <span className="font-mono text-xs font-bold text-[var(--md-primary)]">
                  {arrangement === 'parallel' ? 'k₁ + k₂' : '(k₁·k₂)/(k₁+k₂)'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(['parallel', 'series'] as const).map((arr) => {
                  const active = arrangement === arr;
                  return (
                    <button
                      key={arr}
                      type="button"
                      onClick={() => setArrangement(arr)}
                      className={`rounded-[14px] border py-2 text-xs font-bold transition ${
                        active
                          ? 'border-[var(--md-primary)] bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                          : 'border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)]'
                      }`}
                    >
                      {arr === 'parallel'
                        ? pick('Parallel (Stiffer)', 'Paralel (Lebih Kaku)', '並列 (高剛性)')
                        : pick('Series (Softer)', 'Seri (Lebih Lentur)', '直列 (低剛性)')}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Stiffness k1 (and k2) */}
          <div className="glass-panel rounded-[28px] p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--md-on-surface)]">
                <Waves className="h-4 w-4 text-[var(--md-primary)]" />
                {mode === 'parallel-series'
                  ? pick('Spring 1 Stiffness (k₁)', 'Kekakuan Pegas 1 (k₁)', 'ばね1定数 (k₁)')
                  : pick('Spring Stiffness (k)', 'Kekakuan Pegas (k)', 'ばね定数 (k)')}
              </label>
              <span className="font-mono text-sm font-bold text-[var(--md-on-surface)]">
                {k1} N/m
              </span>
            </div>
            <input
              type="range"
              min={50}
              max={1000}
              step={10}
              value={k1}
              onChange={(e) => setK1(Number(e.target.value))}
              className="mt-3 w-full accent-[var(--md-primary)]"
            />

            {mode === 'parallel-series' && (
              <div className="mt-4 border-t border-[var(--md-outline-variant)]/50 pt-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-[var(--md-on-surface)]">
                    {pick('Spring 2 Stiffness (k₂)', 'Kekakuan Pegas 2 (k₂)', 'ばね2定数 (k₂)')}
                  </label>
                  <span className="font-mono text-sm font-bold text-[var(--md-on-surface)]">
                    {k2} N/m
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={1000}
                  step={10}
                  value={k2}
                  onChange={(e) => setK2(Number(e.target.value))}
                  className="mt-2.5 w-full accent-[var(--md-primary)]"
                />
              </div>
            )}
          </div>

          {/* Mass & Damping */}
          <div className="glass-panel rounded-[28px] p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--md-on-surface)]">
                <Scale className="h-4 w-4 text-[var(--md-primary)]" />
                {pick('Suspended Mass (m)', 'Massa Beban (m)', '吊り質量 (m)')}
              </label>
              <span className="font-mono text-sm font-bold text-[var(--md-on-surface)]">
                {massKg} kg
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={50}
              step={1}
              value={massKg}
              onChange={(e) => setMassKg(Number(e.target.value))}
              className="mt-3 w-full accent-[var(--md-primary)]"
            />

            {mode === 'damped-oscillator' && (
              <div className="mt-4 border-t border-[var(--md-outline-variant)]/50 pt-3">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--md-on-surface)]">
                    <Gauge className="h-4 w-4 text-[var(--md-primary)]" />
                    {pick('Damping Coeff (c)', 'Koefisien Redaman (c)', '減衰係数 (c)')}
                  </label>
                  <span className="font-mono text-sm font-bold text-[var(--md-on-surface)]">
                    {dampingC} N·s/m
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={180}
                  step={2}
                  value={dampingC}
                  onChange={(e) => setDampingC(Number(e.target.value))}
                  className="mt-2.5 w-full accent-[var(--md-primary)]"
                />
              </div>
            )}
          </div>

          {/* Initial Displacement & Playback */}
          <div className="glass-panel rounded-[28px] p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--md-on-surface)]">
                <ArrowUpDown className="h-4 w-4 text-[var(--md-primary)]" />
                {pick('Initial Displacement (x₀)', 'Simpangan Awal (x₀)', '初期変位 (x₀)')}
              </label>
              <span className="font-mono text-sm font-bold text-[var(--md-on-surface)]">
                {(x0M * 100).toFixed(0)} cm
              </span>
            </div>
            <input
              type="range"
              min={0.05}
              max={0.25}
              step={0.01}
              value={x0M}
              onChange={(e) => {
                setIsPlaying(false);
                setTimeSec(0);
                setX0M(Number(e.target.value));
              }}
              className="mt-3 w-full accent-[var(--md-primary)]"
            />

            <div className="mt-4 border-t border-[var(--md-outline-variant)]/50 pt-3">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--md-on-surface-variant)]">
                  {pick('Time Scrub (t)', 'Waktu (t)', '時刻 (t)')}
                </span>
                <span className="font-mono font-bold text-[var(--md-primary)]">
                  {timeSec.toFixed(2)} s / {DURATION_SEC.toFixed(1)} s
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={DURATION_SEC}
                step={0.02}
                value={timeSec}
                onChange={(e) => {
                  setIsPlaying(false);
                  setTimeSec(Number(e.target.value));
                }}
                className="mb-3 w-full accent-[var(--md-primary)]"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="flex flex-1 items-center justify-center gap-2 rounded-[16px] bg-[var(--md-primary)] px-3 py-2.5 text-xs font-bold text-[var(--md-on-primary)] transition hover:opacity-90"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-4 w-4" />
                      {pick('Pause', 'Jeda', '停止')}
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      {pick('Play', 'Putar', '再生')}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handlePluck}
                  className="flex items-center justify-center gap-1.5 rounded-[16px] border border-[var(--md-primary)] bg-[var(--md-primary-container)] px-3.5 py-2.5 text-xs font-bold text-[var(--md-on-primary-container)] transition hover:opacity-90"
                >
                  <Zap className="h-4 w-4" />
                  {pick('Pluck Mass', 'Tarik & Lepas', '加振')}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center justify-center gap-1.5 rounded-[16px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] px-3 py-2.5 text-xs font-bold text-[var(--md-on-surface)] transition hover:bg-[var(--md-surface-container-high)]"
                  title={pick('Reset t = 0', 'Reset t = 0', 'リセット')}
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
