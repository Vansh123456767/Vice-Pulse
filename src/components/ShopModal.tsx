import React, { useState } from 'react';
import { Check, Crosshair, Heart, Lock, ShieldOff, Sparkles, X } from 'lucide-react';
import {
  CLEAR_WANTED_COST,
  GRENADE_PACK_COST,
  HERO_STAT_COSTS,
  HeroSkills,
  HeroStats,
  MAX_GRENADES,
  MEDKIT_COST,
  SaveData,
  WEAPONS,
  WeaponCategory,
  WeaponId,
} from '../game/types';

interface ShopModalProps {
  saveData: SaveData;
  wantedStars: number;
  onClose: () => void;
  onSelectWeapon: (id: WeaponId) => void;
  onUpgradeStat: (stat: keyof HeroStats) => void;
  onUpgradeSkill: (skill: keyof HeroSkills) => void;
  onBuyMedkit: () => void;
  onBuyGrenades: () => void;
  onClearWanted: () => void;
}

type CategoryId =
  | 'all_weapons'
  | WeaponCategory
  | 'stats'
  | 'skills'
  | 'supplies';

interface CategoryItem {
  id: CategoryId;
  label: string;
  count?: number;
  badge?: string;
}

const HERO_SKILL_META: { key: keyof HeroSkills; label: string; desc: string }[] = [
  { key: 'damage', label: 'Power Strike', desc: '+14% weapon damage per rank' },
  { key: 'magnet', label: 'Loot Magnet', desc: 'Wider cash & medkit pull range' },
  { key: 'regen', label: 'Bio Regen', desc: 'Passive armor recovery per second' },
  { key: 'speed', label: 'Hyper Drive', desc: 'Faster sprint & combat reflex' },
];

const HERO_STAT_META: { key: keyof HeroStats; label: string; desc: string }[] = [
  { key: 'maxHealth', label: 'Armor Capacity', desc: '+35 max armor per level' },
  { key: 'energyRegen', label: 'Energy Recharge', desc: 'Faster blasts & gliding' },
  { key: 'sprintSpeed', label: 'Sprint Speed', desc: 'Faster street movement' },
  { key: 'jumpPower', label: 'Super Jump', desc: 'Higher rooftop leaps' },
];

export const ShopModal: React.FC<ShopModalProps> = ({
  saveData,
  wantedStars,
  onClose,
  onSelectWeapon,
  onUpgradeStat,
  onUpgradeSkill,
  onBuyMedkit,
  onBuyGrenades,
  onClearWanted,
}) => {
  const [category, setCategory] = useState<CategoryId>('all_weapons');

  const countByCat = (cat: WeaponCategory) => WEAPONS.filter((w) => w.category === cat).length;

  const categories: CategoryItem[] = [
    { id: 'all_weapons', label: '1 - Weapons', count: WEAPONS.length },
    { id: 'pistol', label: '2 - Pistols', count: countByCat('pistol') },
    { id: 'smg', label: '3 - SMGs', count: countByCat('smg') },
    { id: 'rifle', label: '4 - Rifles', count: countByCat('rifle') },
    { id: 'shotgun', label: '5 - Shotguns', count: countByCat('shotgun') },
    { id: 'sniper', label: '6 - Sniper', count: countByCat('sniper') },
    { id: 'energy', label: '7 - Energy', count: countByCat('energy') },
    { id: 'heavy', label: '8 - Heavy', count: countByCat('heavy') },
    { id: 'stats', label: '9 - Upgrades', count: HERO_STAT_META.length },
    {
      id: 'skills',
      label: '10 - Skills',
      badge: saveData.skillPoints > 0 ? `+${saveData.skillPoints}` : undefined,
      count: HERO_SKILL_META.length,
    },
    { id: 'supplies', label: '11 - Supplies', count: 3 },
  ];

  const isWeaponCategory =
    category === 'all_weapons' ||
    category === 'pistol' ||
    category === 'smg' ||
    category === 'rifle' ||
    category === 'shotgun' ||
    category === 'sniper' ||
    category === 'energy' ||
    category === 'heavy';

  const visibleWeapons =
    category === 'all_weapons' ? WEAPONS : WEAPONS.filter((w) => w.category === category);

  const activeCategoryMeta = categories.find((c) => c.id === category) || categories[0];

  return (
    // Transparent on the right half so your hero stands live in 3D on the right (and can be dragged to orbit!)
    <div className="pointer-events-none absolute inset-0 z-30 flex items-stretch bg-gradient-to-r from-[#070b14]/92 via-[#070b14]/58 to-transparent">
      {/* Left Weapons & Categories Panel */}
      <div className="pointer-events-auto flex h-full w-full max-w-[600px] flex-col p-4 md:p-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-3">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
              <Crosshair className="h-3.5 w-3.5" />
              <span>Loadout & Armory</span>
            </div>
            <h2 className="font-display text-2xl font-black tracking-tight text-white">Weapons</h2>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="rounded-xl border border-white/15 bg-[#0b1220]/85 px-3 py-1.5 text-right backdrop-blur-sm">
              <div className="text-[10px] text-slate-400">Cash</div>
              <div className="font-display text-base font-bold leading-none tabular-nums text-emerald-400">
                ${saveData.cash.toLocaleString()}
              </div>
            </div>
            <button
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-[#0b1220]/85 text-slate-200 hover:bg-white/15"
              aria-label="Close weapons menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* 2-Column Body: Categories on the far left, Items beside them */}
        <div className="mt-3.5 flex min-h-0 flex-1 gap-3">
          {/* Categories List */}
          <div className="flex w-[168px] shrink-0 flex-col gap-1 overflow-y-auto pr-1">
            {categories.map((cat) => {
              const selected = category === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-bold transition-colors ${
                    selected
                      ? 'border-amber-300 bg-amber-400 text-slate-950 shadow-sm'
                      : 'border-white/10 bg-[#0b1220]/75 text-slate-200 hover:border-white/25 hover:bg-white/10'
                  }`}
                >
                  <span className="truncate">{cat.label}</span>
                  {cat.badge ? (
                    <span
                      className={`ml-1 shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-black ${
                        selected ? 'bg-slate-950 text-amber-300' : 'bg-cyan-400 text-slate-950'
                      }`}
                    >
                      {cat.badge}
                    </span>
                  ) : (
                    <span
                      className={`ml-1 shrink-0 text-[10px] tabular-nums ${
                        selected ? 'text-slate-900/80' : 'text-slate-400'
                      }`}
                    >
                      {cat.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected Category Content */}
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#0b1220]/78 p-3 backdrop-blur-sm">
            <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-display text-sm font-bold text-white">{activeCategoryMeta.label}</span>
              <span className="text-[11px] text-slate-400">
                {isWeaponCategory ? `${visibleWeapons.length} weapons` : 'Select to upgrade'}
              </span>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto pr-1">
              {/* Weapon Cards */}
              {isWeaponCategory && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {visibleWeapons.map((w) => {
                    const owned = saveData.ownedWeapons.includes(w.id);
                    const active = saveData.activeWeapon === w.id;
                    return (
                      <button
                        key={w.id}
                        onClick={() => onSelectWeapon(w.id)}
                        className={`flex flex-col justify-between rounded-xl border p-3 text-left transition-colors ${
                          active
                            ? 'border-cyan-400 bg-cyan-400/15'
                            : 'border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2">
                              <span
                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                style={{ backgroundColor: w.color }}
                              />
                              <span className="truncate font-display text-sm font-bold text-white">
                                {w.name}
                              </span>
                            </div>
                            {!owned && <Lock className="h-3.5 w-3.5 shrink-0 text-amber-400" />}
                            {owned && active && <Check className="h-3.5 w-3.5 shrink-0 text-cyan-300" />}
                          </div>
                          <div className="mt-1 text-[11px] text-slate-400">{w.role}</div>
                        </div>
                        <div className="mt-2.5 flex items-center justify-between text-[11px] tabular-nums">
                          <span className="text-slate-300">
                            DMG {w.damage} · {w.key !== '—' ? `[${w.key}]` : w.category.toUpperCase()}
                          </span>
                          <span className={owned ? 'font-semibold text-cyan-300' : 'font-bold text-amber-300'}>
                            {owned ? (active ? 'Equipped' : 'Equip') : `$${w.price.toLocaleString()}`}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Hero Upgrades */}
              {category === 'stats' && (
                <div className="grid grid-cols-1 gap-2.5">
                  {HERO_STAT_META.map(({ key, label, desc }) => {
                    const lvl = saveData.heroStats[key];
                    const maxed = lvl >= 4;
                    const cost = HERO_STAT_COSTS[lvl] || 0;
                    return (
                      <div
                        key={key}
                        className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/5 p-3.5"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-display text-sm font-bold text-white">{label}</span>
                            <span className="font-display text-xs tabular-nums text-cyan-300">Lv {lvl}/4</span>
                          </div>
                          <div className="mt-0.5 text-xs text-slate-400">{desc}</div>
                          <div className="mt-2 flex gap-1">
                            {[1, 2, 3, 4].map((p) => (
                              <div
                                key={p}
                                className={`h-1.5 flex-1 rounded-full ${p <= lvl ? 'bg-amber-400' : 'bg-white/15'}`}
                              />
                            ))}
                          </div>
                        </div>
                        <button
                          disabled={maxed}
                          onClick={() => onUpgradeStat(key)}
                          className={`mt-2.5 w-full rounded-lg py-2 text-xs font-bold tabular-nums transition-colors ${
                            maxed
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-white/12 text-white hover:bg-amber-400 hover:text-slate-950'
                          }`}
                        >
                          {maxed ? 'Maxed' : `Upgrade · $${cost.toLocaleString()}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* RPG Skill Tree */}
              {category === 'skills' && (
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between rounded-xl border border-amber-400/30 bg-amber-400/12 px-3 py-2 text-xs">
                    <span className="flex items-center gap-1.5 font-semibold text-amber-200">
                      <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                      Level {saveData.level} Hero
                    </span>
                    <span className="font-display font-bold tabular-nums text-white">
                      {saveData.skillPoints} SP
                    </span>
                  </div>
                  {HERO_SKILL_META.map(({ key, label, desc }) => {
                    const rank = saveData.heroSkills[key];
                    const maxed = rank >= 5;
                    return (
                      <div
                        key={key}
                        className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/5 p-3.5"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-display text-sm font-bold text-white">{label}</span>
                            <span className="font-display text-xs tabular-nums text-amber-300">Rank {rank}/5</span>
                          </div>
                          <div className="mt-0.5 text-xs text-slate-400">{desc}</div>
                          <div className="mt-2 flex gap-1">
                            {[1, 2, 3, 4, 5].map((p) => (
                              <div
                                key={p}
                                className={`h-1.5 flex-1 rounded-full ${p <= rank ? 'bg-cyan-400' : 'bg-white/15'}`}
                              />
                            ))}
                          </div>
                        </div>
                        <button
                          disabled={maxed || saveData.skillPoints <= 0}
                          onClick={() => onUpgradeSkill(key)}
                          className={`mt-2.5 w-full rounded-lg py-2 text-xs font-bold transition-colors ${
                            maxed
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : saveData.skillPoints > 0
                              ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                              : 'bg-white/10 text-slate-500'
                          }`}
                        >
                          {maxed ? 'Mastered' : saveData.skillPoints > 0 ? 'Spend 1 Skill Point' : 'Earn XP to Level Up'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Quick Supplies */}
              {category === 'supplies' && (
                <div className="grid grid-cols-1 gap-2.5">
                  <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/5 p-3.5">
                    <div>
                      <div className="flex items-center gap-2 font-display text-sm font-bold text-white">
                        <Heart className="h-4 w-4 text-rose-400" />
                        Medkit & Energy
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        Instantly restores armor and blaster energy to 100%.
                      </p>
                    </div>
                    <button
                      onClick={onBuyMedkit}
                      className="mt-3 w-full rounded-lg bg-emerald-400 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-300"
                    >
                      Buy · ${MEDKIT_COST}
                    </button>
                  </div>

                  <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/5 p-3.5">
                    <div>
                      <div className="font-display text-sm font-bold text-white">Grenade Pack [Z]</div>
                      <p className="mt-1 text-xs text-slate-400">
                        Refills frag grenades to {MAX_GRENADES} ({saveData.grenades} held).
                      </p>
                    </div>
                    <button
                      onClick={onBuyGrenades}
                      className="mt-3 w-full rounded-lg bg-amber-400 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
                    >
                      Refill · ${GRENADE_PACK_COST}
                    </button>
                  </div>

                  <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/5 p-3.5">
                    <div>
                      <div className="flex items-center gap-2 font-display text-sm font-bold text-white">
                        <ShieldOff className="h-4 w-4 text-cyan-300" />
                        Clear Wanted Stars
                      </div>
                      <p className="mt-1 text-xs text-slate-400">
                        Calls off Vice PD pursuit ({wantedStars} active).
                      </p>
                    </div>
                    <button
                      disabled={wantedStars === 0}
                      onClick={onClearWanted}
                      className={`mt-3 w-full rounded-lg py-2 text-xs font-bold transition-colors ${
                        wantedStars === 0
                          ? 'bg-white/10 text-slate-500'
                          : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                      }`}
                    >
                      {wantedStars === 0 ? 'No Wanted Stars' : `Clear · $${CLEAR_WANTED_COST}`}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Subtle floating cue at bottom-right under the live 3D hero */}
      <div className="pointer-events-none hidden flex-1 items-end justify-center pb-5 md:flex">
        <div className="rounded-lg border border-white/15 bg-[#0b1220]/70 px-3 py-1.5 text-[11px] font-semibold text-slate-200 backdrop-blur-sm">
          Drag to rotate · ESC to return
        </div>
      </div>
    </div>
  );
};
