export type GamePhase = 'title' | 'playing' | 'garage' | 'shop' | 'map' | 'paused';

export type StateId = 'jammu-kashmir' | 'delhi';

export type DelhiSeason = 'spring' | 'summer' | 'monsoon' | 'winter';

export interface SeasonOption {
  id: DelhiSeason;
  name: string;
  weather: string;
}

export const SEASON_OPTIONS: SeasonOption[] = [
  { id: 'spring', name: 'Spring', weather: 'Blossom Breeze · Clear Sun' },
  { id: 'summer', name: 'Summer', weather: 'Golden Heat · Warm Haze' },
  { id: 'monsoon', name: 'Monsoon', weather: 'Rain Showers · Lush Greens' },
  { id: 'winter', name: 'Winter', weather: 'Morning Fog · Crisp Air' },
];

export interface StateOption {
  id: StateId;
  name: string;
  region: string;
  weather: string;
  terrain: string;
}

export const STATE_OPTIONS: StateOption[] = [
  {
    id: 'jammu-kashmir',
    name: 'Jammu & Kashmir',
    region: 'Northern Himalayas',
    weather: 'Snowfall · Crisp Alpine Mist',
    terrain: 'Snow Peaks · Dal Lake · Chinar & Deodar',
  },
  {
    id: 'delhi',
    name: 'Delhi',
    region: 'National Capital',
    weather: '4 Live Seasons · Monsoon, Fog & Sun',
    terrain: 'India Gate · Red Fort · Qutub Minar · Lotus Temple',
  },
];

export type TimeOfDay = 'golden' | 'noon' | 'sunset';

export type CameraMode = 'chase' | 'aerial' | 'hood';

export type VehicleId = 'corsair' | 'sabre' | 'nomad' | 'apex' | 'sentinel';

export type PaintFinish = 'metallic' | 'matte' | 'chrome';

export type SpoilerStyle = 'none' | 'lip' | 'gt';

export type LiveryStyle = 'none' | 'center' | 'side';

export type UnderglowColor =
  | 'none'
  | '#06d6e8'
  | '#ff55a3'
  | '#ffb703'
  | '#10b981'
  | '#ff6b4a'
  | '#4361ee';

export type RimStyle = 'alloy' | 'obsidian' | 'gold' | 'cyan' | 'crimson';

export type OutfitId = 'crimson' | 'obsidian' | 'solar' | 'phantom';

export interface HeroOutfitConfig {
  id: OutfitId;
  primaryColor: string; // Short-sleeve tactical shirt
  secondaryColor: string; // Cargo pants
  accentColor: string; // Brass buckles & trim
  visorColor: string; // Wrist emitter & glide glow
  capeVisible: boolean; // Toggle bedroll backpack
}

export interface HeroOutfitPreset extends HeroOutfitConfig {
  name: string;
  style: string;
}

export const HERO_OUTFITS: HeroOutfitPreset[] = [
  {
    id: 'crimson',
    name: 'Field Ranger',
    style: 'Low-Poly Explorer',
    primaryColor: '#2d2f21',
    secondaryColor: '#675638',
    accentColor: '#b38e3f',
    visorColor: '#f59e0b',
    capeVisible: true,
  },
  {
    id: 'obsidian',
    name: 'Night Recon',
    style: 'Stealth Field',
    primaryColor: '#1b1f26',
    secondaryColor: '#3a424d',
    accentColor: '#94a3b8',
    visorColor: '#34d399',
    capeVisible: true,
  },
  {
    id: 'solar',
    name: 'Coastal Scout',
    style: 'Desert Khaki',
    primaryColor: '#e5e7eb',
    secondaryColor: '#5c4d35',
    accentColor: '#c28840',
    visorColor: '#ff8a5b',
    capeVisible: false,
  },
  {
    id: 'phantom',
    name: 'Urban Drifter',
    style: 'Street Pack',
    primaryColor: '#282634',
    secondaryColor: '#4c5265',
    accentColor: '#d97706',
    visorColor: '#38bdf8',
    capeVisible: true,
  },
];

export const OUTFIT_COLOR_SWATCHES = [
  '#2d2f21',
  '#675638',
  '#b38e3f',
  '#3f412e',
  '#1b1f26',
  '#e5e7eb',
  '#475569',
  '#7c2d12',
  '#1e3a5f',
  '#3b4d3b',
];

export type WeaponId =
  | 'repulsor'
  | 'pistol'
  | 'smg'
  | 'shotgun'
  | 'dualpistol'
  | 'carbine'
  | 'autoshotgun'
  | 'beam'
  | 'akrifle'
  | 'sniper'
  | 'flamer'
  | 'plasma'
  | 'grenadelauncher'
  | 'minigun'
  | 'rocket';

export type WeaponCategory =
  | 'energy'
  | 'pistol'
  | 'smg'
  | 'shotgun'
  | 'rifle'
  | 'sniper'
  | 'heavy';

export type WeaponFireStyle =
  | 'bullet'
  | 'energy'
  | 'spread'
  | 'burst'
  | 'beam'
  | 'flame'
  | 'explosive'
  | 'grenade';

export interface WeaponSpec {
  id: WeaponId;
  key: string;
  name: string;
  category: WeaponCategory;
  fireStyle: WeaponFireStyle;
  role: string;
  price: number;
  damage: number;
  cooldown: number;
  energyCost: number;
  color: string;
  twoHanded: boolean;
  pellets?: number;
  spread?: number;
  speed?: number;
  explosiveRadius?: number;
}

export const WEAPONS: WeaponSpec[] = [
  {
    id: 'repulsor',
    key: '1',
    name: 'Repulsor',
    category: 'energy',
    fireStyle: 'energy',
    role: 'Rapid plasma bolt',
    price: 0,
    damage: 34,
    cooldown: 0.19,
    energyCost: 4,
    color: '#22f0ff',
    twoHanded: false,
    speed: 78,
  },
  {
    id: 'pistol',
    key: '2',
    name: 'Tactical 9mm',
    category: 'pistol',
    fireStyle: 'bullet',
    role: 'Crisp semi-auto sidearm',
    price: 0,
    damage: 28,
    cooldown: 0.22,
    energyCost: 2,
    color: '#d4c986',
    twoHanded: false,
    speed: 88,
  },
  {
    id: 'smg',
    key: '3',
    name: 'Viper SMG',
    category: 'smg',
    fireStyle: 'bullet',
    role: 'Rapid-fire brass rounds',
    price: 900,
    damage: 19,
    cooldown: 0.1,
    energyCost: 2,
    color: '#cbd5e1',
    twoHanded: true,
    spread: 0.045,
    speed: 92,
  },
  {
    id: 'shotgun',
    key: '4',
    name: 'Pulse Scatter',
    category: 'shotgun',
    fireStyle: 'spread',
    role: '5-pellet close spread',
    price: 1100,
    damage: 22,
    cooldown: 0.52,
    energyCost: 9,
    color: '#ffb703',
    twoHanded: true,
    pellets: 5,
    spread: 0.09,
    speed: 68,
  },
  {
    id: 'dualpistol',
    key: '5',
    name: 'Twin .45s',
    category: 'pistol',
    fireStyle: 'bullet',
    role: 'Dual-wield double shot',
    price: 1350,
    damage: 24,
    cooldown: 0.16,
    energyCost: 3,
    color: '#e2e8f0',
    twoHanded: false,
    pellets: 2,
    spread: 0.035,
    speed: 88,
  },
  {
    id: 'carbine',
    key: '6',
    name: 'SCAR-H',
    category: 'rifle',
    fireStyle: 'burst',
    role: 'Poly Pizza · 3-round burst',
    price: 0,
    damage: 28,
    cooldown: 0.30,
    energyCost: 4,
    color: '#fbbf24',
    twoHanded: true,
    pellets: 3,
    spread: 0.022,
    speed: 98,
  },
  {
    id: 'autoshotgun',
    key: '7',
    name: 'Breacher 12G',
    category: 'shotgun',
    fireStyle: 'spread',
    role: '7-pellet heavy scatter',
    price: 2100,
    damage: 20,
    cooldown: 0.42,
    energyCost: 11,
    color: '#f97316',
    twoHanded: true,
    pellets: 7,
    spread: 0.115,
    speed: 70,
  },
  {
    id: 'beam',
    key: '8',
    name: 'Arc Beam',
    category: 'energy',
    fireStyle: 'beam',
    role: 'Instant precision laser',
    price: 2200,
    damage: 78,
    cooldown: 0.44,
    energyCost: 10,
    color: '#34d399',
    twoHanded: true,
  },
  {
    id: 'akrifle',
    key: '9',
    name: 'Ironclad AK',
    category: 'rifle',
    fireStyle: 'bullet',
    role: 'Heavy assault rifle',
    price: 2500,
    damage: 38,
    cooldown: 0.14,
    energyCost: 3,
    color: '#d97706',
    twoHanded: true,
    spread: 0.028,
    speed: 96,
  },
  {
    id: 'sniper',
    key: '0',
    name: 'Phantom Rail',
    category: 'sniper',
    fireStyle: 'beam',
    role: 'Long-range zoom sniper',
    price: 3100,
    damage: 135,
    cooldown: 0.85,
    energyCost: 14,
    color: '#a78bfa',
    twoHanded: true,
  },
  {
    id: 'flamer',
    key: '—',
    name: 'Inferno Jet',
    category: 'heavy',
    fireStyle: 'flame',
    role: 'Short-range fire stream',
    price: 3400,
    damage: 16,
    cooldown: 0.07,
    energyCost: 2,
    color: '#fb923c',
    twoHanded: true,
    speed: 32,
  },
  {
    id: 'plasma',
    key: '—',
    name: 'Nova Cannon',
    category: 'energy',
    fireStyle: 'explosive',
    role: 'Explosive area orb',
    price: 3600,
    damage: 95,
    cooldown: 0.78,
    energyCost: 16,
    color: '#ff6b4a',
    twoHanded: true,
    speed: 44,
    explosiveRadius: 10.5,
  },
  {
    id: 'grenadelauncher',
    key: '—',
    name: 'Thumper GL',
    category: 'heavy',
    fireStyle: 'grenade',
    role: 'Arcing blast shell',
    price: 4100,
    damage: 120,
    cooldown: 0.72,
    energyCost: 15,
    color: '#84cc16',
    twoHanded: true,
    speed: 38,
    explosiveRadius: 11.5,
  },
  {
    id: 'minigun',
    key: '—',
    name: 'Storm Vulcan',
    category: 'heavy',
    fireStyle: 'bullet',
    role: 'Blistering rotary cannon',
    price: 4500,
    damage: 24,
    cooldown: 0.065,
    energyCost: 2,
    color: '#facc15',
    twoHanded: true,
    spread: 0.055,
    speed: 98,
  },
  {
    id: 'rocket',
    key: '—',
    name: 'Valkyrie RPG',
    category: 'heavy',
    fireStyle: 'explosive',
    role: 'Heavy explosive rocket',
    price: 5800,
    damage: 155,
    cooldown: 1.0,
    energyCost: 20,
    color: '#fb7185',
    twoHanded: true,
    speed: 62,
    explosiveRadius: 13.5,
  },
];

export interface HeroStats {
  maxHealth: number; // 1..4
  energyRegen: number; // 1..4
  sprintSpeed: number; // 1..4
  jumpPower: number; // 1..4
}

export interface HeroSkills {
  damage: number; // 0..5
  magnet: number; // 0..5
  regen: number; // 0..5
  speed: number; // 0..5
}

export type RadioStation = 'off' | 'synthwave' | 'coastal' | 'pulse';

export const HERO_STAT_COSTS = [0, 500, 1000, 1900];
export const MEDKIT_COST = 250;
export const CLEAR_WANTED_COST = 400;
export const GRENADE_PACK_COST = 350;
export const MAX_GRENADES = 8;

export interface VehicleUpgrades {
  engine: number; // 1..4
  turbo: number; // 1..4
  armor: number; // 1..4
  handling: number; // 1..4
}

export interface VehicleConfig {
  id: VehicleId;
  bodyColor: string;
  finish: PaintFinish;
  underglow: UnderglowColor;
  rimStyle: RimStyle;
  spoiler: SpoilerStyle;
  livery: LiveryStyle;
  upgrades: VehicleUpgrades;
}

export interface VehicleSpec {
  id: VehicleId;
  name: string;
  category: string;
  price: number;
  baseSpeed: number; // m/s
  baseAccel: number;
  baseHandling: number;
  baseArmor: number;
  length: number;
  width: number;
  height: number;
  wheelRadius: number;
  seatY: number;
}

export interface PaintSwatch {
  name: string;
  hex: string;
}

export const PAINT_SWATCHES: PaintSwatch[] = [
  { name: 'SV Yellow', hex: '#f2d352' },
  { name: 'Sunset Coral', hex: '#ff6b4a' },
  { name: 'Solar Gold', hex: '#f59e0b' },
  { name: 'Pearl White', hex: '#edf2f7' },
  { name: 'Vice Cyan', hex: '#06b6d4' },
  { name: 'Emerald Mint', hex: '#10b981' },
  { name: 'Crimson Flare', hex: '#e63946' },
  { name: 'Royal Cobalt', hex: '#2563eb' },
  { name: 'Obsidian', hex: '#1e2430' },
];

export const UNDERGLOW_OPTIONS: { name: string; hex: UnderglowColor }[] = [
  { name: 'Off', hex: 'none' },
  { name: 'Cyan', hex: '#06d6e8' },
  { name: 'Coral', hex: '#ff6b4a' },
  { name: 'Gold', hex: '#ffb703' },
  { name: 'Mint', hex: '#10b981' },
  { name: 'Rose', hex: '#ff55a3' },
  { name: 'Cobalt', hex: '#4361ee' },
];

export const RIM_OPTIONS: { id: RimStyle; name: string; hex: string }[] = [
  { id: 'alloy', name: 'Brushed Alloy', hex: '#cbd5e1' },
  { id: 'obsidian', name: 'Gloss Black', hex: '#1e293b' },
  { id: 'gold', name: 'Satin Gold', hex: '#eab308' },
  { id: 'cyan', name: 'Arc Cyan', hex: '#22d3ee' },
  { id: 'crimson', name: 'Crimson', hex: '#ef4444' },
];

export const VEHICLE_SPECS: VehicleSpec[] = [
  {
    id: 'corsair',
    name: 'Corsair V12 (Wedge)',
    category: 'V12 Exotic Supercar',
    price: 0,
    baseSpeed: 40,
    baseAccel: 24,
    baseHandling: 2.7,
    baseArmor: 100,
    length: 4.5,
    width: 2.0,
    height: 1.3,
    wheelRadius: 0.4,
    seatY: 0.9,
  },
  {
    id: 'sabre',
    name: 'Sabre Rosso V8',
    category: 'Mid-Engine Supercar',
    price: 1800,
    baseSpeed: 44,
    baseAccel: 28,
    baseHandling: 2.35,
    baseArmor: 130,
    length: 4.9,
    width: 2.1,
    height: 1.38,
    wheelRadius: 0.42,
    seatY: 0.95,
  },
  {
    id: 'nomad',
    name: 'Dune Nomad',
    category: 'Coastal Buggy',
    price: 2600,
    baseSpeed: 38,
    baseAccel: 30,
    baseHandling: 3.0,
    baseArmor: 145,
    length: 4.1,
    width: 2.25,
    height: 1.65,
    wheelRadius: 0.56,
    seatY: 1.1,
  },
  {
    id: 'apex',
    name: 'Apex Moto',
    category: 'Street Superbike',
    price: 3400,
    baseSpeed: 50,
    baseAccel: 36,
    baseHandling: 3.3,
    baseArmor: 75,
    length: 2.6,
    width: 0.95,
    height: 1.15,
    wheelRadius: 0.36,
    seatY: 0.85,
  },
  {
    id: 'sentinel',
    name: 'Sentinel Armored',
    category: 'Heavy SUV',
    price: 4800,
    baseSpeed: 36,
    baseAccel: 22,
    baseHandling: 2.15,
    baseArmor: 240,
    length: 5.1,
    width: 2.25,
    height: 1.95,
    wheelRadius: 0.52,
    seatY: 1.2,
  },
];

export const UPGRADE_COSTS = [0, 600, 1200, 2200];

export function createDefaultVehicleConfig(id: VehicleId): VehicleConfig {
  const presets: Record<VehicleId, Partial<VehicleConfig>> = {
    corsair: { bodyColor: '#f2d352', finish: 'matte', underglow: 'none', rimStyle: 'obsidian', spoiler: 'gt', livery: 'none' },
    sabre: { bodyColor: '#dc2626', finish: 'metallic', underglow: 'none', rimStyle: 'alloy', spoiler: 'lip', livery: 'none' },
    nomad: { bodyColor: '#f59e0b', finish: 'matte', underglow: 'none', rimStyle: 'obsidian', spoiler: 'none', livery: 'none' },
    apex: { bodyColor: '#f2d352', finish: 'matte', underglow: 'none', rimStyle: 'obsidian', spoiler: 'none', livery: 'none' },
    sentinel: { bodyColor: '#1e2430', finish: 'matte', underglow: 'none', rimStyle: 'obsidian', spoiler: 'none', livery: 'none' },
  };
  return {
    id,
    bodyColor: '#06b6d4',
    finish: 'metallic',
    underglow: '#06d6e8',
    rimStyle: 'alloy',
    spoiler: 'lip',
    livery: 'none',
    upgrades: { engine: 1, turbo: 1, armor: 1, handling: 1 },
    ...presets[id],
  };
}

export interface SaveData {
  cash: number;
  bestScore: number;
  ownedVehicles: VehicleId[];
  activeVehicle: VehicleId;
  vehicleConfigs: Record<VehicleId, VehicleConfig>;
  ownedWeapons: WeaponId[];
  activeWeapon: WeaponId;
  heroStats: HeroStats;
  heroSkills: HeroSkills;
  level: number;
  xp: number;
  skillPoints: number;
  grenades: number;
  heroOutfit: HeroOutfitConfig;
  crystalsCollected: number;
  missionsCompleted: number;
  defeatedEnemies: number;
  lootFound: number;
  racesWon: number;
  wavesCleared: number;
}

export const SAVE_STORAGE_KEY = 'vice_pulse_save_v1';

export function xpNeededForLevel(level: number): number {
  return 250 + (level - 1) * 150;
}

export function getDefaultSaveData(): SaveData {
  const defaultOutfit = HERO_OUTFITS[0];
  return {
    cash: 1800,
    bestScore: 0,
    ownedVehicles: ['corsair'],
    activeVehicle: 'corsair',
    vehicleConfigs: {
      corsair: createDefaultVehicleConfig('corsair'),
      sabre: createDefaultVehicleConfig('sabre'),
      nomad: createDefaultVehicleConfig('nomad'),
      apex: createDefaultVehicleConfig('apex'),
      sentinel: createDefaultVehicleConfig('sentinel'),
    },
    ownedWeapons: ['repulsor', 'pistol', 'carbine'],
    activeWeapon: 'pistol',
    heroStats: {
      maxHealth: 1,
      energyRegen: 1,
      sprintSpeed: 1,
      jumpPower: 1,
    },
    heroSkills: {
      damage: 0,
      magnet: 0,
      regen: 0,
      speed: 0,
    },
    level: 1,
    xp: 0,
    skillPoints: 1,
    grenades: 4,
    heroOutfit: {
      id: defaultOutfit.id,
      primaryColor: defaultOutfit.primaryColor,
      secondaryColor: defaultOutfit.secondaryColor,
      accentColor: defaultOutfit.accentColor,
      visorColor: defaultOutfit.visorColor,
      capeVisible: defaultOutfit.capeVisible,
    },
    crystalsCollected: 0,
    missionsCompleted: 0,
    defeatedEnemies: 0,
    lootFound: 0,
    racesWon: 0,
    wavesCleared: 0,
  };
}

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return getDefaultSaveData();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const base = getDefaultSaveData();
    return {
      ...base,
      ...parsed,
      ownedWeapons: Array.isArray(parsed.ownedWeapons) && parsed.ownedWeapons.length > 0
        ? (Array.from(new Set(['repulsor', 'pistol', 'carbine', ...parsed.ownedWeapons])) as WeaponId[])
        : base.ownedWeapons,
      heroStats: parsed.heroStats
        ? { ...base.heroStats, ...parsed.heroStats }
        : base.heroStats,
      heroSkills: parsed.heroSkills
        ? { ...base.heroSkills, ...parsed.heroSkills }
        : base.heroSkills,
      heroOutfit:
        parsed.heroOutfit &&
        !(
          parsed.heroOutfit.primaryColor === '#1b1f29' &&
          parsed.heroOutfit.secondaryColor === '#c82333'
        )
          ? { ...base.heroOutfit, ...parsed.heroOutfit }
          : base.heroOutfit,
      ownedVehicles: Array.isArray(parsed.ownedVehicles) && parsed.ownedVehicles.length > 0
        ? (Array.from(new Set(['corsair', ...parsed.ownedVehicles])) as VehicleId[])
        : base.ownedVehicles,
      vehicleConfigs: (() => {
        const merged = {
          ...base.vehicleConfigs,
          ...(parsed.vehicleConfigs || {}),
        };
        if (
          merged.corsair &&
          merged.corsair.bodyColor === '#06b6d4' &&
          merged.corsair.spoiler === 'lip' &&
          merged.corsair.rimStyle === 'alloy'
        ) {
          merged.corsair = { ...merged.corsair, ...base.vehicleConfigs.corsair };
        }
        return merged;
      })(),
    };
  } catch {
    return getDefaultSaveData();
  }
}

export function persistSaveData(data: SaveData): void {
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export interface MinimapEntity {
  x: number;
  z: number;
  type:
    | 'enemy'
    | 'boss'
    | 'police'
    | 'chopper'
    | 'crystal'
    | 'ring'
    | 'vehicle'
    | 'tank'
    | 'heli'
    | 'mission'
    | 'garage'
    | 'shop'
    | 'atm'
    | 'hospital'
    | 'pd'
    | 'base'
    | 'arena'
    | 'race'
    | 'loot'
    | 'ramp';
}

export interface WaveState {
  active: boolean;
  wave: number;
  remaining: number;
}

export interface RaceState {
  active: boolean;
  checkpoint: number;
  total: number;
  timeLeft: number;
}

export interface FastTravelPoint {
  id: string;
  name: string;
  x: number;
  z: number;
  yaw: number;
}

export const FAST_TRAVEL_POINTS: FastTravelPoint[] = [
  { id: 'plaza', name: 'Chinar Chowk Plaza', x: 0, z: 18, yaw: 0 },
  { id: 'garage', name: 'Custom Garage', x: 46, z: 0, yaw: Math.PI * 0.5 },
  { id: 'pier', name: 'Dal Lake Pier', x: 138, z: 0, yaw: Math.PI * 0.5 },
  { id: 'base', name: 'Cantonment Base (Tank & Heli)', x: -94, z: 64, yaw: Math.PI * 0.5 },
  { id: 'hospital', name: 'Srinagar General Hospital', x: -30, z: 98, yaw: 0 },
  { id: 'arena', name: 'Snow Arena', x: -116, z: -10, yaw: 0 },
  { id: 'race', name: 'Boulevard Road Race', x: 90, z: 6, yaw: Math.PI },
  { id: 'midtown', name: 'Residency Road North', x: 30, z: -68, yaw: Math.PI },
];

export interface MissionState {
  title: string;
  objective: string;
  progress: number;
  total: number;
  reward: number;
  targetX: number;
  targetZ: number;
}

export interface HudSnapshot {
  phase: GamePhase;
  selectedState: StateId;
  season: DelhiSeason;
  health: number;
  maxHealth: number;
  energy: number;
  maxEnergy: number;
  nitro: number;
  cash: number;
  score: number;
  level: number;
  xp: number;
  xpToNext: number;
  skillPoints: number;
  grenades: number;
  combo: number;
  comboTimer: number;
  threatLevel: number; // 0..5
  inVehicle: boolean;
  isDrivingTank: boolean;
  isFlyingHeli: boolean;
  vehicleName: string;
  vehicleHull: number;
  vehicleMaxHull: number;
  speedKmh: number;
  radioStation: RadioStation;
  nearVehicleName: string | null;
  nearGarage: boolean;
  nearShop: boolean;
  nearAtm: boolean;
  nearHospital: boolean;
  nearArena: boolean;
  nearRace: boolean;
  waveState: WaveState;
  raceState: RaceState;
  wantedEscapeProgress: number; // 0..1 countdown toward losing a star
  isGliding: boolean;
  isAirborne: boolean;
  isRunning: boolean;
  isDead: boolean;
  deathTimer: number;
  shockwaveCooldown: number; // 0..1 ready at 0
  shockwaveReady: boolean;
  repulsorCooldown: number;
  timeOfDay: TimeOfDay;
  cameraMode: CameraMode;
  muted: boolean;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  districtName: string;
  mission: MissionState | null;
  toast: { id: number; text: string; tone: 'cyan' | 'amber' | 'coral' | 'emerald' } | null;
  entities: MinimapEntity[];
  crystalsCollected: number;
  totalCrystals: number;
  missionsCompleted: number;
  defeatedEnemies: number;
  wantedStars: number; // 0..5
  activeWeapon: WeaponId;
  weaponDrawn: boolean;
  garageFocus: 'vehicle' | 'hero';
  saveData: SaveData;
}

export interface BuildingCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
}

export interface RampData {
  x: number;
  z: number;
  width: number;
  length: number;
  height: number;
  yaw: number; // direction ascending goes toward (+local Z or -local Z)
}
