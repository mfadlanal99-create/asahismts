/* oxlint-disable react/only-export-components */
import { useState, useMemo, useCallback } from 'react';
import {
  ArrowLeftRight,
  Compass,
  Gauge,
  RotateCcw,
  Scale,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  analyzeLever,
  computeAutoBalanceEffort,
  DEFAULT_LEVER_INPUTS,
  LEVER_PRESETS,
  type LeverClass,
  type LeverInputs,
} from './leverPhysics';
import { LeverSvg } from './LeverSvg';

export { leverMeta } from './leverMeta';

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

export function LeverSimulator() {
  const { pick } = useLanguage();

  const [leverClass, setLeverClass] = useState<LeverClass>(DEFAULT_LEVER_INPUTS.leverClass);
  const [loadMassKg, setLoadMassKg] = useState<number>(DEFAULT_LEVER_INPUTS.loadMassKg);
  const [loadArmM, setLoadArmM] = useState<number>(DEFAULT_LEVER_INPUTS.loadArmM);
  const [effortArmM, setEffortArmM] = useState<number>(DEFAULT_LEVER_INPUTS.effortArmM);
  const [appliedEffortN, setAppliedEffortN] = useState<number>(
    DEFAULT_LEVER_INPUTS.appliedEffortN
  );

  const inputs: LeverInputs = useMemo(
    () => ({
      leverClass,
      loadMassKg,
      loadArmM,
      effortArmM,
      appliedEffortN,
    }),
    [leverClass, loadMassKg, loadArmM, effortArmM, appliedEffortN]
  );

  const analysis = useMemo(() => analyzeLever(inputs), [inputs]);

  const handleSelectClass = useCallback(
    (nextClass: LeverClass) => {
      setLeverClass(nextClass);
      if (nextClass === 'class-2' && effortArmM <= loadArmM) {
        setLoadArmM(0.8);
        setEffortArmM(2.0);
      } else if (nextClass === 'class-3' && effortArmM >= loadArmM) {
        setLoadArmM(2.0);
        setEffortArmM(0.6);
      }
    },
    [effortArmM, loadArmM]
  );

  const handleAutoBalance = useCallback(() => {
    const exact = computeAutoBalanceEffort(loadMassKg, loadArmM, effortArmM);
    setAppliedEffortN(Math.min(1500, exact));
  }, [loadMassKg, loadArmM, effortArmM]);

  const handleReset = useCallback(() => {
    setLeverClass(DEFAULT_LEVER_INPUTS.leverClass);
    setLoadMassKg(DEFAULT_LEVER_INPUTS.loadMassKg);
    setLoadArmM(DEFAULT_LEVER_INPUTS.loadArmM);
    setEffortArmM(DEFAULT_LEVER_INPUTS.effortArmM);
    setAppliedEffortN(DEFAULT_LEVER_INPUTS.appliedEffortN);
  }, []);

  const handleApplyPreset = useCallback((presetId: string) => {
    const preset = LEVER_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setLeverClass(preset.inputs.leverClass);
    setLoadMassKg(preset.inputs.loadMassKg);
    setLoadArmM(preset.inputs.loadArmM);
    setEffortArmM(preset.inputs.effortArmM);
    setAppliedEffortN(preset.inputs.appliedEffortN);
  }, []);

  const classOptions: {
    id: LeverClass;
    title: string;
    diagram: string;
    subtitle: string;
  }[] = [
    {
      id: 'class-1',
      title: pick('Class 1', 'Kelas 1', '第1種'),
      diagram: 'E — F — L',
      subtitle: pick('Fulcrum in middle', 'Titik tumpu di tengah', '支点が中央'),
    },
    {
      id: 'class-2',
      title: pick('Class 2', 'Kelas 2', '第2種'),
      diagram: 'F — L — E',
      subtitle: pick('Load in middle', 'Beban di tengah', '作用点が中央'),
    },
    {
      id: 'class-3',
      title: pick('Class 3', 'Kelas 3', '第3種'),
      diagram: 'F — E — L',
      subtitle: pick('Effort in middle', 'Kuasa di tengah', '力点が中央'),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Top Toolbar: Class Selector, Presets, Auto-Balance & Reset */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-[24px] p-4">
        <div className="flex flex-wrap items-center gap-2">
          {classOptions.map((opt) => {
            const active = leverClass === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectClass(opt.id)}
                className={`flex flex-col items-start rounded-2xl border px-3.5 py-2 text-left transition-all ${
                  active
                    ? 'border-[var(--md-primary)] bg-[var(--md-primary)]/12 text-[var(--md-primary)] shadow-sm'
                    : 'border-[var(--md-outline-variant)] bg-[var(--md-surface-container-low)] text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container)]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold">{opt.title}</span>
                  <span className="rounded-md bg-[var(--md-surface-container-high)] px-1.5 py-0.5 font-mono text-[10px] font-semibold">
                    {opt.diagram}
                  </span>
                </div>
                <span className="text-[10px] opacity-80">{opt.subtitle}</span>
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
            {LEVER_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {pick(p.labelEn, p.labelId, p.labelJa)}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleAutoBalance}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--md-primary)] px-3.5 py-2 text-xs font-bold text-[var(--md-on-primary)] shadow-sm transition-opacity hover:opacity-90"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {pick('Auto-Balance', 'Seimbangkan Otomatis', '自動釣り合い')}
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

      {/* Main Interactive Workspace: SVG + Telemetry + Controls */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left / Top: Interactive SVG & Telemetry Cards */}
        <div className="flex flex-col gap-4 lg:col-span-8">
          <LeverSvg
            analysis={analysis}
            onChangeLoadArm={setLoadArmM}
            onChangeEffortArm={setEffortArmM}
          />

          {/* Live Telemetry Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {/* Required Effort Card */}
            <div className="glass-card flex flex-col gap-1 rounded-[22px] p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-wider text-[var(--md-on-surface-variant)] uppercase">
                  {pick('Required Effort', 'Kuasa Dibutuhkan', '必要力点荷重')}
                </span>
                <Scale className="h-3.5 w-3.5 text-[var(--md-primary)]" />
              </div>
              <span className="font-mono text-base font-extrabold text-[var(--md-primary)]">
                {analysis.requiredEffortN.toFixed(1)} N
              </span>
              <span className="font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                F_l: {analysis.loadForceN.toFixed(1)} N
              </span>
            </div>

            {/* Net Torque Card */}
            <div
              className={`glass-card flex flex-col gap-1 rounded-[22px] border p-3.5 ${
                analysis.isBalanced
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-[var(--md-outline-variant)]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-wider text-[var(--md-on-surface-variant)] uppercase">
                  {pick('Net Torque', 'Torsi Neto', '正味トルク')}
                </span>
                <ArrowLeftRight
                  className={`h-3.5 w-3.5 ${
                    analysis.isBalanced
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                />
              </div>
              <span
                className={`font-mono text-base font-extrabold ${
                  analysis.isBalanced
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-[var(--md-on-surface)]'
                }`}
              >
                {analysis.netTorqueNm >= 0 ? '+' : ''}
                {analysis.netTorqueNm.toFixed(1)} N·m
              </span>
              <span className="font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                τ_e: {analysis.appliedTorqueNm.toFixed(0)} | τ_l: {analysis.loadTorqueNm.toFixed(0)}
              </span>
            </div>

            {/* Mechanical Advantage Card */}
            <div className="glass-card flex flex-col gap-1 rounded-[22px] p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-wider text-[var(--md-on-surface-variant)] uppercase">
                  {pick('Mech. Advantage', 'Keuntungan Mekanis', '機械的利益')}
                </span>
                <Gauge className="h-3.5 w-3.5 text-sky-500" />
              </div>
              <span className="font-mono text-base font-extrabold text-[var(--md-on-surface)]">
                {analysis.ima.toFixed(2)}×
              </span>
              <span className="font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                {analysis.ima > 1.02
                  ? pick('Force multiplier', 'Pengganda gaya', '力増幅')
                  : analysis.ima < 0.98
                  ? pick('Speed multiplier', 'Pengganda kecepatan', '速度増幅')
                  : pick('1:1 balance', 'Rasio 1:1', '1:1 比率')}
              </span>
            </div>

            {/* Beam Tilt Card */}
            <div className="glass-card flex flex-col gap-1 rounded-[22px] p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold tracking-wider text-[var(--md-on-surface-variant)] uppercase">
                  {pick('Beam Tilt', 'Kemiringan Batang', 'バー傾斜角')}
                </span>
                <Compass className="h-3.5 w-3.5 text-amber-500" />
              </div>
              <span className="font-mono text-base font-extrabold text-[var(--md-on-surface)]">
                {analysis.tiltAngleDeg >= 0 ? '+' : ''}
                {analysis.tiltAngleDeg.toFixed(1)}°
              </span>
              <span className="font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                {analysis.isBalanced
                  ? pick('Level & static', 'Datar & statis', '水平・静止')
                  : analysis.equilibriumState === 'effort-heavy'
                  ? pick('Effort wins', 'Kuasa menang', '力点側優勢')
                  : pick('Load wins', 'Beban menang', '作用点側優勢')}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Parameter Controls & Work Conservation */}
        <div className="flex flex-col gap-4 lg:col-span-4">
          <div className="glass-card flex flex-col gap-4 rounded-[24px] p-4">
            <div className="flex items-center gap-2 border-b border-[var(--md-outline-variant)] pb-2.5">
              <Sliders className="h-4 w-4 text-[var(--md-primary)]" />
              <h3 className="text-xs font-bold tracking-wider text-[var(--md-on-surface)] uppercase">
                {pick('Lever Parameters', 'Parameter Tuas', 'てこパラメータ')}
              </h3>
            </div>

            <SliderControl
              label={pick('Load Mass (m)', 'Massa Beban (m)', '荷重質量 (m)')}
              valueDisplay={`${loadMassKg.toFixed(0)} kg (${analysis.loadForceN.toFixed(1)} N)`}
              value={loadMassKg}
              min={1}
              max={100}
              step={1}
              accentClass="accent-amber-500"
              onChange={setLoadMassKg}
            />

            <SliderControl
              label={pick('Load Arm (L_l)', 'Lengan Beban (L_l)', '作用点腕 (L_l)')}
              valueDisplay={`${loadArmM.toFixed(2)} m`}
              value={loadArmM}
              min={0.2}
              max={2.5}
              step={0.05}
              accentClass="accent-amber-500"
              onChange={setLoadArmM}
            />

            <SliderControl
              label={pick('Effort Arm (L_e)', 'Lengan Kuasa (L_e)', '力点腕 (L_e)')}
              valueDisplay={`${effortArmM.toFixed(2)} m`}
              value={effortArmM}
              min={0.2}
              max={2.5}
              step={0.05}
              accentClass="accent-sky-500"
              onChange={setEffortArmM}
            />

            <SliderControl
              label={pick('Applied Effort Force (F_e)', 'Gaya Kuasa (F_e)', '操作力 (F_e)')}
              valueDisplay={`${appliedEffortN.toFixed(1)} N`}
              value={appliedEffortN}
              min={0}
              max={1500}
              step={1}
              accentClass="accent-sky-500"
              onChange={setAppliedEffortN}
            />
          </div>

          {/* Virtual Work & Torque Summary Card */}
          <div className="glass-card flex flex-col gap-2.5 rounded-[24px] p-4">
            <h4 className="text-[11px] font-bold tracking-wider text-[var(--md-on-surface-variant)] uppercase">
              {pick('Torque & Work Balance (Δθ = 0.1 rad)', 'Keseimbangan Torsi & Usaha', 'トルク・仕事バランス')}
            </h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-[var(--md-surface-container-low)] p-2.5">
                <div className="text-[10px] text-[var(--md-on-surface-variant)]">
                  {pick('Load Torque (τ_l)', 'Torsi Beban (τ_l)', '荷重トルク')}
                </div>
                <div className="font-mono font-bold text-amber-600 dark:text-amber-400">
                  {analysis.loadTorqueNm.toFixed(1)} N·m
                </div>
              </div>
              <div className="rounded-xl bg-[var(--md-surface-container-low)] p-2.5">
                <div className="text-[10px] text-[var(--md-on-surface-variant)]">
                  {pick('Effort Torque (τ_e)', 'Torsi Kuasa (τ_e)', '力点トルク')}
                </div>
                <div className="font-mono font-bold text-sky-600 dark:text-sky-400">
                  {analysis.appliedTorqueNm.toFixed(1)} N·m
                </div>
              </div>
              <div className="rounded-xl bg-[var(--md-surface-container-low)] p-2.5">
                <div className="text-[10px] text-[var(--md-on-surface-variant)]">
                  {pick('Work Output (W_out)', 'Usaha Keluaran', '出力仕事')}
                </div>
                <div className="font-mono font-bold text-[var(--md-on-surface)]">
                  {analysis.workOutputJ.toFixed(1)} J
                </div>
              </div>
              <div className="rounded-xl bg-[var(--md-surface-container-low)] p-2.5">
                <div className="text-[10px] text-[var(--md-on-surface-variant)]">
                  {pick('Work Input (W_in)', 'Usaha Masukan', '入力仕事')}
                </div>
                <div className="font-mono font-bold text-[var(--md-on-surface)]">
                  {analysis.workInputJ.toFixed(1)} J
                </div>
              </div>
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--md-on-surface-variant)]">
              {pick(
                'At equilibrium, W_in = W_out: reducing effort force by IMA requires moving the effort end IMA× farther.',
                'Saat seimbang, W_in = W_out: memperkecil gaya kuasa sebesar IMA menuntut jarak gerak kuasa IMA× lebih jauh.',
                '釣り合い時は W_in = W_out となり、操作力を 1/IMA に減らすと移動距離は IMA 倍になります。'
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
