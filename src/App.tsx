import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Car,
  ChevronDown,
  ChevronUp,
  Map as MapIcon,
  Pause,
  Play,
  Radio,
  Shield,
  Star,
  Sun,
  Volume2,
  VolumeX,
  Wrench,
  Zap,
} from 'lucide-react';
import { CityMapModal } from './components/CityMapModal';
import { GarageModal } from './components/GarageModal';
import { MiniMap } from './components/MiniMap';
import { ShopModal } from './components/ShopModal';
import { ViceGameEngine } from './game/ViceGameEngine';
import { HudSnapshot, SEASON_OPTIONS, STATE_OPTIONS, WEAPONS } from './game/types';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ViceGameEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const engine = new ViceGameEngine(
      el,
      (snap) => setHud(snap),
      () => setContextLost(true)
    );
    engineRef.current = engine;

    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyH') setDockCollapsed((prev) => !prev);
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  if (contextLost) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#080d18] p-6 text-center text-white">
        <h1 className="font-display text-3xl font-bold">Graphics context interrupted</h1>
        <p className="mt-2 max-w-md text-sm text-slate-300">
          Your browser reset the 3D WebGL surface. Reload the page to jump back in.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-5 rounded-xl bg-cyan-400 px-6 py-2.5 text-sm font-bold text-slate-950"
        >
          Reload Game
        </button>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#080d18]">
      {/* Isolated Full-Viewport WebGL Mount */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* TITLE OVERLAY (live animated snowy Jammu & Kashmir valley behind) */}
      {hud?.phase === 'title' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between bg-gradient-to-t from-[#0b1522]/85 via-[#0b1522]/22 to-[#0b1522]/45 p-8 md:p-14">
          <div className="flex items-center justify-between">
            <span className="font-display text-lg font-bold tracking-wide text-white">Vice Pulse</span>
            <span className="text-xs font-medium text-slate-200">Open-World Action · Custom Garage</span>
          </div>

          <div className="max-w-2xl">
            <h1 className="font-display text-5xl font-bold leading-[1.04] tracking-tight text-white md:text-7xl" style={{ textWrap: 'balance' }}>
              {hud.selectedState === 'delhi' ? 'Delhi' : 'Jammu & Kashmir'}
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-200 md:text-base">
              {hud.selectedState === 'delhi'
                ? 'Explore India Gate, Red Fort, Qutub Minar, Lotus Temple, Humayun’s Tomb, and Jantar Mantar along the Yamuna with 4 live seasons.'
                : 'Explore snow-dusted streets framed by the Himalayas, falling winter snow, Chinar and Deodar avenues, and glacial Dal Lake water.'}
            </p>

            {/* State Selector: Jammu & Kashmir & Delhi */}
            <div className="pointer-events-auto mt-6">
              <div className="mb-2 text-xs font-semibold tracking-wide text-slate-200">
                Select State
              </div>
              <div className="grid max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-2">
                {STATE_OPTIONS.map((state) => {
                  const selected = hud.selectedState === state.id;
                  return (
                    <button
                      key={state.id}
                      type="button"
                      onClick={() => engineRef.current?.selectState(state.id)}
                      aria-pressed={selected}
                      className={`rounded-xl border px-4 py-3 text-left transition-colors ${
                        selected
                          ? 'border-sky-300/80 bg-[#0d1b2a]/92 text-white shadow-xl'
                          : 'border-white/20 bg-[#0b1522]/75 text-slate-200 hover:bg-[#0d1b2a]/90'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-display text-base font-bold text-white whitespace-nowrap">
                          {state.name}
                        </span>
                        <span className="text-xs font-medium text-sky-200 whitespace-nowrap">
                          {selected ? 'Selected' : 'Choose'}
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-slate-300">
                        {state.region} · {state.weather}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Live 4-Season selector for Delhi */}
              {hud.selectedState === 'delhi' && (
                <div className="mt-3">
                  <div className="mb-1.5 text-xs font-semibold tracking-wide text-amber-200">
                    Delhi Season
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SEASON_OPTIONS.map((s) => {
                      const active = hud.season === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => engineRef.current?.selectSeason(s.id)}
                          aria-pressed={active}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                            active
                              ? 'border-amber-300/85 bg-amber-400/25 text-white'
                              : 'border-white/20 bg-[#0b1522]/75 text-slate-200 hover:bg-[#0d1b2a]/90'
                          }`}
                        >
                          {s.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="pointer-events-auto mt-6 flex flex-wrap items-center gap-3">
              <button
                onClick={() => engineRef.current?.startGame()}
                className="flex items-center gap-2 rounded-xl bg-[#ff6b4a] px-7 py-3.5 text-sm font-bold text-slate-950 shadow-xl transition-colors hover:bg-[#ff8166]"
              >
                <Play className="h-4 w-4 fill-current" />
                Play Now
              </button>
              <button
                onClick={() => {
                  engineRef.current?.startGame();
                  engineRef.current?.openGarage();
                }}
                className="flex items-center gap-2 rounded-xl border border-white/25 bg-[#0b1220]/85 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
              >
                <Wrench className="h-4 w-4 text-cyan-300" />
                Custom Garage
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-300">
            <span>WASD Move / Drive</span>
            <span>Space Jump</span>
            <span>Click / X Punch</span>
            <span>E Enter / Exit Vehicle</span>
          </div>
        </div>
      )}

      {/* LIVE GAMEPLAY HUD */}
      {hud?.phase === 'playing' && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-3.5 md:p-4">
          {/* Clean Roblox Rivals–style tactical crosshair (shown ONLY when holding a weapon on foot and alive) */}
          {hud.weaponDrawn && !hud.inVehicle && !hud.isDead && (() => {
            const activeSpec = WEAPONS.find((w) => w.id === hud.activeWeapon) || WEAPONS[0];
            const isSniper = activeSpec.id === 'sniper';
            return (
              <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center">
                <div className="relative flex items-center justify-center">
                  {isSniper ? (
                    <>
                      <div
                        className="absolute h-44 w-44 rounded-full border border-white/80"
                        style={{ boxShadow: '0 0 0 1px rgba(0,0,0,0.6), inset 0 0 26px rgba(0,0,0,0.3)' }}
                      />
                      <div className="absolute h-44 w-px bg-white/55" />
                      <div className="absolute h-px w-44 bg-white/55" />
                      <div
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: activeSpec.color, boxShadow: '0 0 4px rgba(0,0,0,0.9)' }}
                      />
                    </>
                  ) : (
                    <>
                      {/* Center micro-dot */}
                      <div
                        className="h-1 w-1 rounded-full"
                        style={{ backgroundColor: activeSpec.color, boxShadow: '0 0 0 1px rgba(0,0,0,0.75)' }}
                      />
                      {/* 4 crisp white tactical crosshair ticks with open gap */}
                      <div
                        className="absolute -top-3.5 h-2.5 w-[2px] bg-white"
                        style={{ boxShadow: '0 0 0 1px rgba(0,0,0,0.72)' }}
                      />
                      <div
                        className="absolute -bottom-3.5 h-2.5 w-[2px] bg-white"
                        style={{ boxShadow: '0 0 0 1px rgba(0,0,0,0.72)' }}
                      />
                      <div
                        className="absolute -left-3.5 h-[2px] w-2.5 bg-white"
                        style={{ boxShadow: '0 0 0 1px rgba(0,0,0,0.72)' }}
                      />
                      <div
                        className="absolute -right-3.5 h-[2px] w-2.5 bg-white"
                        style={{ boxShadow: '0 0 0 1px rgba(0,0,0,0.72)' }}
                      />
                    </>
                  )}
                </div>
              </div>
            );
          })()}

          {/* 3-Second Death Overlay -> Wake Up in Jail */}
          {hud.isDead && (
            <div className="pointer-events-auto fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#2a0808]/68 backdrop-blur-[2px]">
              <div className="font-display text-5xl font-black tracking-widest text-rose-400 drop-shadow-lg md:text-7xl">
                YOU DIED
              </div>
              <div className="mt-3 text-base font-semibold text-white/90">
                Waking up in Jail in{' '}
                <span className="font-display tabular-nums text-amber-300">
                  {Math.max(1, Math.ceil(hud.deathTimer))}s
                </span>
              </div>
            </div>
          )}

          {/* Top Row: Left MiniMap & Contract | Right Cash, Threat & Utility */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <MiniMap
                playerX={hud.playerX}
                playerZ={hud.playerZ}
                playerYaw={hud.playerYaw}
                entities={hud.entities}
                districtName={hud.districtName}
                onOpenMap={() => engineRef.current?.openMap()}
              />

              {hud.mission && (
                <div className="hidden max-w-[230px] rounded-xl border border-white/15 bg-[#0b1220]/86 px-3.5 py-2.5 shadow-xl sm:block">
                  <div className="text-[11px] font-semibold text-[#ff8166]">{hud.mission.title}</div>
                  <div className="mt-0.5 text-xs text-slate-200">{hud.mission.objective}</div>
                  <div className="mt-2 flex items-center justify-between text-[11px] tabular-nums text-slate-300">
                    <span>
                      {hud.mission.progress} / {hud.mission.total}
                    </span>
                    <span className="font-semibold text-emerald-400">+${hud.mission.reward.toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Active Arena Wave / Street Race Banner */}
            {(hud.waveState.active || hud.raceState.active) && (
              <div className="flex flex-col items-center gap-1.5">
                {hud.waveState.active && (
                  <div className="rounded-xl border border-rose-400/45 bg-[#0b1220]/90 px-4 py-1.5 text-center shadow-xl">
                    <div className="font-display text-xs font-bold tracking-wide text-rose-300">
                      WAVE {hud.waveState.wave}
                    </div>
                    <div className="text-[11px] tabular-nums text-slate-200">
                      {hud.waveState.remaining} {hud.waveState.remaining === 1 ? 'hostile' : 'hostiles'} left
                    </div>
                  </div>
                )}
                {hud.raceState.active && (
                  <div className="rounded-xl border border-cyan-400/45 bg-[#0b1220]/90 px-4 py-1.5 text-center shadow-xl">
                    <div className="font-display text-xs font-bold tabular-nums text-cyan-300">
                      GATE {hud.raceState.checkpoint + 1} / {hud.raceState.total}
                    </div>
                    <div className="text-[11px] font-semibold tabular-nums text-amber-300">
                      {Math.max(0, hud.raceState.timeLeft).toFixed(1)}s left
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Top Right: Cash, Vitals, Threat & Compact Icon Controls */}
            <div className="flex flex-col items-end gap-2">
              <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-white/15 bg-[#0b1220]/88 px-3.5 py-2 shadow-xl">
                <div className="pr-2 text-right">
                  <div className="font-display text-lg font-bold leading-none tabular-nums text-emerald-400">
                    ${hud.cash.toLocaleString()}
                  </div>
                  <div className="mt-1 flex items-center justify-end gap-1 text-[10px] tabular-nums text-slate-300">
                    <span>{hud.crystalsCollected}/{hud.totalCrystals} Crystals</span>
                    {hud.combo > 1 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-bold text-amber-300">{hud.combo}x</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="h-7 w-px bg-white/15" />

                {hud.selectedState === 'delhi' && (
                  <button
                    onClick={() => engineRef.current?.cycleSeason()}
                    className="rounded-lg border border-amber-300/35 bg-amber-400/15 px-2.5 py-1 text-[11px] font-bold text-amber-200 transition-colors hover:bg-amber-400/25 whitespace-nowrap"
                    title="Cycle Delhi Season (L)"
                    aria-label="Cycle Delhi season"
                  >
                    {SEASON_OPTIONS.find((s) => s.id === hud.season)?.name ?? 'Spring'} [L]
                  </button>
                )}
                <button
                  onClick={() => engineRef.current?.cycleTimeOfDay()}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-200 transition-colors hover:bg-white/10"
                  title="Change Time of Day (V)"
                  aria-label="Change time of day"
                >
                  <Sun className="h-4 w-4 text-amber-300" />
                </button>
                <button
                  onClick={() => engineRef.current?.cycleCameraMode()}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-200 transition-colors hover:bg-white/10"
                  title="Switch Camera (C)"
                  aria-label="Switch camera"
                >
                  <Camera className="h-4 w-4 text-cyan-300" />
                </button>
                <button
                  onClick={() => engineRef.current?.toggleMute()}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-200 transition-colors hover:bg-white/10"
                  title="Toggle Sound"
                  aria-label="Toggle sound"
                >
                  {hud.muted ? <VolumeX className="h-4 w-4 text-slate-400" /> : <Volume2 className="h-4 w-4 text-white" />}
                </button>
                <button
                  onClick={() => engineRef.current?.setPaused(true)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-200 transition-colors hover:bg-white/10"
                  title="Pause (Esc)"
                  aria-label="Pause game"
                >
                  <Pause className="h-4 w-4" />
                </button>
              </div>

              {/* Health & Energy / Hull Bars */}
              <div className="w-52 rounded-xl border border-white/15 bg-[#0b1220]/86 px-3 py-2 shadow-lg">
                <div className="flex items-center justify-between text-[10px] font-semibold text-slate-300">
                  <span className="flex items-center gap-1">
                    <Shield className="h-3 w-3 text-emerald-400" />
                    {hud.inVehicle ? 'Hull' : 'Armor'}
                  </span>
                  <span className="font-display tabular-nums">
                    {hud.inVehicle ? `${hud.vehicleHull}/${hud.vehicleMaxHull}` : `${hud.health}/${hud.maxHealth}`}
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-emerald-400 transition-all duration-150"
                    style={{
                      width: `${Math.min(
                        100,
                        hud.inVehicle
                          ? (hud.vehicleHull / Math.max(1, hud.vehicleMaxHull)) * 100
                          : (hud.health / Math.max(1, hud.maxHealth)) * 100
                      )}%`,
                    }}
                  />
                </div>

                <div className="mt-2 flex items-center justify-between text-[10px] font-semibold text-slate-300">
                  <span className="flex items-center gap-1">
                    <Zap className="h-3 w-3 text-cyan-300" />
                    {hud.inVehicle ? 'Nitro' : 'Energy'}
                  </span>
                  <span className="font-display tabular-nums">{hud.inVehicle ? hud.nitro : hud.energy}%</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-cyan-400 transition-all duration-150"
                    style={{ width: `${hud.inVehicle ? hud.nitro : hud.energy}%` }}
                  />
                </div>

                {/* Level & XP Bar */}
                <div className="mt-2 border-t border-white/10 pt-1.5">
                  <div className="flex items-center justify-between text-[10px] font-semibold">
                    <span className="text-amber-300">Lv {hud.level}</span>
                    <span className="tabular-nums text-slate-300">
                      {hud.skillPoints > 0
                        ? `${hud.skillPoints} SP ready`
                        : `${hud.xp}/${hud.xpToNext} XP`}
                    </span>
                  </div>
                  <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full bg-amber-300 transition-all duration-150"
                      style={{
                        width: `${Math.min(100, (hud.xp / Math.max(1, hud.xpToNext)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Classic 5-Star Vice Town Wanted Meter + Cooldown */}
                <div className="mt-2 border-t border-white/10 pt-1.5 text-[10px] font-semibold">
                  <div className="flex items-center justify-between">
                    <span className={hud.wantedStars > 0 ? 'text-amber-300' : 'text-slate-400'}>
                      {hud.wantedStars >= 3 ? 'Chopper Pursuit' : hud.wantedStars > 0 ? 'Wanted' : 'Clear'}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((lv) => (
                        <Star
                          key={lv}
                          className={`h-3 w-3 ${
                            lv <= hud.wantedStars
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-white/20'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  {hud.wantedStars > 0 && (
                    <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full bg-amber-400 transition-all duration-150"
                        style={{ width: `${Math.round(hud.wantedEscapeProgress * 100)}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Center Toast Feedback */}
          {hud.toast && (
            <div className="mx-auto mt-auto mb-3 rounded-lg border border-white/15 bg-[#0b1220]/90 px-4 py-1.5 text-xs font-semibold shadow-xl">
              <span
                className={
                  hud.toast.tone === 'emerald'
                    ? 'text-emerald-300'
                    : hud.toast.tone === 'amber'
                    ? 'text-amber-300'
                    : hud.toast.tone === 'coral'
                    ? 'text-rose-300'
                    : 'text-cyan-300'
                }
              >
                {hud.toast.text}
              </span>
            </div>
          )}

          {/* Contextual Prompt (near vehicle, ATM, hospital, arena, race, shop kiosk, or garage) */}
          {!hud.inVehicle &&
            (hud.nearVehicleName ||
              hud.nearGarage ||
              hud.nearShop ||
              hud.nearAtm ||
              hud.nearHospital ||
              hud.nearArena ||
              hud.nearRace) && (
              <div className="mx-auto mb-2 flex flex-wrap items-center justify-center gap-3 rounded-lg border border-cyan-400/40 bg-[#0b1220]/90 px-4 py-1.5 text-xs font-semibold text-white shadow-lg">
                {hud.nearAtm && (
                  <span>
                    Press <span className="font-display text-emerald-300">E</span> for ATM Cash (+$350)
                  </span>
                )}
                {hud.nearArena && !hud.waveState.active && (
                  <span>
                    Press <span className="font-display text-rose-300">E</span> to start Survival Wave
                  </span>
                )}
                {hud.nearRace && !hud.raceState.active && (
                  <span>
                    Press <span className="font-display text-cyan-300">E</span> to start Street Race
                  </span>
                )}
                {hud.nearVehicleName && !hud.nearAtm && !hud.nearArena && !hud.nearRace && (
                  <span>
                    Press <span className="font-display text-cyan-300">E</span> to enter {hud.nearVehicleName}
                  </span>
                )}
                {hud.nearHospital && (
                  <span className="text-emerald-300">
                    {hud.selectedState === 'delhi' ? 'AIIMS Delhi Healing Zone' : 'Srinagar General Healing Zone'}
                  </span>
                )}
                {hud.nearShop && (
                  <span>
                    Press <span className="font-display text-amber-300">B</span> to open Armory Kiosk
                  </span>
                )}
                {hud.nearGarage && (
                  <span>
                    Press <span className="font-display text-amber-300">G</span> to customize vehicle
                  </span>
                )}
              </div>
            )}

          {/* Bottom Unified Collapsible Control Dock (zero side-panel clutter!) */}
          <div className="flex flex-col items-center">
            <button
              onClick={() => setDockCollapsed((c) => !c)}
              className="pointer-events-auto mb-1 flex items-center gap-1 rounded-t-lg border border-b-0 border-white/15 bg-[#0b1220]/88 px-3 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:text-white"
            >
              {dockCollapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              {dockCollapsed ? 'Show Controls' : 'Hide Controls'}
            </button>

            {!dockCollapsed && (
              <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/15 bg-[#0b1220]/90 px-3.5 py-2.5 shadow-2xl">
                {hud.inVehicle ? (
                  <>
                    <div className="flex items-baseline gap-1.5 pr-2">
                      <span className="font-display text-2xl font-bold leading-none tabular-nums text-white">
                        {hud.speedKmh}
                      </span>
                      <span className="text-[11px] font-medium text-cyan-300">km/h</span>
                      <span className="ml-1 text-xs text-slate-400">{hud.vehicleName}</span>
                    </div>
                    <div className="h-6 w-px bg-white/15" />
                    <button
                      onClick={() => engineRef.current?.triggerVehicleToggle()}
                      className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15"
                    >
                      <Car className="h-3.5 w-3.5 text-cyan-300" />
                      Exit [E]
                    </button>
                    <button
                      onClick={() => engineRef.current?.cycleRadio()}
                      className={`flex items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        hud.radioStation !== 'off'
                          ? 'border-cyan-400/50 bg-cyan-400/15 text-cyan-200 hover:bg-cyan-400/25'
                          : 'border-white/15 bg-white/8 text-slate-300 hover:bg-white/15'
                      }`}
                    >
                      <Radio className="h-3.5 w-3.5" />
                      Radio [N]: {hud.radioStation === 'off' ? 'Off' : hud.radioStation.charAt(0).toUpperCase() + hud.radioStation.slice(1)}
                    </button>
                    <button
                      onClick={() => engineRef.current?.triggerHorn()}
                      className="whitespace-nowrap rounded-lg border border-white/15 bg-white/8 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/15"
                    >
                      Horn [J]
                    </button>
                    <button
                      onClick={() => engineRef.current?.openMap()}
                      className="flex items-center gap-1 whitespace-nowrap rounded-lg border border-white/15 bg-white/8 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/15"
                    >
                      <MapIcon className="h-3.5 w-3.5 text-cyan-300" />
                      Map [M]
                    </button>
                    {!hud.isDrivingTank && !hud.isFlyingHeli && (
                      <>
                        <button
                          onClick={() => engineRef.current?.openGarage()}
                          className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#ff6b4a] px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-[#ff8166]"
                        >
                          <Wrench className="h-3.5 w-3.5" />
                          Customize [G]
                        </button>
                        <button
                          onClick={() => engineRef.current?.summonPersonalVehicle()}
                          className="whitespace-nowrap rounded-lg border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/15"
                        >
                          Repair [R]
                        </button>
                      </>
                    )}
                    <span className="hidden pl-1 text-[11px] text-slate-400 lg:inline">
                      {hud.isFlyingHeli
                        ? 'Space Up · Q Down · Click/F Rockets'
                        : hud.isDrivingTank
                        ? 'Click/F Cannon · Smash Everything'
                        : 'F Blaster · Shift Nitro · Space Drift'}
                    </span>
                  </>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      onClick={() => engineRef.current?.toggleRunMode()}
                      aria-pressed={hud.isRunning}
                      className={`flex items-center gap-2 whitespace-nowrap rounded-xl border px-4 py-2 text-sm font-bold shadow-lg transition-colors ${
                        hud.isRunning
                          ? 'border-emerald-300/80 bg-emerald-400/35 text-emerald-50'
                          : 'border-emerald-400/50 bg-emerald-400/15 text-white hover:bg-emerald-400/30'
                      }`}
                    >
                      Run [Shift]
                    </button>
                    <button
                      onClick={() => engineRef.current?.triggerSuperPunch()}
                      className="flex items-center gap-2 whitespace-nowrap rounded-xl border border-amber-400/50 bg-amber-400/20 px-4 py-2 text-sm font-bold text-white shadow-lg transition-colors hover:bg-amber-400/35"
                    >
                      Punch [X]
                    </button>
                    <button
                      onClick={() => engineRef.current?.triggerKick()}
                      className="flex items-center gap-2 whitespace-nowrap rounded-xl border border-sky-400/50 bg-sky-400/20 px-4 py-2 text-sm font-bold text-white shadow-lg transition-colors hover:bg-sky-400/35"
                    >
                      Kick [K]
                    </button>
                    <div className="mx-0.5 h-6 w-px bg-white/15" />
                    <button
                      onClick={() => engineRef.current?.toggleWeaponDrawn()}
                      aria-pressed={hud.weaponDrawn}
                      className={`flex items-center gap-2 whitespace-nowrap rounded-xl border px-4 py-2 text-sm font-bold shadow-lg transition-colors ${
                        hud.weaponDrawn
                          ? 'border-cyan-300/80 bg-cyan-400/30 text-white'
                          : 'border-white/20 bg-white/10 text-slate-100 hover:bg-white/20'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: (WEAPONS.find((w) => w.id === hud.activeWeapon) || WEAPONS[0]).color }}
                      />
                      {hud.weaponDrawn
                        ? `${(WEAPONS.find((w) => w.id === hud.activeWeapon) || WEAPONS[0]).name} [T]`
                        : 'Weapon [T]'}
                    </button>
                    <button
                      onClick={() => engineRef.current?.openShop()}
                      className="whitespace-nowrap rounded-xl border border-amber-300/45 bg-amber-400/15 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-amber-400/25"
                      title="Weapons Tab (B)"
                    >
                      Weapons [B]
                    </button>
                    {hud.weaponDrawn && (
                      <button
                        onClick={() => engineRef.current?.cycleWeapon(1)}
                        className="whitespace-nowrap rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold text-slate-100 hover:bg-white/20"
                        title="Next Weapon (Q)"
                      >
                        Switch [Q]
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* FULL INTERACTIVE VICE BAY MAP */}
      {hud?.phase === 'map' && (
        <CityMapModal
          playerX={hud.playerX}
          playerZ={hud.playerZ}
          playerYaw={hud.playerYaw}
          districtName={hud.districtName}
          entities={hud.entities}
          onClose={() => engineRef.current?.closeMap()}
          onFastTravel={(x, z, yaw) => engineRef.current?.fastTravelTo(x, z, yaw)}
        />
      )}

      {/* VICE TOWN SHOP MODAL */}
      {hud?.phase === 'shop' && (
        <ShopModal
          saveData={hud.saveData}
          wantedStars={hud.wantedStars}
          onClose={() => engineRef.current?.closeShop()}
          onSelectWeapon={(id) => engineRef.current?.buyOrSelectWeapon(id)}
          onUpgradeStat={(stat) => engineRef.current?.upgradeHeroStat(stat)}
          onUpgradeSkill={(skill) => engineRef.current?.upgradeSkill(skill)}
          onBuyMedkit={() => engineRef.current?.buyMedkit()}
          onBuyGrenades={() => engineRef.current?.buyGrenades()}
          onClearWanted={() => engineRef.current?.clearWantedStars()}
        />
      )}

      {/* LIVE 3D VEHICLE CUSTOMIZER GARAGE & HERO WARDROBE */}
      {hud?.phase === 'garage' && (
        <GarageModal
          saveData={hud.saveData}
          initialTab={hud.garageFocus === 'hero' ? 'outfit' : 'fleet'}
          onClose={(deliver) => engineRef.current?.closeGarage(deliver)}
          onSelectVehicle={(id) => engineRef.current?.selectOrBuyVehicle(id)}
          onUpdateConfig={(patch) => engineRef.current?.updateVehicleConfig(patch)}
          onUpgradeStat={(stat) => engineRef.current?.upgradeVehicleStat(stat)}
          onSelectOutfit={(id) => engineRef.current?.selectHeroOutfit(id)}
          onUpdateOutfit={(patch) => engineRef.current?.updateHeroOutfit(patch)}
          onFocusChange={(focus) => engineRef.current?.setGarageFocus(focus)}
        />
      )}

      {/* PAUSE / CONTROLS OVERLAY */}
      {hud?.phase === 'paused' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#080d18]/75 p-4">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0b1220] p-6 shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-white">Paused</h2>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-white/5 p-2.5">
                <div className="font-display text-lg font-bold tabular-nums text-amber-300">
                  Lv {hud.level}
                </div>
                <div className="text-[11px] text-slate-400">Hero Level</div>
              </div>
              <div className="rounded-xl bg-white/5 p-2.5">
                <div className="font-display text-lg font-bold tabular-nums text-rose-300">
                  {hud.defeatedEnemies}
                </div>
                <div className="text-[11px] text-slate-400">Eliminations</div>
              </div>
              <div className="rounded-xl bg-white/5 p-2.5">
                <div className="font-display text-lg font-bold tabular-nums text-emerald-400">
                  {hud.saveData.lootFound}/8
                </div>
                <div className="text-[11px] text-slate-400">Loot Crates</div>
              </div>
              <div className="rounded-xl bg-white/5 p-2.5">
                <div className="font-display text-lg font-bold tabular-nums text-cyan-300">
                  {hud.saveData.racesWon}
                </div>
                <div className="text-[11px] text-slate-400">Races Won</div>
              </div>
              <div className="rounded-xl bg-white/5 p-2.5">
                <div className="font-display text-lg font-bold tabular-nums text-white">
                  {hud.saveData.wavesCleared}
                </div>
                <div className="text-[11px] text-slate-400">Waves Cleared</div>
              </div>
              <div className="rounded-xl bg-white/5 p-2.5">
                <div className="font-display text-lg font-bold tabular-nums text-amber-200">
                  {hud.missionsCompleted}
                </div>
                <div className="text-[11px] text-slate-400">Contracts</div>
              </div>
            </div>

            <div className="mt-4 space-y-1.5 border-t border-white/10 pt-3.5 text-xs text-slate-300">
              <div className="flex justify-between"><span>Move / Drive</span><span className="font-display text-white">WASD</span></div>
              <div className="flex justify-between"><span>Rotate Camera</span><span className="font-display text-white">Arrow Keys</span></div>
              <div className="flex justify-between"><span>Run / Nitro Boost</span><span className="font-display text-white">Shift</span></div>
              <div className="flex justify-between"><span>Jump</span><span className="font-display text-white">Space</span></div>
              <div className="flex justify-between"><span>Punch / Kick</span><span className="font-display text-white">X / K</span></div>
              <div className="flex justify-between"><span>Draw / Fire / Switch Weapon</span><span className="font-display text-white">T · Click/F · Q</span></div>
              <div className="flex justify-between"><span>15-Weapon Armory</span><span className="font-display text-white">B</span></div>
              <div className="flex justify-between"><span>Enter / Exit Vehicle</span><span className="font-display text-white">E</span></div>
              <div className="flex justify-between"><span>Full Map & Fast Travel</span><span className="font-display text-white">M</span></div>
              <div className="flex justify-between"><span>Camera / Time / Season / HUD</span><span className="font-display text-white">C / V / L / H</span></div>
            </div>

            <div className="mt-6 flex gap-2">
              <button
                onClick={() => engineRef.current?.setPaused(false)}
                className="flex-1 rounded-xl bg-cyan-400 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-cyan-300"
              >
                Resume
              </button>
              <button
                onClick={() => engineRef.current?.openGarage()}
                className="rounded-xl border border-white/15 bg-white/8 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
              >
                Garage
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
