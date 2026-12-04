import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cog,
  Eye,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Wrench,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PlanetaryGear2DSvg } from './PlanetaryGear2DSvg';
import { PlanetaryGear3DCanvas } from './PlanetaryGear3DCanvas';
import {
  computePlanetaryGear,
  findNearestValidTeeth,
  PLANETARY_MODE_LABELS,
  type PlanetaryFault,
  type PlanetaryMode,
} from './planetaryGearPhysics';

const FAULT_OPTIONS: {
  id: PlanetaryFault;
  en: string;
  idLabel: string;
  ja: string;
}[] = [
  { id: 'none', en: 'Healthy Gearbox', idLabel: 'Gearbox Sehat', ja: '正常状態' },
  {
    id: 'sun-spalling',
    en: 'Sun Tooth Spalling',
    idLabel: 'Aus/Spalling Gigi Sun',
    ja: 'サンギア歯面ピッチング',
  },
  {
    id: 'bearing-imbalance',
    en: 'Planet Bearing Imbalance',
    idLabel: 'Ketidakseimbangan Bantalan Planet',
    ja: '遊星軸受荷重不均衡',
  },
  {
    id: 'low-lube',
    en: 'Low Lubrication / Heat',
    idLabel: 'Pelumasan Kurang / Panas',
    ja: '潤滑不足・過熱',
  },
];

export function PlanetaryGearSimulator() {
  const { language, pick } = useLanguage();

  const [mode, setMode] = useState<PlanetaryMode>('ring-fixed-sun-in');
  const [zSun, setZSun] = useState(18);
  const [zPlanet, setZPlanet] = useState(12);
  const [numPlanets, setNumPlanets] = useState(3);
  const [moduleMm, setModuleMm] = useState(2.5);
  const [inputRpm, setInputRpm] = useState(120);
  const [secondaryRpm, setSecondaryRpm] = useState(-30);
  const [inputTorqueNm, setInputTorqueNm] = useState(85);
  const [fault, setFault] = useState<PlanetaryFault>('none');

  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const [isPlaying, setIsPlaying] = useState(true);
  const [simSpeed, setSimSpeed] = useState<0.25 | 0.5 | 1>(1);
  const [explodedPct, setExplodedPct] = useState(0);
  const [cutawayCarrier, setCutawayCarrier] = useState(true);

  const result = useMemo(
    () =>
      computePlanetaryGear({
        mode,
        zSun,
        zPlanet,
        numPlanets,
        moduleMm,
        inputRpm,
        secondaryRpm,
        inputTorqueNm,
        fault,
      }),
    [mode, zSun, zPlanet, numPlanets, moduleMm, inputRpm, secondaryRpm, inputTorqueNm, fault]
  );

  const handleAutoFixTeeth = () => {
    const fixed = findNearestValidTeeth(zSun, zPlanet, numPlanets);
    setZSun(fixed.zSun);
    setZPlanet(fixed.zPlanet);
  };

  const handleReset = () => {
    setMode('ring-fixed-sun-in');
    setZSun(18);
    setZPlanet(12);
    setNumPlanets(3);
    setModuleMm(2.5);
    setInputRpm(120);
    setSecondaryRpm(-30);
    setInputTorqueNm(85);
    setFault('none');
    setIsPlaying(true);
    setSimSpeed(1);
    setExplodedPct(0);
    setCutawayCarrier(true);
  };

  const outputSpeedDisplay = (() => {
    switch (mode) {
      case 'ring-fixed-sun-in':
      case 'sun-fixed-ring-in':
      case 'direct-lock':
      case 'differential':
        return result.omegaCarrierRpm;
      case 'ring-fixed-carrier-in':
      case 'carrier-fixed-ring-in':
        return result.omegaSunRpm;
      case 'carrier-fixed-sun-in':
      case 'sun-fixed-carrier-in':
        return result.omegaRingRpm;
    }
  })();

  const modeLabel = PLANETARY_MODE_LABELS[mode];
  const localizedModeName =
    language === 'id' ? modeLabel.id : language === 'ja' ? modeLabel.ja : modeLabel.en;

  return (
    <div className="space-y-4">
      {/* Main 2-Column Workspace: 3D Planetary Gearbox Stage + Parameter Console */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: 2D / 3D Stage & Playback Controls */}
        <div data-tour="planetary-stage" className="space-y-3 lg:col-span-7">
          {viewMode === '2d' ? (
            <PlanetaryGear2DSvg
              mode={mode}
              zSun={zSun}
              zPlanet={zPlanet}
              zRing={result.zRing}
              numPlanets={numPlanets}
              result={result}
              fault={fault}
              isPlaying={isPlaying}
              simSpeed={simSpeed}
              cutawayCarrier={cutawayCarrier}
            />
          ) : (
            <PlanetaryGear3DCanvas
              mode={mode}
              zSun={zSun}
              zPlanet={zPlanet}
              zRing={result.zRing}
              numPlanets={numPlanets}
              moduleMm={moduleMm}
              result={result}
              fault={fault}
              isPlaying={isPlaying}
              simSpeed={simSpeed}
              explodedPct={explodedPct}
              cutawayCarrier={cutawayCarrier}
            />
          )}

          {/* 3D Animation & Exploded View Toolbar */}
          <div className="glass-panel rounded-2xl p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="gm-btn gm-btn-aurora gm-btn-sm"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {isPlaying ? pick('Pause', 'Jeda', '一時停止') : pick('Run', 'Jalan', '再生')}
                </button>

                <div className="flex items-center gap-1">
                  {([0.25, 0.5, 1] as const).map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setSimSpeed(spd)}
                      className={`gm-chip ${simSpeed === spd ? 'active' : ''}`}
                      style={{ padding: '4px 10px', fontSize: 11 }}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setCutawayCarrier((v) => !v)}
                  className={`gm-chip ${cutawayCarrier ? 'active' : ''}`}
                  style={{ padding: '5px 11px', fontSize: 11 }}
                >
                  <Eye className="h-3.5 w-3.5" />
                  {pick('Cutaway Carrier', 'Transparan Carrier', 'キャリア透過')}
                </button>

                <div className="flex items-center gap-1 rounded-full bg-[var(--md-surface-container)] p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode('2d')}
                    className={`gm-chip ${viewMode === '2d' ? 'active' : ''}`}
                    style={{ padding: '4px 11px', fontSize: 11 }}
                  >
                    2D CAD
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('3d')}
                    className={`gm-chip ${viewMode === '3d' ? 'active' : ''}`}
                    style={{ padding: '4px 11px', fontSize: 11 }}
                  >
                    3D View
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  className="gm-chip"
                  style={{ padding: '5px 10px', fontSize: 11 }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {pick('Reset', 'Reset', 'リセット')}
                </button>
              </div>

              {viewMode === '3d' ? (
                <div className="flex min-w-[200px] flex-1 items-center gap-2.5 sm:max-w-[250px]">
                  <span className="whitespace-nowrap font-mono text-[11px] font-semibold text-[var(--md-on-surface-variant)]">
                    {pick('Explode', 'Urai 3D', '分解')}: {explodedPct}%
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={explodedPct}
                    onChange={(e) => setExplodedPct(Number(e.target.value))}
                    aria-label="Exploded View Percentage"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--md-on-surface-variant)]">
                  <span>2D CAD Mesh · Exact Willis Kinematics</span>
                </div>
              )}
            </div>

            {/* Live Speed Legend Strip */}
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[var(--md-outline-variant)]/50 pt-2.5 font-mono text-[11px] sm:grid-cols-4">
              <div className="flex items-center justify-between rounded-lg bg-[var(--md-surface-container)] px-2.5 py-1.5">
                <span className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                  Sun
                </span>
                <span className="font-bold">{result.omegaSunRpm.toFixed(1)} RPM</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-[var(--md-surface-container)] px-2.5 py-1.5">
                <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
                  Carrier
                </span>
                <span className="font-bold">{result.omegaCarrierRpm.toFixed(1)} RPM</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-[var(--md-surface-container)] px-2.5 py-1.5">
                <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                  Ring
                </span>
                <span className="font-bold">{result.omegaRingRpm.toFixed(1)} RPM</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-[var(--md-surface-container)] px-2.5 py-1.5">
                <span className="flex items-center gap-1.5 text-sky-600 dark:text-sky-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                  Planet (Rel)
                </span>
                <span className="font-bold">{result.omegaPlanetRelRpm.toFixed(1)} RPM</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Kinematic Mode, Tooth Geometry & Fault Controls */}
        <div
          data-tour="planetary-controls"
          className="glass-panel space-y-4 rounded-2xl p-4 lg:col-span-5"
        >
          {/* Operating Mode Selector */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--md-on-surface-variant)]">
                <Cog className="h-3.5 w-3.5 text-amber-500" />
                {pick('Kinematic Operating Mode', 'Mode Operasi Kinematika', '遊星歯車動作モード')}
              </label>
              <span className="font-mono text-[11px] font-bold text-[var(--md-primary)]">
                i = {result.ratio.toFixed(2)}:1
              </span>
            </div>

            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as PlanetaryMode)}
              className="w-full rounded-xl border border-[var(--md-outline-variant)] bg-[var(--md-surface-container-highest)] px-3 py-2 text-xs font-semibold text-[var(--md-on-surface)]"
            >
              {(Object.keys(PLANETARY_MODE_LABELS) as PlanetaryMode[]).map((mKey) => {
                const item = PLANETARY_MODE_LABELS[mKey];
                const label =
                  language === 'id' ? item.id : language === 'ja' ? item.ja : item.en;
                return (
                  <option key={mKey} value={mKey}>
                    {label}
                  </option>
                );
              })}
            </select>
            <p className="mt-1 text-[11px] text-[var(--md-on-surface-variant)]">
              {localizedModeName} — {modeLabel.summary}
            </p>
          </div>

          {/* Gear Tooth Geometry + Coaxial Constraint */}
          <div className="space-y-2.5 border-t border-[var(--md-outline-variant)]/50 pt-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--md-on-surface-variant)]">
                <Sliders className="h-3.5 w-3.5 text-sky-500" />
                {pick('Gear Geometry (Zr = Zs + 2·Zp)', 'Geometri Gigi (Zr = Zs + 2·Zp)', '歯数設計 (Zr = Zs + 2·Zp)')}
              </span>
              <span className="font-mono text-xs font-bold text-[var(--md-on-surface)]">
                Zr = {result.zRing} T
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span>{pick('Sun Teeth (Zs)', 'Gigi Sun (Zs)', 'サン歯数 (Zs)')}</span>
                  <span className="font-mono font-bold">{zSun}</span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={42}
                  step={1}
                  value={zSun}
                  onChange={(e) => setZSun(Number(e.target.value))}
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span>{pick('Planet Teeth (Zp)', 'Gigi Planet (Zp)', 'プラネタリ歯数 (Zp)')}</span>
                  <span className="font-mono font-bold">{zPlanet}</span>
                </div>
                <input
                  type="range"
                  min={9}
                  max={30}
                  step={1}
                  value={zPlanet}
                  onChange={(e) => setZPlanet(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span>{pick('Planet Count (N)', 'Jumlah Planet (N)', '遊星歯車数 (N)')}</span>
                  <span className="font-mono font-bold">{numPlanets}</span>
                </div>
                <div className="flex gap-1.5">
                  {[2, 3, 4, 5, 6].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setNumPlanets(n)}
                      className={`gm-chip flex-1 justify-center ${numPlanets === n ? 'active' : ''}`}
                      style={{ padding: '4px 0', fontSize: 11 }}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span>{pick('Module (m)', 'Modul (m)', 'モジュール (m)')}</span>
                  <span className="font-mono font-bold">{moduleMm} mm</span>
                </div>
                <input
                  type="range"
                  min={1.5}
                  max={5}
                  step={0.5}
                  value={moduleMm}
                  onChange={(e) => setModuleMm(Number(e.target.value))}
                />
              </div>
            </div>

            {/* Coaxial & Assembly Validation Alert + Auto-Fix */}
            <div
              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
                result.assemblyValid
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-rose-500/50 bg-rose-500/10 text-rose-700 dark:text-rose-300'
              }`}
            >
              <div className="flex items-start gap-2">
                {result.assemblyValid ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span className="leading-snug">{result.validationMessage}</span>
              </div>
              {!result.assemblyValid && (
                <button
                  type="button"
                  onClick={handleAutoFixTeeth}
                  className="gm-btn gm-btn-aurora gm-btn-sm shrink-0"
                  style={{ padding: '4px 10px', fontSize: 11 }}
                >
                  {pick('Auto-Fix', 'Perbaiki', '自動修正')}
                </button>
              )}
            </div>
          </div>

          {/* Input Speed & Load Torque */}
          <div className="space-y-2.5 border-t border-[var(--md-outline-variant)]/50 pt-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span>{pick('Input Speed', 'Kecepatan Input', '入力回転数')}</span>
                  <span className="font-mono font-bold">{inputRpm} RPM</span>
                </div>
                <input
                  type="range"
                  min={-300}
                  max={300}
                  step={10}
                  value={inputRpm}
                  onChange={(e) => setInputRpm(Number(e.target.value))}
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span>{pick('Input Torque', 'Torsi Input', '入力トルク')}</span>
                  <span className="font-mono font-bold">{inputTorqueNm} N·m</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={450}
                  step={5}
                  value={inputTorqueNm}
                  onChange={(e) => setInputTorqueNm(Number(e.target.value))}
                />
              </div>
            </div>

            {mode === 'differential' && (
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span>{pick('Ring Input Speed (Differential)', 'Kecepatan Ring (Diferensial)', 'リング入力回転数 (差動)')}</span>
                  <span className="font-mono font-bold">{secondaryRpm} RPM</span>
                </div>
                <input
                  type="range"
                  min={-250}
                  max={250}
                  step={10}
                  value={secondaryRpm}
                  onChange={(e) => setSecondaryRpm(Number(e.target.value))}
                />
              </div>
            )}
          </div>

          {/* Condition / Fault Injection */}
          <div className="border-t border-[var(--md-outline-variant)]/50 pt-3">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--md-on-surface-variant)]">
              <Wrench className="h-3.5 w-3.5 text-rose-500" />
              {pick('Gearbox Condition / Fault Injection', 'Kondisi Gearbox / Injeksi Gangguan', 'ギアボックス状態・異常シミュレーション')}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {FAULT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFault(opt.id)}
                  className={`gm-chip justify-center ${fault === opt.id ? 'active' : ''}`}
                  style={{ padding: '6px 8px', fontSize: 11 }}
                >
                  {pick(opt.en, opt.idLabel, opt.ja)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 4-Card Telemetry Row */}
      <div
        data-tour="planetary-telemetry"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="ks-card flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span className="font-semibold">
              {pick('Transmission Ratio', 'Rasio Transmisi', '減速比 / 増速比')}
            </span>
            <Gauge className="h-4 w-4 text-amber-500" />
          </div>
          <div className="font-mono text-2xl font-bold">
            {result.ratio.toFixed(3)} : 1
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            {result.isReversed
              ? pick('Reversed output rotation', 'Putaran output berbalik arah', '出力回転方向: 逆転')
              : pick('Same-sense rotation', 'Putaran searah input', '出力回転方向: 同方向')}
          </div>
        </div>

        <div className="ks-card flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span className="font-semibold">
              {pick('Output Speed & Power', 'Kecepatan & Daya Output', '出力回転数・動力')}
            </span>
            <Activity className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="font-mono text-2xl font-bold">
            {outputSpeedDisplay.toFixed(1)} RPM
          </div>
          <div className="font-mono text-xs text-[var(--text-muted)]">
            P_in: {result.inputPowerKw.toFixed(2)} kW → P_out: {result.outputPowerKw.toFixed(2)} kW (
            {result.efficiencyPct}%)
          </div>
        </div>

        <div className="ks-card flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span className="font-semibold">
              {pick('Static Torque Equilibrium', 'Kesetimbangan Torsi (ΣT=0)', 'トルク釣り合い (ΣT=0)')}
            </span>
            <Cog className="h-4 w-4 text-sky-500" />
          </div>
          <div className="font-mono text-sm font-bold leading-relaxed">
            T_S: {result.torqueSunNm.toFixed(1)} · T_C: {result.torqueCarrierNm.toFixed(1)} · T_R:{' '}
            {result.torqueRingNm.toFixed(1)} N·m
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            Pitch Ø: S {result.sunPitchDiaMm.toFixed(0)} / P {result.planetPitchDiaMm.toFixed(0)} / R{' '}
            {result.ringPitchDiaMm.toFixed(0)} mm
          </div>
        </div>

        <div className="ks-card flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span className="font-semibold">
              {pick('Tooth Mesh & Diagnostics', 'Diagnostik Gigi & Pelumasan', '噛み合い診断・油温')}
            </span>
            <AlertTriangle
              className={`h-4 w-4 ${fault === 'none' ? 'text-emerald-500' : 'text-rose-500'}`}
            />
          </div>
          <div className="font-mono text-sm font-bold leading-relaxed">
            F_t/planet: {result.tangentialForcePerPlanetN.toFixed(0)} N · GMF: {result.gmfHz.toFixed(1)} Hz
          </div>
          <div className="font-mono text-xs text-[var(--text-muted)]">
            v_t: {result.pitchLineVelocityMs.toFixed(2)} m/s · K_γ: {result.loadShareFactor.toFixed(2)} ·{' '}
            {result.sumpTempC}°C
          </div>
        </div>
      </div>
    </div>
  );
}
