import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowDownUp,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Scale,
  Sliders,
  Triangle,
  Zap,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  evaluateInclinedPlanePhysics,
  type InclinedPlaneInputs,
  type SimpleMachineMode,
} from './inclinedPlanePhysics';
import { InclinedPlaneSvg } from './InclinedPlaneSvg';

const INITIAL_INPUTS: InclinedPlaneInputs = {
  mode: 'inclined-plane',
  angleDeg: 28,
  massKg: 25,
  frictionCoeff: 0.2,
  appliedForceN: 0,
};

const RAMP_LENGTH_M = 5.0;

export function InclinedPlaneSimulator() {
  const { pick } = useLanguage();
  const [inputs, setInputs] = useState<InclinedPlaneInputs>(INITIAL_INPUTS);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [positionNorm, setPositionNorm] = useState<number>(0.52);
  const [velocityMs, setVelocityMs] = useState<number>(0);

  const metrics = useMemo(() => evaluateInclinedPlanePhysics(inputs), [inputs]);

  useEffect(() => {
    if (!isPlaying) return;
    const dt = 0.03;
    const timer = window.setInterval(() => {
      if (inputs.mode === 'inclined-plane') {
        if (metrics.motionState === 'stationary') {
          setVelocityMs(0);
          return;
        }
        setVelocityMs((prevV) => {
          const nextV = prevV + metrics.accelerationMs2 * dt;
          setPositionNorm((prevPos) => {
            const nextPos = prevPos + (nextV * dt) / RAMP_LENGTH_M;
            if (nextPos <= 0) {
              setVelocityMs(0);
              return 0;
            }
            if (nextPos >= 1) {
              setVelocityMs(0);
              return 1;
            }
            return nextPos;
          });
          return nextV;
        });
      } else {
        // Wedge mode
        if (metrics.motionState === 'wedge-driving') {
          setPositionNorm((prevPos) => {
            const step = Math.min(0.025, 0.004 + metrics.accelerationMs2 * 0.0025);
            const nextPos = prevPos + step;
            return nextPos >= 1 ? 1 : nextPos;
          });
        }
      }
    }, 30);

    return () => window.clearInterval(timer);
  }, [isPlaying, inputs.mode, metrics.accelerationMs2, metrics.motionState]);

  function handleModeChange(mode: SimpleMachineMode) {
    setInputs((prev) => ({
      ...prev,
      mode,
      appliedForceN:
        mode === 'wedge'
          ? Math.max(250, prev.appliedForceN)
          : Math.min(800, Math.max(-300, prev.appliedForceN)),
      angleDeg: mode === 'wedge' ? Math.min(45, prev.angleDeg) : prev.angleDeg,
    }));
    setVelocityMs(0);
    setPositionNorm(mode === 'inclined-plane' ? 0.52 : 0);
  }

  function handleResetMotion() {
    setVelocityMs(0);
    setPositionNorm(inputs.mode === 'inclined-plane' ? 0.52 : 0);
  }

  function applyPreset(
    preset: 'free-slide' | 'static-lock' | 'uphill-pull' | 'wedge-split'
  ) {
    setVelocityMs(0);
    if (preset === 'free-slide') {
      setInputs({
        mode: 'inclined-plane',
        angleDeg: 30,
        massKg: 20,
        frictionCoeff: 0.0,
        appliedForceN: 0,
      });
      setPositionNorm(0.85);
    } else if (preset === 'static-lock') {
      setInputs({
        mode: 'inclined-plane',
        angleDeg: 18,
        massKg: 30,
        frictionCoeff: 0.45,
        appliedForceN: 0,
      });
      setPositionNorm(0.5);
    } else if (preset === 'uphill-pull') {
      setInputs({
        mode: 'inclined-plane',
        angleDeg: 25,
        massKg: 25,
        frictionCoeff: 0.2,
        appliedForceN: 220,
      });
      setPositionNorm(0.15);
    } else if (preset === 'wedge-split') {
      setInputs({
        mode: 'wedge',
        angleDeg: 24,
        massKg: 30,
        frictionCoeff: 0.15,
        appliedForceN: 450,
      });
      setPositionNorm(0);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        {/* LEFT COLUMN: Mode Switch, Presets, Animated FBD SVG, Telemetry */}
        <div className="flex flex-col gap-4 lg:col-span-8">
          {/* Top Bar: Mode Switch + Presets + Play/Pause/Reset */}
          <div className="glass-panel flex flex-wrap items-center justify-between gap-2 rounded-[28px] p-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Mode Switch */}
              <div className="mr-2 inline-flex rounded-full border border-[var(--md-outline-variant)]/70 bg-[var(--md-surface-container)] p-0.5">
                <button
                  type="button"
                  onClick={() => handleModeChange('inclined-plane')}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    inputs.mode === 'inclined-plane'
                      ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                      : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                  }`}
                >
                  {pick('Inclined Plane', 'Bidang Miring', '斜面')}
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange('wedge')}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    inputs.mode === 'wedge'
                      ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                      : 'text-[var(--md-on-surface-variant)] hover:text-[var(--md-on-surface)]'
                  }`}
                >
                  {pick('Wedge Splitting', 'Baji Pemisah', 'くさび分割')}
                </button>
              </div>

              <button
                type="button"
                onClick={() => applyPreset('free-slide')}
                className="glass-pill rounded-full px-3 py-1.5 text-xs font-semibold"
              >
                {pick('Frictionless Slide', 'Luncur Licin', '無摩擦滑降')}
              </button>
              <button
                type="button"
                onClick={() => applyPreset('static-lock')}
                className="glass-pill rounded-full px-3 py-1.5 text-xs font-semibold"
              >
                {pick('Static Equilibrium', 'Setimbang Statis', '静止つり合い')}
              </button>
              <button
                type="button"
                onClick={() => applyPreset('uphill-pull')}
                className="glass-pill rounded-full px-3 py-1.5 text-xs font-semibold"
              >
                {pick('Uphill Pull', 'Tarik ke Atas', '斜面引き上げ')}
              </button>
              <button
                type="button"
                onClick={() => applyPreset('wedge-split')}
                className="glass-pill rounded-full px-3 py-1.5 text-xs font-semibold"
              >
                {pick('Wedge Split', 'Belah Baji', 'くさび割り')}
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
                onClick={handleResetMotion}
                title={pick('Reset Position', 'Reset Posisi', '位置をリセット')}
                className="glass-pill inline-flex items-center justify-center rounded-full p-2"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Animated Free-Body Diagram SVG */}
          <div className="glass-panel rounded-[28px] p-3.5">
            <InclinedPlaneSvg
              inputs={inputs}
              metrics={metrics}
              positionNorm={positionNorm}
              velocityMs={velocityMs}
            />
          </div>

          {/* 6-Card Live Physics Telemetry Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {/* Net Force */}
            <div className="glass-card rounded-[24px] p-3.5">
              <div className="flex items-center justify-between text-xs text-[var(--md-on-surface-variant)]">
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {pick('Net Force', 'Gaya Resultan', '合力')}
                </span>
                <Activity className="h-3.5 w-3.5 text-[var(--md-primary)]" />
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-[var(--md-on-surface)]">
                {metrics.netForceN > 0 ? '+' : ''}
                {metrics.netForceN.toFixed(1)} N
              </div>
              <div className="text-[11px] text-[var(--md-on-surface-variant)]">
                {metrics.motionState === 'stationary'
                  ? pick('Balanced (Static)', 'Seimbang (Statis)', 'つり合い（静止）')
                  : metrics.motionState === 'sliding-up'
                    ? pick('Net force up ramp', 'Arah naik bidang', '斜面上向き')
                    : metrics.motionState === 'sliding-down'
                      ? pick('Net force down ramp', 'Arah turun bidang', '斜面下向き')
                      : metrics.motionState === 'wedge-driving'
                        ? pick('Driving downward', 'Menekan ke bawah', '下向きに打ち込み')
                        : pick('Below split threshold', 'Belum membelah', '分割閾値未満')}
              </div>
            </div>

            {/* Acceleration */}
            <div className="glass-card rounded-[24px] p-3.5">
              <div className="flex items-center justify-between text-xs text-[var(--md-on-surface-variant)]">
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {pick('Acceleration', 'Percepatan', '加速度')}
                </span>
                <Zap className="h-3.5 w-3.5 text-[var(--md-primary)]" />
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-[var(--md-primary)]">
                {metrics.accelerationMs2 > 0 ? '+' : ''}
                {metrics.accelerationMs2.toFixed(2)} m/s²
              </div>
              <div className="font-mono text-[11px] text-[var(--md-on-surface-variant)]">
                v = {velocityMs.toFixed(2)} m/s
              </div>
            </div>

            {/* IMA & AMA */}
            <div className="glass-card rounded-[24px] p-3.5">
              <div className="flex items-center justify-between text-xs text-[var(--md-on-surface-variant)]">
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {pick('IMA / AMA', 'IMA / AMA', 'IMA / AMA')}
                </span>
                <Triangle className="h-3.5 w-3.5 text-[var(--md-primary)]" />
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-[var(--md-on-surface)]">
                {metrics.ima.toFixed(2)}× / {metrics.ama.toFixed(2)}×
              </div>
              <div className="font-mono text-[11px] text-[var(--md-on-surface-variant)]">
                {inputs.mode === 'inclined-plane'
                  ? 'IMA = 1 / sin(θ)'
                  : 'IMA = 1 / tan(θ/2)'}
              </div>
            </div>

            {/* Efficiency */}
            <div className="glass-card rounded-[24px] p-3.5">
              <div className="flex items-center justify-between text-xs text-[var(--md-on-surface-variant)]">
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {pick('Efficiency (η)', 'Efisiensi (η)', '効率 (η)')}
                </span>
                <Gauge className="h-3.5 w-3.5 text-[var(--md-primary)]" />
              </div>
              <div
                className={`mt-1 font-mono text-lg font-extrabold ${
                  metrics.efficiencyPct >= 80
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : metrics.efficiencyPct >= 50
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {metrics.efficiencyPct.toFixed(1)}%
              </div>
              <div className="font-mono text-[11px] text-[var(--md-on-surface-variant)]">
                η = AMA / IMA
              </div>
            </div>

            {/* Normal Force */}
            <div className="glass-card rounded-[24px] p-3.5">
              <div className="flex items-center justify-between text-xs text-[var(--md-on-surface-variant)]">
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {pick('Normal Force (N)', 'Gaya Normal (N)', '垂直抗力 (N)')}
                </span>
                <Scale className="h-3.5 w-3.5 text-[var(--md-primary)]" />
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                {metrics.normalForceN.toFixed(1)} N
              </div>
              <div className="font-mono text-[11px] text-[var(--md-on-surface-variant)]">
                f = {Math.abs(metrics.frictionForceN).toFixed(1)} N
              </div>
            </div>

            {/* Parallel Gravity or Splitting Force */}
            <div className="glass-card rounded-[24px] p-3.5">
              <div className="flex items-center justify-between text-xs text-[var(--md-on-surface-variant)]">
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {inputs.mode === 'inclined-plane'
                    ? pick('Gravity Parallel', 'Gravitasi Sejajar', '斜面平行成分')
                    : pick('Splitting Force', 'Gaya Belah Total', '総分割力')}
                </span>
                <ArrowDownUp className="h-3.5 w-3.5 text-[var(--md-primary)]" />
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-amber-600 dark:text-amber-400">
                {inputs.mode === 'inclined-plane'
                  ? `${metrics.parallelForceN.toFixed(1)} N`
                  : `${metrics.splittingForceN.toFixed(1)} N`}
              </div>
              <div className="font-mono text-[11px] text-[var(--md-on-surface-variant)]">
                {inputs.mode === 'inclined-plane'
                  ? `mg = ${metrics.gravityN.toFixed(1)} N`
                  : `θ_crit = ${metrics.criticalAngleDeg.toFixed(1)}°`}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Parameter Sliders */}
        <div className="flex flex-col gap-4 lg:col-span-4">
          <div className="glass-panel flex flex-1 flex-col justify-between gap-4 rounded-[28px] p-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-[var(--md-primary)]" />
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--md-on-surface)]">
                    {pick('Physics Parameters', 'Parameter Fisika', '物理パラメータ')}
                  </span>
                </div>
                <span className="glass-pill rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold text-[var(--md-primary)]">
                  g = 9.81 m/s²
                </span>
              </div>

              {/* Angle Slider */}
              <div className="space-y-1.5 rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[var(--md-on-surface)]">
                    {inputs.mode === 'inclined-plane'
                      ? pick('Ramp Angle (θ)', 'Sudut Bidang (θ)', '斜面角度 (θ)')
                      : pick('Wedge Angle (θ)', 'Sudut Baji (θ)', 'くさび角 (θ)')}
                  </span>
                  <span className="font-mono font-bold text-[var(--md-primary)]">
                    {inputs.angleDeg}°
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={60}
                  step={1}
                  value={inputs.angleDeg}
                  onChange={(e) =>
                    setInputs((prev) => ({
                      ...prev,
                      angleDeg: Number(e.target.value),
                    }))
                  }
                  className="w-full"
                />
                <div className="flex justify-between text-[10px] text-[var(--md-on-surface-variant)]">
                  <span>5° ({pick('Gentle', 'Landai', '緩やか')})</span>
                  <span>60° ({pick('Steep', 'Curam', '急勾配')})</span>
                </div>
              </div>

              {/* Block Mass Slider */}
              <div className="space-y-1.5 rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[var(--md-on-surface)]">
                    {inputs.mode === 'inclined-plane'
                      ? pick('Block Mass (m)', 'Massa Balok (m)', 'ブロック質量 (m)')
                      : pick('Workpiece Load Mass (m)', 'Massa Beban Benda (m)', 'ワーク負荷質量 (m)')}
                  </span>
                  <span className="font-mono font-bold text-[var(--md-primary)]">
                    {inputs.massKg} kg
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={100}
                  step={1}
                  value={inputs.massKg}
                  onChange={(e) =>
                    setInputs((prev) => ({
                      ...prev,
                      massKg: Number(e.target.value),
                    }))
                  }
                  className="w-full"
                />
                <div className="flex justify-between text-[10px] text-[var(--md-on-surface-variant)]">
                  <span>1 kg</span>
                  <span>mg = {metrics.gravityN.toFixed(0)} N</span>
                  <span>100 kg</span>
                </div>
              </div>

              {/* Friction Coefficient Slider */}
              <div className="space-y-1.5 rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[var(--md-on-surface)]">
                    {pick('Friction Coefficient (μ)', 'Koefisien Gesek (μ)', '摩擦係数 (μ)')}
                  </span>
                  <span className="font-mono font-bold text-[var(--md-primary)]">
                    {inputs.frictionCoeff.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.8}
                  step={0.02}
                  value={inputs.frictionCoeff}
                  onChange={(e) =>
                    setInputs((prev) => ({
                      ...prev,
                      frictionCoeff: Number(e.target.value),
                    }))
                  }
                  className="w-full"
                />
                <div className="flex justify-between text-[10px] text-[var(--md-on-surface-variant)]">
                  <span>0.00 ({pick('Frictionless', 'Licin', '無摩擦')})</span>
                  <span>0.80 ({pick('Rough', 'Kasar', '粗面')})</span>
                </div>
              </div>

              {/* Applied Force Slider */}
              <div className="space-y-1.5 rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[var(--md-on-surface)]">
                    {inputs.mode === 'inclined-plane'
                      ? pick('Applied Force (F_app)', 'Gaya Luar (F_app)', '外力 (F_app)')
                      : pick('Downward Input Force (F_in)', 'Gaya Tekan Baji (F_in)', '下向き入力力 (F_in)')}
                  </span>
                  <span className="font-mono font-bold text-[var(--md-primary)]">
                    {inputs.appliedForceN > 0 && inputs.mode === 'inclined-plane'
                      ? '+'
                      : ''}
                    {inputs.appliedForceN} N
                  </span>
                </div>
                <input
                  type="range"
                  min={inputs.mode === 'inclined-plane' ? -300 : 0}
                  max={inputs.mode === 'inclined-plane' ? 800 : 1000}
                  step={10}
                  value={inputs.appliedForceN}
                  onChange={(e) =>
                    setInputs((prev) => ({
                      ...prev,
                      appliedForceN: Number(e.target.value),
                    }))
                  }
                  className="w-full"
                />
                <div className="flex justify-between text-[10px] text-[var(--md-on-surface-variant)]">
                  <span>
                    {inputs.mode === 'inclined-plane'
                      ? pick('−300 N (Down)', '−300 N (Turun)', '−300 N（下向き）')
                      : '0 N'}
                  </span>
                  <span>
                    {inputs.mode === 'inclined-plane'
                      ? pick('+800 N (Up)', '+800 N (Naik)', '+800 N（上向き）')
                      : '1000 N'}
                  </span>
                </div>
              </div>
            </div>

            {/* Live Force Balance Summary Box */}
            <div className="rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5 text-xs">
              <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[var(--md-primary)]">
                {pick('Force Balance Check', 'Ringkasan Keseimbangan Gaya', '力のつり合い確認')}
              </div>
              {inputs.mode === 'inclined-plane' ? (
                <p className="leading-relaxed text-[var(--md-on-surface-variant)]">
                  {metrics.motionState === 'stationary'
                    ? pick(
                        `Static friction (|f| = ${Math.abs(metrics.frictionForceN).toFixed(1)} N ≤ f_max = ${metrics.maxStaticFrictionN.toFixed(1)} N) locks the block in equilibrium. Critical slip angle without external force is ${metrics.criticalAngleDeg.toFixed(1)}°.`,
                        `Gesekan statis (|f| = ${Math.abs(metrics.frictionForceN).toFixed(1)} N ≤ f_max = ${metrics.maxStaticFrictionN.toFixed(1)} N) menahan balok tetap diam. Sudut kritis luncur bebas adalah ${metrics.criticalAngleDeg.toFixed(1)}°.`,
                        `静止摩擦力（|f| = ${Math.abs(metrics.frictionForceN).toFixed(1)} N ≤ f_max = ${metrics.maxStaticFrictionN.toFixed(1)} N）によりブロックは静止しています。外力なしの臨界滑り角は ${metrics.criticalAngleDeg.toFixed(1)}° です。`
                      )
                    : pick(
                        `Driving force exceeds max static friction (${metrics.maxStaticFrictionN.toFixed(1)} N). Block accelerates at ${metrics.accelerationMs2.toFixed(2)} m/s² along the ramp.`,
                        `Gaya penggerak melebihi gesekan statis maksimum (${metrics.maxStaticFrictionN.toFixed(1)} N). Balok dipercepat ${metrics.accelerationMs2.toFixed(2)} m/s² sepanjang bidang.`,
                        `駆動力が最大静止摩擦力（${metrics.maxStaticFrictionN.toFixed(1)} N）を超えています。ブロックは斜面に沿って ${metrics.accelerationMs2.toFixed(2)} m/s² で加速します。`
                      )}
                </p>
              ) : (
                <p className="leading-relaxed text-[var(--md-on-surface-variant)]">
                  {metrics.motionState === 'wedge-driving'
                    ? pick(
                        `Input force ${inputs.appliedForceN} N produces ${metrics.splittingForceN.toFixed(1)} N lateral splitting force (${metrics.ama.toFixed(2)}× AMA), overcoming workpiece resistance.`,
                        `Gaya tekan ${inputs.appliedForceN} N menghasilkan gaya belah lateral ${metrics.splittingForceN.toFixed(1)} N (AMA ${metrics.ama.toFixed(2)}×), berhasil membelah benda kerja.`,
                        `入力力 ${inputs.appliedForceN} N により横方向分割力 ${metrics.splittingForceN.toFixed(1)} N（AMA ${metrics.ama.toFixed(2)}×）が発生し、ワークの抵抗に打ち勝っています。`
                      )
                    : pick(
                        `Increase downward input force F_in or sharpen the wedge angle θ to overcome workpiece resistance and friction.`,
                        `Tingkatkan gaya tekan F_in atau perkecil sudut baji θ untuk mengatasi tahanan benda kerja dan gesekan.`,
                        `ワークの抵抗と摩擦に打ち勝つには、下向き入力力 F_in を増やすかくさび角 θ を小さくしてください。`
                      )}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
