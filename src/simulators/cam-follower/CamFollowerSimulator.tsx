/* oxlint-disable react/only-export-components */
import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import {
  Activity,
  Cog,
  Compass,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  analyzeCamFollower,
  CAM_PRESETS,
  DEFAULT_CAM_INPUTS,
  type CamFollowerInputs,
  type CamProfile,
} from './camFollowerPhysics';
import { CamFollowerSvg } from './CamFollowerSvg';

export { camFollowerMeta } from './camFollowerMeta';

interface SliderControlProps {
  label: string;
  valueDisplay: string;
  value: number;
  min: number;
  max: number;
  step: number;
  accentClass?: string;
  onChange: (val: number) => void;
}

function SliderControl({
  label,
  valueDisplay,
  value,
  min,
  max,
  step,
  accentClass = 'accent-[var(--md-primary)]',
  onChange,
}: SliderControlProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-[var(--md-on-surface-variant)]">{label}</span>
        <span className="font-mono font-bold text-[var(--md-on-surface)]">{valueDisplay}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className={`h-2 w-full cursor-pointer rounded-full bg-[var(--md-surface-container-high)] ${accentClass}`}
      />
    </div>
  );
}

export function CamFollowerSimulator() {
  const { pick } = useLanguage();

  const [profile, setProfile] = useState<CamProfile>(DEFAULT_CAM_INPUTS.profile);
  const [baseRadiusMm, setBaseRadiusMm] = useState<number>(DEFAULT_CAM_INPUTS.baseRadiusMm);
  const [maxLiftMm, setMaxLiftMm] = useState<number>(DEFAULT_CAM_INPUTS.maxLiftMm);
  const [rpm, setRpm] = useState<number>(DEFAULT_CAM_INPUTS.rpm);
  const [springStiffnessNmm, setSpringStiffnessNmm] = useState<number>(
    DEFAULT_CAM_INPUTS.springStiffnessNmm
  );
  const [camAngleDeg, setCamAngleDeg] = useState<number>(DEFAULT_CAM_INPUTS.camAngleDeg);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const lastTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isPlaying) {
      lastTimeRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastTimeRef.current !== null) {
        const dtSec = Math.min(0.05, (now - lastTimeRef.current) / 1000);
        // Scale visual rotation slightly so high RPMs remain readable
        const degPerSec = Math.min(360, rpm * 2.4);
        setCamAngleDeg((prev) => (prev + degPerSec * dtSec) % 360);
      }
      lastTimeRef.current = now;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, rpm]);

  const inputs: CamFollowerInputs = useMemo(
    () => ({
      profile,
      baseRadiusMm,
      maxLiftMm,
      rpm,
      springStiffnessNmm,
      camAngleDeg,
    }),
    [profile, baseRadiusMm, maxLiftMm, rpm, springStiffnessNmm, camAngleDeg]
  );

  const analysis = useMemo(() => analyzeCamFollower(inputs), [inputs]);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setProfile(DEFAULT_CAM_INPUTS.profile);
    setBaseRadiusMm(DEFAULT_CAM_INPUTS.baseRadiusMm);
    setMaxLiftMm(DEFAULT_CAM_INPUTS.maxLiftMm);
    setRpm(DEFAULT_CAM_INPUTS.rpm);
    setSpringStiffnessNmm(DEFAULT_CAM_INPUTS.springStiffnessNmm);
    setCamAngleDeg(DEFAULT_CAM_INPUTS.camAngleDeg);
  }, []);

  const handleApplyPreset = useCallback((presetId: string) => {
    const preset = CAM_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setProfile(preset.inputs.profile);
    setBaseRadiusMm(preset.inputs.baseRadiusMm);
    setMaxLiftMm(preset.inputs.maxLiftMm);
    setRpm(preset.inputs.rpm);
    setSpringStiffnessNmm(preset.inputs.springStiffnessNmm);
    setCamAngleDeg(preset.inputs.camAngleDeg);
  }, []);

  const profileOptions: { id: CamProfile; label: string; sub: string }[] = [
    {
      id: 'eccentric',
      label: pick('Eccentric', 'Eksentrik', '偏心'),
      sub: pick('SHM Sine', 'Sinus SHM', '単振動'),
    },
    {
      id: 'pear',
      label: pick('Pear', 'Pir', '洋ナシ'),
      sub: pick('Dwell-Rise-Fall', 'Dwell-Naik-Turun', '停留-上昇-下降'),
    },
    {
      id: 'heart',
      label: pick('Heart', 'Hati', 'ハート'),
      sub: pick('Const. Velocity', 'Kecepatan Konstan', '等速'),
    },
    {
      id: 'snail',
      label: pick('Snail', 'Siput', 'うずまき'),
      sub: pick('Quick Drop', 'Jatuh Cepat', '急降下'),
    },
  ];

  const isPressureHigh = Math.abs(analysis.pressureAngleDeg) > 30;

  return (
    <div className="flex flex-col gap-5">
      {/* Top Toolbar */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-[24px] p-4">
        <div className="flex flex-wrap items-center gap-2">
          {profileOptions.map((opt) => {
            const active = profile === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setProfile(opt.id)}
                className={`flex flex-col items-start rounded-2xl border px-3.5 py-2 text-left transition-all ${
                  active
                    ? 'border-[var(--md-primary)] bg-[var(--md-primary)]/12 text-[var(--md-primary)] shadow-sm'
                    : 'border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)]'
                }`}
              >
                <span className="text-xs font-bold">{opt.label}</span>
                <span className="text-[10px] opacity-80">{opt.sub}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label={pick('Load Preset', 'Pilih Preset', 'プリセット選択')}
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) {
                handleApplyPreset(e.target.value);
                e.target.value = '';
              }
            }}
            className="rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] px-3 py-2 text-xs font-medium text-[var(--md-on-surface)] outline-none"
          >
            <option value="" disabled>
              {pick('Presets…', 'Preset…', 'プリセット…')}
            </option>
            {CAM_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {pick(p.labelEn, p.labelId, p.labelJa)}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--md-primary)] px-3.5 py-2 text-xs font-bold text-[var(--md-on-primary)] shadow-sm transition-opacity hover:opacity-90"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying
              ? pick('Pause', 'Jeda', '一時停止')
              : pick('Rotate Cam', 'Putar Cam', '回転開始')}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] px-3 py-2 text-xs font-semibold text-[var(--md-on-surface)] transition-colors hover:bg-[var(--md-surface-container)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {pick('Reset', 'Reset', 'リセット')}
          </button>
        </div>
      </div>

      {/* Main Workspace: Canvas Left (7 cols), Controls Right (5 cols) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-7">
          <CamFollowerSvg analysis={analysis} />

          {/* Telemetry Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="glass-card flex flex-col gap-1 rounded-[22px] p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-wider text-[var(--md-on-surface-variant)] uppercase">
                  {pick('Lift s(θ)', 'Angkatan s(θ)', '変位 s(θ)')}
                </span>
                <Activity className="h-3.5 w-3.5 text-amber-500" />
              </div>
              <span className="font-mono text-base font-extrabold text-amber-600 dark:text-amber-400">
                {analysis.liftMm.toFixed(1)} mm
              </span>
              <span className="font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                θ = {analysis.inputs.camAngleDeg.toFixed(0)}°
              </span>
            </div>

            <div className="glass-card flex flex-col gap-1 rounded-[22px] p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-wider text-[var(--md-on-surface-variant)] uppercase">
                  {pick('Velocity v(θ)', 'Kecepatan v(θ)', '速度 v(θ)')}
                </span>
                <Gauge className="h-3.5 w-3.5 text-sky-500" />
              </div>
              <span className="font-mono text-base font-extrabold text-sky-600 dark:text-sky-400">
                {analysis.velocityMmS.toFixed(0)} mm/s
              </span>
              <span className="font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                a: {analysis.accelMS2.toFixed(2)} m/s²
              </span>
            </div>

            <div
              className={`glass-card flex flex-col gap-1 rounded-[22px] border p-3.5 ${
                isPressureHigh
                  ? 'border-rose-500/40 bg-rose-500/10'
                  : 'border-emerald-500/40 bg-emerald-500/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-wider text-[var(--md-on-surface-variant)] uppercase">
                  {pick('Pressure ∠ α', 'Sudut Tekan α', '圧力角 α')}
                </span>
                <Compass
                  className={`h-3.5 w-3.5 ${
                    isPressureHigh
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                />
              </div>
              <span
                className={`font-mono text-base font-extrabold ${
                  isPressureHigh
                    ? 'text-rose-700 dark:text-rose-300'
                    : 'text-emerald-700 dark:text-emerald-300'
                }`}
              >
                {analysis.pressureAngleDeg.toFixed(1)}°
              </span>
              <span className="font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                {isPressureHigh
                  ? pick('Exceeds 30°', 'Melebihi 30°', '30°超過')
                  : pick('Safe (≤ 30°)', 'Aman (≤ 30°)', '適正 (≤ 30°)')}
              </span>
            </div>

            <div className="glass-card flex flex-col gap-1 rounded-[22px] p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-wider text-[var(--md-on-surface-variant)] uppercase">
                  {pick('Drive Torque', 'Torsi Poros', '駆動トルク')}
                </span>
                <Cog className="h-3.5 w-3.5 text-[var(--md-primary)]" />
              </div>
              <span className="font-mono text-base font-extrabold text-[var(--md-on-surface)]">
                {analysis.driveTorqueNm.toFixed(2)} N·m
              </span>
              <span className="font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                Fₙ: {analysis.normalForceN.toFixed(0)} N
              </span>
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="glass-card flex flex-col gap-4 rounded-[24px] p-4">
            <div className="flex items-center gap-2 border-b border-[var(--md-outline-variant)] pb-2.5">
              <Sliders className="h-4 w-4 text-[var(--md-primary)]" />
              <h3 className="text-xs font-bold tracking-wider text-[var(--md-on-surface)] uppercase">
                {pick('Cam & Follower Parameters', 'Parameter Cam & Follower', 'カム・フォロワー設定')}
              </h3>
            </div>

            <SliderControl
              label={pick('Cam Angle (θ)', 'Sudut Cam (θ)', 'カム回転角 (θ)')}
              valueDisplay={`${camAngleDeg.toFixed(0)}°`}
              value={camAngleDeg}
              min={0}
              max={360}
              step={1}
              accentClass="accent-rose-500"
              onChange={(v) => {
                setIsPlaying(false);
                setCamAngleDeg(v);
              }}
            />

            <SliderControl
              label={pick('Base Circle Radius (R_b)', 'Radius Lingkaran Dasar (R_b)', '基礎円半径 (R_b)')}
              valueDisplay={`${baseRadiusMm.toFixed(0)} mm`}
              value={baseRadiusMm}
              min={24}
              max={52}
              step={1}
              onChange={setBaseRadiusMm}
            />

            <SliderControl
              label={pick('Max Lift / Stroke (H)', 'Langkah Maksimum (H)', '最大リフト量 (H)')}
              valueDisplay={`${maxLiftMm.toFixed(0)} mm`}
              value={maxLiftMm}
              min={10}
              max={38}
              step={1}
              accentClass="accent-amber-500"
              onChange={setMaxLiftMm}
            />

            <SliderControl
              label={pick('Camshaft Speed (RPM)', 'Kecepatan Poros (RPM)', 'カム軸回転数 (RPM)')}
              valueDisplay={`${rpm.toFixed(0)} RPM (${analysis.omegaRadS.toFixed(1)} rad/s)`}
              value={rpm}
              min={10}
              max={240}
              step={5}
              accentClass="accent-sky-500"
              onChange={setRpm}
            />

            <SliderControl
              label={pick('Return Spring Stiffness (k)', 'Kekakuan Pegas (k)', '戻しばね定数 (k)')}
              valueDisplay={`${springStiffnessNmm.toFixed(1)} N/mm`}
              value={springStiffnessNmm}
              min={1}
              max={20}
              step={0.5}
              onChange={setSpringStiffnessNmm}
            />
          </div>

          <div className="glass-card flex flex-col gap-2 rounded-[24px] p-4">
            <h4 className="text-[11px] font-bold tracking-wider text-[var(--md-on-surface-variant)] uppercase">
              {pick('Contact & Spring Summary', 'Ringkasan Gaya Kontak & Pegas', '接触力・ばね概要')}
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-[var(--md-surface-container-low)] p-2.5">
                <div className="text-[10px] text-[var(--md-on-surface-variant)]">
                  {pick('Spring Force (Fₛ)', 'Gaya Pegas (Fₛ)', 'ばね力 (Fₛ)')}
                </div>
                <div className="font-mono font-bold text-amber-600 dark:text-amber-400">
                  {analysis.springForceN.toFixed(1)} N
                </div>
              </div>
              <div className="rounded-xl bg-[var(--md-surface-container-low)] p-2.5">
                <div className="text-[10px] text-[var(--md-on-surface-variant)]">
                  {pick('Normal Contact (Fₙ)', 'Gaya Normal (Fₙ)', '法線接触力 (Fₙ)')}
                </div>
                <div className="font-mono font-bold text-rose-600 dark:text-rose-400">
                  {analysis.normalForceN.toFixed(1)} N
                </div>
              </div>
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--md-on-surface-variant)]">
              {pick(
                'Increasing Base Radius (R_b) lowers the pressure angle α, reducing lateral guide friction and preventing roller jamming.',
                'Memperbesar Radius Dasar (R_b) memperkecil sudut tekan α sehingga mengurangi gesekan samping pada pemandu roller.',
                '基礎円半径 (R_b) を大きくすると圧力角 α が小さくなり、ガイドの横荷重と摩耗を抑えられます。'
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
