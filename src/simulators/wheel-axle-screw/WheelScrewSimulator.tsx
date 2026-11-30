import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Cog,
  Gauge,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  calculateWheelScrew,
  type WheelScrewMode,
} from './wheelScrewPhysics';
import { WheelScrewSvg } from './WheelScrewSvg';

export function WheelScrewSimulator() {
  const { pick } = useLanguage();

  const [mode, setMode] = useState<WheelScrewMode>('wheel-axle');
  const [handleRadiusMm, setHandleRadiusMm] = useState<number>(300);
  const [secondaryMm, setSecondaryMm] = useState<number>(50);
  const [loadMassKg, setLoadMassKg] = useState<number>(150);
  const [efficiencyPct, setEfficiencyPct] = useState<number>(85);

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [angleDeg, setAngleDeg] = useState<number>(32);
  const [liftProgress, setLiftProgress] = useState<number>(0.35);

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
        // Rotate at 90 deg/s
        setAngleDeg((prev) => (prev + dt * 90) % 3600);
        // Lift cycles smoothly between 0.05 and 0.95
        setLiftProgress((prev) => {
          const next = prev + dt * 0.14;
          return next > 1 ? 0 : next;
        });
      }
      lastTimeRef.current = now;
      frameId = window.requestAnimationFrame(step);
    };

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [isPlaying]);

  const handleModeSwitch = (nextMode: WheelScrewMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    if (nextMode === 'wheel-axle') {
      setHandleRadiusMm(300);
      setSecondaryMm(50);
      setLoadMassKg(150);
      setEfficiencyPct(85);
    } else {
      setHandleRadiusMm(250);
      setSecondaryMm(8);
      setLoadMassKg(500);
      setEfficiencyPct(38);
    }
  };

  const calc = useMemo(
    () =>
      calculateWheelScrew({
        mode,
        handleRadiusMm,
        secondaryMm,
        loadMassKg,
        efficiencyPct,
      }),
    [mode, handleRadiusMm, secondaryMm, loadMassKg, efficiencyPct]
  );

  const secondaryMin = mode === 'wheel-axle' ? 15 : 2;
  const secondaryMax = mode === 'wheel-axle' ? Math.min(150, handleRadiusMm - 10) : 20;
  const secondaryStep = mode === 'wheel-axle' ? 5 : 1;

  return (
    <div className="space-y-5">
      {/* Mode Switch & Animation Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleModeSwitch('wheel-axle')}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${
              mode === 'wheel-axle'
                ? 'border-[var(--md-primary)] bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                : 'border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container-low)] text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)]'
            }`}
          >
            <Cog className="h-4 w-4" />
            {pick('Wheel & Axle Winch', 'Derek Roda & Poros', '輪軸ウインチ')}
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('screw-jack')}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${
              mode === 'screw-jack'
                ? 'border-[var(--md-primary)] bg-[var(--md-primary-container)] text-[var(--md-on-primary-container)]'
                : 'border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container-low)] text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)]'
            }`}
          >
            <Wrench className="h-4 w-4" />
            {pick('Power Screw Jack', 'Dongkrak Ulir Daya', '送りねじジャッキ')}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--md-primary)] bg-[var(--md-primary)] px-4 py-1.5 text-xs font-bold text-[var(--md-on-primary)] transition hover:opacity-90"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying ? pick('Pause', 'Jeda', '一時停止') : pick('Play', 'Putar', '再生')}
          </button>
          <button
            type="button"
            onClick={() => {
              setAngleDeg(32);
              setLiftProgress(0.35);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--md-outline-variant)]/70 bg-[var(--md-surface-container-low)] px-3 py-1.5 text-xs font-semibold text-[var(--md-on-surface)] transition hover:bg-[var(--md-surface-container-high)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {pick('Reset', 'Reset', 'リセット')}
          </button>
        </div>
      </div>

      {/* Main Split: Animated SVG + Parameter Sliders */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: CAD SVG Schematic */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-[24px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container-lowest)] p-2 shadow-sm">
            <WheelScrewSvg
              mode={mode}
              handleRadiusMm={handleRadiusMm}
              secondaryMm={secondaryMm}
              loadMassKg={loadMassKg}
              efficiencyPct={efficiencyPct}
              angleDeg={angleDeg}
              liftProgress={liftProgress}
              calc={calc}
            />
          </div>

          {/* Self-Locking Status Banner */}
          <div
            className={`mt-3 flex items-center gap-3 rounded-[20px] border px-4 py-3 text-xs ${
              mode === 'screw-jack'
                ? calc.isSelfLocking
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                  : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                : 'border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] text-[var(--md-on-surface-variant)]'
            }`}
          >
            {mode === 'screw-jack' ? (
              calc.isSelfLocking ? (
                <>
                  <Lock className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <span className="font-bold">
                      {pick('Self-Locking Active (η < 50%): ', 'Penguncian Mandiri Aktif (η < 50%): ', 'セルフロック有効 (η < 50%): ')}
                    </span>
                    {pick(
                      'Thread friction exceeds the helix unwind component. The load stays safely held when the handle is released.',
                      'Gesekan ulir melebihi komponen gaya turun. Beban tetap tertahan aman saat tuas dilepas.',
                      'ねじ面の摩擦がリード角による逆転力より大きく、ハンドルを離しても荷重は安全に保持されます。'
                    )}
                  </div>
                </>
              ) : (
                <>
                  <ShieldAlert className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  <div>
                    <span className="font-bold">
                      {pick('Back-Driving Risk (η ≥ 50%): ', 'Risiko Berputar Balik (η ≥ 50%): ', '逆転リスク (η ≥ 50%): ')}
                    </span>
                    {pick(
                      'High efficiency (low friction) allows the load to unwind the screw if the handle is released. A brake or ratchet is required.',
                      'Efisiensi tinggi (gesekan rendah) membuat beban dapat memutar balik ulir saat tuas dilepas. Diperlukan rem atau ratchet.',
                      '高効率（低摩擦）のため、ハンドルを離すと荷重によってねじが逆転する恐れがあります。ブレーキやラチェットが必要です。'
                    )}
                  </div>
                </>
              )
            ) : (
              <>
                <Gauge className="h-4 w-4 shrink-0 text-[var(--md-primary)]" />
                <div>
                  <span className="font-bold text-[var(--md-on-surface)]">
                    {pick('Winch Holding Note: ', 'Catatan Penahanan Derek: ', 'ウインチ保持の注意: ')}
                  </span>
                  {pick(
                    'Wheel-and-axle winches are not inherently self-locking and require a pawl ratchet or band brake to hold suspended loads.',
                    'Derek roda-poros tidak mengunci sendiri secara alami sehingga memerlukan pawl ratchet atau rem untuk menahan beban gantung.',
                    '輪軸ウインチは本質的にセルフロックしないため、吊り荷の保持にはラチェット爪やバンドブレーキが必要です。'
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right: Parameter Sliders */}
        <div className="space-y-3.5 lg:col-span-5">
          {/* Wheel / Handle Radius */}
          <div className="rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="was-handle-radius" className="font-bold text-[var(--md-on-surface)]">
                {mode === 'wheel-axle'
                  ? pick('Wheel Radius (R_wheel)', 'Jari-Jari Roda (R_wheel)', '車輪半径 (R_wheel)')
                  : pick('Handle Lever Radius (R)', 'Jari-Jari Tuas (R)', 'ハンドル半径 (R)')}
              </label>
              <span className="font-mono text-sm font-extrabold text-[var(--md-primary)]">
                {handleRadiusMm} mm
              </span>
            </div>
            <input
              id="was-handle-radius"
              type="range"
              min={100}
              max={500}
              step={10}
              value={handleRadiusMm}
              onChange={(e) => {
                const nextR = Number(e.target.value);
                setHandleRadiusMm(nextR);
                if (mode === 'wheel-axle' && secondaryMm >= nextR - 10) {
                  setSecondaryMm(Math.max(15, nextR - 15));
                }
              }}
              className="mt-2.5 w-full"
            />
            <div className="mt-1 flex justify-between text-[10px] text-[var(--md-on-surface-variant)]">
              <span>100 mm</span>
              <span>300 mm</span>
              <span>500 mm</span>
            </div>
          </div>

          {/* Axle Radius or Screw Pitch */}
          <div className="rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="was-secondary" className="font-bold text-[var(--md-on-surface)]">
                {mode === 'wheel-axle'
                  ? pick('Axle Drum Radius (r_axle)', 'Jari-Jari Poros (r_axle)', '車軸ドラム半径 (r_axle)')
                  : pick('Screw Thread Pitch (p)', 'Pitch Ulir (p)', 'ねじピッチ (p)')}
              </label>
              <span className="font-mono text-sm font-extrabold text-amber-600 dark:text-amber-400">
                {secondaryMm} mm
              </span>
            </div>
            <input
              id="was-secondary"
              type="range"
              min={secondaryMin}
              max={secondaryMax}
              step={secondaryStep}
              value={Math.min(secondaryMax, Math.max(secondaryMin, secondaryMm))}
              onChange={(e) => setSecondaryMm(Number(e.target.value))}
              className="mt-2.5 w-full"
            />
            <div className="mt-1 flex justify-between text-[10px] text-[var(--md-on-surface-variant)]">
              <span>{secondaryMin} mm</span>
              <span>{Math.round((secondaryMin + secondaryMax) / 2)} mm</span>
              <span>{secondaryMax} mm</span>
            </div>
          </div>

          {/* Load Mass */}
          <div className="rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="was-load-mass" className="font-bold text-[var(--md-on-surface)]">
                {pick('Load Mass (m)', 'Massa Beban (m)', '荷重質量 (m)')}
              </label>
              <span className="font-mono text-sm font-extrabold text-[var(--md-on-surface)]">
                {loadMassKg} kg ({calc.loadForceN.toFixed(0)} N)
              </span>
            </div>
            <input
              id="was-load-mass"
              type="range"
              min={10}
              max={1000}
              step={10}
              value={loadMassKg}
              onChange={(e) => setLoadMassKg(Number(e.target.value))}
              className="mt-2.5 w-full"
            />
            <div className="mt-1 flex justify-between text-[10px] text-[var(--md-on-surface-variant)]">
              <span>10 kg</span>
              <span>500 kg</span>
              <span>1000 kg</span>
            </div>
          </div>

          {/* Efficiency */}
          <div className="rounded-[22px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="was-efficiency" className="font-bold text-[var(--md-on-surface)]">
                {pick('Mechanical Efficiency (η)', 'Efisiensi Mekanis (η)', '機械効率 (η)')}
              </label>
              <span className="font-mono text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                {efficiencyPct}%
              </span>
            </div>
            <input
              id="was-efficiency"
              type="range"
              min={20}
              max={100}
              step={1}
              value={efficiencyPct}
              onChange={(e) => setEfficiencyPct(Number(e.target.value))}
              className="mt-2.5 w-full"
            />
            <div className="mt-1 flex justify-between text-[10px] text-[var(--md-on-surface-variant)]">
              <span>20%</span>
              <span>50% ({pick('Self-Lock Limit', 'Batas Kunci', 'セルフロック境界')})</span>
              <span>100%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Live Telemetry Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-[20px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
          <div className="text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
            {pick('Required Effort Force', 'Gaya Usaha (F_e)', '必要操作力 (F_e)')}
          </div>
          <div className="mt-1 font-mono text-xl font-extrabold text-[var(--md-primary)]">
            {calc.effortForceN.toFixed(1)} <span className="text-xs font-bold">N</span>
          </div>
          <div className="mt-0.5 text-[10px] text-[var(--md-on-surface-variant)]">
            {pick('Ideal', 'Ideal', '理想')}: {calc.idealEffortForceN.toFixed(1)} N
          </div>
        </div>

        <div className="rounded-[20px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
          <div className="text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
            {pick('Input Torque (T)', 'Torsi Input (T)', '入力トルク (T)')}
          </div>
          <div className="mt-1 font-mono text-xl font-extrabold text-[var(--md-on-surface)]">
            {calc.inputTorqueNm.toFixed(1)} <span className="text-xs font-bold">N·m</span>
          </div>
          <div className="mt-0.5 text-[10px] text-[var(--md-on-surface-variant)]">
            T = F_e × {(handleRadiusMm / 1000).toFixed(2)} m
          </div>
        </div>

        <div className="rounded-[20px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
          <div className="text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
            {pick('Ideal Mech. Adv. (IMA)', 'Keuntungan Ideal (IMA)', '理想機械的倍率 (IMA)')}
          </div>
          <div className="mt-1 font-mono text-xl font-extrabold text-[var(--md-on-surface)]">
            {calc.ima.toFixed(2)} <span className="text-xs font-bold">×</span>
          </div>
          <div className="mt-0.5 text-[10px] text-[var(--md-on-surface-variant)]">
            {mode === 'wheel-axle' ? 'R_wheel / r_axle' : '2πR / p'}
          </div>
        </div>

        <div className="rounded-[20px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5">
          <div className="text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
            {pick('Actual Mech. Adv. (AMA)', 'Keuntungan Aktual (AMA)', '実機械的倍率 (AMA)')}
          </div>
          <div className="mt-1 font-mono text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {calc.ama.toFixed(2)} <span className="text-xs font-bold">×</span>
          </div>
          <div className="mt-0.5 text-[10px] text-[var(--md-on-surface-variant)]">
            AMA = η × IMA
          </div>
        </div>

        <div className="col-span-2 rounded-[20px] border border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] p-3.5 sm:col-span-1">
          <div className="text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
            {pick('Turns per 1 m Lift', 'Putaran per 1 m Angkat', '1m揚程あたり回転数')}
          </div>
          <div className="mt-1 font-mono text-xl font-extrabold text-amber-600 dark:text-amber-400">
            {calc.turnsPerMeter.toFixed(1)} <span className="text-xs font-bold">rev/m</span>
          </div>
          <div className="mt-0.5 text-[10px] text-[var(--md-on-surface-variant)]">
            {calc.advancePerTurnMm.toFixed(1)} mm / rev
          </div>
        </div>
      </div>
    </div>
  );
}
