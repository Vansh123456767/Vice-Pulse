import React, { useState } from 'react';
import { Check, Lock, RotateCcw, Wrench, X } from 'lucide-react';
import {
  HERO_OUTFITS,
  HeroOutfitConfig,
  LiveryStyle,
  OUTFIT_COLOR_SWATCHES,
  OutfitId,
  PAINT_SWATCHES,
  PaintFinish,
  RIM_OPTIONS,
  SaveData,
  SpoilerStyle,
  UNDERGLOW_OPTIONS,
  UPGRADE_COSTS,
  VEHICLE_SPECS,
  VehicleConfig,
  VehicleId,
  VehicleUpgrades,
} from '../game/types';

interface GarageModalProps {
  saveData: SaveData;
  initialTab?: 'fleet' | 'outfit';
  onClose: (deliverHere: boolean) => void;
  onSelectVehicle: (id: VehicleId) => void;
  onUpdateConfig: (patch: Partial<VehicleConfig>) => void;
  onUpgradeStat: (stat: keyof VehicleUpgrades) => void;
  onSelectOutfit: (id: OutfitId) => void;
  onUpdateOutfit: (patch: Partial<HeroOutfitConfig>) => void;
  onFocusChange: (focus: 'vehicle' | 'hero') => void;
}

type GarageTab = 'fleet' | 'paint' | 'body' | 'tune' | 'outfit';

const FINISH_OPTIONS: { id: PaintFinish; label: string }[] = [
  { id: 'metallic', label: 'Metallic' },
  { id: 'matte', label: 'Matte' },
  { id: 'chrome', label: 'Chrome' },
];

const SPOILER_OPTIONS: { id: SpoilerStyle; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'lip', label: 'Street Lip' },
  { id: 'gt', label: 'GT Wing' },
];

const LIVERY_OPTIONS: { id: LiveryStyle; label: string }[] = [
  { id: 'none', label: 'Clean' },
  { id: 'center', label: 'Twin Stripe' },
  { id: 'side', label: 'Side Accent' },
];

const STAT_META: { key: keyof VehicleUpgrades; label: string }[] = [
  { key: 'engine', label: 'Engine Speed' },
  { key: 'turbo', label: 'Nitro Turbo' },
  { key: 'armor', label: 'Hull Armor' },
  { key: 'handling', label: 'Corner Grip' },
];

export const GarageModal: React.FC<GarageModalProps> = ({
  saveData,
  initialTab = 'fleet',
  onClose,
  onSelectVehicle,
  onUpdateConfig,
  onUpgradeStat,
  onSelectOutfit,
  onUpdateOutfit,
  onFocusChange,
}) => {
  const [tab, setTab] = useState<GarageTab>(initialTab);
  const activeId = saveData.activeVehicle;
  const activeSpec = VEHICLE_SPECS.find((v) => v.id === activeId) || VEHICLE_SPECS[0];
  const cfg = saveData.vehicleConfigs[activeId];
  const outfit = saveData.heroOutfit;
  const activeOutfitPreset = HERO_OUTFITS.find((o) => o.id === outfit.id) || HERO_OUTFITS[0];

  const handleTab = (next: GarageTab) => {
    setTab(next);
    onFocusChange(next === 'outfit' ? 'hero' : 'vehicle');
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-4 md:p-5">
      {/* Top Bar */}
      <div className="flex items-start justify-between gap-4">
        <div className="pointer-events-auto rounded-xl border border-white/15 bg-[#0b1220]/90 px-4 py-2.5 shadow-xl">
          <div className="flex items-center gap-2.5 text-xs text-cyan-300">
            <Wrench className="h-3.5 w-3.5" />
            <span>{tab === 'outfit' ? 'Hero Wardrobe' : 'Custom Garage'}</span>
            <span aria-hidden="true" className="text-white/30">·</span>
            <span className="text-slate-300">Drag screen to orbit</span>
          </div>
          <h2 className="font-display text-xl font-bold text-white">
            {tab === 'outfit' ? activeOutfitPreset.name : activeSpec.name}
          </h2>
        </div>

        <div className="pointer-events-auto flex items-center gap-3">
          <div className="rounded-xl border border-white/15 bg-[#0b1220]/90 px-4 py-2 text-right shadow-xl">
            <div className="text-[11px] text-slate-400">Cash</div>
            <div className="font-display text-lg font-bold tabular-nums text-emerald-400">
              ${saveData.cash.toLocaleString()}
            </div>
          </div>
          <button
            onClick={() => onClose(false)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#0b1220]/90 text-slate-200 transition-colors hover:bg-white/10"
            aria-label="Close garage"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Bottom Sleek Dock (keeps center 3D car showcase completely open!) */}
      <div className="pointer-events-auto mx-auto w-full max-w-[920px] rounded-2xl border border-white/15 bg-[#0b1220]/92 p-3.5 shadow-2xl">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
          <div className="flex items-center gap-1 rounded-lg bg-white/5 p-1">
            {([
              ['fleet', 'Vehicles'],
              ['paint', 'Paint & Glow'],
              ['body', 'Aero & Rims'],
              ['tune', 'Upgrades'],
              ['outfit', 'Hero Outfit'],
            ] as [GarageTab, string][]).map(([id, label]) => (
              <button
                key={id}
                onClick={() => handleTab(id)}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  tab === id ? 'bg-cyan-400 text-slate-950' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                onUpdateConfig({
                  bodyColor: '#f2d352',
                  finish: 'matte',
                  underglow: 'none',
                  rimStyle: 'obsidian',
                  spoiler: 'gt',
                  livery: 'none',
                })
              }
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Look
            </button>
            <button
              onClick={() => onClose(true)}
              className="whitespace-nowrap rounded-lg bg-[#ff6b4a] px-4 py-1.5 text-xs font-bold text-slate-950 transition-colors hover:bg-[#ff8166]"
            >
              Deliver & Drive
            </button>
          </div>
        </div>

        {/* Fleet Tab */}
        {tab === 'fleet' && (
          <div className="garage-scroll flex gap-2.5 overflow-x-auto pb-1">
            {VEHICLE_SPECS.map((spec) => {
              const owned = saveData.ownedVehicles.includes(spec.id);
              const selected = activeId === spec.id;
              return (
                <button
                  key={spec.id}
                  onClick={() => onSelectVehicle(spec.id)}
                  className={`flex min-w-[162px] flex-1 flex-col justify-between rounded-xl border p-3 text-left transition-colors ${
                    selected
                      ? 'border-cyan-400 bg-cyan-400/12'
                      : 'border-white/10 bg-white/4 hover:border-white/25'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-white whitespace-nowrap">{spec.name}</span>
                      {!owned && <Lock className="h-3.5 w-3.5 shrink-0 text-amber-400" />}
                      {owned && selected && <Check className="h-4 w-4 shrink-0 text-cyan-300" />}
                    </div>
                    <div className="text-[11px] text-slate-400">{spec.category}</div>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-xs tabular-nums">
                    <span className="text-slate-300">{Math.round(spec.baseSpeed * 3.6)} km/h</span>
                    <span className={owned ? 'text-cyan-300 font-semibold' : 'text-amber-300 font-semibold'}>
                      {owned ? (selected ? 'Active' : 'Select') : `$${spec.price.toLocaleString()}`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Paint & Underglow Tab */}
        {tab === 'paint' && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <div className="mb-2 text-[11px] font-semibold text-slate-400">Body Paint</div>
              <div className="flex flex-wrap gap-2">
                {PAINT_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    onClick={() => onUpdateConfig({ bodyColor: sw.hex })}
                    title={sw.name}
                    className={`h-8 w-8 rounded-lg border-2 transition-transform hover:scale-105 ${
                      cfg.bodyColor === sw.hex ? 'border-white' : 'border-white/20'
                    }`}
                    style={{ backgroundColor: sw.hex }}
                    aria-label={sw.name}
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-semibold text-slate-400">Clearcoat Finish</div>
              <div className="flex gap-1.5">
                {FINISH_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => onUpdateConfig({ finish: opt.id })}
                    className={`flex-1 whitespace-nowrap rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                      cfg.finish === opt.id
                        ? 'border-cyan-400 bg-cyan-400/15 text-white'
                        : 'border-white/10 bg-white/4 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-semibold text-slate-400">Neon Underglow</div>
              <div className="flex flex-wrap gap-1.5">
                {UNDERGLOW_OPTIONS.map((opt) => (
                  <button
                    key={opt.hex}
                    onClick={() => onUpdateConfig({ underglow: opt.hex })}
                    title={opt.name}
                    className={`flex h-8 min-w-[32px] items-center justify-center rounded-lg border-2 px-1.5 text-[10px] font-bold transition-transform hover:scale-105 ${
                      cfg.underglow === opt.hex ? 'border-white' : 'border-white/20'
                    }`}
                    style={{
                      backgroundColor: opt.hex === 'none' ? '#1e293b' : opt.hex,
                      color: opt.hex === 'none' ? '#cbd5e1' : '#0b1220',
                    }}
                  >
                    {opt.hex === 'none' ? 'Off' : ''}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Aero & Rims Tab */}
        {tab === 'body' && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <div className="mb-2 text-[11px] font-semibold text-slate-400">Wheel Rims</div>
              <div className="flex flex-wrap gap-1.5">
                {RIM_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => onUpdateConfig({ rimStyle: opt.id })}
                    className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      cfg.rimStyle === opt.id
                        ? 'border-cyan-400 bg-cyan-400/15 text-white'
                        : 'border-white/10 bg-white/4 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <span className="h-3 w-3 rounded-full border border-white/30" style={{ backgroundColor: opt.hex }} />
                    {opt.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-semibold text-slate-400">Aero Spoiler</div>
              <div className="flex gap-1.5">
                {SPOILER_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => onUpdateConfig({ spoiler: opt.id })}
                    className={`flex-1 whitespace-nowrap rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                      cfg.spoiler === opt.id
                        ? 'border-cyan-400 bg-cyan-400/15 text-white'
                        : 'border-white/10 bg-white/4 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 text-[11px] font-semibold text-slate-400">Racing Livery</div>
              <div className="flex gap-1.5">
                {LIVERY_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => onUpdateConfig({ livery: opt.id })}
                    className={`flex-1 whitespace-nowrap rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                      cfg.livery === opt.id
                        ? 'border-cyan-400 bg-cyan-400/15 text-white'
                        : 'border-white/10 bg-white/4 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Upgrades Tab */}
        {tab === 'tune' && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-4">
            {STAT_META.map(({ key, label }) => {
              const lvl = cfg.upgrades[key];
              const maxed = lvl >= 4;
              const cost = UPGRADE_COSTS[lvl] || 0;
              return (
                <div key={key} className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/4 p-3">
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">{label}</span>
                      <span className="font-display tabular-nums text-cyan-300">Lv {lvl}/4</span>
                    </div>
                    <div className="mt-2 flex gap-1">
                      {[1, 2, 3, 4].map((pip) => (
                        <div
                          key={pip}
                          className={`h-1.5 flex-1 rounded-full ${pip <= lvl ? 'bg-cyan-400' : 'bg-white/15'}`}
                        />
                      ))}
                    </div>
                  </div>
                  <button
                    disabled={maxed}
                    onClick={() => onUpgradeStat(key)}
                    className={`mt-3 w-full rounded-lg py-1.5 text-xs font-bold tabular-nums transition-colors ${
                      maxed
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-white/12 text-white hover:bg-cyan-400 hover:text-slate-950'
                    }`}
                  >
                    {maxed ? 'Maxed' : `Upgrade · $${cost.toLocaleString()}`}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Hero Outfit Tab */}
        {tab === 'outfit' && (
          <div className="space-y-3">
            <div className="garage-scroll flex gap-2.5 overflow-x-auto pb-1">
              {HERO_OUTFITS.map((preset) => {
                const selected = outfit.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => onSelectOutfit(preset.id)}
                    className={`flex min-w-[168px] flex-1 flex-col justify-between rounded-xl border p-3 text-left transition-colors ${
                      selected
                        ? 'border-cyan-400 bg-cyan-400/12'
                        : 'border-white/10 bg-white/4 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-white whitespace-nowrap">{preset.name}</span>
                      {selected && <Check className="h-4 w-4 shrink-0 text-cyan-300" />}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">{preset.style}</div>
                    <div className="mt-2.5 flex items-center gap-1.5">
                      <span className="h-3.5 w-3.5 rounded-sm border border-white/20" style={{ backgroundColor: preset.primaryColor }} />
                      <span className="h-3.5 w-3.5 rounded-sm border border-white/20" style={{ backgroundColor: preset.secondaryColor }} />
                      <span className="h-3.5 w-3.5 rounded-sm border border-white/20" style={{ backgroundColor: preset.accentColor }} />
                      <span className="h-3.5 w-3.5 rounded-full border border-white/25" style={{ backgroundColor: preset.visorColor }} />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-white/10 pt-2.5 sm:grid-cols-4">
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-slate-400">Shirt / Top</div>
                <div className="flex flex-wrap gap-1.5">
                  {OUTFIT_COLOR_SWATCHES.slice(0, 6).map((hex) => (
                    <button
                      key={hex}
                      onClick={() => onUpdateOutfit({ primaryColor: hex })}
                      className={`h-6 w-6 rounded-md border-2 ${outfit.primaryColor === hex ? 'border-white' : 'border-white/20'}`}
                      style={{ backgroundColor: hex }}
                      aria-label={`Set shirt color ${hex}`}
                    />
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-slate-400">Cargo Pants</div>
                <div className="flex flex-wrap gap-1.5">
                  {OUTFIT_COLOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      onClick={() => onUpdateOutfit({ secondaryColor: hex })}
                      className={`h-6 w-6 rounded-md border-2 ${outfit.secondaryColor === hex ? 'border-white' : 'border-white/20'}`}
                      style={{ backgroundColor: hex }}
                      aria-label={`Set cargo pants color ${hex}`}
                    />
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-1.5 text-[11px] font-semibold text-slate-400">Buckles & Trim</div>
                <div className="flex flex-wrap gap-1.5">
                  {['#b38e3f', '#f59e0b', '#94a3b8', '#c28840', '#38bdf8', '#34d399'].map((hex) => (
                    <button
                      key={hex}
                      onClick={() => onUpdateOutfit({ visorColor: hex, accentColor: hex })}
                      className={`h-6 w-6 rounded-full border-2 ${outfit.visorColor === hex ? 'border-white' : 'border-white/20'}`}
                      style={{ backgroundColor: hex }}
                      aria-label={`Set buckle trim ${hex}`}
                    />
                  ))}
                </div>
              </div>
              <div className="flex flex-col justify-between">
                <div className="mb-1.5 text-[11px] font-semibold text-slate-400">Bedroll Pack</div>
                <button
                  onClick={() => onUpdateOutfit({ capeVisible: !outfit.capeVisible })}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    outfit.capeVisible
                      ? 'border-cyan-400 bg-cyan-400/15 text-white'
                      : 'border-white/15 bg-white/5 text-slate-300'
                  }`}
                >
                  {outfit.capeVisible ? 'Pack On' : 'Pack Off'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
