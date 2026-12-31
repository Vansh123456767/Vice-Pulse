import React, { useState } from 'react';
import { Check, Heart, Lock, ShieldOff, ShoppingBag, Sparkles, X } from 'lucide-react';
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

type ShopTab = 'weapons' | 'stats' | 'skills' | 'supplies';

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
  const [tab, setTab] = useState<ShopTab>('weapons');

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#080d18]/78 p-4">
      <div className="w-full max-w-[740px] rounded-2xl border border-white/15 bg-[#0b1220] p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3.5">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Vice Armory & Upgrades</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-white">City Shop</h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-1.5 text-right">
              <div className="text-[10px] text-slate-400">Cash</div>
              <div className="font-display text-lg font-bold leading-none tabular-nums text-emerald-400">
                ${saveData.cash.toLocaleString()}
              </div>
            </div>
            <button
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 hover:bg-white/15"
              aria-label="Close shop"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-4 flex items-center gap-1 rounded-lg bg-white/5 p-1 w-fit">
          {([
            ['weapons', 'Weapons (1-6)'],
            ['stats', 'Hero Upgrades'],
            ['skills', `Skills${saveData.skillPoints > 0 ? ` (${saveData.skillPoints})` : ''}`],
            ['supplies', 'Supplies'],
          ] as [ShopTab, string][]).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                tab === id ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Weapons */}
        {tab === 'weapons' && (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {WEAPONS.map((w) => {
              const owned = saveData.ownedWeapons.includes(w.id);
              const active = saveData.activeWeapon === w.id;
              return (
                <button
                  key={w.id}
                  onClick={() => onSelectWeapon(w.id)}
                  className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                    active ? 'border-cyan-400 bg-cyan-400/12' : 'border-white/10 bg-white/4 hover:border-white/25'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: w.color }}
                        />
                        <span className="font-display text-base font-bold text-white">{w.name}</span>
                      </div>
                      {!owned && <Lock className="h-4 w-4 text-amber-400" />}
                      {owned && active && <Check className="h-4 w-4 text-cyan-300" />}
                    </div>
                    <div className="mt-1 text-xs text-slate-400">
                      {w.role} · Key [{w.key}]
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs tabular-nums">
                    <span className="text-slate-300">DMG {w.damage}</span>
                    <span className={owned ? 'font-semibold text-cyan-300' : 'font-bold text-amber-300'}>
                      {owned ? (active ? 'Equipped' : 'Equip') : `Buy · $${w.price.toLocaleString()}`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Hero Upgrades */}
        {tab === 'stats' && (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {HERO_STAT_META.map(({ key, label, desc }) => {
              const lvl = saveData.heroStats[key];
              const maxed = lvl >= 4;
              const cost = HERO_STAT_COSTS[lvl] || 0;
              return (
                <div key={key} className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/4 p-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm font-bold text-white">{label}</span>
                      <span className="font-display text-xs tabular-nums text-cyan-300">Lv {lvl}/4</span>
                    </div>
                    <div className="mt-0.5 text-xs text-slate-400">{desc}</div>
                    <div className="mt-2.5 flex gap-1">
                      {[1, 2, 3, 4].map((p) => (
                        <div key={p} className={`h-1.5 flex-1 rounded-full ${p <= lvl ? 'bg-amber-400' : 'bg-white/15'}`} />
                      ))}
                    </div>
                  </div>
                  <button
                    disabled={maxed}
                    onClick={() => onUpgradeStat(key)}
                    className={`mt-3 w-full rounded-lg py-2 text-xs font-bold tabular-nums transition-colors ${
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
        {tab === 'skills' && (
          <div className="mt-4">
            <div className="mb-3 flex items-center justify-between rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-xs">
              <span className="flex items-center gap-2 font-semibold text-amber-200">
                <Sparkles className="h-4 w-4 text-amber-300" />
                Level {saveData.level} Hero
              </span>
              <span className="font-display font-bold tabular-nums text-white">
                {saveData.skillPoints} Skill {saveData.skillPoints === 1 ? 'Point' : 'Points'} Available
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {HERO_SKILL_META.map(({ key, label, desc }) => {
                const rank = saveData.heroSkills[key];
                const maxed = rank >= 5;
                return (
                  <div key={key} className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/4 p-4">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-display text-sm font-bold text-white">{label}</span>
                        <span className="font-display text-xs tabular-nums text-amber-300">Rank {rank}/5</span>
                      </div>
                      <div className="mt-0.5 text-xs text-slate-400">{desc}</div>
                      <div className="mt-2.5 flex gap-1">
                        {[1, 2, 3, 4, 5].map((p) => (
                          <div key={p} className={`h-1.5 flex-1 rounded-full ${p <= rank ? 'bg-cyan-400' : 'bg-white/15'}`} />
                        ))}
                      </div>
                    </div>
                    <button
                      disabled={maxed || saveData.skillPoints <= 0}
                      onClick={() => onUpgradeSkill(key)}
                      className={`mt-3 w-full rounded-lg py-2 text-xs font-bold transition-colors ${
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
          </div>
        )}

        {/* Quick Supplies */}
        {tab === 'supplies' && (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/4 p-4">
              <div>
                <div className="flex items-center gap-2 font-display text-base font-bold text-white">
                  <Heart className="h-4 w-4 text-rose-400" />
                  Medkit & Energy
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Instantly restores armor and blaster energy to 100%.
                </p>
              </div>
              <button
                onClick={onBuyMedkit}
                className="mt-4 w-full rounded-lg bg-emerald-400 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-300"
              >
                Buy · ${MEDKIT_COST}
              </button>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/4 p-4">
              <div>
                <div className="flex items-center gap-2 font-display text-base font-bold text-white">
                  Grenade Pack [Z]
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Refills frag grenades to {MAX_GRENADES} ({saveData.grenades} held).
                </p>
              </div>
              <button
                onClick={onBuyGrenades}
                className="mt-4 w-full rounded-lg bg-amber-400 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
              >
                Refill · ${GRENADE_PACK_COST}
              </button>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-white/4 p-4">
              <div>
                <div className="flex items-center gap-2 font-display text-base font-bold text-white">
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
                className={`mt-4 w-full rounded-lg py-2 text-xs font-bold transition-colors ${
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
  );
};
