import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Anchor,
  ArrowUpDown,
  Gauge,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Scale,
  Zap,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  calculatePulleySystem,
  formatEnergy,
  formatForce,
  type BlockTackleFalls,
  type PulleyMode,
} from './pulleyPhysics';
import { PulleySvg } from './PulleySvg';

const FALLS_OPTIONS: BlockTackleFalls[] = [2, 3, 4, 6];

export function PulleySimulator() {
  const { pick } = useLanguage();

  const [mode, setMode] = useState<PulleyMode>('block-tackle');
  const [falls, setFalls] = useState<BlockTackleFalls>(4);
  const [loadMassKg, setLoadMassKg] = useState<number>(240);
  const [efficiencyPct, setEfficiencyPct] = useState<number>(92);
  const [liftHeightM, setLiftHeightM] = useState<number>(1.5);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0.45);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  const calc = useMemo(
    () =>
      calculatePulleySystem({
        mode,
        loadMassKg,
        falls,
        efficiencyPct,
        liftHeightM,
        liftSpeedMs: 0.25,
      }),
    [mode, loadMassKg, falls, efficiencyPct, liftHeightM]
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
      const dtSec = (timestamp - lastTimeRef.current) / 1000;
      lastTimeRef.current = timestamp;

      setProgress((prev) => {
        // Animate at ~0.35 m/s visual speed relative to target liftHeightM
        const delta = (dtSec * 0.45) / Math.max(0.5, liftHeightM);
        const next = prev + delta;
        if (next >= 1) {
          setIsPlaying(false);
          return 1;
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, liftHeightM]);

  const handleTogglePlay = () => {
    if (progress >= 1) {
      setProgress(0);
    }
    setIsPlaying((p) => !p);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setProgress(0);
  };

  const modeCards: Array<{
    id: PulleyMode;
    title: string;
    subtitle: string;
    badge: string;
  }> = [
    {
      id: 'fixed',
      title: pick('Fixed Pulley', 'Katrol Tetap', '定滑車'),
      subtitle: pick(
        'Redirects pull direction',
        'Mengubah arah tarikan',
        '力の向きを変える'
      ),
      badge: 'IMA = 1',
    },
    {
      id: 'movable',
      title: pick('Movable Pulley', 'Katrol Bergerak', '動滑車'),
      subtitle: pick(
        '2 segments support load',
        '2 jalur menopang beban',
        '2本掛けで荷重を半減'
      ),
      badge: 'IMA = 2',
    },
    {
      id: 'block-tackle',
      title: pick('Crane Block & Tackle', 'Takel Crane Majemuk', '複滑車 (ブロック＆タックル)'),
      subtitle: pick(
        'Multi-sheave hoist reeving',
        'Sistem puli majemuk n-jalur',
        '多段シーブによる倍率向上'
      ),
      badge: `IMA = ${falls}`,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Mode Selector Strip */}
      <div className="glass-panel rounded-[28px] p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--md-outline-variant)]/50 pb-2.5">
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--md-on-surface)]">
            <Anchor className="h-4 w-4 text-[var(--md-primary)]" />
            {pick('Pulley Configuration', 'Konfigurasi Katrol', '滑車構成')}
          </span>
          <span className="font-mono text-xs text-[var(--md-on-surface-variant)]">
            {pick('Active Falls:', 'Jalur Aktif:', '掛け数:')}{' '}
            <strong className="text-[var(--md-on-surface)]">
              n = {calc.effectiveFalls}
            </strong>{' '}
            | AMA:{' '}
            <strong className="text-[var(--md-primary)]">
              {calc.ama.toFixed(2)}:1
            </strong>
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

      {/* Main Grid: SVG & Telemetry (Left 7 cols) + Controls (Right 5 cols) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 sim-equal-grid">
        {/* Right Controls (order-2 on lg) */}
        <div className="space-y-4 lg:col-span-5 lg:order-2">
          {/* Rope Falls Selector (Block & Tackle) */}
          {mode === 'block-tackle' && (
            <div className="glass-panel rounded-[28px] p-4 sm:p-5">
              <div className="mb-2.5 flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--md-on-surface)]">
                  <Layers className="h-4 w-4 text-[var(--md-primary)]" />
                  {pick('Rope Falls (n)', 'Jumlah Jalur Tali (n)', 'ロープ掛け数 (n)')}
                </label>
                <span className="font-mono text-xs font-bold text-[var(--md-primary)]">
                  {falls} {pick('falls', 'jalur', '本掛け')}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {FALLS_OPTIONS.map((n) => {
                  const active = falls === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setFalls(n)}
                      className={`rounded-[14px] border py-2 font-mono text-xs font-bold transition ${
                        active
                          ? 'border-[var(--md-primary)] bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                          : 'border-[var(--md-outline-variant)]/60 bg-[var(--md-surface-container)] text-[var(--md-on-surface)] hover:bg-[var(--md-surface-container-high)]'
                      }`}
                    >
                      n = {n}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Load Mass Slider */}
          <div className="glass-panel rounded-[28px] p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--md-on-surface)]">
                <Scale className="h-4 w-4 text-[var(--md-primary)]" />
                {pick('Load Mass (m)', 'Massa Beban (m)', '負荷質量 (m)')}
              </label>
              <span className="font-mono text-sm font-bold text-[var(--md-on-surface)]">
                {loadMassKg} kg ({formatForce(calc.loadWeightN)})
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={2000}
              step={10}
              value={loadMassKg}
              onChange={(e) => setLoadMassKg(Number(e.target.value))}
              className="mt-3 w-full accent-[var(--md-primary)]"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-[var(--md-on-surface-variant)]">
              <span>20 kg</span>
              <span>1000 kg</span>
              <span>2000 kg</span>
            </div>
          </div>

          {/* Sheave Efficiency Slider */}
          <div className="glass-panel rounded-[28px] p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--md-on-surface)]">
                <Gauge className="h-4 w-4 text-[var(--md-primary)]" />
                {pick('Sheave Efficiency (η)', 'Efisiensi Puli (η)', 'シーブ効率 (η)')}
              </label>
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${
                  efficiencyPct >= 90
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : efficiencyPct >= 80
                      ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                }`}
              >
                {efficiencyPct}%
              </span>
            </div>
            <input
              type="range"
              min={65}
              max={100}
              step={1}
              value={efficiencyPct}
              onChange={(e) => setEfficiencyPct(Number(e.target.value))}
              className="mt-3 w-full accent-[var(--md-primary)]"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-[var(--md-on-surface-variant)]">
              <span>65% ({pick('Dry Bushing', 'Bushing Kering', '乾式軸受')})</span>
              <span>92% ({pick('Roller', 'Roller', 'ころ軸受')})</span>
              <span>100% ({pick('Ideal', 'Ideal', '理想')})</span>
            </div>
          </div>

          {/* Target Lift Height & Hoist Animation Controls */}
          <div className="glass-panel rounded-[28px] p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--md-on-surface)]">
                <ArrowUpDown className="h-4 w-4 text-[var(--md-primary)]" />
                {pick('Target Lift Height (h)', 'Target Tinggi Angkat (h)', '目標揚程 (h)')}
              </label>
              <span className="font-mono text-sm font-bold text-[var(--md-on-surface)]">
                {liftHeightM.toFixed(1)} m
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.5}
              step={0.1}
              value={liftHeightM}
              onChange={(e) => setLiftHeightM(Number(e.target.value))}
              className="mt-3 w-full accent-[var(--md-primary)]"
            />

            {/* Animation Playback & Manual Scrub */}
            <div className="mt-4 border-t border-[var(--md-outline-variant)]/50 pt-3">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--md-on-surface-variant)]">
                  {pick('Hoist Progress', 'Progres Angkat', '巻上げ進捗')}
                </span>
                <span className="font-mono font-bold text-[var(--md-primary)]">
                  {(progress * liftHeightM).toFixed(2)} m / {liftHeightM.toFixed(1)} m
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={progress}
                onChange={(e) => {
                  setIsPlaying(false);
                  setProgress(Number(e.target.value));
                }}
                className="mb-3 w-full accent-[var(--md-primary)]"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="flex flex-1 items-center justify-center gap-2 rounded-[16px] bg-[var(--md-primary)] px-4 py-2.5 text-xs font-bold text-[var(--md-on-primary)] transition hover:opacity-90"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-4 w-4" />
                      {pick('Pause Hoist', 'Jeda Hoist', '一時停止')}
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      {progress >= 1
                        ? pick('Replay Lift', 'Ulangi Angkat', '再再生')
                        : pick('Lift Load', 'Angkat Beban', '巻上げ開始')}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center justify-center gap-1.5 rounded-[16px] border border-[var(--md-outline-variant)] bg-[var(--md-surface-container)] px-3.5 py-2.5 text-xs font-bold text-[var(--md-on-surface)] transition hover:bg-[var(--md-surface-container-high)]"
                  title={pick('Reset to 0 m', 'Reset ke 0 m', '0mにリセット')}
                >
                  <RotateCcw className="h-4 w-4" />
                  {pick('Reset', 'Reset', 'リセット')}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Left Column: Animated SVG & Live Telemetry Cards (order-1 on lg) */}
        <div className="space-y-4 lg:col-span-7 lg:order-1">
          <PulleySvg calc={calc} progress={progress} />

          {/* Live Telemetry Cards Grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {/* Card 1: Actual Effort Force */}
            <div className="glass-panel rounded-[22px] p-3.5">
              <div className="text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
                {pick('Effort Force (F_in)', 'Gaya Tarik (F_in)', '引張力 (F_in)')}
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-sky-600 dark:text-sky-400">
                {formatForce(calc.actualEffortN)}
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                {pick('Ideal:', 'Ideal:', '理想:')} {formatForce(calc.idealEffortN)}
              </div>
            </div>

            {/* Card 2: IMA & AMA */}
            <div className="glass-panel rounded-[22px] p-3.5">
              <div className="text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
                {pick('Mechanical Advantage', 'Keuntungan Mekanis', '機械的倍率')}
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-[var(--md-on-surface)]">
                {calc.ama.toFixed(2)} : 1
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                IMA = {calc.ima}:1 • η = {efficiencyPct}%
              </div>
            </div>

            {/* Card 3: Rope Travel */}
            <div className="glass-panel rounded-[22px] p-3.5">
              <div className="text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
                {pick('Rope Travel (d_in)', 'Tarikan Tali (d_in)', 'ロープ移動量')}
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-amber-600 dark:text-amber-400">
                {calc.ropePullDistanceM.toFixed(2)} m
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                {pick('Lift:', 'Angkat:', '揚程:')} {calc.loadLiftHeightM.toFixed(1)} m (
                {calc.ima}×)
              </div>
            </div>

            {/* Card 4: Work Done */}
            <div className="glass-panel rounded-[22px] p-3.5">
              <div className="text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
                {pick('Work Input (W_in)', 'Usaha Masuk (W_in)', '入力仕事 (W_in)')}
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-[var(--md-on-surface)]">
                {formatEnergy(calc.workInputJ)}
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                W_out = {formatEnergy(calc.workOutputJ)}
              </div>
            </div>

            {/* Card 5: Tension per Segment */}
            <div className="glass-panel rounded-[22px] p-3.5">
              <div className="text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
                {pick('Tension / Segment', 'Tegangan / Segmen', 'ロープ1本張力')}
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-[var(--md-on-surface)]">
                {formatForce(calc.tensionPerSegmentN)}
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                {pick('Beam load:', 'Beban balok:', '桁荷重:')}{' '}
                {formatForce(calc.anchorReactionN)}
              </div>
            </div>

            {/* Card 6: Mechanical Power */}
            <div className="glass-panel rounded-[22px] p-3.5">
              <div className="flex items-center gap-1 text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
                <Zap className="h-3.5 w-3.5 text-[var(--md-primary)]" />
                {pick('Hoist Power (P_in)', 'Daya Hoist (P_in)', '巻上動力 (P_in)')}
              </div>
              <div className="mt-1 font-mono text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                {calc.inputPowerW.toFixed(0)} W
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-[var(--md-on-surface-variant)]">
                v_rope = {calc.ropeSpeedMs.toFixed(2)} m/s
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
