import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Compass,
  Disc,
  Gauge,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  calculateFlywheel,
  calculateGovernor,
  calculatePendulum,
  type PendulumGovernorMode,
} from './pendulumGovernorPhysics';
import { PendulumGovernorSvg } from './PendulumGovernorSvg';

export function PendulumGovernorSimulator() {
  const { pick } = useLanguage();

  const [mode, setMode] = useState<PendulumGovernorMode>('pendulum');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  // Pendulum state
  const [lengthM, setLengthM] = useState<number>(1.5);
  const [bobMassKg, setBobMassKg] = useState<number>(4.0);
  const [maxAngleDeg, setMaxAngleDeg] = useState<number>(30);
  const [phaseRad, setPhaseRad] = useState<number>(0.45);

  // Governor state
  const [spindleRpm, setSpindleRpm] = useState<number>(85);
  const [armLengthM, setArmLengthM] = useState<number>(0.32);
  const [ballMassKg, setBallMassKg] = useState<number>(3.0);
  const [sleeveMassKg, setSleeveMassKg] = useState<number>(4.0);

  // Flywheel state
  const [flywheelMassKg, setFlywheelMassKg] = useState<number>(120);
  const [rimRadiusM, setRimRadiusM] = useState<number>(0.5);
  const [flywheelRpm, setFlywheelRpm] = useState<number>(600);
  const [appliedTorqueNm, setAppliedTorqueNm] = useState<number>(90);

  // Continuous rotation angle for Governor & Flywheel (deg)
  const [spinAngleDeg, setSpinAngleDeg] = useState<number>(32);

  const pendulumCalc = useMemo(
    () => calculatePendulum({ lengthM, bobMassKg, maxAngleDeg, phaseRad }),
    [lengthM, bobMassKg, maxAngleDeg, phaseRad]
  );

  const governorCalc = useMemo(
    () => calculateGovernor({ spindleRpm, armLengthM, ballMassKg, sleeveMassKg }),
    [spindleRpm, armLengthM, ballMassKg, sleeveMassKg]
  );

  const flywheelCalc = useMemo(
    () =>
      calculateFlywheel({
        flywheelMassKg,
        rimRadiusM,
        flywheelRpm,
        appliedTorqueNm,
      }),
    [flywheelMassKg, rimRadiusM, flywheelRpm, appliedTorqueNm]
  );

  const lastTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isPlaying) {
      lastTimeRef.current = null;
      return;
    }

    let frameId = 0;
    const step = (now: number) => {
      if (lastTimeRef.current !== null) {
        const dt = Math.min(0.05, (now - lastTimeRef.current) / 1000);
        if (mode === 'pendulum') {
          setPhaseRad((prev) => (prev + dt * pendulumCalc.naturalFreqRadS) % (2 * Math.PI));
        } else if (mode === 'governor') {
          // Scaled visual spin rate proportional to spindle RPM
          const visualDegPerS = Math.min(420, spindleRpm * 2.2);
          setSpinAngleDeg((prev) => (prev + dt * visualDegPerS) % 3600);
        } else {
          // Scaled visual spin rate proportional to flywheel RPM
          const visualDegPerS = Math.min(540, 45 + flywheelRpm * 0.35);
          setSpinAngleDeg((prev) => (prev + dt * visualDegPerS) % 3600);
        }
      }
      lastTimeRef.current = now;
      frameId = window.requestAnimationFrame(step);
    };

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPlaying, mode, pendulumCalc.naturalFreqRadS, spindleRpm, flywheelRpm]);

  const handleReset = () => {
    setPhaseRad(0.45);
    setSpinAngleDeg(32);
  };

  return (
    <div className="space-y-5">
      {/* Mode Switch & Playback Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('pendulum')}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${
              mode === 'pendulum'
                ? 'border-[var(--md-primary)] bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                : 'border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container-low)] text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)]'
            }`}
          >
            <Compass className="h-4 w-4" />
            {pick('Gravity Pendulum', 'Bandul Gravitasi', '重力振り子')}
          </button>

          <button
            type="button"
            onClick={() => setMode('governor')}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${
              mode === 'governor'
                ? 'border-[var(--md-primary)] bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                : 'border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container-low)] text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)]'
            }`}
          >
            <Activity className="h-4 w-4" />
            {pick('Centrifugal Governor', 'Governor Sentrifugal', '遠心調速機')}
          </button>

          <button
            type="button"
            onClick={() => setMode('flywheel')}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${
              mode === 'flywheel'
                ? 'border-[var(--md-primary)] bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                : 'border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container-low)] text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)]'
            }`}
          >
            <Disc className="h-4 w-4" />
            {pick('Flywheel Energy', 'Roda Gila (Flywheel)', 'フライホイール')}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--md-primary)] bg-[var(--md-primary)] px-4 py-1.5 text-xs font-bold text-[var(--md-on-primary)] transition hover:opacity-90"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying
              ? pick('Pause', 'Jeda', '一時停止')
              : pick('Play', 'Putar', '再生')}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--md-outline-variant)]/70 bg-[var(--md-surface-container-low)] px-3 py-1.5 text-xs font-semibold text-[var(--md-on-surface)] transition hover:bg-[var(--md-surface-container-high)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {pick('Reset', 'Reset', 'リセット')}
          </button>
        </div>
      </div>

      {/* Main Split: Left Canvas (col-span-7) + Right Controls (col-span-5) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: CAD SVG Viewport */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-[24px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container-lowest)] p-2 shadow-sm">
            <PendulumGovernorSvg
              mode={mode}
              lengthM={lengthM}
              bobMassKg={bobMassKg}
              maxAngleDeg={maxAngleDeg}
              pendulumCalc={pendulumCalc}
              spindleRpm={spindleRpm}
              armLengthM={armLengthM}
              ballMassKg={ballMassKg}
              sleeveMassKg={sleeveMassKg}
              governorCalc={governorCalc}
              flywheelMassKg={flywheelMassKg}
              rimRadiusM={rimRadiusM}
              flywheelRpm={flywheelRpm}
              appliedTorqueNm={appliedTorqueNm}
              flywheelCalc={flywheelCalc}
              spinAngleDeg={spinAngleDeg}
            />
          </div>

          {/* Engineering Insight Banner */}
          <div className="mt-3 flex items-center gap-3 rounded-[20px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] px-4 py-3 text-xs text-[var(--md-on-surface-variant)]">
            <Gauge className="h-4 w-4 shrink-0 text-[var(--md-primary)]" />
            <div>
              {mode === 'pendulum' && (
                <>
                  <span className="font-bold text-[var(--md-on-surface)]">
                    {pick(
                      'Isochronous Principle: ',
                      'Prinsip Isokron: ',
                      '等時性の原理: '
                    )}
                  </span>
                  {pick(
                    'Notice that changing bob mass scales tension and energy proportionally, while period T depends only on length L and swing amplitude.',
                    'Mengubah massa beban memperbesar tegangan dan energi secara proporsional, tetapi periode T hanya bergantung pada panjang L dan amplitudo.',
                    'おもりの質量を変えても張力とエネルギーが比例して変化するだけで、周期 T は長さ L と振幅のみで決まります。'
                  )}
                </>
              )}
              {mode === 'governor' && (
                <>
                  <span className="font-bold text-[var(--md-on-surface)]">
                    {pick(
                      'Negative-Feedback Speed Control: ',
                      'Kontrol Kecepatan Umpan Balik Negatif: ',
                      '負帰還回転数制御: '
                    )}
                  </span>
                  {pick(
                    'Increasing spindle RPM swings the brass flyballs outward, raising the central sleeve and closing the steam butterfly valve.',
                    'Menaikkan RPM poros melebarkan bola kuningan keluar, mengangkat selongsong tengah dan menutup katup kupu-kupu uap.',
                    '回転数が上がると遠心力でフライボールが広がり、スリーブを押し上げて蒸気バタフライ弁を絞ります。'
                  )}
                </>
              )}
              {mode === 'flywheel' && (
                <>
                  <span className="font-bold text-[var(--md-on-surface)]">
                    {pick(
                      'Quadratic Rim Scaling: ',
                      'Skala Kuadratik Pelek: ',
                      '二乗スケーリング特性: '
                    )}
                  </span>
                  {pick(
                    'Stored kinetic energy scales with R² and RPM² (E_k = ½ M R² ω²), making large-diameter high-speed rims compact energy buffers.',
                    'Energi kinetik tersimpan sebanding dengan R² dan RPM² (E_k = ½ M R² ω²), menjadikan pelek berdiameter besar penyimpan energi yang efektif.',
                    '蓄積エネルギーは半径 R² と回転数 RPM² に比例するため、大径・高速リムは非常に高密度なエネルギー緩衝器となります。'
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Mode-Specific Presets & Parameter Sliders */}
        <div className="space-y-3.5 lg:col-span-5">
          {mode === 'pendulum' && (
            <>
              {/* Quick Presets */}
              <div className="rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
                <div className="text-xs font-bold text-[var(--md-on-surface)]">
                  {pick('Engineering Presets', 'Preset Teknik', 'プリセット')}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setLengthM(0.99);
                      setBobMassKg(2.0);
                      setMaxAngleDeg(12);
                    }}
                    className="rounded-full border border-[var(--md-outline-variant)]/70 bg-[var(--md-surface-container-low)] px-3 py-1.5 text-xs font-semibold text-[var(--md-on-surface)] transition hover:bg-[var(--md-surface-container-high)]"
                  >
                    {pick('Seconds Clock (T≈2s)', 'Jam Detik (T≈2s)', '秒振り子時計 (T≈2s)')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLengthM(2.45);
                      setBobMassKg(10.0);
                      setMaxAngleDeg(40);
                    }}
                    className="rounded-full border border-[var(--md-outline-variant)]/70 bg-[var(--md-surface-container-low)] px-3 py-1.5 text-xs font-semibold text-[var(--md-on-surface)] transition hover:bg-[var(--md-surface-container-high)]"
                  >
                    {pick('Tower Bell Pendulum', 'Bandul Menara', '大時計振り子')}
                  </button>
                </div>
              </div>

              {/* Length L */}
              <div className="rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="pg-len" className="font-bold text-[var(--md-on-surface)]">
                    {pick('Rod Length (L)', 'Panjang Batang (L)', 'ロッド長さ (L)')}
                  </label>
                  <span className="font-mono text-sm font-extrabold text-[var(--md-primary)]">
                    {lengthM.toFixed(2)} m
                  </span>
                </div>
                <input
                  id="pg-len"
                  type="range"
                  min={0.3}
                  max={3.0}
                  step={0.05}
                  value={lengthM}
                  onChange={(e) => setLengthM(Number(e.target.value))}
                  className="mt-2.5 w-full"
                />
              </div>

              {/* Bob Mass m */}
              <div className="rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="pg-mass" className="font-bold text-[var(--md-on-surface)]">
                    {pick('Bob Mass (m)', 'Massa Beban (m)', 'おもり質量 (m)')}
                  </label>
                  <span className="font-mono text-sm font-extrabold text-amber-600 dark:text-amber-400">
                    {bobMassKg.toFixed(1)} kg
                  </span>
                </div>
                <input
                  id="pg-mass"
                  type="range"
                  min={0.5}
                  max={20}
                  step={0.5}
                  value={bobMassKg}
                  onChange={(e) => setBobMassKg(Number(e.target.value))}
                  className="mt-2.5 w-full"
                />
              </div>

              {/* Max Swing Amplitude */}
              <div className="rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="pg-amp" className="font-bold text-[var(--md-on-surface)]">
                    {pick('Swing Amplitude (θ_max)', 'Amplitudo Ayun (θ_max)', '最大振れ角 (θ_max)')}
                  </label>
                  <span className="font-mono text-sm font-extrabold text-violet-600 dark:text-violet-400">
                    {maxAngleDeg}°
                  </span>
                </div>
                <input
                  id="pg-amp"
                  type="range"
                  min={5}
                  max={60}
                  step={1}
                  value={maxAngleDeg}
                  onChange={(e) => setMaxAngleDeg(Number(e.target.value))}
                  className="mt-2.5 w-full"
                />
              </div>
            </>
          )}

          {mode === 'governor' && (
            <>
              {/* Quick Presets */}
              <div className="rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
                <div className="text-xs font-bold text-[var(--md-on-surface)]">
                  {pick('Governor Configuration', 'Konfigurasi Governor', '調速機タイプ')}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSleeveMassKg(0);
                      setSpindleRpm(75);
                      setArmLengthM(0.3);
                      setBallMassKg(3.0);
                    }}
                    className="rounded-full border border-[var(--md-outline-variant)]/70 bg-[var(--md-surface-container-low)] px-3 py-1.5 text-xs font-semibold text-[var(--md-on-surface)] transition hover:bg-[var(--md-surface-container-high)]"
                  >
                    {pick('Pure Watt (M = 0 kg)', 'Watt Murni (M = 0 kg)', '純ワット式 (M=0)')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSleeveMassKg(10);
                      setSpindleRpm(135);
                      setArmLengthM(0.32);
                      setBallMassKg(3.0);
                    }}
                    className="rounded-full border border-[var(--md-outline-variant)]/70 bg-[var(--md-surface-container-low)] px-3 py-1.5 text-xs font-semibold text-[var(--md-on-surface)] transition hover:bg-[var(--md-surface-container-high)]"
                  >
                    {pick('Porter Dead-Weight', 'Porter Berbeban', 'ポーター重錘式')}
                  </button>
                </div>
              </div>

              {/* Spindle RPM */}
              <div className="rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="pg-rpm" className="font-bold text-[var(--md-on-surface)]">
                    {pick('Spindle Speed (RPM)', 'Putaran Poros (RPM)', '主軸回転数 (RPM)')}
                  </label>
                  <span className="font-mono text-sm font-extrabold text-[var(--md-primary)]">
                    {spindleRpm} RPM
                  </span>
                </div>
                <input
                  id="pg-rpm"
                  type="range"
                  min={20}
                  max={200}
                  step={2}
                  value={spindleRpm}
                  onChange={(e) => setSpindleRpm(Number(e.target.value))}
                  className="mt-2.5 w-full"
                />
              </div>

              {/* Arm Length L */}
              <div className="rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="pg-arm" className="font-bold text-[var(--md-on-surface)]">
                    {pick('Upper Arm Length (L)', 'Panjang Lengan (L)', 'アーム長さ (L)')}
                  </label>
                  <span className="font-mono text-sm font-extrabold text-violet-600 dark:text-violet-400">
                    {armLengthM.toFixed(2)} m
                  </span>
                </div>
                <input
                  id="pg-arm"
                  type="range"
                  min={0.2}
                  max={0.5}
                  step={0.02}
                  value={armLengthM}
                  onChange={(e) => setArmLengthM(Number(e.target.value))}
                  className="mt-2.5 w-full"
                />
              </div>

              {/* Ball Mass & Sleeve Mass */}
              <div className="rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5 space-y-3">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="pg-ball" className="font-bold text-[var(--md-on-surface)]">
                      {pick('Flyball Mass (m)', 'Massa Bola (m)', 'フライボール質量 (m)')}
                    </label>
                    <span className="font-mono text-sm font-extrabold text-amber-600 dark:text-amber-400">
                      {ballMassKg.toFixed(1)} kg
                    </span>
                  </div>
                  <input
                    id="pg-ball"
                    type="range"
                    min={1}
                    max={10}
                    step={0.5}
                    value={ballMassKg}
                    onChange={(e) => setBallMassKg(Number(e.target.value))}
                    className="mt-2 w-full"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="pg-sleeve" className="font-bold text-[var(--md-on-surface)]">
                      {pick('Central Sleeve Load (M)', 'Beban Selongsong (M)', 'スリーブ荷重 (M)')}
                    </label>
                    <span className="font-mono text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                      {sleeveMassKg.toFixed(1)} kg
                    </span>
                  </div>
                  <input
                    id="pg-sleeve"
                    type="range"
                    min={0}
                    max={20}
                    step={1}
                    value={sleeveMassKg}
                    onChange={(e) => setSleeveMassKg(Number(e.target.value))}
                    className="mt-2 w-full"
                  />
                </div>
              </div>
            </>
          )}

          {mode === 'flywheel' && (
            <>
              {/* Quick Presets */}
              <div className="rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
                <div className="text-xs font-bold text-[var(--md-on-surface)]">
                  {pick('Flywheel Presets', 'Preset Flywheel', 'フライホイールプリセット')}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFlywheelMassKg(80);
                      setRimRadiusM(0.4);
                      setFlywheelRpm(450);
                      setAppliedTorqueNm(60);
                    }}
                    className="rounded-full border border-[var(--md-outline-variant)]/70 bg-[var(--md-surface-container-low)] px-3 py-1.5 text-xs font-semibold text-[var(--md-on-surface)] transition hover:bg-[var(--md-surface-container-high)]"
                  >
                    {pick('Shop Punch Press', 'Mesin Press Kecil', '小型パンチプレス')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFlywheelMassKg(260);
                      setRimRadiusM(0.75);
                      setFlywheelRpm(900);
                      setAppliedTorqueNm(180);
                    }}
                    className="rounded-full border border-[var(--md-outline-variant)]/70 bg-[var(--md-surface-container-low)] px-3 py-1.5 text-xs font-semibold text-[var(--md-on-surface)] transition hover:bg-[var(--md-surface-container-high)]"
                  >
                    {pick('Heavy Forging Press', 'Mesin Tempa Berat', '大型鍛造プレス')}
                  </button>
                </div>
              </div>

              {/* Flywheel Mass M */}
              <div className="rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="pg-fw-mass" className="font-bold text-[var(--md-on-surface)]">
                    {pick('Rim Mass (M)', 'Massa Pelek (M)', 'リム質量 (M)')}
                  </label>
                  <span className="font-mono text-sm font-extrabold text-[var(--md-primary)]">
                    {flywheelMassKg} kg
                  </span>
                </div>
                <input
                  id="pg-fw-mass"
                  type="range"
                  min={20}
                  max={400}
                  step={10}
                  value={flywheelMassKg}
                  onChange={(e) => setFlywheelMassKg(Number(e.target.value))}
                  className="mt-2.5 w-full"
                />
              </div>

              {/* Rim Radius R */}
              <div className="rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="pg-fw-rad" className="font-bold text-[var(--md-on-surface)]">
                    {pick('Effective Rim Radius (R)', 'Jari-Jari Pelek (R)', 'リム有効半径 (R)')}
                  </label>
                  <span className="font-mono text-sm font-extrabold text-violet-600 dark:text-violet-400">
                    {rimRadiusM.toFixed(2)} m
                  </span>
                </div>
                <input
                  id="pg-fw-rad"
                  type="range"
                  min={0.2}
                  max={1.0}
                  step={0.05}
                  value={rimRadiusM}
                  onChange={(e) => setRimRadiusM(Number(e.target.value))}
                  className="mt-2.5 w-full"
                />
              </div>

              {/* RPM & Torque */}
              <div className="rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5 space-y-3">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="pg-fw-rpm" className="font-bold text-[var(--md-on-surface)]">
                      {pick('Operating Speed (RPM)', 'Putaran Kerja (RPM)', '運転回転数 (RPM)')}
                    </label>
                    <span className="font-mono text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                      {flywheelRpm} RPM
                    </span>
                  </div>
                  <input
                    id="pg-fw-rpm"
                    type="range"
                    min={60}
                    max={1500}
                    step={30}
                    value={flywheelRpm}
                    onChange={(e) => setFlywheelRpm(Number(e.target.value))}
                    className="mt-2 w-full"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="pg-fw-tau" className="font-bold text-[var(--md-on-surface)]">
                      {pick('Driving Torque (τ)', 'Torsi Penggerak (τ)', '駆動トルク (τ)')}
                    </label>
                    <span className="font-mono text-sm font-extrabold text-amber-600 dark:text-amber-400">
                      {appliedTorqueNm} N·m
                    </span>
                  </div>
                  <input
                    id="pg-fw-tau"
                    type="range"
                    min={10}
                    max={300}
                    step={5}
                    value={appliedTorqueNm}
                    onChange={(e) => setAppliedTorqueNm(Number(e.target.value))}
                    className="mt-2 w-full"
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Live Telemetry Cards */}
      {mode === 'pendulum' && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <TelemetryCard
            label={pick('Oscillation Period (T)', 'Periode Ayun (T)', '振動周期 (T)')}
            value={pendulumCalc.periodS.toFixed(2)}
            unit="s"
            sub={`ω_n = ${pendulumCalc.naturalFreqRadS.toFixed(2)} rad/s`}
            accent="primary"
          />
          <TelemetryCard
            label={pick('Rod Tension (F_T)', 'Tegangan Batang (F_T)', 'ロッド張力 (F_T)')}
            value={pendulumCalc.tensionForceN.toFixed(1)}
            unit="N"
            sub={`mg·cosθ + mv²/L`}
            accent="emerald"
          />
          <TelemetryCard
            label={pick('Restoring Force', 'Gaya Pemulih', '接線復元力')}
            value={pendulumCalc.restoringForceN.toFixed(1)}
            unit="N"
            sub={`|mg · sinθ|`}
            accent="amber"
          />
          <TelemetryCard
            label={pick('Kinetic Energy (KE)', 'Energi Kinetik (KE)', '運動エネルギー (KE)')}
            value={pendulumCalc.kineticEnergyJ.toFixed(1)}
            unit="J"
            sub={`v = ${pendulumCalc.tangentialSpeedMS.toFixed(2)} m/s`}
          />
          <TelemetryCard
            label={pick('Potential Energy (PE)', 'Energi Potensial (PE)', '位置エネルギー (PE)')}
            value={pendulumCalc.potentialEnergyJ.toFixed(1)}
            unit="J"
            sub={`E_tot = ${pendulumCalc.totalEnergyJ.toFixed(1)} J`}
          />
        </div>
      )}

      {mode === 'governor' && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <TelemetryCard
            label={pick('Governor Height (h)', 'Tinggi Governor (h)', '調速機高さ (h)')}
            value={governorCalc.effectiveHeightM.toFixed(3)}
            unit="m"
            sub={`Watt h₀ = ${governorCalc.idealWattHeightM.toFixed(3)} m`}
            accent="primary"
          />
          <TelemetryCard
            label={pick('Equilibrium Angle (α)', 'Sudut Kerucut (α)', '釣り合い角 (α)')}
            value={governorCalc.coneAngleDeg.toFixed(1)}
            unit="°"
            sub={`r = ${(governorCalc.orbitRadiusM * 1000).toFixed(0)} mm`}
          />
          <TelemetryCard
            label={pick('Centrifugal Force (F_c)', 'Gaya Sentrifugal (F_c)', '遠心力 (F_c)')}
            value={governorCalc.centrifugalForceN.toFixed(1)}
            unit="N"
            sub={`m · ω² · r`}
            accent="amber"
          />
          <TelemetryCard
            label={pick('Sleeve Lift', 'Angkat Selongsong', 'スリーブ揚程')}
            value={governorCalc.sleeveLiftMm.toFixed(0)}
            unit="mm"
            sub={`ω = ${governorCalc.omegaRadS.toFixed(2)} rad/s`}
          />
          <TelemetryCard
            label={pick('Throttle Closure', 'Penutupan Katup', 'スロットル閉度')}
            value={governorCalc.throttleClosurePct.toFixed(0)}
            unit="%"
            sub={pick('Steam / Fuel Valve', 'Katup Uap / BBM', '蒸気・燃料弁')}
            accent="emerald"
          />
        </div>
      )}

      {mode === 'flywheel' && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <TelemetryCard
            label={pick('Moment of Inertia (I)', 'Momen Inersia (I)', '慣性モーメント (I)')}
            value={flywheelCalc.momentOfInertiaKgM2.toFixed(1)}
            unit="kg·m²"
            sub="I = M · R²"
            accent="primary"
          />
          <TelemetryCard
            label={pick('Stored Energy (E_k)', 'Energi Tersimpan (E_k)', '蓄積エネルギー (E_k)')}
            value={flywheelCalc.kineticEnergyKJ.toFixed(1)}
            unit="kJ"
            sub={`${Math.round(flywheelCalc.kineticEnergyJ).toLocaleString()} J`}
            accent="emerald"
          />
          <TelemetryCard
            label={pick('Angular Accel. (α)', 'Percepatan Sudut (α)', '角加速度 (α)')}
            value={flywheelCalc.angularAccelRadS2.toFixed(2)}
            unit="rad/s²"
            sub="α = τ / I"
            accent="amber"
          />
          <TelemetryCard
            label={pick('Rim Linear Speed', 'Kecepatan Pelek', 'リム周速')}
            value={flywheelCalc.rimSpeedMS.toFixed(1)}
            unit="m/s"
            sub={`ω = ${flywheelCalc.omegaRadS.toFixed(1)} rad/s`}
          />
          <TelemetryCard
            label={pick('Spin-Up Time (0→RPM)', 'Waktu Akselerasi', 'スピンアップ時間')}
            value={flywheelCalc.spinUpTimeS.toFixed(1)}
            unit="s"
            sub={`τ = ${appliedTorqueNm} N·m`}
          />
        </div>
      )}
    </div>
  );
}

function TelemetryCard({
  label,
  value,
  unit,
  sub,
  accent,
}: {
  label: string;
  value: string;
  unit: string;
  sub: string;
  accent?: 'primary' | 'emerald' | 'amber';
}) {
  const valueCls =
    accent === 'primary'
      ? 'text-[var(--md-primary)]'
      : accent === 'emerald'
      ? 'text-emerald-600 dark:text-emerald-400'
      : accent === 'amber'
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-[var(--md-on-surface)]';

  return (
    <div className="rounded-[20px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
      <div className="text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
        {label}
      </div>
      <div className={`mt-1 font-mono text-xl font-extrabold ${valueCls}`}>
        {value} <span className="text-xs font-bold">{unit}</span>
      </div>
      <div className="mt-0.5 text-[10px] text-[var(--md-on-surface-variant)]">{sub}</div>
    </div>
  );
}
