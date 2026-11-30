import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeftRight,
  Compass,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Zap,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  evaluateCrankSliderPhysics,
  type CrankSliderInputs,
  type CrankSliderMode,
} from './crankSliderPhysics';
import { CrankSliderSvg } from './CrankSliderSvg';

const INITIAL_INPUTS: CrankSliderInputs = {
  mode: 'inline',
  crankRadiusMm: 60,
  rodLengthMm: 240,
  offsetMm: 0,
  rpm: 120,
  appliedLoadN: 900,
  crankAngleDeg: 55,
};

export function CrankSliderSimulator() {
  const { pick } = useLanguage();
  const [inputs, setInputs] = useState<CrankSliderInputs>(INITIAL_INPUTS);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  const metrics = useMemo(() => evaluateCrankSliderPhysics(inputs), [inputs]);

  useEffect(() => {
    if (!isPlaying) return;
    const dt = 0.03;
    const timer = window.setInterval(() => {
      setInputs((prev) => {
        const degPerSec = (prev.rpm * 360) / 60;
        // Scale visual angular speed slightly at high RPM for smooth readability
        const visualDegPerSec = Math.min(360, Math.max(35, degPerSec * 0.25));
        const nextAngle = (prev.crankAngleDeg + visualDegPerSec * dt) % 360;
        return { ...prev, crankAngleDeg: nextAngle };
      });
    }, 30);

    return () => window.clearInterval(timer);
  }, [isPlaying]);

  function handleModeChange(mode: CrankSliderMode) {
    setInputs((prev) => ({
      ...prev,
      mode,
      offsetMm: mode === 'offset' ? (prev.offsetMm === 0 ? 25 : prev.offsetMm) : 0,
    }));
  }

  function applyPreset(
    preset: 'engine' | 'quick-return' | 'scotch-yoke' | 'high-load'
  ) {
    if (preset === 'engine') {
      setInputs({
        mode: 'inline',
        crankRadiusMm: 60,
        rodLengthMm: 240,
        offsetMm: 0,
        rpm: 120,
        appliedLoadN: 900,
        crankAngleDeg: 55,
      });
    } else if (preset === 'quick-return') {
      setInputs({
        mode: 'offset',
        crankRadiusMm: 65,
        rodLengthMm: 210,
        offsetMm: 30,
        rpm: 90,
        appliedLoadN: 750,
        crankAngleDeg: 75,
      });
    } else if (preset === 'scotch-yoke') {
      setInputs({
        mode: 'scotch-yoke',
        crankRadiusMm: 65,
        rodLengthMm: 220,
        offsetMm: 0,
        rpm: 100,
        appliedLoadN: 600,
        crankAngleDeg: 90,
      });
    } else if (preset === 'high-load') {
      setInputs({
        mode: 'inline',
        crankRadiusMm: 80,
        rodLengthMm: 200,
        offsetMm: 0,
        rpm: 60,
        appliedLoadN: 1800,
        crankAngleDeg: 72,
      });
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        {/* LEFT COLUMN (7 cols): Mode Switch, Presets, Animated CAD SVG & Telemetry */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          {/* Top Bar */}
          <div className="glass-panel flex flex-wrap items-center justify-between gap-2 rounded-[28px] p-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="mr-1 inline-flex rounded-full border border-[var(--md-outline-variant)]/70 bg-[var(--md-surface-container)] p-0.5">
                <button
                  type="button"
                  onClick={() => handleModeChange('inline')}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    inputs.mode === 'inline'
                      ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                      : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                  }`}
                >
                  {pick('In-Line Crank', 'Sebaris', 'インライン')}
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange('offset')}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    inputs.mode === 'offset'
                      ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                      : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                  }`}
                >
                  {pick('Offset Quick-Return', 'Offset Quick-Return', 'オフセット')}
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange('scotch-yoke')}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    inputs.mode === 'scotch-yoke'
                      ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                      : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                  }`}
                >
                  {pick('Scotch Yoke', 'Scotch Yoke', 'スコッチヨーク')}
                </button>
              </div>

              <button
                type="button"
                onClick={() => applyPreset('engine')}
                className="glass-pill rounded-full px-2.5 py-1 text-xs font-semibold"
              >
                {pick('Standard Engine', 'Mesin Standar', '標準エンジン')}
              </button>
              <button
                type="button"
                onClick={() => applyPreset('high-load')}
                className="glass-pill rounded-full px-2.5 py-1 text-xs font-semibold"
              >
                {pick('High Side-Thrust', 'Gaya Samping Tinggi', '高側圧')}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="m3-btn-filled inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold"
              >
                {isPlaying ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                {isPlaying
                  ? pick('Pause', 'Jeda', '一時停止')
                  : pick('Play', 'Putar', '再生')}
              </button>
              <button
                type="button"
                onClick={() => setInputs(INITIAL_INPUTS)}
                title={pick('Reset', 'Reset', 'リセット')}
                className="glass-pill inline-flex items-center justify-center rounded-full p-2"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Animated CAD Schematic + Kinematic Curve */}
          <div className="glass-panel rounded-[28px] p-3.5">
            <CrankSliderSvg inputs={inputs} metrics={metrics} />
          </div>

          {/* 6-Card Live Telemetry Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="glass-card rounded-[24px] p-3.5">
              <div className="flex items-center justify-between text-xs text-[var(--md-on-surface-variant)]">
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {pick('Piston Position', 'Posisi Piston', 'ピストン位置')}
                </span>
                <ArrowLeftRight className="h-3.5 w-3.5 text-[var(--md-primary)]" />
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-[var(--md-on-surface)]">
                {metrics.pistonPosMm.toFixed(1)} mm
              </div>
              <div className="font-mono text-[11px] text-[var(--md-on-surface-variant)]">
                Stroke {metrics.strokeMm.toFixed(1)} mm
              </div>
            </div>

            <div className="glass-card rounded-[24px] p-3.5">
              <div className="flex items-center justify-between text-xs text-[var(--md-on-surface-variant)]">
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {pick('Piston Velocity', 'Kecepatan Piston', 'ピストン速度')}
                </span>
                <Activity className="h-3.5 w-3.5 text-[var(--md-primary)]" />
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                {metrics.velocityMs > 0 ? '+' : ''}
                {metrics.velocityMs.toFixed(3)} m/s
              </div>
              <div className="font-mono text-[11px] text-[var(--md-on-surface-variant)]">
                ω = {metrics.omegaRadS.toFixed(2)} rad/s
              </div>
            </div>

            <div className="glass-card rounded-[24px] p-3.5">
              <div className="flex items-center justify-between text-xs text-[var(--md-on-surface-variant)]">
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {pick('Acceleration', 'Percepatan', 'ピストン加速度')}
                </span>
                <Zap className="h-3.5 w-3.5 text-[var(--md-primary)]" />
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-[var(--md-primary)]">
                {metrics.accelerationMs2 > 0 ? '+' : ''}
                {metrics.accelerationMs2.toFixed(1)} m/s²
              </div>
              <div className="font-mono text-[11px] text-[var(--md-on-surface-variant)]">
                θ = {Math.round(inputs.crankAngleDeg)}°
              </div>
            </div>

            <div className="glass-card rounded-[24px] p-3.5">
              <div className="flex items-center justify-between text-xs text-[var(--md-on-surface-variant)]">
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {pick('Rod / Sidewall Force', 'Gaya Batang / Dinding', 'ロッド／側壁力')}
                </span>
                <Gauge className="h-3.5 w-3.5 text-[var(--md-primary)]" />
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-[var(--md-on-surface)]">
                {metrics.rodForceN.toFixed(0)} N
              </div>
              <div className="font-mono text-[11px] text-violet-600 dark:text-violet-400">
                F_side = {Math.abs(metrics.sidewallForceN).toFixed(1)} N
              </div>
            </div>

            <div className="glass-card rounded-[24px] p-3.5">
              <div className="flex items-center justify-between text-xs text-[var(--md-on-surface-variant)]">
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {pick('Crank Torque T(θ)', 'Torsi Engkol T(θ)', 'クランク軸トルク')}
                </span>
                <Gauge className="h-3.5 w-3.5 text-[var(--md-primary)]" />
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-sky-600 dark:text-sky-400">
                {metrics.crankTorqueNm.toFixed(1)} N·m
              </div>
              <div className="font-mono text-[11px] text-[var(--md-on-surface-variant)]">
                F_p = {inputs.appliedLoadN} N
              </div>
            </div>

            <div className="glass-card rounded-[24px] p-3.5">
              <div className="flex items-center justify-between text-xs text-[var(--md-on-surface-variant)]">
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {inputs.mode === 'offset'
                    ? pick('Quick-Return / φ', 'Quick-Return / φ', '早戻り比 / φ')
                    : pick('Obliquity φ / λ', 'Sudut φ / λ', '傾角 φ / λ')}
                </span>
                <Compass className="h-3.5 w-3.5 text-[var(--md-primary)]" />
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-amber-600 dark:text-amber-400">
                {inputs.mode === 'offset'
                  ? `${metrics.quickReturnRatio.toFixed(2)}:1`
                  : `${metrics.obliquityDeg.toFixed(1)}°`}
              </div>
              <div className="font-mono text-[11px] text-[var(--md-on-surface-variant)]">
                {inputs.mode === 'scotch-yoke'
                  ? 'λ = 0.00 (SHM)'
                  : `λ = ${metrics.rodRatio.toFixed(3)} | φ=${metrics.obliquityDeg.toFixed(1)}°`}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (5 cols): Parameter Sliders */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="glass-panel flex flex-1 flex-col justify-between gap-3.5 rounded-[28px] p-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-[var(--md-primary)]" />
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--md-on-surface)]">
                    {pick('Linkage Parameters', 'Parameter Mekanisme', 'リンク機構パラメータ')}
                  </span>
                </div>
                <span className="glass-pill rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold text-[var(--md-primary)]">
                  λ = {metrics.rodRatio.toFixed(2)}
                </span>
              </div>

              {/* Crank Angle Slider */}
              <div className="space-y-1 rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[var(--md-on-surface)]">
                    {pick('Crank Angle (θ)', 'Sudut Engkol (θ)', 'クランク角 (θ)')}
                  </span>
                  <span className="font-mono font-bold text-[var(--md-primary)]">
                    {Math.round(inputs.crankAngleDeg)}°
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={360}
                  step={1}
                  value={Math.round(inputs.crankAngleDeg)}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setInputs((prev) => ({
                      ...prev,
                      crankAngleDeg: Number(e.target.value),
                    }));
                  }}
                  className="w-full"
                />
              </div>

              {/* Crank Radius Slider */}
              <div className="space-y-1 rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[var(--md-on-surface)]">
                    {pick('Crank Radius (r)', 'Jari-Jari Engkol (r)', 'クランク半径 (r)')}
                  </span>
                  <span className="font-mono font-bold text-[var(--md-primary)]">
                    {inputs.crankRadiusMm} mm
                  </span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={100}
                  step={2}
                  value={inputs.crankRadiusMm}
                  onChange={(e) =>
                    setInputs((prev) => ({
                      ...prev,
                      crankRadiusMm: Number(e.target.value),
                    }))
                  }
                  className="w-full"
                />
              </div>

              {/* Connecting Rod Length Slider */}
              <div className="space-y-1 rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[var(--md-on-surface)]">
                    {pick('Connecting Rod Length (l)', 'Panjang Batang Hubung (l)', '連接棒長さ (l)')}
                  </span>
                  <span className="font-mono font-bold text-[var(--md-primary)]">
                    {inputs.rodLengthMm} mm
                  </span>
                </div>
                <input
                  type="range"
                  min={150}
                  max={360}
                  step={5}
                  value={inputs.rodLengthMm}
                  onChange={(e) =>
                    setInputs((prev) => ({
                      ...prev,
                      rodLengthMm: Number(e.target.value),
                    }))
                  }
                  className="w-full"
                />
              </div>

              {/* Vertical Offset Slider (Offset Mode) */}
              {inputs.mode === 'offset' && (
                <div className="space-y-1 rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-[var(--md-on-surface)]">
                      {pick('Vertical Offset (e)', 'Eksentrisitas Vertikal (e)', '垂直オフセット (e)')}
                    </span>
                    <span className="font-mono font-bold text-[var(--md-primary)]">
                      {inputs.offsetMm > 0 ? '+' : ''}
                      {inputs.offsetMm} mm
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-40}
                    max={40}
                    step={2}
                    value={inputs.offsetMm}
                    onChange={(e) =>
                      setInputs((prev) => ({
                        ...prev,
                        offsetMm: Number(e.target.value),
                      }))
                    }
                    className="w-full"
                  />
                </div>
              )}

              {/* Crank RPM Slider */}
              <div className="space-y-1 rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[var(--md-on-surface)]">
                    {pick('Crank Speed (RPM)', 'Putaran Engkol (RPM)', 'クランク回転数 (RPM)')}
                  </span>
                  <span className="font-mono font-bold text-[var(--md-primary)]">
                    {inputs.rpm} RPM
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={300}
                  step={5}
                  value={inputs.rpm}
                  onChange={(e) =>
                    setInputs((prev) => ({
                      ...prev,
                      rpm: Number(e.target.value),
                    }))
                  }
                  className="w-full"
                />
              </div>

              {/* Applied Piston Load Slider */}
              <div className="space-y-1 rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[var(--md-on-surface)]">
                    {pick('Applied Piston Load (F_p)', 'Beban Gaya Piston (F_p)', 'ピストン負荷 (F_p)')}
                  </span>
                  <span className="font-mono font-bold text-[var(--md-primary)]">
                    {inputs.appliedLoadN} N
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={2000}
                  step={50}
                  value={inputs.appliedLoadN}
                  onChange={(e) =>
                    setInputs((prev) => ({
                      ...prev,
                      appliedLoadN: Number(e.target.value),
                    }))
                  }
                  className="w-full"
                />
              </div>
            </div>

            {/* Kinematic Insight Summary */}
            <div className="rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5 text-xs">
              <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[var(--md-primary)]">
                {pick('Mechanism Diagnostics', 'Diagnostik Mekanisme', '機構診断サマリー')}
              </div>
              <p className="leading-relaxed text-[var(--md-on-surface-variant)]">
                {inputs.mode === 'scotch-yoke'
                  ? pick(
                      `Scotch Yoke delivers pure simple harmonic motion with 0° rod obliquity and zero cylinder sidewall thrust (F_side = 0 N).`,
                      `Scotch Yoke menghasilkan gerak harmonik murni dengan kemiringan batang 0° dan gaya dinding silinder nol (F_side = 0 N).`,
                      `スコッチヨークは連接棒傾角 0° の純粋な単振動を実現し、シリンダ側壁力 (F_side = 0 N) をゼロにします。`
                    )
                  : inputs.mode === 'offset'
                    ? pick(
                        `Offset e = ${metrics.effectiveOffsetMm} mm creates an asymmetric quick-return time ratio of ${metrics.quickReturnRatio.toFixed(2)}:1 with stroke ${metrics.strokeMm.toFixed(1)} mm.`,
                        `Offset e = ${metrics.effectiveOffsetMm} mm menghasilkan rasio quick-return asimetris ${metrics.quickReturnRatio.toFixed(2)}:1 dengan langkah ${metrics.strokeMm.toFixed(1)} mm.`,
                        `オフセット e = ${metrics.effectiveOffsetMm} mm により ${metrics.quickReturnRatio.toFixed(2)}:1 の早戻り比と ${metrics.strokeMm.toFixed(1)} mm の行程が得られます。`
                      )
                    : pick(
                        `Rod ratio λ = ${metrics.rodRatio.toFixed(3)} induces max obliquity ±${((Math.asin(metrics.rodRatio) * 180) / Math.PI).toFixed(1)}°; current sidewall thrust is ${Math.abs(metrics.sidewallForceN).toFixed(1)} N.`,
                        `Rasio batang λ = ${metrics.rodRatio.toFixed(3)} menimbulkan kemiringan maks ±${((Math.asin(metrics.rodRatio) * 180) / Math.PI).toFixed(1)}°; gaya samping saat ini ${Math.abs(metrics.sidewallForceN).toFixed(1)} N.`,
                        `ロッド比 λ = ${metrics.rodRatio.toFixed(3)} により最大傾角 ±${((Math.asin(metrics.rodRatio) * 180) / Math.PI).toFixed(1)}°、現在の側壁力は ${Math.abs(metrics.sidewallForceN).toFixed(1)} N です。`
                      )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
