import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ViceAudioEngine } from './audio';
import { BuiltCity, buildViceCity } from './cityBuilder';
import {
  BattleTankHandle,
  BossMechHandle,
  CivilianHandle,
  FlyableHeliHandle,
  HeroModelHandle,
  PoliceChopperHandle,
  PoliceLightbarHandle,
  PoliceOfficerHandle,
  SnowChildHandle,
  VehicleModelHandle,
  applyHeroOutfit,
  applyVehicleConfig,
  createBattleTankModel,
  createBossMechModel,
  createBrokenCarModel,
  createBulletModel,
  createCivilianModel,
  createDropModel,
  createFlyableHeliModel,
  createHeroModel,
  createPoliceCarModel,
  createPoliceChopperModel,
  createPoliceOfficerModel,
  createSnowChildModel,
  createVehicleModel,
  createWeaponModel,
} from './models';
import { CityTextures, createCityTextures } from './textures';
import {
  CLEAR_WANTED_COST,
  CameraMode,
  DelhiSeason,
  GRENADE_PACK_COST,
  GamePhase,
  HERO_OUTFITS,
  HERO_STAT_COSTS,
  HeroOutfitConfig,
  HeroSkills,
  HeroStats,
  HudSnapshot,
  MAX_GRENADES,
  MEDKIT_COST,
  MissionState,
  MinimapEntity,
  OutfitId,
  RadioStation,
  SEASON_OPTIONS,
  SaveData,
  StateId,
  TimeOfDay,
  UPGRADE_COSTS,
  VEHICLE_SPECS,
  VehicleConfig,
  VehicleId,
  VehicleUpgrades,
  WEAPONS,
  WeaponId,
  loadSaveData,
  persistSaveData,
  xpNeededForLevel,
} from './types';

interface WorldVehicle {
  id: number;
  isPersonal: boolean;
  vehicleId: VehicleId;
  handle: VehicleModelHandle;
  x: number;
  y: number;
  z: number;
  yaw: number;
  vx: number;
  vy: number;
  vz: number;
  speed: number;
  steerAngle: number;
  hull: number;
  maxHull: number;
  airTime: number;
  isTraffic: boolean;
  isPolice?: boolean;
  policeLights?: PoliceLightbarHandle;
  policeFireCd?: number;
  policeDeployed?: boolean;
  policeDeployCd?: number;
  laneAxis: 'x' | 'z';
  laneDir: 1 | -1;
  knockVx?: number;
  knockVy?: number;
  knockVz?: number;
  knockSpin?: number;
  knockTimer?: number;
  hitCount?: number;
  broken?: boolean;
  smokeTimer?: number;
  detachableParts?: THREE.Mesh[];
  detachedMeshes?: THREE.Object3D[];
}

interface CivilianActor {
  handle: CivilianHandle;
  x: number;
  z: number;
  yaw: number;
  axis: 'x' | 'z';
  dir: 1 | -1;
  speed: number;
  fleeTimer: number;
  walkPhase: number;
}

interface DropItem {
  mesh: THREE.Group;
  kind: 'cash' | 'medkit';
  value: number;
  x: number;
  y: number;
  z: number;
  life: number;
}

interface BeamTracer {
  line: THREE.Line;
  life: number;
  maxLife: number;
}

interface PoliceChopperActor {
  handle: PoliceChopperHandle;
  angle: number;
  orbitRadius: number;
  baseY: number;
  x: number;
  y: number;
  z: number;
  fireCd: number;
}

interface EnemyActor {
  id: number;
  type: 'police' | 'boss';
  mesh: THREE.Group;
  policeHandle?: PoliceOfficerHandle;
  walkPhase?: number;
  muzzleTimer?: number;
  sourceCarId?: number;
  hpBarFill?: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  hp: number;
  maxHp: number;
  fireCooldown: number;
  patrolAnchorX: number;
  patrolAnchorZ: number;
  phaseOffset: number;
}

interface SnowChildActor {
  handle: SnowChildHandle;
  groupId: number;
  homeX: number;
  homeZ: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  targetX: number;
  targetZ: number;
  movePhase: number;
  throwCd: number;
  windupTimer: number;
  throwTargetIdx: number;
  hitHopTimer: number;
}

interface FlyingSnowball {
  mesh: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  targetIdx: number;
}

interface GrenadeActor {
  mesh: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  fuse: number;
}

interface TankActor {
  handle: BattleTankHandle;
  x: number;
  y: number;
  z: number;
  yaw: number;
  turretYaw: number;
  speed: number;
  hull: number;
  maxHull: number;
  fireCd: number;
}

interface HeliActor {
  handle: FlyableHeliHandle;
  x: number;
  y: number;
  z: number;
  yaw: number;
  speed: number;
  vy: number;
  hull: number;
  maxHull: number;
  fireCd: number;
}

interface Projectile {
  mesh: THREE.Object3D;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  fromPlayer: boolean;
  life: number;
  damage: number;
  explosiveRadius?: number;
  gravity?: boolean;
}

interface Particle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  scaleRate: number;
  rise?: boolean;
  isDebris?: boolean;
  rx?: number;
  ry?: number;
  rz?: number;
  floorY?: number;
  ownsGeo?: boolean;
}

interface ShockwaveRing {
  mesh: THREE.Mesh;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
}

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function getDistrictName(x: number, z: number, stateId: StateId = 'jammu-kashmir'): string {
  if (stateId === 'delhi') {
    if (x > 110) return 'Yamuna Bank & Ghat';
    if (x > 25 && z > -25 && z < 25) return 'Custom Garage Bay';
    if (Math.abs(x) < 25 && Math.abs(z) < 25) return 'Kartavya Path Plaza';
    if (x < -25 && z < -25) return 'Mehrauli Ridge';
    if (x > 25 && z < -25) return 'Red Fort Quarter';
    if (x < -25 && z > 25) return 'Old Delhi Bazaar';
    if (x > 25 && z > 25) return 'Lodhi Gardens';
    if (z < -25) return 'Connaught Outer';
    if (z > 25) return 'India Gate South';
    return 'Lutyens West Ridge';
  }
  if (x > 110) return 'Dal Lake Bank & Pier';
  if (x > 25 && z > -25 && z < 25) return 'Custom Garage Bay';
  if (Math.abs(x) < 25 && Math.abs(z) < 25) return 'Chinar Chowk Plaza';
  if (x < -25 && z < -25) return 'Zabarwan Foothills';
  if (x > 25 && z < -25) return 'Dal Boulevard North';
  if (x < -25 && z > 25) return 'Old Srinagar Quarter';
  if (x > 25 && z > 25) return 'Nishat Gardens';
  if (z < -25) return 'Residency Road';
  if (z > 25) return 'Lal Chowk South';
  return 'Gulmarg West Ridge';
}

export class ViceGameEngine {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private onContextLost?: () => void;

  private isSoftwareGl: boolean;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private rimLight!: THREE.DirectionalLight;
  private fog!: THREE.FogExp2;

  private textures!: CityTextures;
  private city!: BuiltCity;
  private hero!: HeroModelHandle;
  private audio = new ViceAudioEngine();

  private vehicles: WorldVehicle[] = [];
  private personalVehicle!: WorldVehicle;
  private enemies: EnemyActor[] = [];
  private choppers: PoliceChopperActor[] = [];
  private civilians: CivilianActor[] = [];
  private drops: DropItem[] = [];
  private beams: BeamTracer[] = [];
  private projectiles: Projectile[] = [];
  private particles: Particle[] = [];
  private shockwaves: ShockwaveRing[] = [];
  private nextEntityId = 1;

  private snowPoints: THREE.Points | null = null;
  private snowSpeeds: Float32Array | null = null;
  private snowDrifts: Float32Array | null = null;
  private snowTexture: THREE.CanvasTexture | null = null;
  private snowChildren: SnowChildActor[] = [];
  private snowPilesGroup = new THREE.Group();
  private flyingSnowballs: FlyingSnowball[] = [];
  private snowballGeo = new THREE.IcosahedronGeometry(0.11, 0);
  private snowballMat = new THREE.MeshStandardMaterial({ color: 0xf4f8fc, roughness: 0.9, flatShading: true });

  private phase: GamePhase = 'title';
  private selectedState: StateId = 'jammu-kashmir';
  private selectedSeason: DelhiSeason = 'spring';
  private timeOfDay: TimeOfDay = 'noon';
  private cameraMode: CameraMode = 'chase';
  private saveData: SaveData;

  // Player state
  private px = 30;
  private py = 0;
  private pz = 18;
  private pvx = 0;
  private pvy = 0;
  private pvz = 0;
  private pyaw = Math.PI;
  private grounded = true;
  private isGliding = false;
  private walkPhase = 0;
  private blastAnimTimer = 0;
  private punchTimer = 0;
  private punchDuration = 0.28;
  private punchStep = 0; // 0: Left Jab, 1: Right Cross, 2: Heavy Uppercut Finisher
  private punchResetTimer = 0;
  private punchHitPending = false;
  private kickTimer = 0;
  private readonly kickDuration = 0.42;
  private kickHitPending = false;
  private landPoseTimer = 0;
  private landPoseDuration = 0.68;
  private muzzleTimer = 0;
  private weaponDrawn = false;
  private weaponMeshRight: THREE.Group | null = null;
  private weaponMeshLeft: THREE.Group | null = null;
  private weaponRecoil = 0;
  private shopOrbitAngle = 0;
  private isDead = false;
  private deathTimer = 0;
  private health = 100;
  private maxHealth = 100;
  private energy = 100;
  private maxEnergy = 100;
  private nitro = 100;
  private score = 0;
  private combo = 0;
  private comboTimer = 0;
  private threatLevel = 0;
  private threatDecayTimer = 0;
  private shockwaveCooldown = 0;
  private readonly shockwaveMaxCd = 3.2;
  private repulsorCooldown = 0;
  private invulnTimer = 0;

  private activeVehicle: WorldVehicle | null = null;
  private nearVehicle: WorldVehicle | null = null;
  private tank!: TankActor;
  private heli!: HeliActor;
  private drivingTank = false;
  private flyingHeli = false;
  private grenades: GrenadeActor[] = [];
  private radioStation: RadioStation = 'off';
  private radioAccum = 0;
  private radioStep = 0;
  private waveActive = false;
  private waveNumber = 0;
  private raceActive = false;
  private raceCheckpoint = 0;
  private raceTimeLeft = 0;
  private readonly raceCheckpoints: [number, number][] = [
    [90, -48],
    [30, -90],
    [-30, -90],
    [-90, -30],
    [-30, 30],
    [90, 30],
  ];
  private nearGarage = false;
  private nearShop = false;
  private nearHospital = false;
  private nearArena = false;
  private nearRace = false;
  private nearAtm: { mesh: THREE.Group; x: number; z: number; cooldown: number } | null = null;
  private bossSpawnCooldown = 0;

  // Camera state
  private camYaw = 0;
  private camPitch = 0.14;
  private camShake = 0;
  private isPointerDragging = false;
  private pointerDownX = 0;
  private pointerDownY = 0;
  private pointerMovedDist = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private garageOrbitAngle = 0.65;
  private garageFocus: 'vehicle' | 'hero' = 'vehicle';
  private titleOrbitAngle = 0;

  // Input state
  private keys = new Set<string>();
  private jumpHeld = false;
  private jumpPressedThisFrame = false;
  private runMode = false;

  // Mission / Toast
  private missionIndex = 0;
  private mission: MissionState | null = null;
  private toast: HudSnapshot['toast'] = null;
  private toastTimer = 0;
  private toastCounter = 1;

  // Shared geometries & materials for pooled FX
  private playerBoltGeo = new THREE.SphereGeometry(0.24, 8, 8);
  private playerBoltMat = new THREE.MeshBasicMaterial({ color: 0x56f7ff });
  private enemyBoltMat = new THREE.MeshBasicMaterial({ color: 0xff4d6d });
  private particleGeo = new THREE.SphereGeometry(0.09, 6, 6);
  private shockGeo = new THREE.RingGeometry(0.82, 1.0, 42);

  private frameId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private hudEmitAccum = 0;
  private disposed = false;

  constructor(
    container: HTMLElement,
    onHudUpdate: (snapshot: HudSnapshot) => void,
    onContextLost?: () => void
  ) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.onContextLost = onContextLost;
    this.saveData = loadSaveData();
    this.isSoftwareGl = detectSoftwareGl();

    this.initScene();
    this.initWorldActors();
    this.initMission(0);
    this.bindEvents();
    this.emitHud();

    this.lastTime = performance.now();
    this.scheduleNextFrame();
  }

  private initScene(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = this.renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    this.container.appendChild(canvas);

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2(0x8fd0e8, 0.0028);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(62, w / h, 0.25, 1400);
    this.camera.position.set(42, 16, 40);

    // Zero-dependency studio environment map for metallic cars & glass towers
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // 3-point warm/cool coastal lighting rig
    this.hemiLight = new THREE.HemisphereLight(0x9ee0f5, 0x8a6d52, 0.78);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffe1b0, 1.85);
    this.sunLight.position.set(70, 95, 50);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 260;
    const d = 82;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.03;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.rimLight = new THREE.DirectionalLight(0x6bd4ff, 0.45);
    this.rimLight.position.set(-60, 45, -70);
    this.scene.add(this.rimLight);

    this.applyTimeOfDay('noon');
    this.maxHealth = 100 + (this.saveData.heroStats.maxHealth - 1) * 35;
    this.health = this.maxHealth;

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createCityTextures(maxAniso);
    this.city = buildViceCity(this.scene, this.textures, this.selectedState);
    this.scene.add(this.snowPilesGroup);

    this.hero = createHeroModel(this.textures.contactShadow, this.saveData.heroOutfit);
    this.hero.group.position.set(this.px, this.py, this.pz);
    this.scene.add(this.hero.group);

    this.initSnowfall();
    this.shockGeo.rotateX(-Math.PI / 2);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  private initSnowfall(): void {
    const count = 900;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const drifts = new Float32Array(count);
    const span = 110;
    const maxY = 44;

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * span;
      positions[i * 3 + 1] = Math.random() * maxY;
      positions[i * 3 + 2] = (Math.random() - 0.5) * span;
      speeds[i] = 2.4 + Math.random() * 2.8;
      drifts[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 32;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(0.45, 'rgba(235, 245, 255, 0.72)');
    grad.addColorStop(1, 'rgba(235, 245, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.snowTexture = tex;

    const mat = new THREE.PointsMaterial({
      map: tex,
      color: 0xffffff,
      size: 0.42,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    this.scene.add(pts);

    this.snowPoints = pts;
    this.snowSpeeds = speeds;
    this.snowDrifts = drifts;
  }

  private updateSnowfall(dt: number): void {
    if (!this.snowPoints || !this.snowSpeeds || !this.snowDrifts) return;
    const isDelhi = this.selectedState === 'delhi';
    const isMonsoon = isDelhi && this.selectedSeason === 'monsoon';
    const isSummer = isDelhi && this.selectedSeason === 'summer';
    const isSpring = isDelhi && this.selectedSeason === 'spring';
    const fallMult = isMonsoon ? 7.8 : isSummer ? 0.35 : isSpring ? 0.72 : isDelhi ? 0.55 : 1.0;
    const driftMult = isMonsoon ? 0.25 : isSpring ? 1.75 : isSummer ? 0.9 : 1.0;
    const windX = isMonsoon ? 3.2 : isSpring ? 1.65 : isSummer ? 0.8 : 0.65;

    const attr = this.snowPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    const count = this.snowSpeeds.length;
    const halfSpan = 55;
    const maxY = 44;

    const cx = this.camera.position.x;
    const cz = this.camera.position.z;
    const cyBase = Math.max(0, this.py);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const phase = this.snowDrifts[i] + this.elapsed * (isSpring ? 1.2 : 0.9);
      arr[i3] += Math.sin(phase) * 1.15 * driftMult * dt + windX * dt;
      arr[i3 + 1] -= this.snowSpeeds[i] * fallMult * dt;
      arr[i3 + 2] += Math.cos(phase * 0.8) * 0.95 * driftMult * dt;

      if (arr[i3 + 1] < cyBase - 2) arr[i3 + 1] = cyBase + maxY;
      if (arr[i3 + 1] > cyBase + maxY + 4) arr[i3 + 1] = cyBase + 1;

      while (arr[i3] - cx > halfSpan) arr[i3] -= halfSpan * 2;
      while (arr[i3] - cx < -halfSpan) arr[i3] += halfSpan * 2;
      while (arr[i3 + 2] - cz > halfSpan) arr[i3 + 2] -= halfSpan * 2;
      while (arr[i3 + 2] - cz < -halfSpan) arr[i3 + 2] += halfSpan * 2;
    }
    attr.needsUpdate = true;
  }

  private applySeasonalMaterials(): void {
    const city = this.city;
    if (!city) return;
    const m = city.seasonMaterials;
    if (this.selectedState === 'jammu-kashmir') {
      m.waterMat.color.set(0x3b6e84);
      m.waterMat.roughness = 0.16;
      m.landMat.color.set(0xe6edf2);
      m.valleyMat.color.set(0xe8f0f6);
      m.beachMat.color.set(0xeaf2f8);
      m.plazaGrassMat.color.set(0xffffff);
      m.westGreenMat.color.set(0xffffff);
      m.broadleafMat.color.set(0xffffff);
      m.roadNSMat.roughness = 0.82;
      m.roadEWMat.roughness = 0.82;
      m.interMat.roughness = 0.82;
      if (this.snowPoints) {
        const mat = this.snowPoints.material as THREE.PointsMaterial;
        mat.color.set(0xffffff);
        mat.size = 0.42;
        mat.opacity = 0.85;
      }
      return;
    }

    // Delhi 4-season landscape & weather particle styling
    const season = this.selectedSeason;
    const ptMat = this.snowPoints ? (this.snowPoints.material as THREE.PointsMaterial) : null;
    if (season === 'spring') {
      m.waterMat.color.set(0x34828a);
      m.waterMat.roughness = 0.18;
      m.landMat.color.set(0xeadac2);
      m.valleyMat.color.set(0x69a34f);
      m.beachMat.color.set(0xdcc095);
      m.plazaGrassMat.color.set(0x70ad53);
      m.westGreenMat.color.set(0x6ba64e);
      m.broadleafMat.color.set(0xc9f29b);
      m.roadNSMat.roughness = 0.82;
      m.roadEWMat.roughness = 0.82;
      m.interMat.roughness = 0.82;
      if (ptMat) {
        ptMat.color.set(0xffc8dc); // soft spring blossom petals
        ptMat.size = 0.36;
        ptMat.opacity = 0.72;
      }
    } else if (season === 'summer') {
      m.waterMat.color.set(0x2d6a70);
      m.waterMat.roughness = 0.22;
      m.landMat.color.set(0xe8d0ae);
      m.valleyMat.color.set(0xa19b58); // sun-warmed golden summer grass
      m.beachMat.color.set(0xe0bd85);
      m.plazaGrassMat.color.set(0x8e9d4f);
      m.westGreenMat.color.set(0x8c974a);
      m.broadleafMat.color.set(0xdbe08a);
      m.roadNSMat.roughness = 0.88;
      m.roadEWMat.roughness = 0.88;
      m.interMat.roughness = 0.88;
      if (ptMat) {
        ptMat.color.set(0xffe0a3); // warm golden sun dust
        ptMat.size = 0.28;
        ptMat.opacity = 0.38;
      }
    } else if (season === 'monsoon') {
      m.waterMat.color.set(0x28565b);
      m.waterMat.roughness = 0.1;
      m.landMat.color.set(0xc7b9a7);
      m.valleyMat.color.set(0x366e35); // deep monsoon emerald
      m.beachMat.color.set(0x9e8260);
      m.plazaGrassMat.color.set(0x3f8239);
      m.westGreenMat.color.set(0x3b7b37);
      m.broadleafMat.color.set(0x7fd47c);
      // Wet glistening monsoon asphalt roads!
      m.roadNSMat.roughness = 0.26;
      m.roadEWMat.roughness = 0.26;
      m.interMat.roughness = 0.26;
      if (ptMat) {
        ptMat.color.set(0xc8e4f5); // silver-blue rain streaks
        ptMat.size = 0.34;
        ptMat.opacity = 0.78;
      }
    } else {
      // Delhi Winter — cool morning fog & crisp muted greens
      m.waterMat.color.set(0x4a6f7a);
      m.waterMat.roughness = 0.2;
      m.landMat.color.set(0xd8d2c7);
      m.valleyMat.color.set(0x698064);
      m.beachMat.color.set(0xc2b098);
      m.plazaGrassMat.color.set(0x6e8565);
      m.westGreenMat.color.set(0x687f60);
      m.broadleafMat.color.set(0xbfd1b8);
      m.roadNSMat.roughness = 0.74;
      m.roadEWMat.roughness = 0.74;
      m.interMat.roughness = 0.74;
      if (ptMat) {
        ptMat.color.set(0xe2ecf5); // crisp winter mist specks
        ptMat.size = 0.3;
        ptMat.opacity = 0.45;
      }
    }
  }

  private applyTimeOfDay(tod: TimeOfDay): void {
    this.timeOfDay = tod;
    this.applySeasonalMaterials();

    if (this.selectedState === 'delhi') {
      const s = this.selectedSeason;
      if (s === 'monsoon') {
        this.scene.background = new THREE.Color(tod === 'sunset' ? 0x3b4856 : 0x6f8594);
        this.fog.color.set(tod === 'sunset' ? 0x455362 : 0x7c909e);
        this.fog.density = 0.0044;
        this.sunLight.color.set(0xc7dae8);
        this.sunLight.intensity = tod === 'sunset' ? 0.95 : 1.15;
        this.sunLight.position.set(42, 92, 36);
        this.hemiLight.color.set(0xaec4d4);
        this.hemiLight.groundColor.set(0x3f4e42);
        this.hemiLight.intensity = 0.85;
        this.renderer.toneMappingExposure = 1.05;
        return;
      }
      if (s === 'summer') {
        this.scene.background = new THREE.Color(tod === 'sunset' ? 0xc26e44 : tod === 'golden' ? 0xebbb86 : 0xf0cfa0);
        this.fog.color.set(tod === 'sunset' ? 0xcd7c52 : 0xedd0a8);
        this.fog.density = 0.0034;
        this.sunLight.color.set(tod === 'sunset' ? 0xff9f5a : 0xffe0a6);
        this.sunLight.intensity = tod === 'sunset' ? 1.55 : 2.1;
        this.sunLight.position.set(78, tod === 'sunset' ? 32 : 98, 42);
        this.hemiLight.color.set(0xffe9c2);
        this.hemiLight.groundColor.set(0x9b8059);
        this.hemiLight.intensity = 0.88;
        this.renderer.toneMappingExposure = 1.06;
        return;
      }
      if (s === 'winter') {
        this.scene.background = new THREE.Color(tod === 'sunset' ? 0x424d5c : 0xc0cad2);
        this.fog.color.set(tod === 'sunset' ? 0x4d5866 : 0xcbd4dc);
        this.fog.density = 0.0052; // iconic Delhi winter morning fog!
        this.sunLight.color.set(0xeef2f7);
        this.sunLight.intensity = tod === 'sunset' ? 0.95 : 1.35;
        this.sunLight.position.set(55, 76, 40);
        this.hemiLight.color.set(0xd7e1e8);
        this.hemiLight.groundColor.set(0x7c8480);
        this.hemiLight.intensity = 0.88;
        this.renderer.toneMappingExposure = 1.08;
        return;
      }
      // Delhi Spring — crisp warm sunshine & clear azure sky!
      this.scene.background = new THREE.Color(tod === 'sunset' ? 0xd98462 : tod === 'golden' ? 0xf2c9a0 : 0x89c4e8);
      this.fog.color.set(tod === 'sunset' ? 0xe09b78 : tod === 'golden' ? 0xf5d6b3 : 0xb2d8ed);
      this.fog.density = 0.0024;
      this.sunLight.color.set(tod === 'sunset' ? 0xffb380 : 0xfff5e0);
      this.sunLight.intensity = tod === 'sunset' ? 1.5 : 1.95;
      this.sunLight.position.set(64, tod === 'sunset' ? 38 : 108, 44);
      this.hemiLight.color.set(0xcbe8ff);
      this.hemiLight.groundColor.set(0x6f8c56);
      this.hemiLight.intensity = 0.92;
      this.renderer.toneMappingExposure = 1.04;
      return;
    }

    if (tod === 'golden') {
      // Gulmarg alpine alpenglow (soft rose-peach peaks over crisp snow)
      this.scene.background = new THREE.Color(0xdcc6ca);
      this.fog.color.set(0xe3cfd3);
      this.fog.density = 0.0036;
      this.sunLight.color.set(0xffd2b3);
      this.sunLight.intensity = 1.65;
      this.sunLight.position.set(95, 52, 45);
      this.hemiLight.color.set(0xb9cfe3);
      this.hemiLight.groundColor.set(0x9ca9b8);
      this.hemiLight.intensity = 0.82;
      this.renderer.toneMappingExposure = 1.08;
    } else if (tod === 'noon') {
      // Crisp Jammu & Kashmir winter day (pale glacial sky & valley mist)
      this.scene.background = new THREE.Color(0xbcd0de);
      this.fog.color.set(0xc9dae6);
      this.fog.density = 0.0032;
      this.sunLight.color.set(0xf5f8ff);
      this.sunLight.intensity = 1.8;
      this.sunLight.position.set(54, 108, 42);
      this.hemiLight.color.set(0xdbeeff);
      this.hemiLight.groundColor.set(0x8fa1b2);
      this.hemiLight.intensity = 0.92;
      this.renderer.toneMappingExposure = 1.04;
    } else {
      // Srinagar snow dusk (deep slate-blue mountain twilight)
      this.scene.background = new THREE.Color(0x263649);
      this.fog.color.set(0x33465d);
      this.fog.density = 0.004;
      this.sunLight.color.set(0xbfd6f2);
      this.sunLight.intensity = 1.15;
      this.sunLight.position.set(-85, 38, 55);
      this.hemiLight.color.set(0x7c97ba);
      this.hemiLight.groundColor.set(0x425163);
      this.hemiLight.intensity = 0.72;
      this.renderer.toneMappingExposure = 1.2;
    }
  }

  private initWorldActors(): void {
    // Personal customizable vehicle parked right by the hero on Ocean Ave!
    this.personalVehicle = this.spawnVehicle(
      this.saveData.activeVehicle,
      this.saveData.vehicleConfigs[this.saveData.activeVehicle],
      30,
      9,
      Math.PI,
      true,
      false
    );

    // Diverse exotic supercars, luxury SUVs, 4x4s & superbikes parked and cruising across Jammu & Kashmir
    const presetSpawns: Array<[VehicleId, string, number, number, number, boolean, 'x' | 'z', 1 | -1]> = [
      ['sabre', '#dc2626', 30, -10, Math.PI, false, 'z', 1], // Rosso Corsa Ferrari-style right near spawn
      ['sentinel', '#cbd5e1', 25, 28, 0, false, 'z', 1], // Glacial Silver Armored SUV near spawn
      ['corsair', '#f8fafc', -30, -12, Math.PI, true, 'z', -1], // Pearl White Lamborghini-style cruising Central Ave
      ['sabre', '#2563eb', 90, -20, 0, true, 'z', 1], // Cobalt Blue Ferrari-style on East Ave
      ['corsair', '#16a34a', 30, 62, Math.PI, true, 'z', -1], // Emerald Green Lamborghini-style South Strip
      ['sabre', '#ea580c', -30, -70, 0, true, 'z', 1], // Burnt Orange Ferrari-style North Midtown
      ['nomad', '#d97706', 124, 14, Math.PI * 0.5, false, 'z', 1], // Sand-Gold 4x4 Buggy by Dal Lake
      ['nomad', '#0d9488', -60, -30, Math.PI * 0.5, true, 'x', 1], // Teal 4x4 Buggy Midtown
      ['sentinel', '#1f2937', 68, -14, -Math.PI * 0.5, false, 'x', -1], // Matte Charcoal SUV near Garage
      ['apex', '#e11d48', 25, -45, 0, false, 'z', 1], // Crimson Superbike
      ['apex', '#1d4ed8', 46, -6, Math.PI * 0.5, false, 'z', 1], // Midnight-Blue Superbike near Garage
    ];
    presetSpawns.forEach(([vid, bodyColor, x, z, yaw, isTraffic, axis, dir]) => {
      const baseCfg = this.saveData.vehicleConfigs[vid];
      const cfg = { ...baseCfg, bodyColor };
      const wv = this.spawnVehicle(vid, cfg, x, z, yaw, false, isTraffic);
      wv.laneAxis = axis;
      wv.laneDir = dir;
    });

    // Vice PD Patrol Cruisers (low-poly black-and-white sedan with Blue-White-Red lightbar!)
    const policeSpawns: [number, number, 'x' | 'z', 1 | -1][] = [
      [-30, 22, 'z', -1],
      [90, 38, 'z', 1],
      [30, -34, 'z', 1],
    ];
    policeSpawns.forEach(([px, pz, axis, dir]) => {
      const { handle, lights } = createPoliceCarModel(this.textures.contactShadow);
      const yaw = dir === 1 ? 0 : Math.PI;
      handle.group.position.set(px, 0, pz);
      handle.group.rotation.y = yaw;
      this.scene.add(handle.group);
      const pv: WorldVehicle = {
        id: this.nextEntityId++,
        isPersonal: false,
        vehicleId: 'sabre',
        handle,
        x: px,
        y: 0,
        z: pz,
        yaw,
        vx: 0,
        vy: 0,
        vz: 0,
        speed: 0,
        steerAngle: 0,
        hull: handle.spec.baseArmor,
        maxHull: handle.spec.baseArmor,
        airTime: 0,
        isTraffic: true,
        laneAxis: axis,
        laneDir: dir,
        isPolice: true,
        policeLights: lights,
        policeFireCd: 1.6,
        policeDeployed: false,
        policeDeployCd: 0,
      };
      this.vehicles.push(pv);
    });

    // 14 Walking Civilians strolling sunny Vice Town sidewalks
    const civSpots: [number, number, 'x' | 'z', 1 | -1][] = [
      [21, 8, 'z', 1], [39, -12, 'z', -1], [21, -55, 'z', 1], [39, 48, 'z', -1],
      [81, -18, 'z', 1], [99, 25, 'z', -1], [118, -32, 'z', 1], [122, 42, 'z', -1],
      [-21, -22, 'z', 1], [-39, 34, 'z', -1], [12, 21, 'x', -1], [-18, -21, 'x', 1],
      [52, 39, 'x', 1], [-55, -39, 'x', -1],
    ];
    civSpots.forEach(([cx, cz, axis, dir], idx) => {
      const handle = createCivilianModel(idx);
      handle.group.position.set(cx, 0, cz);
      this.scene.add(handle.group);
      this.civilians.push({
        handle,
        x: cx,
        z: cz,
        yaw: axis === 'z' ? (dir === 1 ? 0 : Math.PI) : dir === 1 ? Math.PI / 2 : -Math.PI / 2,
        axis,
        dir,
        speed: 2.3 + (idx % 3) * 0.45,
        fleeTimer: 0,
        walkPhase: Math.random() * Math.PI * 2,
      });
    });

    // 8 Small Kashmiri Children playfully having snowball fights!
    // Group 0: Right near player start sidewalk (immediately visible!)
    // Group 1: Chinar Chowk Plaza lawn around the icy fountain
    // Group 2: Snowy Dal Lake bank beside the cedar pier
    const childGroups: Array<{ homeX: number; homeZ: number; offsets: [number, number][] }> = [
      { homeX: 22, homeZ: 13.5, offsets: [[-2.0, -0.8], [2.1, 0.9]] },
      { homeX: 0, homeZ: 10.5, offsets: [[-5.6, -1.2], [5.8, -0.8], [0.2, 3.2]] },
      { homeX: 127, homeZ: 18, offsets: [[-2.2, -3.5], [2.4, -2.5], [0.5, 4.0]] },
    ];
    childGroups.forEach((grp, gId) => {
      // Cozy little stacked snowball ammo pile near each play group
      const pile = new THREE.Group();
      [
        [0, 0.14, 0, 1.3],
        [-0.24, 0.12, 0.14, 1.0],
        [0.22, 0.12, 0.16, 1.0],
        [0, 0.34, 0.06, 0.95],
      ].forEach(([ox, oy, oz, os]) => {
        const s = new THREE.Mesh(this.snowballGeo, this.snowballMat);
        s.position.set(ox, oy, oz);
        s.scale.setScalar(os);
        s.castShadow = true;
        pile.add(s);
      });
      pile.position.set(grp.homeX, 0, grp.homeZ);
      this.snowPilesGroup.add(pile);

      grp.offsets.forEach(([ox, oz], cIdx) => {
        const seed = gId * 3 + cIdx;
        const handle = createSnowChildModel(seed, this.textures.contactShadow);
        const cx = grp.homeX + ox;
        const cz = grp.homeZ + oz;
        handle.group.position.set(cx, 0, cz);
        this.scene.add(handle.group);
        this.snowChildren.push({
          handle,
          groupId: gId,
          homeX: grp.homeX,
          homeZ: grp.homeZ,
          x: cx,
          y: 0,
          z: cz,
          yaw: Math.atan2(grp.homeX - cx, grp.homeZ - cz),
          targetX: cx,
          targetZ: cz,
          movePhase: Math.random() * Math.PI * 2,
          throwCd: 0.7 + seed * 0.45,
          windupTimer: 0,
          throwTargetIdx: -1,
          hitHopTimer: 0,
        });
      });
    });

    // Spawn the towering Heavy Mech Boss solo (no enforcer teammates!)
    this.spawnBossMech(-60, -24);

    // 2 Vice PD Patrol Choppers orbiting the skyline!
    for (let i = 0; i < 2; i++) {
      const handle = createPoliceChopperModel();
      this.scene.add(handle.group);
      this.choppers.push({
        handle,
        angle: i * Math.PI,
        orbitRadius: i === 0 ? 58 : 82,
        baseY: i === 0 ? 34 : 42,
        x: 0,
        y: 36,
        z: 0,
        fireCd: 1.5,
      });
    }

    // Military Base Drivable Battle Tank & Flyable Attack Helicopter!
    const tankHandle = createBattleTankModel(this.textures.contactShadow);
    const tx = this.city.baseCenter.x + 8;
    const tz = this.city.baseCenter.z - 6;
    tankHandle.group.position.set(tx, 0, tz);
    this.scene.add(tankHandle.group);
    this.tank = {
      handle: tankHandle,
      x: tx,
      y: 0,
      z: tz,
      yaw: Math.PI * 0.5,
      turretYaw: 0,
      speed: 0,
      hull: 600,
      maxHull: 600,
      fireCd: 0,
    };

    const heliHandle = createFlyableHeliModel();
    const hx = this.city.baseCenter.x - 4;
    const hz = this.city.baseCenter.z + 5;
    heliHandle.group.position.set(hx, 0.2, hz);
    this.scene.add(heliHandle.group);
    this.heli = {
      handle: heliHandle,
      x: hx,
      y: 0.2,
      z: hz,
      yaw: Math.PI * 0.5,
      speed: 0,
      vy: 0,
      hull: 380,
      maxHull: 380,
      fireCd: 0,
    };
  }

  private spawnBossMech(cx: number, cz: number): void {
    if (this.enemies.some((e) => e.type === 'boss')) return;
    const handle: BossMechHandle = createBossMechModel(this.textures.contactShadow);
    handle.group.position.set(cx, 0, cz);
    this.scene.add(handle.group);
    this.enemies.push({
      id: this.nextEntityId++,
      type: 'boss',
      mesh: handle.group,
      hpBarFill: handle.hpBarFill,
      x: cx,
      y: 0,
      z: cz,
      vx: 0,
      vy: 0,
      vz: 0,
      hp: 340,
      maxHp: 340,
      fireCooldown: 1.8,
      patrolAnchorX: cx,
      patrolAnchorZ: cz,
      phaseOffset: 0,
    });
  }

  private spawnVehicle(
    vehicleId: VehicleId,
    config: VehicleConfig,
    x: number,
    z: number,
    yaw: number,
    isPersonal: boolean,
    isTraffic: boolean
  ): WorldVehicle {
    const handle = createVehicleModel(vehicleId, config, this.textures.contactShadow);
    handle.group.position.set(x, 0, z);
    handle.group.rotation.y = yaw;
    this.scene.add(handle.group);

    const armorBonus = (config.upgrades.armor - 1) * 35;
    const maxHull = handle.spec.baseArmor + armorBonus;
    const wv: WorldVehicle = {
      id: this.nextEntityId++,
      isPersonal,
      vehicleId,
      handle,
      x,
      y: 0,
      z,
      yaw,
      vx: 0,
      vy: 0,
      vz: 0,
      speed: 0,
      steerAngle: 0,
      hull: maxHull,
      maxHull,
      airTime: 0,
      isTraffic,
      laneAxis: 'z',
      laneDir: 1,
    };
    this.vehicles.push(wv);
    return wv;
  }

  private rebuildPersonalVehicle(x: number, z: number, yaw: number): void {
    const oldIdx = this.vehicles.indexOf(this.personalVehicle);
    const wasDriving = this.activeVehicle === this.personalVehicle;
    this.scene.remove(this.personalVehicle.handle.group);
    if (oldIdx >= 0) this.vehicles.splice(oldIdx, 1);

    const id = this.saveData.activeVehicle;
    const cfg = this.saveData.vehicleConfigs[id];
    const wv = this.spawnVehicle(id, cfg, x, z, yaw, true, false);
    this.personalVehicle = wv;
    if (wasDriving) {
      this.activeVehicle = wv;
    }
  }

  private deployOfficersFromPoliceCar(v: WorldVehicle): void {
    const activePolice = this.enemies.filter((e) => e.type === 'police').length;
    if (activePolice >= 6) return;
    const toSpawn = Math.min(2, 6 - activePolice);
    if (toSpawn <= 0) return;

    v.policeDeployed = true;
    v.policeDeployCd = 18;
    v.speed = 0;

    // Perpendicular right-hand vector to spawn officers directly beside the left & right doors
    const sideX = Math.cos(v.yaw);
    const sideZ = -Math.sin(v.yaw);

    for (let i = 0; i < toSpawn; i++) {
      const sideSign = i === 0 ? -1 : 1;
      const rawX = v.x + sideX * sideSign * 2.15;
      const rawZ = v.z + sideZ * sideSign * 2.15;
      const safe = this.pushOutOfBuildings(rawX, rawZ, 0.72, 0);
      const policeHandle = createPoliceOfficerModel(this.textures.contactShadow);
      const oy = 0;
      policeHandle.group.position.set(safe.x, oy, safe.z);
      policeHandle.group.rotation.y = Math.atan2(this.px - safe.x, this.pz - safe.z);
      this.scene.add(policeHandle.group);

      const maxHp = 95;
      this.enemies.push({
        id: this.nextEntityId++,
        type: 'police',
        mesh: policeHandle.group,
        policeHandle,
        walkPhase: Math.random() * Math.PI * 2,
        muzzleTimer: 0,
        sourceCarId: v.id,
        x: safe.x,
        y: oy,
        z: safe.z,
        vx: sideX * sideSign * 3.8,
        vy: 0,
        vz: sideZ * sideSign * 3.8,
        hp: maxHp,
        maxHp,
        fireCooldown: 0.9 + i * 0.45,
        patrolAnchorX: v.x,
        patrolAnchorZ: v.z,
        phaseOffset: Math.random() * Math.PI * 2,
      });
    }

    this.showToast('Police officers deployed!', 'cyan');
  }

  private initMission(idx: number): void {
    this.missionIndex = idx % 4;
    if (this.missionIndex === 0) {
      this.mission = {
        title: 'Heavy Mech Hunt',
        objective: 'Defeat the Heavy Mech Boss',
        progress: 0,
        total: 1,
        reward: 900,
        targetX: -60,
        targetZ: -24,
      };
    } else if (this.missionIndex === 1) {
      this.mission = {
        title: 'Police Showdown',
        objective: 'Defeat 4 pursuing officers',
        progress: 0,
        total: 4,
        reward: 1100,
        targetX: -30,
        targetZ: 22,
      };
    } else if (this.missionIndex === 2) {
      this.mission = {
        title: 'Crystal Surge',
        objective: 'Collect 2 Vice energy crystals',
        progress: 0,
        total: 2,
        reward: 1200,
        targetX: 132,
        targetZ: 0,
      };
    } else {
      this.mission = {
        title: 'City Lockdown',
        objective: 'Defeat 5 officers or the Boss',
        progress: 0,
        total: 5,
        reward: 1500,
        targetX: 90,
        targetZ: -68,
      };
    }
    this.updateMissionBeaconTarget();
  }

  private updateMissionBeaconTarget(): void {
    if (!this.mission) return;
    if (this.missionIndex === 0 || this.missionIndex === 1 || this.missionIndex === 3) {
      if (this.enemies.length > 0) {
        this.mission.targetX = this.enemies[0].x;
        this.mission.targetZ = this.enemies[0].z;
      }
    } else if (this.missionIndex === 2) {
      const next = this.city.crystals.find((c) => !c.collected);
      if (next) {
        this.mission.targetX = next.x;
        this.mission.targetZ = next.z;
      }
    }
    this.city.missionBeacon.position.set(this.mission.targetX, 0, this.mission.targetZ);
  }

  private advanceMissionProgress(kind: 'enemy' | 'crystal'): void {
    if (!this.mission) return;
    const matches =
      (kind === 'enemy' && (this.missionIndex === 0 || this.missionIndex === 1 || this.missionIndex === 3)) ||
      (kind === 'crystal' && this.missionIndex === 2);
    if (!matches) return;

    this.mission.progress += 1;
    if (this.mission.progress >= this.mission.total) {
      const reward = this.mission.reward;
      this.saveData.cash += reward;
      this.saveData.missionsCompleted += 1;
      this.score += reward;
      this.saveProgress();
      this.audio.playPickup(true);
      this.showToast(`Contract complete · +$${reward.toLocaleString()}`, 'emerald');
      this.initMission(this.missionIndex + 1);
    } else {
      this.updateMissionBeaconTarget();
    }
  }

  private saveProgress(): void {
    if (this.score > this.saveData.bestScore) {
      this.saveData.bestScore = this.score;
    }
    persistSaveData(this.saveData);
  }

  private showToast(text: string, tone: 'cyan' | 'amber' | 'coral' | 'emerald' = 'cyan'): void {
    this.toast = { id: this.toastCounter++, text, tone };
    this.toastTimer = 2.6;
  }

  // --- Public UI Controls ---

  selectState(stateId: StateId): void {
    if (this.selectedState === stateId) {
      this.emitHud();
      return;
    }
    this.selectedState = stateId;
    if (this.city?.cityGroup) {
      this.scene.remove(this.city.cityGroup);
    }
    this.city = buildViceCity(this.scene, this.textures, stateId);
    const showSnowPlay = stateId === 'jammu-kashmir';
    this.snowPilesGroup.visible = showSnowPlay;
    for (const ch of this.snowChildren) {
      ch.handle.group.visible = showSnowPlay;
    }
    if (!showSnowPlay) {
      for (const sb of this.flyingSnowballs) this.scene.remove(sb.mesh);
      this.flyingSnowballs.length = 0;
    }
    this.applyTimeOfDay(this.timeOfDay);
    if (this.phase === 'playing') {
      this.showToast(
        stateId === 'delhi' ? 'Delhi · India Gate, Red Fort & Yamuna' : 'Jammu & Kashmir · Snow Peaks & Dal Lake',
        'cyan'
      );
    }
    this.emitHud();
  }

  selectSeason(season: DelhiSeason): void {
    this.selectedSeason = season;
    this.applyTimeOfDay(this.timeOfDay);
    if (this.phase === 'playing' && this.selectedState === 'delhi') {
      const opt = SEASON_OPTIONS.find((s) => s.id === season);
      this.showToast(`Delhi · ${opt?.name ?? season} (${opt?.weather ?? ''})`, 'amber');
    }
    this.emitHud();
  }

  cycleSeason(): void {
    const order: DelhiSeason[] = ['spring', 'summer', 'monsoon', 'winter'];
    const idx = order.indexOf(this.selectedSeason);
    this.selectSeason(order[(idx + 1) % order.length]);
  }

  startGame(): void {
    this.audio.unlock();
    this.phase = 'playing';
    this.camYaw = this.pyaw + Math.PI;
    this.camPitch = 0.14;
    const rightX = Math.cos(this.camYaw);
    const rightZ = -Math.sin(this.camYaw);
    const dist = 3.05;
    this.camera.position.set(
      this.px + rightX * 0.24 + Math.sin(this.camYaw) * dist * Math.cos(this.camPitch),
      Math.max(0.95, this.py + 1.48 + 0.52 + Math.sin(this.camPitch) * dist * 0.85),
      this.pz + rightZ * 0.24 + Math.cos(this.camYaw) * dist * Math.cos(this.camPitch)
    );
    this.camera.fov = 58;
    this.camera.updateProjectionMatrix();
    this.emitHud();
  }

  setPaused(paused: boolean): void {
    if (this.phase === 'title') return;
    this.phase = paused ? 'paused' : 'playing';
    this.keys.clear();
    this.emitHud();
  }

  openGarage(focus: 'vehicle' | 'hero' = 'vehicle'): void {
    this.audio.unlock();
    if (this.phase === 'title') return;
    this.phase = 'garage';
    this.garageFocus = focus;
    this.keys.clear();
    if (focus === 'hero') {
      this.hero.group.visible = true;
      this.garageOrbitAngle = this.pyaw + 0.45;
    } else {
      const target = this.activeVehicle || this.personalVehicle;
      this.garageOrbitAngle = target.yaw + 0.65;
    }
    this.emitHud();
  }

  setGarageFocus(focus: 'vehicle' | 'hero'): void {
    this.garageFocus = focus;
    if (focus === 'hero') {
      this.hero.group.visible = true;
      this.garageOrbitAngle = this.pyaw + 0.45;
    } else if (this.activeVehicle) {
      this.hero.group.visible = false;
    }
  }

  selectHeroOutfit(id: OutfitId): void {
    this.audio.unlock();
    const preset = HERO_OUTFITS.find((o) => o.id === id);
    if (!preset) return;
    this.saveData.heroOutfit = {
      id: preset.id,
      primaryColor: preset.primaryColor,
      secondaryColor: preset.secondaryColor,
      accentColor: preset.accentColor,
      visorColor: preset.visorColor,
      capeVisible: preset.capeVisible,
    };
    applyHeroOutfit(this.hero, this.saveData.heroOutfit);
    this.saveProgress();
    this.audio.playCustomize();
    this.showToast(`Equipped ${preset.name}`, 'amber');
    this.emitHud();
  }

  updateHeroOutfit(patch: Partial<HeroOutfitConfig>): void {
    this.audio.unlock();
    this.saveData.heroOutfit = { ...this.saveData.heroOutfit, ...patch };
    applyHeroOutfit(this.hero, this.saveData.heroOutfit);
    this.saveProgress();
    this.audio.playCustomize();
    this.emitHud();
  }

  closeGarage(deliverHere = false): void {
    this.phase = 'playing';
    if (this.activeVehicle) {
      this.hero.group.visible = false;
    }
    if (deliverHere) {
      this.summonPersonalVehicle();
    }
    this.emitHud();
  }

  summonPersonalVehicle(): void {
    this.audio.unlock();
    if (this.activeVehicle) {
      // Repair & refresh active ride
      this.activeVehicle.hull = this.activeVehicle.maxHull;
      this.activeVehicle.hitCount = 0;
      this.activeVehicle.broken = false;
      this.activeVehicle.smokeTimer = 0;
      if (this.activeVehicle.detachedMeshes) {
        for (const m of this.activeVehicle.detachedMeshes) {
          m.visible = true;
        }
        this.activeVehicle.detachedMeshes = [];
      }
      this.activeVehicle.detachableParts = undefined;
      this.nitro = 100;
      this.showToast('Vehicle repaired & turbo recharged', 'cyan');
      this.audio.playCustomize();
      return;
    }
    const spawnDist = 6.5;
    let sx = this.px + Math.sin(this.pyaw) * spawnDist;
    let sz = this.pz + Math.cos(this.pyaw) * spawnDist;
    // Push clear of buildings
    const clamped = this.pushOutOfBuildings(sx, sz, 3.0);
    sx = clamped.x;
    sz = clamped.z;
    this.rebuildPersonalVehicle(sx, sz, this.pyaw);
    this.spawnBurst(sx, 1.0, sz, 0x06d6e8, 12);
    this.audio.playVehicleToggle();
    this.showToast(`${this.personalVehicle.handle.spec.name} delivered`, 'cyan');
    this.emitHud();
  }

  toggleMute(): void {
    this.audio.unlock();
    this.audio.setMuted(!this.audio.isMuted());
    this.emitHud();
  }

  cycleTimeOfDay(): void {
    const order: TimeOfDay[] = ['golden', 'noon', 'sunset'];
    const next = order[(order.indexOf(this.timeOfDay) + 1) % order.length];
    this.applyTimeOfDay(next);
    this.showToast(
      next === 'golden' ? 'Gulmarg Alpenglow' : next === 'noon' ? 'Kashmir Winter Day' : 'Srinagar Snow Dusk',
      'amber'
    );
    this.emitHud();
  }

  cycleCameraMode(): void {
    const order: CameraMode[] = ['chase', 'aerial', 'hood'];
    this.cameraMode = order[(order.indexOf(this.cameraMode) + 1) % order.length];
    this.emitHud();
  }

  selectOrBuyVehicle(id: VehicleId): void {
    this.audio.unlock();
    const spec = VEHICLE_SPECS.find((v) => v.id === id);
    if (!spec) return;
    if (!this.saveData.ownedVehicles.includes(id)) {
      if (this.saveData.cash < spec.price) {
        this.showToast(`Need $${(spec.price - this.saveData.cash).toLocaleString()} more`, 'coral');
        return;
      }
      this.saveData.cash -= spec.price;
      this.saveData.ownedVehicles.push(id);
      this.showToast(`Purchased ${spec.name}`, 'emerald');
      this.audio.playPickup(true);
    } else {
      this.audio.playCustomize();
    }
    this.saveData.activeVehicle = id;
    this.saveProgress();
    const pv = this.personalVehicle;
    this.rebuildPersonalVehicle(pv.x, pv.z, pv.yaw);
    this.emitHud();
  }

  updateVehicleConfig(patch: Partial<VehicleConfig>): void {
    this.audio.unlock();
    const id = this.saveData.activeVehicle;
    const current = this.saveData.vehicleConfigs[id];
    const updated: VehicleConfig = { ...current, ...patch, id };
    this.saveData.vehicleConfigs[id] = updated;
    this.saveProgress();
    applyVehicleConfig(this.personalVehicle.handle, updated);
    this.audio.playCustomize();
    this.emitHud();
  }

  upgradeVehicleStat(stat: keyof VehicleUpgrades): void {
    this.audio.unlock();
    const id = this.saveData.activeVehicle;
    const cfg = this.saveData.vehicleConfigs[id];
    const level = cfg.upgrades[stat];
    if (level >= 4) return;
    const cost = UPGRADE_COSTS[level];
    if (this.saveData.cash < cost) {
      this.showToast(`Need $${(cost - this.saveData.cash).toLocaleString()} more`, 'coral');
      return;
    }
    this.saveData.cash -= cost;
    cfg.upgrades = { ...cfg.upgrades, [stat]: level + 1 };
    const armorBonus = (cfg.upgrades.armor - 1) * 35;
    this.personalVehicle.maxHull = this.personalVehicle.handle.spec.baseArmor + armorBonus;
    this.personalVehicle.hull = this.personalVehicle.maxHull;
    this.saveProgress();
    this.audio.playPickup(false);
    this.showToast(`${stat.toUpperCase()} upgraded to Lv ${level + 1}`, 'emerald');
    this.emitHud();
  }

  openShop(): void {
    this.audio.unlock();
    if (this.phase === 'title') return;
    this.phase = 'shop';
    this.keys.clear();
    this.hero.group.visible = true;
    if (!this.activeVehicle && !this.drivingTank && !this.flyingHeli) {
      this.weaponDrawn = true;
      this.syncHeldWeapon();
    }
    this.shopOrbitAngle = this.pyaw - 0.52;
    this.emitHud();
  }

  closeShop(): void {
    this.phase = 'playing';
    this.emitHud();
  }

  openMap(): void {
    this.audio.unlock();
    if (this.phase === 'title') return;
    this.phase = 'map';
    this.keys.clear();
    this.emitHud();
  }

  closeMap(): void {
    this.phase = 'playing';
    this.emitHud();
  }

  fastTravelTo(x: number, z: number, yaw: number): void {
    this.audio.unlock();
    this.phase = 'playing';
    this.px = x;
    this.pz = z;
    this.py = this.getGroundHeightAt(x, z, 0);
    this.pvx = 0;
    this.pvy = 0;
    this.pvz = 0;
    this.pyaw = yaw;
    this.camYaw = yaw + Math.PI;
    if (this.activeVehicle) {
      this.activeVehicle.x = x;
      this.activeVehicle.z = z;
      this.activeVehicle.y = this.py;
      this.activeVehicle.yaw = yaw;
      this.activeVehicle.speed = 0;
    }
    this.spawnBurst(x, this.py + 1.2, z, 0x22f0ff, 14);
    this.audio.playSuperJump();
    this.showToast(`Arrived at ${getDistrictName(x, z, this.selectedState)}`, 'cyan');
    this.emitHud();
  }

  triggerHorn(): void {
    if (this.phase !== 'playing' || !this.activeVehicle) return;
    this.audio.unlock();
    this.audio.playHorn();
    for (const civ of this.civilians) {
      if (Math.hypot(civ.x - this.px, civ.z - this.pz) < 18) civ.fleeTimer = 3.5;
    }
  }

  private syncHeldWeapon(): void {
    if (this.weaponMeshRight && this.weaponMeshRight.parent) {
      this.weaponMeshRight.parent.remove(this.weaponMeshRight);
    }
    this.weaponMeshRight = null;
    if (this.weaponMeshLeft && this.weaponMeshLeft.parent) {
      this.weaponMeshLeft.parent.remove(this.weaponMeshLeft);
    }
    this.weaponMeshLeft = null;

    if (!this.weaponDrawn) {
      this.hero.muzzleFlash.position.set(-0.06, -0.64, 0.14);
      return;
    }
    const id = this.saveData.activeWeapon;
    const compact = id === 'pistol' || id === 'dualpistol' || id === 'repulsor' || id === 'smg';
    const heavy = id === 'minigun' || id === 'rocket';
    const modelScale = id === 'pistol' || id === 'dualpistol' ? 1.0 : compact ? 1.32 : heavy ? 1.18 : 1.22;

    const rightModel = createWeaponModel(id);
    rightModel.scale.multiplyScalar(modelScale);
    rightModel.position.set(-0.06, -0.605, 0.055);
    rightModel.rotation.x = Math.PI / 2;
    this.hero.rightArm.add(rightModel);
    this.weaponMeshRight = rightModel;

    const muzzleReachMap: Record<WeaponId, number> = {
      repulsor: 0.38,
      pistol: 0.44,
      dualpistol: 0.44,
      smg: 0.57,
      shotgun: 0.86,
      autoshotgun: 0.76,
      carbine: 0.90,
      akrifle: 0.90,
      beam: 0.80,
      sniper: 1.23,
      flamer: 0.83,
      plasma: 0.72,
      grenadelauncher: 0.66,
      minigun: 0.98,
      rocket: 1.06,
    };
    this.hero.muzzleFlash.position.set(-0.06, -0.605 - muzzleReachMap[id], 0.11);

    if (id === 'dualpistol') {
      const leftModel = createWeaponModel(id);
      leftModel.position.set(0.06, -0.605, 0.055);
      leftModel.rotation.x = Math.PI / 2;
      this.hero.leftArm.add(leftModel);
      this.weaponMeshLeft = leftModel;
    }
  }

  toggleWeaponDrawn(): void {
    if (this.activeVehicle || this.drivingTank || this.flyingHeli) return;
    this.audio.unlock();
    this.weaponDrawn = !this.weaponDrawn;
    if (this.weaponDrawn) {
      // Gently level pitch into the heroic eye-line street view when pulling out a weapon
      this.camPitch = THREE.MathUtils.clamp(this.camPitch, -0.08, 0.14);
    }
    this.syncHeldWeapon();
    const spec = WEAPONS.find((w) => w.id === this.saveData.activeWeapon) || WEAPONS[0];
    this.audio.playCustomize();
    this.showToast(
      this.weaponDrawn ? `Equipped ${spec.name} · Click/F Fire · T Holster` : 'Weapon holstered',
      this.weaponDrawn ? 'cyan' : 'emerald'
    );
    this.emitHud();
  }

  cycleWeapon(dir: 1 | -1 = 1): void {
    if (this.activeVehicle || this.drivingTank || this.flyingHeli) return;
    this.audio.unlock();
    const owned = WEAPONS.filter((w) => this.saveData.ownedWeapons.includes(w.id));
    if (owned.length === 0) return;
    const idx = Math.max(0, owned.findIndex((w) => w.id === this.saveData.activeWeapon));
    const next = owned[(idx + dir + owned.length) % owned.length];
    this.saveData.activeWeapon = next.id;
    this.weaponDrawn = true;
    this.syncHeldWeapon();
    this.saveProgress();
    this.audio.playCustomize();
    this.showToast(`${next.name} (${next.category.toUpperCase()})`, 'cyan');
    this.emitHud();
  }

  buyOrSelectWeapon(id: WeaponId): void {
    this.audio.unlock();
    const spec = WEAPONS.find((w) => w.id === id);
    if (!spec) return;
    if (!this.saveData.ownedWeapons.includes(id)) {
      if (this.saveData.cash < spec.price) {
        this.showToast(`Need $${(spec.price - this.saveData.cash).toLocaleString()} more`, 'coral');
        return;
      }
      this.saveData.cash -= spec.price;
      this.saveData.ownedWeapons.push(id);
      this.audio.playPickup(true);
      this.showToast(`Unlocked ${spec.name}`, 'emerald');
    } else {
      this.audio.playCustomize();
    }
    this.saveData.activeWeapon = id;
    this.weaponDrawn = true;
    this.syncHeldWeapon();
    this.saveProgress();
    this.emitHud();
  }

  upgradeHeroStat(stat: keyof HeroStats): void {
    this.audio.unlock();
    const lvl = this.saveData.heroStats[stat];
    if (lvl >= 4) return;
    const cost = HERO_STAT_COSTS[lvl];
    if (this.saveData.cash < cost) {
      this.showToast(`Need $${(cost - this.saveData.cash).toLocaleString()} more`, 'coral');
      return;
    }
    this.saveData.cash -= cost;
    this.saveData.heroStats = { ...this.saveData.heroStats, [stat]: lvl + 1 };
    if (stat === 'maxHealth') {
      this.maxHealth = 100 + (this.saveData.heroStats.maxHealth - 1) * 35;
      this.health = this.maxHealth;
    }
    this.saveProgress();
    this.audio.playPickup(false);
    this.showToast(`Upgraded to Lv ${lvl + 1}`, 'emerald');
    this.emitHud();
  }

  buyMedkit(): void {
    this.audio.unlock();
    if (this.saveData.cash < MEDKIT_COST) {
      this.showToast(`Need $${MEDKIT_COST} for Medkit`, 'coral');
      return;
    }
    this.saveData.cash -= MEDKIT_COST;
    this.health = this.maxHealth;
    this.energy = this.maxEnergy;
    this.saveProgress();
    this.audio.playPickup(false);
    this.showToast('Full Armor & Energy restored', 'emerald');
    this.emitHud();
  }

  clearWantedStars(): void {
    this.audio.unlock();
    if (this.saveData.cash < CLEAR_WANTED_COST) {
      this.showToast(`Need $${CLEAR_WANTED_COST} to clear stars`, 'coral');
      return;
    }
    this.saveData.cash -= CLEAR_WANTED_COST;
    this.threatLevel = 0;
    this.saveProgress();
    this.audio.playCustomize();
    this.showToast('Wanted Stars cleared', 'cyan');
    this.emitHud();
  }

  triggerSuperPunch(): void {
    if (this.phase !== 'playing' || this.activeVehicle) return;
    this.audio.unlock();
    this.performSuperPunch();
  }

  triggerKick(): void {
    if (this.phase !== 'playing' || this.activeVehicle) return;
    this.audio.unlock();
    this.performKick();
  }

  toggleRunMode(): void {
    if (this.phase !== 'playing' || this.activeVehicle) return;
    this.audio.unlock();
    this.runMode = !this.runMode;
    this.emitHud();
  }

  triggerRepulsor(): void {
    if (this.phase !== 'playing' || this.activeVehicle || this.repulsorCooldown > 0) return;
    this.audio.unlock();
    this.fireRepulsorBlast();
  }

  triggerShockwave(): void {
    if (this.phase !== 'playing' || this.activeVehicle || this.shockwaveCooldown > 0) return;
    this.audio.unlock();
    this.activateShockwavePulse();
  }

  triggerVehicleToggle(): void {
    if (this.phase !== 'playing') return;
    this.audio.unlock();
    this.handleVehicleToggle();
  }

  triggerSuperJump(): void {
    if (this.phase !== 'playing' || this.activeVehicle) return;
    this.audio.unlock();
    this.jumpPressedThisFrame = true;
    this.jumpHeld = true;
    setTimeout(() => (this.jumpHeld = false), 420);
  }

  triggerGrenade(): void {
    if (this.phase !== 'playing' || this.activeVehicle || this.drivingTank || this.flyingHeli) return;
    this.audio.unlock();
    this.throwGrenade();
  }

  cycleRadio(): void {
    this.audio.unlock();
    const order: RadioStation[] = ['synthwave', 'coastal', 'pulse', 'off'];
    this.radioStation = order[(order.indexOf(this.radioStation) + 1) % order.length];
    this.radioAccum = 0;
    this.showToast(
      this.radioStation === 'off' ? 'Radio Off' : `Vice Radio · ${this.radioStation.toUpperCase()}`,
      'cyan'
    );
    this.emitHud();
  }

  upgradeSkill(skill: keyof HeroSkills): void {
    this.audio.unlock();
    if (this.saveData.skillPoints <= 0) {
      this.showToast('Earn XP to get Skill Points', 'amber');
      return;
    }
    if (this.saveData.heroSkills[skill] >= 5) return;
    this.saveData.skillPoints -= 1;
    this.saveData.heroSkills = {
      ...this.saveData.heroSkills,
      [skill]: this.saveData.heroSkills[skill] + 1,
    };
    this.saveProgress();
    this.audio.playLevelUp();
    this.showToast(`Skill upgraded: ${skill.toUpperCase()}`, 'emerald');
    this.emitHud();
  }

  buyGrenades(): void {
    this.audio.unlock();
    if (this.saveData.cash < GRENADE_PACK_COST) {
      this.showToast(`Need $${GRENADE_PACK_COST} for Grenades`, 'coral');
      return;
    }
    this.saveData.cash -= GRENADE_PACK_COST;
    this.saveData.grenades = MAX_GRENADES;
    this.saveProgress();
    this.audio.playPickup(false);
    this.showToast('Grenades refilled', 'emerald');
    this.emitHud();
  }

  private awardXp(amount: number): void {
    this.saveData.xp += amount;
    let needed = xpNeededForLevel(this.saveData.level);
    while (this.saveData.xp >= needed) {
      this.saveData.xp -= needed;
      this.saveData.level += 1;
      this.saveData.skillPoints += 1;
      this.health = this.maxHealth;
      this.audio.playLevelUp();
      this.spawnBurst(this.px, this.py + 1.4, this.pz, 0xfacc15, 22);
      this.showToast(`LEVEL ${this.saveData.level}! +1 Skill Point`, 'amber');
      needed = xpNeededForLevel(this.saveData.level);
    }
  }

  private startArenaWave(): void {
    this.waveActive = true;
    this.waveNumber += 1;
    this.spawnBossMech(this.city.arenaCenter.x - 4, this.city.arenaCenter.z + 4);
    this.audio.playShockwave();
    this.showToast(`Boss Wave ${this.waveNumber} started!`, 'coral');
    this.emitHud();
  }

  private startStreetRace(): void {
    this.raceActive = true;
    this.raceCheckpoint = 0;
    this.raceTimeLeft = 42;
    const [gx, gz] = this.raceCheckpoints[0];
    this.city.raceGate.position.set(gx, 4.0, gz);
    this.city.raceGate.visible = true;
    this.audio.playPickup(true);
    this.showToast('Street Race GO! Hit 6 cyan gates!', 'cyan');
    this.emitHud();
  }

  private throwGrenade(): void {
    if (this.saveData.grenades <= 0) {
      this.showToast('Out of grenades — refill in Shop [B]', 'coral');
      return;
    }
    this.saveData.grenades -= 1;
    this.saveProgress();
    const gm = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 1.5 })
    );
    const ox = this.px + Math.sin(this.pyaw) * 0.9;
    const oy = this.py + 1.5;
    const oz = this.pz + Math.cos(this.pyaw) * 0.9;
    gm.position.set(ox, oy, oz);
    this.scene.add(gm);
    this.grenades.push({
      mesh: gm,
      x: ox,
      y: oy,
      z: oz,
      vx: Math.sin(this.pyaw) * 20,
      vy: 11.5,
      vz: Math.cos(this.pyaw) * 20,
      fuse: 1.35,
    });
    this.audio.playSuperJump();
    this.emitHud();
  }

  // --- Event Binding ---

  private onKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      e.preventDefault();
    }
    this.audio.unlock();

    if (code === 'KeyG' && this.phase !== 'title') {
      if (this.phase === 'garage') this.closeGarage(false);
      else this.openGarage('vehicle');
      return;
    }
    if (code === 'KeyO' && this.phase !== 'title') {
      if (this.phase === 'garage' && this.garageFocus === 'hero') this.closeGarage(false);
      else this.openGarage('hero');
      return;
    }
    if (code === 'KeyB' && this.phase !== 'title') {
      if (this.phase === 'shop') this.closeShop();
      else this.openShop();
      return;
    }
    if (code === 'KeyM' && this.phase !== 'title') {
      if (this.phase === 'map') this.closeMap();
      else this.openMap();
      return;
    }
    if (code === 'Escape') {
      if (this.phase === 'garage') this.closeGarage(false);
      else if (this.phase === 'shop') this.closeShop();
      else if (this.phase === 'map') this.closeMap();
      else if (this.phase === 'playing') this.setPaused(true);
      else if (this.phase === 'paused') this.setPaused(false);
      return;
    }
    if (this.phase !== 'playing' || this.isDead) return;
    if (code === 'KeyX') this.performSuperPunch();
    else if (code === 'KeyK') this.performKick();
    else if (code === 'KeyN') this.cycleRadio();

    if (!this.keys.has(code)) {
      if (code === 'Space') {
        this.jumpPressedThisFrame = true;
        this.jumpHeld = true;
      } else if (code === 'KeyE') {
        if (this.drivingTank || this.flyingHeli || this.activeVehicle) {
          this.handleVehicleToggle();
        } else if (this.nearAtm && this.nearAtm.cooldown <= 0) {
          this.collectAtm(this.nearAtm);
        } else if (this.nearArena && !this.waveActive) {
          this.startArenaWave();
        } else if (this.nearRace && !this.raceActive) {
          this.startStreetRace();
        } else {
          this.handleVehicleToggle();
        }
      } else if (code === 'KeyF') {
        if (this.drivingTank) this.fireTankShell();
        else if (this.flyingHeli) this.fireHeliRocket();
        else if (this.activeVehicle) this.fireVehicleBlaster(this.activeVehicle);
        else if (this.weaponDrawn) this.fireRepulsorBlast();
        else this.performSuperPunch();
      } else if (code === 'KeyT') {
        this.toggleWeaponDrawn();
      } else if (code === 'KeyQ' && !this.flyingHeli) {
        this.cycleWeapon(1);
      } else if (/^Digit[0-9]$/.test(code)) {
        const d = Number(code.replace('Digit', ''));
        const idx = d === 0 ? 9 : d - 1;
        const spec = WEAPONS[idx];
        if (spec) {
          if (this.saveData.ownedWeapons.includes(spec.id)) {
            this.saveData.activeWeapon = spec.id;
            this.weaponDrawn = true;
            this.syncHeldWeapon();
            this.saveProgress();
            this.audio.playCustomize();
            this.showToast(`Equipped ${spec.name}`, 'cyan');
            this.emitHud();
          } else {
            this.showToast(`${spec.name} locked · Shop [B] ($${spec.price.toLocaleString()})`, 'amber');
          }
        }
      } else if (code === 'KeyJ') {
        this.triggerHorn();
      } else if (code === 'KeyR') {
        this.summonPersonalVehicle();
      } else if (code === 'KeyC') {
        this.cycleCameraMode();
      } else if (code === 'KeyV') {
        this.cycleTimeOfDay();
      } else if (code === 'KeyL' && this.selectedState === 'delhi') {
        this.cycleSeason();
      }
    }
    this.keys.add(code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
    if (e.code === 'Space') this.jumpHeld = false;
  };

  private onPointerDown = (e: PointerEvent): void => {
    if (e.button !== 0 && e.button !== 2) return;
    this.audio.unlock();
    this.isPointerDragging = true;
    this.pointerDownX = e.clientX;
    this.pointerDownY = e.clientY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.pointerMovedDist = 0;
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.isPointerDragging) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.pointerMovedDist += Math.hypot(dx, dy);

    if (this.phase === 'garage') {
      this.garageOrbitAngle -= dx * 0.008;
      return;
    }
    if (this.phase === 'shop') {
      this.shopOrbitAngle -= dx * 0.008;
      return;
    }
    if (this.phase === 'playing') {
      const minPitch = this.weaponDrawn && !this.activeVehicle ? -0.52 : -0.06;
      const maxPitch = this.weaponDrawn && !this.activeVehicle ? 0.78 : 0.78;
      const sens = this.weaponDrawn && this.saveData.activeWeapon === 'sniper' ? 0.0028 : 0.0052;
      this.camYaw -= dx * sens;
      this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * (sens * 0.9), minPitch, maxPitch);
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (!this.isPointerDragging) return;
    this.isPointerDragging = false;
    // Quick click on canvas fires drawn weapon (or punches if unarmed)
    if (e.button === 0 && this.phase === 'playing' && !this.isDead && this.pointerMovedDist < 8) {
      if (this.drivingTank) this.fireTankShell();
      else if (this.flyingHeli) this.fireHeliRocket();
      else if (this.activeVehicle) this.fireVehicleBlaster(this.activeVehicle);
      else if (this.weaponDrawn) this.fireRepulsorBlast();
      else this.performSuperPunch();
    }
  };

  private onResize = (): void => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private onContextLostEvent = (e: Event): void => {
    e.preventDefault();
    this.onContextLost?.();
  };

  private bindEvents(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('resize', this.onResize);
    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    canvas.addEventListener('webglcontextlost', this.onContextLostEvent);
  }

  // --- Gameplay Actions (Zero Rope, Zero Kick!) ---

  private handleVehicleToggle(): void {
    if (this.drivingTank) {
      this.drivingTank = false;
      this.px = this.tank.x + Math.cos(this.tank.yaw) * 3.8;
      this.pz = this.tank.z - Math.sin(this.tank.yaw) * 3.8;
      this.py = Math.max(0, this.tank.y);
      this.hero.group.visible = true;
      this.audio.playVehicleToggle();
      this.emitHud();
      return;
    }
    if (this.flyingHeli) {
      this.flyingHeli = false;
      this.px = this.heli.x + 3.2;
      this.pz = this.heli.z;
      this.py = Math.max(0, this.heli.y);
      this.hero.group.visible = true;
      this.audio.playVehicleToggle();
      this.emitHud();
      return;
    }
    if (this.activeVehicle) {
      const v = this.activeVehicle;
      const sideX = Math.cos(v.yaw) * (v.handle.spec.width * 0.9 + 1.1);
      const sideZ = -Math.sin(v.yaw) * (v.handle.spec.width * 0.9 + 1.1);
      this.px = v.x + sideX;
      this.pz = v.z + sideZ;
      this.py = Math.max(0, v.y);
      this.pyaw = v.yaw;
      this.pvx = 0;
      this.pvy = 0;
      this.pvz = 0;
      this.activeVehicle = null;
      this.hero.group.visible = true;
      this.audio.playVehicleToggle();
      this.emitHud();
      return;
    }

    // Check Tank & Attack Helicopter first!
    if (Math.hypot(this.tank.x - this.px, this.tank.z - this.pz) < 6.4) {
      this.drivingTank = true;
      this.hero.group.visible = false;
      this.isGliding = false;
      this.audio.playVehicleToggle();
      this.showToast('Driving Battle Tank · Click/F Cannon', 'amber');
      this.emitHud();
      return;
    }
    if (Math.hypot(this.heli.x - this.px, this.heli.z - this.pz) < 6.8 && Math.abs(this.heli.y - this.py) < 5) {
      this.flyingHeli = true;
      this.hero.group.visible = false;
      this.isGliding = false;
      this.audio.playVehicleToggle();
      this.showToast('Flying Attack Heli · Space Up · Q Down', 'cyan');
      this.emitHud();
      return;
    }

    if (this.nearVehicle) {
      this.activeVehicle = this.nearVehicle;
      this.activeVehicle.isTraffic = false;
      this.hero.group.visible = false;
      this.isGliding = false;
      this.audio.playVehicleToggle();
      this.showToast(`Driving ${this.activeVehicle.handle.spec.name}`, 'cyan');
      this.emitHud();
    }
  }

  private fireTankShell(): void {
    if (this.tank.fireCd > 0) return;
    this.tank.fireCd = 0.72;
    this.audio.playExplosion();
    this.camShake = 0.45;
    const totalYaw = this.tank.yaw + this.tank.turretYaw;
    const ox = this.tank.x + Math.sin(totalYaw) * 5.2;
    const oy = this.tank.y + 2.05;
    const oz = this.tank.z + Math.cos(totalYaw) * 5.2;
    const mesh = new THREE.Mesh(this.playerBoltGeo, new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
    mesh.scale.setScalar(2.4);
    mesh.position.set(ox, oy, oz);
    this.scene.add(mesh);
    this.spawnBurst(ox, oy, oz, 0xffb703, 12);
    this.projectiles.push({
      mesh,
      x: ox,
      y: oy,
      z: oz,
      vx: Math.sin(totalYaw) * 68,
      vy: 1.5,
      vz: Math.cos(totalYaw) * 68,
      fromPlayer: true,
      life: 2.0,
      damage: 165,
      explosiveRadius: 12,
    });
  }

  private fireHeliRocket(): void {
    if (this.heli.fireCd > 0) return;
    this.heli.fireCd = 0.45;
    this.audio.playExplosion();
    this.camShake = 0.28;
    const dx = Math.sin(this.heli.yaw);
    const dz = Math.cos(this.heli.yaw);
    const ox = this.heli.x + dx * 3.0;
    const oy = this.heli.y + 1.1;
    const oz = this.heli.z + dz * 3.0;
    const mesh = new THREE.Mesh(this.playerBoltGeo, new THREE.MeshBasicMaterial({ color: 0xff6b4a }));
    mesh.scale.setScalar(1.8);
    mesh.position.set(ox, oy, oz);
    this.scene.add(mesh);
    this.projectiles.push({
      mesh,
      x: ox,
      y: oy,
      z: oz,
      vx: dx * 72,
      vy: -14,
      vz: dz * 72,
      fromPlayer: true,
      life: 2.2,
      damage: 130,
      explosiveRadius: 11,
    });
  }

  private collectAtm(atm: { mesh: THREE.Group; x: number; z: number; cooldown: number }): void {
    atm.cooldown = 45;
    const bonus = 350;
    this.saveData.cash += bonus;
    this.score += bonus;
    this.threatLevel = Math.min(5, this.threatLevel + 0.35);
    this.threatDecayTimer = 11;
    this.saveProgress();
    this.audio.playPickup(true);
    this.spawnBurst(atm.x, 1.5, atm.z, 0x34d399, 16);
    this.showToast(`ATM Bonus · +$${bonus}`, 'emerald');
    this.emitHud();
  }

  private fireVehicleBlaster(v: WorldVehicle): void {
    if (this.repulsorCooldown > 0) return;
    this.repulsorCooldown = 0.24;
    this.audio.playRepulsor();
    this.camShake = 0.1;
    const dirX = Math.sin(v.yaw);
    const dirZ = Math.cos(v.yaw);
    const ox = v.x + dirX * (v.handle.spec.length * 0.52);
    const oz = v.z + dirZ * (v.handle.spec.length * 0.52);
    const oy = v.y + 1.05;
    const mesh = new THREE.Mesh(this.playerBoltGeo, this.playerBoltMat);
    mesh.scale.setScalar(1.3);
    mesh.position.set(ox, oy, oz);
    this.scene.add(mesh);
    this.projectiles.push({
      mesh,
      x: ox,
      y: oy,
      z: oz,
      vx: dirX * 82 + v.vx * 0.35,
      vy: 0,
      vz: dirZ * 82 + v.vz * 0.35,
      fromPlayer: true,
      life: 1.05,
      damage: 45,
    });
  }

  // 3-Hit Close-Range Boxing Combo: Left Jab -> Right Cross -> Heavy Uppercut Finisher
  private performSuperPunch(): void {
    // Allow snappy chaining once the active punch passes follow-through peak
    if (this.punchTimer > this.punchDuration * 0.42 || this.kickTimer > this.kickDuration * 0.45) return;

    this.kickTimer = 0;
    this.kickHitPending = false;
    this.punchStep = this.punchResetTimer > 0 ? (this.punchStep + 1) % 3 : 0;
    const durations = [0.28, 0.32, 0.44];
    this.punchDuration = durations[this.punchStep];
    this.punchTimer = this.punchDuration;
    this.punchResetTimer = 1.15;
    this.punchHitPending = true;
    this.blastAnimTimer = this.punchDuration;
    this.repulsorCooldown = 0.14;

    // Gentle auto-face toward closest enemy or car right in front so strikes land reliably
    this.autoFaceMeleeTarget(7.6);

    // Crisp forward lunge impulse matching each combo strike
    const lunge = this.punchStep === 0 ? 5.8 : this.punchStep === 1 ? 8.2 : 11.4;
    this.pvx += Math.sin(this.pyaw) * lunge;
    this.pvz += Math.cos(this.pyaw) * lunge;
    if (this.punchStep === 2 && this.grounded) {
      this.pvy = Math.max(this.pvy, 3.2);
    }
  }

  private performKick(): void {
    if (this.kickTimer > this.kickDuration * 0.38 || this.punchTimer > this.punchDuration * 0.55) return;

    this.punchTimer = 0;
    this.punchHitPending = false;
    this.kickTimer = this.kickDuration;
    this.kickHitPending = true;
    this.blastAnimTimer = this.kickDuration;
    this.repulsorCooldown = 0.18;

    this.autoFaceMeleeTarget(8.4);

    // Explosive forward lunge into the kick
    this.pvx += Math.sin(this.pyaw) * 10.6;
    this.pvz += Math.cos(this.pyaw) * 10.6;
    if (this.grounded) {
      this.pvy = Math.max(this.pvy, 2.2);
    }
  }

  private autoFaceMeleeTarget(maxDist: number): void {
    let bestDist = maxDist;
    let aimYaw: number | null = null;
    for (const en of this.enemies) {
      const dx = en.x - this.px;
      const dz = en.z - this.pz;
      const d = Math.hypot(dx, dz);
      if (d < bestDist && Math.abs(en.y - this.py) < 4.5) {
        bestDist = d;
        aimYaw = Math.atan2(dx, dz);
      }
    }
    if (aimYaw === null) {
      for (const v of this.vehicles) {
        if (v === this.activeVehicle) continue;
        const dx = v.x - this.px;
        const dz = v.z - this.pz;
        const d = Math.hypot(dx, dz);
        if (d < bestDist + 1.4 && Math.abs(v.y - this.py) < 4.5) {
          bestDist = d;
          aimYaw = Math.atan2(dx, dz);
        }
      }
    }
    if (aimYaw !== null) this.pyaw = aimYaw;
  }

  private knockbackCars(
    fx: number,
    fz: number,
    hitRadius: number,
    force: number,
    lift: number,
    spin: number
  ): boolean {
    let hitAny = false;
    const fwdX = Math.sin(this.pyaw);
    const fwdZ = Math.cos(this.pyaw);
    for (const v of this.vehicles) {
      if (v === this.activeVehicle) continue;
      const dist = Math.hypot(v.x - fx, v.z - fz);
      if (dist < hitRadius + 2.1 && Math.abs(v.y - this.py) < 4.5) {
        const dx = v.x - this.px;
        const dz = v.z - this.pz;
        const dLen = Math.max(0.01, Math.hypot(dx, dz));
        let nx = dx / dLen * 0.72 + fwdX * 0.28;
        let nz = dz / dLen * 0.72 + fwdZ * 0.28;
        const nLen = Math.max(0.01, Math.hypot(nx, nz));
        nx /= nLen;
        nz /= nLen;

        v.knockVx = nx * force;
        v.knockVz = nz * force;
        v.knockVy = Math.max(v.knockVy ?? 0, lift);
        v.knockSpin = (Math.random() > 0.5 ? 1 : -1) * spin;
        v.knockTimer = 1.85;
        v.speed = 0;
        v.isTraffic = false;
        if (v.isPolice) {
          this.threatLevel = Math.max(this.threatLevel, 1.0);
          this.threatDecayTimer = 11;
          if (!v.policeDeployed && !v.broken) {
            this.deployOfficersFromPoliceCar(v);
          }
        }
        this.damageVehicle(v, 1);
        hitAny = true;
      }
    }
    return hitAny;
  }

  private applyKickImpact(): void {
    const reach = 2.65;
    const hitRadius = 5.4;
    const fx = this.px + Math.sin(this.pyaw) * reach;
    const fz = this.pz + Math.cos(this.pyaw) * reach;
    const fy = this.py + 1.05;

    this.audio.playImpact(true);
    this.camShake = 0.36;

    const hitCar = this.knockbackCars(fx, fz, hitRadius, 52, 12.0, 5.4);
    let landedHit = hitCar;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const en = this.enemies[i];
      if (Math.hypot(en.x - fx, en.z - fz) < hitRadius && Math.abs(en.y - this.py) < 4.5) {
        const dLen = Math.max(0.01, Math.hypot(en.x - this.px, en.z - this.pz));
        en.vx += ((en.x - this.px) / dLen) * 48;
        en.vz += ((en.z - this.pz) / dLen) * 48;
        en.vy = Math.max(en.vy, 7.5);
        this.damageEnemy(i, 78);
        landedHit = true;
      }
    }
    for (const sp of this.city.streetProps) {
      if (sp.alive && Math.hypot(sp.x - fx, sp.z - fz) < hitRadius * 0.9) {
        this.smashProp(sp);
        landedHit = true;
      }
    }
    if (landedHit) {
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
      });
      const ringMesh = new THREE.Mesh(this.shockGeo, ringMat);
      ringMesh.position.set(fx, Math.max(0.28, fy), fz);
      ringMesh.rotation.y = this.pyaw;
      this.scene.add(ringMesh);
      this.shockwaves.push({
        mesh: ringMesh,
        radius: 0.45,
        maxRadius: 5.8,
        life: 0.28,
        maxLife: 0.28,
      });
    }
  }

  private applyPunchImpact(): void {
    const step = this.punchStep;
    const isFinisher = step === 2;
    const isCross = step === 1;
    const dmg = isFinisher ? 92 : isCross ? 64 : 46;
    const knock = isFinisher ? 38 : isCross ? 28 : 18;
    const reach = isFinisher ? 2.6 : 2.15;
    const hitRadius = isFinisher ? 5.2 : 4.4;
    const ringRadius = isFinisher ? 6.2 : isCross ? 4.2 : 2.8;
    const burstColor = isFinisher ? 0xff7b29 : isCross ? 0xffb703 : 0xffe29a;

    this.audio.playImpact(true);
    this.camShake = isFinisher ? 0.42 : isCross ? 0.28 : 0.16;

    const fx = this.px + Math.sin(this.pyaw) * reach;
    const fz = this.pz + Math.cos(this.pyaw) * reach;
    const fy = this.py + (isFinisher ? 1.55 : 1.28);

    // Launch any car caught in the punch straight away!
    const carForce = isFinisher ? 44 : isCross ? 34 : 26;
    const carLift = isFinisher ? 10.5 : isCross ? 7.2 : 4.8;
    const carSpin = isFinisher ? 4.6 : isCross ? 3.2 : 2.2;
    const hitCar = this.knockbackCars(fx, fz, hitRadius, carForce, carLift, carSpin);

    // Expanding kinetic punch ring only at contact if we hit something (no floating blocks)
    let landedHit = hitCar;
    if (!landedHit) {
      for (const en of this.enemies) {
        if (Math.hypot(en.x - fx, en.z - fz) < hitRadius && Math.abs(en.y - this.py) < 4.5) {
          landedHit = true;
          break;
        }
      }
    }
    if (!landedHit) {
      for (const sp of this.city.streetProps) {
        if (sp.alive && Math.hypot(sp.x - fx, sp.z - fz) < hitRadius * 0.85) {
          landedHit = true;
          break;
        }
      }
    }
    if (landedHit) {
      const ringMat = new THREE.MeshBasicMaterial({
        color: burstColor,
        transparent: true,
        opacity: isFinisher ? 0.78 : 0.58,
        side: THREE.DoubleSide,
      });
      const ringMesh = new THREE.Mesh(this.shockGeo, ringMat);
      ringMesh.position.set(fx, Math.max(0.28, fy - 0.1), fz);
      ringMesh.rotation.y = this.pyaw;
      if (isFinisher) {
        ringMesh.rotation.x = 0.25;
      }
      this.scene.add(ringMesh);
      this.shockwaves.push({
        mesh: ringMesh,
        radius: 0.4,
        maxRadius: ringRadius,
        life: isFinisher ? 0.3 : 0.2,
        maxLife: isFinisher ? 0.3 : 0.2,
      });
    }

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const en = this.enemies[i];
      const dist = Math.hypot(en.x - fx, en.z - fz);
      if (dist < hitRadius && Math.abs(en.y - this.py) < 4.5) {
        const dLen = Math.max(0.01, Math.hypot(en.x - this.px, en.z - this.pz));
        const nx = (en.x - this.px) / dLen;
        const nz = (en.z - this.pz) / dLen;
        en.vx += nx * knock;
        en.vz += nz * knock;
        this.damageEnemy(i, dmg);
      }
    }
    // Smash nearby street props & wooden crates
    for (const sp of this.city.streetProps) {
      if (sp.alive && Math.hypot(sp.x - fx, sp.z - fz) < hitRadius * 0.85) {
        this.smashProp(sp);
      }
    }
  }

  private fireRepulsorBlast(): void {
    const weapon = WEAPONS.find((w) => w.id === this.saveData.activeWeapon) || WEAPONS[0];
    if (this.repulsorCooldown > 0 || this.energy < weapon.energyCost) return;
    this.repulsorCooldown = weapon.cooldown;
    this.energy = Math.max(0, this.energy - weapon.energyCost);
    this.blastAnimTimer = 0.22;
    this.muzzleTimer = 0.085;
    this.weaponRecoil = Math.min(1, this.weaponRecoil + (weapon.fireStyle === 'spread' || weapon.fireStyle === 'explosive' ? 0.95 : 0.45));
    if (weapon.fireStyle === 'explosive' || weapon.fireStyle === 'grenade') {
      this.audio.playExplosion();
    } else {
      this.audio.playRepulsor();
    }

    this.camera.getWorldDirection(_v1).normalize();
    // Screen-right / anatomical right hand offset when hero faces (sin(pyaw), cos(pyaw))
    const rightX = -Math.cos(this.pyaw);
    const rightZ = Math.sin(this.pyaw);
    const originX = this.px + Math.sin(this.pyaw) * 1.15 + rightX * 0.36;
    const originY = this.py + 1.44;
    const originZ = this.pz + Math.cos(this.pyaw) * 1.15 + rightZ * 0.36;

    // Converge shot straight from gun muzzle toward the exact 3D point down the center reticle!
    const aimTargetX = this.camera.position.x + _v1.x * 50;
    const aimTargetY = this.camera.position.y + _v1.y * 50;
    const aimTargetZ = this.camera.position.z + _v1.z * 50;
    const cDx = aimTargetX - originX;
    const cDy = aimTargetY - originY;
    const cDz = aimTargetZ - originZ;
    const cLen = Math.max(0.001, Math.hypot(cDx, cDy, cDz));
    let dirX = cDx / cLen;
    let dirY = cDy / cLen;
    let dirZ = cDz / cLen;

    // Gentle aim-assist snap when an enemy is right near the center crosshair
    let bestScore = Infinity;
    let targetEnemy: EnemyActor | null = null;
    const maxLockDist = weapon.id === 'sniper' ? 115 : 68;
    for (const en of this.enemies) {
      const dx = en.x - originX;
      const dy = en.y + 1.1 - originY;
      const dz = en.z - originZ;
      const dist = Math.hypot(dx, dy, dz);
      if (dist < maxLockDist) {
        const dot = (dx * dirX + dy * dirY + dz * dirZ) / Math.max(0.001, dist);
        if (dot > 0.92 && dist < bestScore) {
          bestScore = dist;
          targetEnemy = en;
        }
      }
    }
    if (targetEnemy) {
      const tx = targetEnemy.x - originX;
      const ty = targetEnemy.y + 1.1 - originY;
      const tz = targetEnemy.z - originZ;
      const len = Math.max(0.001, Math.hypot(tx, ty, tz));
      dirX = tx / len;
      dirY = ty / len;
      dirZ = tz / len;
    }

    // Scare nearby civilians
    for (const civ of this.civilians) {
      if (Math.hypot(civ.x - this.px, civ.z - this.pz) < 20) civ.fleeTimer = 5;
    }

    const dmgBonus = 1 + this.saveData.heroSkills.damage * 0.14;
    const dmg = Math.round(weapon.damage * dmgBonus);
    const colHex = new THREE.Color(weapon.color).getHex();

    if (weapon.fireStyle === 'beam') {
      const range = weapon.id === 'sniper' ? 115 : 60;
      const endX = targetEnemy ? targetEnemy.x : originX + dirX * range;
      const endY = targetEnemy ? targetEnemy.y + 1.1 : originY + dirY * range;
      const endZ = targetEnemy ? targetEnemy.z : originZ + dirZ * range;
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(originX, originY, originZ),
        new THREE.Vector3(endX, endY, endZ),
      ]);
      const line = new THREE.Line(
        lineGeo,
        new THREE.LineBasicMaterial({ color: colHex, transparent: true, opacity: 1 })
      );
      this.scene.add(line);
      this.beams.push({ line, life: weapon.id === 'sniper' ? 0.28 : 0.16, maxLife: weapon.id === 'sniper' ? 0.28 : 0.16 });
      if (targetEnemy) {
        const ei = this.enemies.indexOf(targetEnemy);
        if (ei >= 0) this.damageEnemy(ei, dmg);
      } else {
        this.spawnBurst(endX, endY, endZ, colHex, weapon.id === 'sniper' ? 10 : 6);
      }
      this.camShake = weapon.id === 'sniper' ? 0.22 : 0.1;
      return;
    }

    const baseYaw = Math.atan2(dirX, dirZ);
    const pellets = weapon.pellets ?? 1;
    const spread = weapon.spread ?? 0;
    const speed = weapon.speed ?? 82;

    if (weapon.fireStyle === 'spread' || weapon.fireStyle === 'burst') {
      const boltMat = new THREE.MeshBasicMaterial({ color: weapon.color });
      for (let i = 0; i < pellets; i++) {
        const offset = pellets === 1 ? 0 : (i - (pellets - 1) / 2) * spread;
        const ang = baseYaw + offset + (Math.random() - 0.5) * 0.015;
        const isBullet = weapon.fireStyle === 'burst';
        const mesh: THREE.Object3D = isBullet
          ? createBulletModel()
          : new THREE.Mesh(this.playerBoltGeo, boltMat);
        if (isBullet) {
          mesh.scale.setScalar(0.75);
          mesh.position.set(originX, originY, originZ);
          mesh.lookAt(originX + Math.sin(ang), originY + dirY, originZ + Math.cos(ang));
        } else {
          mesh.scale.setScalar(0.85);
          mesh.position.set(originX, originY, originZ);
        }
        this.scene.add(mesh);
        this.projectiles.push({
          mesh,
          x: originX,
          y: originY,
          z: originZ,
          vx: Math.sin(ang) * speed,
          vy: dirY * speed,
          vz: Math.cos(ang) * speed,
          fromPlayer: true,
          life: isBullet ? 1.15 : 0.45,
          damage: dmg,
        });
      }
      this.camShake = weapon.fireStyle === 'spread' ? 0.22 : 0.08;
      return;
    }

    if (weapon.fireStyle === 'bullet') {
      for (let i = 0; i < pellets; i++) {
        const sideShift = pellets === 2 ? (i === 0 ? -0.34 : 0.34) : 0;
        const sx = originX + rightX * sideShift;
        const sz = originZ + rightZ * sideShift;
        const ang = baseYaw + (Math.random() - 0.5) * spread;
        const bullet = createBulletModel();
        bullet.scale.setScalar(weapon.id === 'akrifle' ? 0.92 : weapon.id === 'minigun' ? 0.8 : 0.78);
        bullet.position.set(sx, originY, sz);
        bullet.lookAt(sx + Math.sin(ang), originY + dirY, sz + Math.cos(ang));
        this.scene.add(bullet);
        this.projectiles.push({
          mesh: bullet,
          x: sx,
          y: originY,
          z: sz,
          vx: Math.sin(ang) * speed,
          vy: dirY * speed,
          vz: Math.cos(ang) * speed,
          fromPlayer: true,
          life: 1.25,
          damage: dmg,
        });
      }
      this.camShake = weapon.id === 'minigun' ? 0.05 : weapon.id === 'akrifle' ? 0.09 : 0.06;
      return;
    }

    if (weapon.fireStyle === 'flame') {
      const mat = new THREE.MeshBasicMaterial({ color: weapon.color, transparent: true, opacity: 0.9 });
      const mesh = new THREE.Mesh(this.playerBoltGeo, mat);
      mesh.scale.setScalar(1.8);
      mesh.position.set(originX, originY, originZ);
      this.scene.add(mesh);
      const ang = baseYaw + (Math.random() - 0.5) * 0.14;
      this.projectiles.push({
        mesh,
        x: originX,
        y: originY,
        z: originZ,
        vx: Math.sin(ang) * speed,
        vy: dirY * speed + (Math.random() - 0.5) * 2.5,
        vz: Math.cos(ang) * speed,
        fromPlayer: true,
        life: 0.42,
        damage: dmg,
      });
      return;
    }

    // Energy, Explosive (Nova Cannon / RPG), or Arcing Grenade Launcher
    const boltMat = new THREE.MeshBasicMaterial({ color: weapon.color });
    const isExplosive = weapon.fireStyle === 'explosive' || weapon.fireStyle === 'grenade';
    const mesh = new THREE.Mesh(this.playerBoltGeo, isExplosive ? boltMat : this.playerBoltMat);
    mesh.scale.setScalar(isExplosive ? (weapon.id === 'grenadelauncher' ? 1.55 : 2.1) : 1.0);
    mesh.position.set(originX, originY, originZ);
    this.scene.add(mesh);
    this.projectiles.push({
      mesh,
      x: originX,
      y: originY,
      z: originZ,
      vx: dirX * speed,
      vy: weapon.fireStyle === 'grenade' ? dirY * speed + 9.5 : dirY * speed,
      vz: dirZ * speed,
      fromPlayer: true,
      life: weapon.id === 'rocket' ? 2.4 : weapon.id === 'grenadelauncher' ? 2.1 : 1.4,
      damage: dmg,
      explosiveRadius: weapon.explosiveRadius,
      gravity: weapon.fireStyle === 'grenade',
    });
    this.camShake = isExplosive ? 0.28 : 0.06;
  }

  private activateShockwavePulse(): void {
    if (this.shockwaveCooldown > 0 || this.energy < 22) return;
    this.shockwaveCooldown = this.shockwaveMaxCd;
    this.energy = Math.max(0, this.energy - 22);
    this.audio.playShockwave();
    this.camShake = 0.55;

    // If airborne, slam downward fast with an amplified ground pulse!
    const radius = this.grounded ? 15 : 21;
    if (!this.grounded && this.py > 2.5) {
      this.pvy = -34;
    }

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x22f0ff,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(this.shockGeo, ringMat);
    ringMesh.position.set(this.px, Math.max(0.25, this.py + 0.3), this.pz);
    this.scene.add(ringMesh);
    this.shockwaves.push({
      mesh: ringMesh,
      radius: 1.2,
      maxRadius: radius,
      life: 0.45,
      maxLife: 0.45,
    });

    this.spawnBurst(this.px, this.py + 0.6, this.pz, 0x22f0ff, 20);

    // Damage & blast back nearby Syndicate enemies (NO kick!)
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const en = this.enemies[i];
      const dx = en.x - this.px;
      const dz = en.z - this.pz;
      const dist = Math.hypot(dx, dz);
      if (dist <= radius) {
        const push = (1 - dist / radius) * 28 + 8;
        const nx = dx / Math.max(0.01, dist);
        const nz = dz / Math.max(0.01, dist);
        en.vx += nx * push;
        en.vz += nz * push;
        en.vy += 8;
        this.damageEnemy(i, 75);
      }
    }
  }

  private damageEnemy(index: number, amount: number): void {
    const en = this.enemies[index];
    if (!en) return;
    en.hp -= amount;
    if (en.hpBarFill) {
      const ratio = Math.max(0.01, en.hp / en.maxHp);
      en.hpBarFill.scale.x = ratio;
    }
    this.spawnBurst(
      en.x,
      en.y + (en.type === 'boss' ? 3.2 : 1.0),
      en.z,
      en.type === 'police' ? 0xdbeafe : 0xff6b4a,
      en.type === 'boss' ? 10 : 6
    );
    if (en.hp <= 0) {
      const isBoss = en.type === 'boss';
      this.spawnBurst(en.x, en.y + (isBoss ? 2.8 : 1.0), en.z, 0xffb703, isBoss ? 34 : 18);
      if (isBoss) {
        this.audio.playExplosion();
        this.camShake = 0.65;
        this.bossSpawnCooldown = 36;
      } else {
        this.audio.playImpact(true);
      }
      this.scene.remove(en.mesh);
      this.enemies.splice(index, 1);

      this.combo += 1;
      this.comboTimer = 4.5;
      const baseReward = isBoss ? 850 : en.type === 'police' ? 210 : 140;
      const reward = baseReward + this.combo * 25;
      this.saveData.cash += reward;
      this.saveData.defeatedEnemies += 1;
      this.score += reward;
      this.awardXp(isBoss ? 220 : 65);
      this.threatLevel = Math.min(5, this.threatLevel + (isBoss ? 1.1 : 0.55));
      this.threatDecayTimer = 11;
      // Drop physical Cash stack (or Medkit if low HP!)
      const dropKind = isBoss ? 'cash' : this.health < this.maxHealth * 0.65 && Math.random() < 0.4 ? 'medkit' : 'cash';
      const dm = createDropModel(dropKind);
      dm.position.set(en.x, Math.max(0.6, en.y + 0.6), en.z);
      this.scene.add(dm);
      this.drops.push({
        mesh: dm,
        kind: dropKind,
        value: isBoss ? 500 : dropKind === 'cash' ? 120 + this.combo * 20 : 35,
        x: en.x,
        y: Math.max(0.6, en.y + 0.6),
        z: en.z,
        life: 26,
      });
      if (isBoss) {
        const med = createDropModel('medkit');
        med.position.set(en.x + 1.8, 0.7, en.z + 1.2);
        this.scene.add(med);
        this.drops.push({ mesh: med, kind: 'medkit', value: 65, x: en.x + 1.8, y: 0.7, z: en.z + 1.2, life: 28 });
      }
      if (this.waveActive && this.enemies.length === 0) {
        this.waveActive = false;
        this.saveData.wavesCleared += 1;
        const wBonus = 600 + this.waveNumber * 200;
        this.saveData.cash += wBonus;
        this.awardXp(180);
        this.showToast(`Wave ${this.waveNumber} cleared · +$${wBonus}`, 'emerald');
      }
      this.saveProgress();
      this.advanceMissionProgress('enemy');
      this.showToast(isBoss ? `Heavy Mech defeated · +$${reward}` : `Threat cleared · +$${reward}`, 'amber');
    } else {
      this.audio.playImpact(false);
    }
  }

  private smashProp(sp: { mesh: THREE.Group; x: number; z: number; isCone: boolean; alive: boolean; respawnTimer: number }): void {
    sp.alive = false;
    sp.mesh.visible = false;
    sp.respawnTimer = 25;
    this.spawnBurst(sp.x, 0.7, sp.z, sp.isCone ? 0xff6b35 : 0xc28a52, 8);
    this.audio.playImpact(false);
  }

  private spawnBurst(x: number, y: number, z: number, colorHex: number, count: number): void {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.particleGeo, mat);
      m.position.set(x, y, z);
      const ang = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 14;
      this.scene.add(m);
      this.particles.push({
        mesh: m,
        vx: Math.cos(ang) * spd,
        vy: 3 + Math.random() * 11,
        vz: Math.sin(ang) * spd,
        life: 0.35 + Math.random() * 0.3,
        maxLife: 0.65,
        scaleRate: -1.6,
      });
    }
  }

  private spawnSmokePuff(x: number, y: number, z: number, colorHex: number, size = 1.6): void {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.65 });
    const m = new THREE.Mesh(this.particleGeo, mat);
    m.position.set(x, y, z);
    m.scale.setScalar(size);
    this.scene.add(m);
    const maxLife = 0.9 + Math.random() * 0.45;
    this.particles.push({
      mesh: m,
      vx: (Math.random() - 0.5) * 1.4,
      vy: 2.0 + Math.random() * 1.8,
      vz: (Math.random() - 0.5) * 1.4,
      life: maxLife,
      maxLife,
      scaleRate: size,
      rise: true,
    });
  }

  private getVehicleMaxHits(v: WorldVehicle): number {
    return v.isPolice || v.vehicleId === 'sentinel' ? 6 : 5;
  }

  private collectDetachableParts(v: WorldVehicle): THREE.Mesh[] {
    if (v.detachableParts) return v.detachableParts;
    const wheelSet = new Set<THREE.Object3D>(v.handle.wheels);
    const trim: THREE.Mesh[] = [];
    const wheels: THREE.Mesh[] = [];
    const box = new THREE.Box3();
    const size = new THREE.Vector3();
    const worldScale = new THREE.Vector3();

    v.handle.group.updateMatrixWorld(true);
    v.handle.group.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh) || !obj.visible) return;
      if (obj.name === 'brokenCarShell') return;
      // Skip ground drop shadow plane
      if (Math.abs(obj.rotation.x + Math.PI / 2) < 0.05 && obj.position.y < 0.08 && obj.parent === v.handle.group) {
        return;
      }
      // Skip nitro flames or invisible helper meshes
      if (v.handle.nitroFlames.includes(obj)) return;
      obj.geometry.computeBoundingBox();
      if (!obj.geometry.boundingBox) return;
      box.copy(obj.geometry.boundingBox);
      box.getSize(size);
      obj.getWorldScale(worldScale);
      const sx = size.x * Math.abs(worldScale.x);
      const sy = size.y * Math.abs(worldScale.y);
      const sz = size.z * Math.abs(worldScale.z);
      const vol = sx * sy * sz;
      // Exclude core main chassis/cabin hull so car stays intact until final break
      if (vol > 0.72) return;
      if (wheelSet.has(obj)) {
        wheels.push(obj);
      } else if (vol > 0.002) {
        trim.push(obj);
      }
    });

    // Prefer detaching body trim, bumpers, spoilers & lights first, then wheels later
    const shuffle = (arr: THREE.Mesh[]) => {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
    };
    shuffle(trim);
    shuffle(wheels);
    v.detachableParts = [...trim, ...wheels];
    return v.detachableParts;
  }

  private detachCarParts(v: WorldVehicle, count: number): void {
    const pool = this.collectDetachableParts(v);
    if (!v.detachedMeshes) v.detachedMeshes = [];
    v.handle.group.updateMatrixWorld(true);

    const wPos = new THREE.Vector3();
    const wQuat = new THREE.Quaternion();
    const wScale = new THREE.Vector3();
    const debrisColors = [0x3b3f47, 0x826345, 0x9e8b6f, 0x26292e, 0xaab0bd];

    for (let i = 0; i < count; i++) {
      let mesh: THREE.Mesh | null = null;
      while (pool.length > 0) {
        const candidate = pool.shift()!;
        if (candidate.visible) {
          mesh = candidate;
          break;
        }
      }

      let piece: THREE.Mesh;
      let ownsGeo = false;
      if (mesh) {
        mesh.getWorldPosition(wPos);
        mesh.getWorldQuaternion(wQuat);
        mesh.getWorldScale(wScale);
        mesh.visible = false;
        v.detachedMeshes.push(mesh);

        const srcMat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
        const clonedMat = srcMat.clone();
        piece = new THREE.Mesh(mesh.geometry, clonedMat);
        piece.position.copy(wPos);
        piece.quaternion.copy(wQuat);
        piece.scale.copy(wScale);
      } else {
        // Fallback bent car panel slab so the exact broken part count always flies off
        const geo = new THREE.BoxGeometry(
          0.32 + Math.random() * 0.34,
          0.08 + Math.random() * 0.08,
          0.22 + Math.random() * 0.24
        );
        const col = debrisColors[Math.floor(Math.random() * debrisColors.length)];
        const mat = new THREE.MeshStandardMaterial({
          color: col,
          roughness: 0.78,
          metalness: 0.22,
          flatShading: true,
        });
        piece = new THREE.Mesh(geo, mat);
        piece.position.set(
          v.x + (Math.random() - 0.5) * 1.4,
          v.y + 0.85 + Math.random() * 0.55,
          v.z + (Math.random() - 0.5) * 2.2
        );
        ownsGeo = true;
      }

      piece.castShadow = true;
      this.scene.add(piece);

      const ang = Math.random() * Math.PI * 2;
      const spd = 4.5 + Math.random() * 6.5;
      const maxLife = 2.6 + Math.random() * 1.1;
      this.particles.push({
        mesh: piece,
        vx: Math.cos(ang) * spd,
        vy: 5.5 + Math.random() * 5.0,
        vz: Math.sin(ang) * spd,
        life: maxLife,
        maxLife,
        scaleRate: 1,
        isDebris: true,
        rx: (Math.random() - 0.5) * 11,
        ry: (Math.random() - 0.5) * 11,
        rz: (Math.random() - 0.5) * 11,
        floorY: this.getGroundHeightAt(piece.position.x, piece.position.z, piece.position.y) + 0.1,
        ownsGeo,
      });
    }
  }

  private damageVehicle(v: WorldVehicle, hits = 1): void {
    if (v.broken) {
      this.spawnBurst(v.x, v.y + 1.0, v.z, 0x3b3330, 5);
      return;
    }
    const maxHits = this.getVehicleMaxHits(v);
    v.hitCount = (v.hitCount ?? 0) + hits;
    v.hull = Math.max(0, Math.round(v.maxHull * (1 - v.hitCount / maxHits)));

    // Crisp metallic spark feedback on every hit
    this.spawnBurst(v.x, v.y + 1.05, v.z, 0xffb703, 6);

    const hoodX = v.x + Math.sin(v.yaw) * 1.45;
    const hoodZ = v.z + Math.cos(v.yaw) * 1.45;

    // Exact hit progression:
    // Hit 1 -> smoky immediately
    // Hit 2 -> 1 part breaks off + smoke
    // Hit 3 -> 2 parts break off + heavier smoke
    // Hit 4 -> 4 parts break off + thick dark smoke & sparks
    // Hit 5 (regular) / Hit 6 (police & SUV) -> full hollow rusted wreck shell
    if (v.hitCount >= 1) {
      v.smokeTimer = Math.min(v.smokeTimer ?? 0, 0.08);
      const puffColor =
        v.hitCount >= 4 ? 0x374151 : v.hitCount === 3 ? 0x5b6370 : v.hitCount === 2 ? 0x7b8491 : 0x9ca3af;
      this.spawnSmokePuff(hoodX, v.y + 1.15, hoodZ, puffColor, 1.35 + v.hitCount * 0.25);
    }

    if (v.hitCount === 2) {
      this.detachCarParts(v, 1);
    } else if (v.hitCount === 3) {
      this.detachCarParts(v, 2);
      this.spawnSmokePuff(hoodX, v.y + 1.3, hoodZ, 0x4b5563, 2.0);
    } else if (v.hitCount === 4) {
      this.detachCarParts(v, 4);
      this.spawnSmokePuff(hoodX, v.y + 1.35, hoodZ, 0x374151, 2.35);
      this.spawnBurst(hoodX, v.y + 1.05, hoodZ, 0xff6b2b, 8);
    }

    if (v.hitCount >= maxHits) {
      this.breakVehicle(v);
    } else if (v === this.activeVehicle && maxHits - v.hitCount === 1) {
      this.showToast('Car heavily damaged! 1 hit left', 'amber');
    }
  }

  private breakVehicle(v: WorldVehicle): void {
    if (v.broken) return;
    v.broken = true;
    v.hull = 0;
    v.isTraffic = false;
    v.speed = 0;
    v.smokeTimer = 0.05;

    if (v.policeLights) {
      v.policeLights.redMat.emissiveIntensity = 0;
      v.policeLights.blueMat.emissiveIntensity = 0;
    }
    if (v.isPolice && !v.policeDeployed) {
      this.deployOfficersFromPoliceCar(v);
    }

    // Safely eject player if they were inside the car when it broke
    if (this.activeVehicle === v) {
      this.px = v.x + Math.cos(v.yaw) * 3.0;
      this.pz = v.z - Math.sin(v.yaw) * 3.0;
      this.py = Math.max(0, v.y);
      this.pvx = 0;
      this.pvy = 0;
      this.pvz = 0;
      const safe = this.pushOutOfBuildings(this.px, this.pz, 0.9, this.py);
      this.px = safe.x;
      this.pz = safe.z;
      this.hero.group.visible = true;
      this.activeVehicle = null;
      this.showToast(`${v.handle.spec.name} broke! Press R for new ride`, 'coral');
    } else {
      this.showToast(`${v.handle.spec.name} broke down!`, 'amber');
    }

    // Dramatic wreck burst & shockwave
    this.audio.playExplosion();
    this.camShake = Math.max(this.camShake, 0.45);
    this.spawnBurst(v.x, v.y + 1.2, v.z, 0xff6b4a, 18);
    this.spawnBurst(v.x, v.y + 1.0, v.z, 0x262626, 12);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xff6b4a,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(this.shockGeo, ringMat);
    ringMesh.position.set(v.x, Math.max(0.35, v.y + 0.4), v.z);
    this.scene.add(ringMesh);
    this.shockwaves.push({ mesh: ringMesh, radius: 0.9, maxRadius: 7.5, life: 0.42, maxLife: 0.42 });

    // Subtle wreck hop
    v.knockVy = Math.max(v.knockVy ?? 0, 5.2);
    v.knockSpin = (v.knockSpin ?? 0) + (Math.random() > 0.5 ? 1.4 : -1.4);
    v.knockTimer = Math.max(v.knockTimer ?? 0, 0.95);

    // Swap intact car meshes for the hollow rusted wrecked car shell matching reference
    for (const child of v.handle.group.children) {
      const isGroundShadow =
        child instanceof THREE.Mesh &&
        Math.abs(child.rotation.x + Math.PI / 2) < 0.05 &&
        child.position.y < 0.08;
      if (!isGroundShadow) {
        child.visible = false;
      }
    }
    const existingShell = v.handle.group.getObjectByName('brokenCarShell');
    if (existingShell) v.handle.group.remove(existingShell);
    const wreckShell = createBrokenCarModel(v.handle.spec.width, v.handle.spec.length);
    v.handle.group.add(wreckShell);
  }

  // --- Collision Helpers ---

  private getGroundHeightAt(x: number, z: number, currentY: number): number {
    let groundY = 0;
    // Sandy beach gently slopes down past x = 114
    if (x > 114 && Math.abs(z) > 8.5) {
      groundY = -0.5;
    } else if (x > 142 && Math.abs(z) <= 8.5) {
      groundY = 0.3; // Wooden pier
    }

    // Building rooftops (superhero can land right on top of skyscrapers!)
    for (const c of this.city.colliders) {
      if (x >= c.minX - 0.5 && x <= c.maxX + 0.5 && z >= c.minZ - 0.5 && z <= c.maxZ + 0.5) {
        if (currentY >= c.height - 1.2) {
          groundY = Math.max(groundY, c.height);
        }
      }
    }

    // Stunt Ramps
    for (const r of this.city.ramps) {
      const dx = x - r.x;
      const dz = z - r.z;
      const cos = Math.cos(-r.yaw);
      const sin = Math.sin(-r.yaw);
      const lx = dx * cos - dz * sin;
      const lz = dx * sin + dz * cos;
      if (Math.abs(lx) <= r.width * 0.5 + 0.4 && Math.abs(lz) <= r.length * 0.5 + 0.3) {
        const t = THREE.MathUtils.clamp((lz + r.length * 0.5) / r.length, 0, 1);
        groundY = Math.max(groundY, t * r.height);
      }
    }

    // Stand cleanly on top of car roofs if jumping above them
    for (const v of this.vehicles) {
      if (v === this.activeVehicle) continue;
      if (currentY >= v.y + 1.3) {
        const dx = x - v.x;
        const dz = z - v.z;
        const cos = Math.cos(-v.yaw);
        const sin = Math.sin(-v.yaw);
        const lx = dx * cos - dz * sin;
        const lz = dx * sin + dz * cos;
        const hw = Math.max(0.9, v.handle.spec.width * 0.48);
        const hl = Math.max(1.8, v.handle.spec.length * 0.48);
        if (Math.abs(lx) <= hw && Math.abs(lz) <= hl) {
          groundY = Math.max(groundY, v.y + 1.52);
        }
      }
    }

    return groundY;
  }

  private pushOutOfBuildings(x: number, z: number, radius: number, actorY = 0): { x: number; z: number; hit: boolean } {
    let rx = x;
    let rz = z;
    let hit = false;
    // Two solver passes ensure corners between two obstacles never push the actor inside a neighbor
    for (let pass = 0; pass < 2; pass++) {
      for (const c of this.city.colliders) {
        if (actorY >= c.height - 1.1) continue; // above roof!
        const nearestX = THREE.MathUtils.clamp(rx, c.minX, c.maxX);
        const nearestZ = THREE.MathUtils.clamp(rz, c.minZ, c.maxZ);
        const dx = rx - nearestX;
        const dz = rz - nearestZ;
        const distSq = dx * dx + dz * dz;
        if (distSq < radius * radius) {
          hit = true;
          if (distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            rx = nearestX + (dx / dist) * radius;
            rz = nearestZ + (dz / dist) * radius;
          } else {
            // Inside box: push along nearest edge
            const dLeft = Math.abs(rx - c.minX);
            const dRight = Math.abs(c.maxX - rx);
            const dTop = Math.abs(rz - c.minZ);
            const dBot = Math.abs(c.maxZ - rz);
            const m = Math.min(dLeft, dRight, dTop, dBot);
            if (m === dLeft) rx = c.minX - radius;
            else if (m === dRight) rx = c.maxX + radius;
            else if (m === dTop) rz = c.minZ - radius;
            else rz = c.maxZ + radius;
          }
        }
      }
      // Solid cylindrical world props: central fountain, all tree trunks, street lamps, ATMs, ferris base
      for (const cc of this.city.circleColliders) {
        if (actorY >= cc.height - 0.2) continue;
        const dx = rx - cc.x;
        const dz = rz - cc.z;
        const minDist = radius + cc.radius;
        const distSq = dx * dx + dz * dz;
        if (distSq < minDist * minDist) {
          hit = true;
          if (distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            rx = cc.x + (dx / dist) * minDist;
            rz = cc.z + (dz / dist) * minDist;
          } else {
            rx = cc.x + minDist;
          }
        }
      }
    }
    // Keep within coastal seawall / beach / pier head playable bounds
    const maxX = Math.abs(rz) < 12 ? 196 : 152;
    rx = THREE.MathUtils.clamp(rx, -135, maxX);
    rz = THREE.MathUtils.clamp(rz, -122, 122);
    return { x: rx, z: rz, hit };
  }

  private pushOutOfOrientedBox(
    x: number,
    z: number,
    radius: number,
    bx: number,
    bz: number,
    byaw: number,
    halfW: number,
    halfL: number
  ): { x: number; z: number; hit: boolean } {
    const dx = x - bx;
    const dz = z - bz;
    const cos = Math.cos(-byaw);
    const sin = Math.sin(-byaw);
    let lx = dx * cos - dz * sin;
    let lz = dx * sin + dz * cos;
    const nearestX = THREE.MathUtils.clamp(lx, -halfW, halfW);
    const nearestZ = THREE.MathUtils.clamp(lz, -halfL, halfL);
    const ex = lx - nearestX;
    const ez = lz - nearestZ;
    const distSq = ex * ex + ez * ez;
    if (distSq >= radius * radius) {
      return { x, z, hit: false };
    }
    if (distSq > 0.0001) {
      const dist = Math.sqrt(distSq);
      lx = nearestX + (ex / dist) * radius;
      lz = nearestZ + (ez / dist) * radius;
    } else {
      const dLeft = Math.abs(lx + halfW);
      const dRight = Math.abs(halfW - lx);
      const dBack = Math.abs(lz + halfL);
      const dFront = Math.abs(halfL - lz);
      const m = Math.min(dLeft, dRight, dBack, dFront);
      if (m === dLeft) lx = -halfW - radius;
      else if (m === dRight) lx = halfW + radius;
      else if (m === dBack) lz = -halfL - radius;
      else lz = halfL + radius;
    }
    const wCos = Math.cos(byaw);
    const wSin = Math.sin(byaw);
    return {
      x: bx + lx * wCos - lz * wSin,
      z: bz + lx * wSin + lz * wCos,
      hit: true,
    };
  }

  private resolveSolidVehicles(
    x: number,
    z: number,
    radius: number,
    actorY: number,
    ignoreVehicle: WorldVehicle | null
  ): { x: number; z: number; hit: boolean; hitVehicle: WorldVehicle | null } {
    let rx = x;
    let rz = z;
    let hit = false;
    let hitVehicle: WorldVehicle | null = null;
    for (const v of this.vehicles) {
      if (v === ignoreVehicle) continue;
      if (actorY >= v.y + 1.48 || actorY + 1.6 <= v.y) continue;
      const hw = Math.max(0.95, v.handle.spec.width * 0.52);
      const hl = Math.max(1.9, v.handle.spec.length * 0.52);
      const res = this.pushOutOfOrientedBox(rx, rz, radius, v.x, v.z, v.yaw, hw, hl);
      if (res.hit) {
        rx = res.x;
        rz = res.z;
        hit = true;
        hitVehicle = v;
      }
    }
    // Parked Battle Tank solid hull
    if (!this.drivingTank && this.tank && actorY < this.tank.y + 2.6 && actorY + 1.6 > this.tank.y) {
      const tRes = this.pushOutOfOrientedBox(rx, rz, radius, this.tank.x, this.tank.z, this.tank.yaw, 1.95, 3.2);
      if (tRes.hit) {
        rx = tRes.x;
        rz = tRes.z;
        hit = true;
      }
    }
    // Parked Helicopter solid fuselage
    if (!this.flyingHeli && this.heli && actorY < this.heli.y + 2.9 && actorY + 1.6 > this.heli.y) {
      const dx = rx - this.heli.x;
      const dz = rz - this.heli.z;
      const minD = radius + 2.65;
      const dSq = dx * dx + dz * dz;
      if (dSq < minD * minD) {
        const d = Math.max(0.01, Math.sqrt(dSq));
        rx = this.heli.x + (dx / d) * minD;
        rz = this.heli.z + (dz / d) * minD;
        hit = true;
      }
    }
    return { x: rx, z: rz, hit, hitVehicle };
  }

  private resolveSolidActors(x: number, z: number, radius: number, actorY: number): { x: number; z: number } {
    let rx = x;
    let rz = z;
    for (const en of this.enemies) {
      if (Math.abs(en.y - actorY) > 2.4) continue;
      const minD = radius + (en.type === 'boss' ? 1.85 : 0.72);
      const dx = rx - en.x;
      const dz = rz - en.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < minD * minD) {
        const d = Math.max(0.01, Math.sqrt(dSq));
        rx = en.x + (dx / d) * minD;
        rz = en.z + (dz / d) * minD;
      }
    }
    for (const civ of this.civilians) {
      if (actorY > 1.8) continue;
      const minD = radius + 0.56;
      const dx = rx - civ.x;
      const dz = rz - civ.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < minD * minD) {
        const d = Math.max(0.01, Math.sqrt(dSq));
        rx = civ.x + (dx / d) * minD;
        rz = civ.z + (dz / d) * minD;
      }
    }
    if (this.selectedState === 'jammu-kashmir') for (const ch of this.snowChildren) {
      if (actorY > 1.4) continue;
      const minD = radius + 0.48;
      const dx = rx - ch.x;
      const dz = rz - ch.z;
      const dSq = dx * dx + dz * dz;
      if (dSq < minD * minD) {
        const d = Math.max(0.01, Math.sqrt(dSq));
        rx = ch.x + (dx / d) * minD;
        rz = ch.z + (dz / d) * minD;
      }
    }
    return { x: rx, z: rz };
  }

  // --- Frame Loop ---

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(() => this.tick());
    } else {
      this.frameId = requestAnimationFrame(() => this.tick());
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    if (!sync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick(): void {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsed += dt;

    // Ambient world animation (water shimmer, falling Kashmir snow, crystals, beacons)
    this.textures.water.offset.x += dt * 0.012;
    this.textures.water.offset.y += dt * 0.008;
    this.updateSnowfall(dt);
    this.updateSnowChildren(dt);
    this.city.garageBeacon.rotation.z += dt * 0.7;
    this.city.missionRing.rotation.z -= dt * 1.1;

    for (const c of this.city.crystals) {
      if (c.collected) continue;
      c.mesh.rotation.y += dt * 1.8;
      c.mesh.position.y = c.baseY + Math.sin(this.elapsed * 2.5 + c.id) * 0.35;
    }

    // Rotating Vice Town Ferris Wheel (keep gondolas upright!)
    this.city.ferrisWheel.wheel.rotation.z += dt * 0.22;
    for (const g of this.city.ferrisWheel.gondolas) {
      g.rotation.z = -this.city.ferrisWheel.wheel.rotation.z;
    }
    // Animated Coastal Yachts cruising offshore
    for (const boat of this.city.oceanBoats) {
      boat.z += boat.dir * boat.speed * dt;
      if (boat.z > 130) boat.dir = -1;
      if (boat.z < -130) boat.dir = 1;
      boat.mesh.position.set(boat.x, -1.42 + Math.sin(this.elapsed * 2 + boat.bobOffset) * 0.14, boat.z);
      boat.mesh.rotation.y = boat.dir === 1 ? 0 : Math.PI;
      boat.mesh.rotation.z = Math.sin(this.elapsed * 1.4 + boat.bobOffset) * 0.04;
    }

    if (this.phase === 'playing') {
      this.updateTimers(dt);
      if (this.isDead) {
        this.deathTimer -= dt;
        // Lay the hero flat on the ground during the 3-second death countdown
        this.hero.group.position.set(this.px, this.py + 0.16, this.pz);
        this.hero.bodyGroup.rotation.x = THREE.MathUtils.lerp(this.hero.bodyGroup.rotation.x, -Math.PI * 0.48, Math.min(1, dt * 9));
        this.hero.bodyGroup.position.y = THREE.MathUtils.lerp(this.hero.bodyGroup.position.y, 0.25, Math.min(1, dt * 9));
        if (this.deathTimer <= 0) {
          this.isDead = false;
          this.deathTimer = 0;
          this.health = this.maxHealth;
          this.energy = this.maxEnergy;
          this.threatLevel = 0;
          this.threatDecayTimer = 0;
          this.invulnTimer = 1.5;
          this.px = this.city.jailCenter.x;
          this.pz = this.city.jailCenter.z;
          this.py = 0.2;
          this.pvx = 0;
          this.pvy = 0;
          this.pvz = 0;
          this.pyaw = 0; // Face out through the open jail doorway (+Z)
          this.camYaw = Math.PI;
          this.hero.group.visible = true;
          this.hero.bodyGroup.rotation.set(0, 0, 0);
          this.hero.bodyGroup.position.set(0, 0, 0);
          this.showToast('Woke up in Jail', 'amber');
          this.emitHud();
        }
      } else if (this.drivingTank) {
        this.updateTank(dt);
      } else if (this.flyingHeli) {
        this.updateFlyableHeli(dt);
      } else if (this.activeVehicle) {
        this.updateDriving(dt, this.activeVehicle);
      } else {
        this.updateHeroOnFoot(dt);
      }
      this.updateTrafficAndVehicles(dt);
      this.updateChoppers(dt);
      this.updateCivilians(dt);
      this.updateEnemies(dt);
      this.updateGrenades(dt);
      this.updateProjectiles(dt);
      this.updateDropsAndProps(dt);
      this.updateCollectiblesAndRings();
      this.updateSpecialActivities(dt);
      this.updateParticlesAndWaves(dt);
      this.updateGameplayCamera(dt);
      // Spin player heli rotor gently while parked or fast when flying
      this.heli.handle.mainRotor.rotation.y += dt * (this.flyingHeli ? 28 : 2.5);
      this.heli.handle.tailRotor.rotation.x += dt * (this.flyingHeli ? 32 : 3);
      // Vice Radio music beats while in any vehicle!
      if ((this.activeVehicle || this.drivingTank || this.flyingHeli) && this.radioStation !== 'off') {
        this.radioAccum += dt;
        const beatLen = this.radioStation === 'coastal' ? 0.34 : 0.28;
        if (this.radioAccum >= beatLen) {
          this.radioAccum -= beatLen;
          this.audio.playRadioStep(this.radioStation, this.radioStep++);
        }
      }
      this.audio.updateContinuous(
        Boolean(this.activeVehicle),
        this.activeVehicle ? Math.abs(this.activeVehicle.speed) / this.activeVehicle.handle.spec.baseSpeed : 0,
        Boolean(this.activeVehicle && (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')) && this.nitro > 4),
        this.isGliding
      );
      this.audio.updateSiren(Math.floor(this.threatLevel), this.elapsed, true);
    } else if (this.phase === 'garage') {
      this.garageOrbitAngle += dt * 0.22;
      this.updateGarageCamera(dt);
      this.audio.updateContinuous(false, 0, false, false);
      this.audio.updateSiren(0, this.elapsed, false);
    } else if (this.phase === 'shop') {
      this.updateShopCamera(dt);
      this.audio.updateContinuous(false, 0, false, false);
      this.audio.updateSiren(0, this.elapsed, false);
    } else if (this.phase === 'title') {
      this.titleOrbitAngle += dt * 0.14;
      this.updateTitleCamera();
      this.audio.updateContinuous(false, 0, false, false);
      this.audio.updateSiren(0, this.elapsed, false);
    } else {
      this.audio.updateContinuous(false, 0, false, false);
      this.audio.updateSiren(0, this.elapsed, false);
    }

    // Keep shadow map tightly centered on active subject
    const focusX = this.activeVehicle ? this.activeVehicle.x : this.px;
    const focusZ = this.activeVehicle ? this.activeVehicle.z : this.pz;
    this.sunLight.target.position.set(focusX, 0, focusZ);
    const sxOff = this.timeOfDay === 'sunset' ? -68 : 62;
    const syOff = this.timeOfDay === 'noon' ? 98 : 62;
    this.sunLight.position.set(focusX + sxOff, syOff, focusZ + 42);

    this.jumpPressedThisFrame = false;
    this.renderer.render(this.scene, this.camera);

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.08) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }

    this.scheduleNextFrame();
  }

  private updateTimers(dt: number): void {
    const regenBonus = 1 + (this.saveData.heroStats.energyRegen - 1) * 0.28;
    this.energy = Math.min(this.maxEnergy, this.energy + dt * (this.isGliding ? -9 : 14 * regenBonus));
    this.health = Math.min(this.maxHealth, this.health + dt * 1.4);
    this.nitro = Math.min(100, this.nitro + dt * 10);
    if (this.shockwaveCooldown > 0) this.shockwaveCooldown = Math.max(0, this.shockwaveCooldown - dt);
    if (this.repulsorCooldown > 0) this.repulsorCooldown = Math.max(0, this.repulsorCooldown - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.blastAnimTimer > 0) this.blastAnimTimer = Math.max(0, this.blastAnimTimer - dt);
    if (this.punchResetTimer > 0) {
      this.punchResetTimer = Math.max(0, this.punchResetTimer - dt);
      if (this.punchResetTimer <= 0) this.punchStep = 0;
    }
    if (this.punchTimer > 0) {
      this.punchTimer = Math.max(0, this.punchTimer - dt);
      const progress = 1 - this.punchTimer / Math.max(0.01, this.punchDuration);
      if (this.punchHitPending && progress >= 0.3) {
        this.punchHitPending = false;
        this.applyPunchImpact();
      }
    }
    if (this.kickTimer > 0) {
      this.kickTimer = Math.max(0, this.kickTimer - dt);
      const progress = 1 - this.kickTimer / Math.max(0.01, this.kickDuration);
      if (this.kickHitPending && progress >= 0.28) {
        this.kickHitPending = false;
        this.applyKickImpact();
      }
    }
    if (this.landPoseTimer > 0) {
      this.landPoseTimer = Math.max(0, this.landPoseTimer - dt);
    }
    if (this.muzzleTimer > 0) this.muzzleTimer = Math.max(0, this.muzzleTimer - dt);
    if (this.camShake > 0) this.camShake = Math.max(0, this.camShake - dt * 1.8);
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
    if (this.threatDecayTimer > 0) {
      this.threatDecayTimer -= dt;
      if (this.threatDecayTimer <= 0 && this.threatLevel > 0) {
        this.threatLevel = Math.max(0, this.threatLevel - dt * 0.25);
      }
    }
    if (this.bossSpawnCooldown > 0) {
      this.bossSpawnCooldown = Math.max(0, this.bossSpawnCooldown - dt);
    } else if (Math.floor(this.threatLevel) >= 2 && !this.enemies.some((e) => e.type === 'boss')) {
      this.spawnBossMech(this.px > 0 ? -45 : 45, this.pz > 0 ? -45 : 45);
      this.showToast('Heavy Mech deployed!', 'coral');
    }
    for (const atm of this.city.atms) {
      if (atm.cooldown > 0) atm.cooldown = Math.max(0, atm.cooldown - dt);
    }
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toast = null;
    }
  }

  private updateHeroOnFoot(dt: number): void {
    const f = (this.keys.has('KeyW') ? 1 : 0) -
              (this.keys.has('KeyS') ? 1 : 0);
    const r = (this.keys.has('KeyD') ? 1 : 0) -
              (this.keys.has('KeyA') ? 1 : 0);

    // Camera-relative movement direction
    const forwardX = -Math.sin(this.camYaw);
    const forwardZ = -Math.cos(this.camYaw);
    const rightX = Math.cos(this.camYaw);
    const rightZ = -Math.sin(this.camYaw);

    let mx = forwardX * f + rightX * r;
    let mz = forwardZ * f + rightZ * r;
    const mLen = Math.hypot(mx, mz);
    if (mLen > 0.01) {
      mx /= mLen;
      mz /= mLen;
    }

    const sprintBonus = 1 + (this.saveData.heroStats.sprintSpeed - 1) * 0.14;
    const jumpBonus = 1 + (this.saveData.heroStats.jumpPower - 1) * 0.12;
    const runRequested = this.runMode || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    const sprinting = runRequested && mLen > 0.1;
    const targetSpeed = (this.isGliding ? 28 : sprinting ? 21 : 12.5) * sprintBonus;
    const accel = this.grounded ? 14 : 7.5;
    this.pvx = THREE.MathUtils.lerp(this.pvx, mx * targetSpeed, Math.min(1, dt * accel));
    this.pvz = THREE.MathUtils.lerp(this.pvz, mz * targetSpeed, Math.min(1, dt * accel));

    if (this.weaponDrawn) {
      // Classic Rope Hero Vice Town aiming: hero faces camera direction so strafing feels crisp
      const aimYaw = this.camYaw + Math.PI;
      let deltaYaw = aimYaw - this.pyaw;
      while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
      while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
      this.pyaw += deltaYaw * Math.min(1, dt * 16);
      // Allow holding F for smooth automatic fire on SMGs / Minigun / Flamer / Rifles
      if (this.keys.has('KeyF')) {
        this.fireRepulsorBlast();
      }
    } else if (mLen > 0.1) {
      const targetYaw = Math.atan2(mx, mz);
      let deltaYaw = targetYaw - this.pyaw;
      while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
      while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
      this.pyaw += deltaYaw * Math.min(1, dt * 12);
    }

    // Super Jump & Air Glide (strictly NO rope, NO kick!)
    if (this.jumpPressedThisFrame) {
      if (this.grounded) {
        this.pvy = (sprinting ? 23 : 19.5) * jumpBonus;
        this.grounded = false;
        this.isGliding = false;
        this.audio.playSuperJump();
        this.spawnBurst(this.px, this.py + 0.1, this.pz, 0x22f0ff, 8);
      } else if (this.energy > 8) {
        // Mid-air thruster boost / glide toggle
        this.pvy = Math.max(this.pvy, 11.5);
        this.isGliding = true;
        this.audio.playSuperJump();
        this.spawnBurst(this.px, this.py + 0.5, this.pz, 0x22f0ff, 6);
      }
    }

    if (!this.grounded && (this.jumpHeld || this.keys.has('Space')) && this.pvy < 1.2 && this.energy > 2) {
      this.isGliding = true;
    } else if (this.grounded || this.energy <= 1) {
      this.isGliding = false;
    }

    const gravity = this.isGliding ? -5.5 : -34;
    this.pvy += gravity * dt;
    if (this.isGliding && this.pvy < -3.2) {
      this.pvy = -3.2;
    }
    // Rocket Boost Air Glide when running/holding Shift while airborne!
    if (this.isGliding && runRequested && this.energy > 6) {
      this.pvx += Math.sin(this.pyaw) * 34 * dt;
      this.pvz += Math.cos(this.pyaw) * 34 * dt;
      const hs = Math.hypot(this.pvx, this.pvz);
      if (hs > 34) {
        this.pvx = (this.pvx / hs) * 34;
        this.pvz = (this.pvz / hs) * 34;
      }
      this.energy = Math.max(0, this.energy - dt * 10);
    }

    // Sub-stepped solid movement so fast sprints/lunges never clip inside walls, trees, cars, or people
    const stepDist = Math.hypot(this.pvx * dt, this.pvz * dt);
    const subSteps = Math.max(1, Math.min(4, Math.ceil(stepDist / 0.45)));
    const subDt = dt / subSteps;
    for (let s = 0; s < subSteps; s++) {
      const startX = this.px;
      const startZ = this.pz;
      const nx = startX + this.pvx * subDt;
      const nz = startZ + this.pvz * subDt;
      const pushedB = this.pushOutOfBuildings(nx, nz, 0.72, this.py);
      const pushedV = this.resolveSolidVehicles(pushedB.x, pushedB.z, 0.62, this.py, null);
      const pushedA = this.resolveSolidActors(pushedV.x, pushedV.z, 0.56, this.py);
      const finalB = this.pushOutOfBuildings(pushedA.x, pushedA.z, 0.72, this.py);
      if (pushedB.hit || pushedV.hit || finalB.hit) {
        const pdx = finalB.x - nx;
        const pdz = finalB.z - nz;
        const plen = Math.hypot(pdx, pdz);
        if (plen > 0.0001) {
          const pnx = pdx / plen;
          const pnz = pdz / plen;
          const vn = this.pvx * pnx + this.pvz * pnz;
          if (vn < 0) {
            this.pvx -= vn * pnx;
            this.pvz -= vn * pnz;
          }
        }
      }
      this.px = finalB.x;
      this.pz = finalB.z;
    }
    this.py += this.pvy * dt;

    const groundY = this.getGroundHeightAt(this.px, this.pz, this.py);
    if (this.py <= groundY) {
      const wasAirborne = !this.grounded;
      const impact = -this.pvy;
      this.py = groundY;
      this.pvy = 0;
      this.grounded = true;
      this.isGliding = false;
      if (wasAirborne && impact > 4.2) {
        this.landPoseDuration = impact > 16 ? 0.82 : 0.62;
        this.landPoseTimer = this.landPoseDuration;
        if (impact > 18) {
          this.camShake = Math.max(this.camShake, 0.28);
          this.audio.playImpact(false);
        }
      }
      if (impact > 24) {
        this.camShake = 0.35;
        this.spawnBurst(this.px, this.py + 0.15, this.pz, 0x22f0ff, 10);
      }
    } else {
      this.grounded = false;
      this.landPoseTimer = 0;
    }

    // Check nearby vehicle & garage bay
    this.nearVehicle = null;
    let bestVDist = 5.4;
    for (const v of this.vehicles) {
      if (v.broken) continue;
      const dist = Math.hypot(v.x - this.px, v.z - this.pz);
      if (dist < bestVDist) {
        bestVDist = dist;
        this.nearVehicle = v;
      }
    }
    this.nearGarage = Math.hypot(this.px - this.city.garageCenter.x, this.pz - this.city.garageCenter.z) < 13.5;
    this.nearShop = this.city.shopKiosks.some((s) => Math.hypot(s.x - this.px, s.z - this.pz) < 6.5);
    this.nearHospital = Math.hypot(this.px - this.city.hospitalCenter.x, this.pz - this.city.hospitalCenter.z) < 8;
    this.nearArena = Math.hypot(this.px - this.city.arenaCenter.x, this.pz - this.city.arenaCenter.z) < 12;
    this.nearRace = Math.hypot(this.px - this.city.raceStart.x, this.pz - this.city.raceStart.z) < 8.5;
    this.nearAtm = this.city.atms.find((a) => Math.hypot(a.x - this.px, a.z - this.pz) < 4.2 && a.cooldown <= 0) || null;

    // Animate Hero multi-part rig (run, super jump, air glide, repulsor aim — ZERO kick!)
    const horizSpeed = Math.hypot(this.pvx, this.pvz);
    this.hero.group.position.set(this.px, this.py, this.pz);
    this.hero.group.rotation.y = this.pyaw;

    if (this.grounded) {
      if (horizSpeed > 0.8) {
        this.walkPhase += dt * (sprinting ? 14 : 9.5);
        const swing = Math.sin(this.walkPhase) * (sprinting ? 0.9 : 0.65);
        this.hero.leftLeg.rotation.x = swing;
        this.hero.rightLeg.rotation.x = -swing;
        this.hero.leftArm.rotation.x = -swing * 0.85;
        this.hero.rightArm.rotation.x = swing * 0.85;
        this.hero.bodyGroup.rotation.x = sprinting ? 0.22 : 0.08;
      } else {
        this.hero.leftLeg.rotation.x = THREE.MathUtils.lerp(this.hero.leftLeg.rotation.x, 0, dt * 10);
        this.hero.rightLeg.rotation.x = THREE.MathUtils.lerp(this.hero.rightLeg.rotation.x, 0, dt * 10);
        this.hero.leftArm.rotation.x = THREE.MathUtils.lerp(this.hero.leftArm.rotation.x, 0, dt * 10);
        this.hero.rightArm.rotation.x = THREE.MathUtils.lerp(this.hero.rightArm.rotation.x, 0, dt * 10);
        this.hero.bodyGroup.rotation.x = THREE.MathUtils.lerp(this.hero.bodyGroup.rotation.x, 0, dt * 10);
      }
      this.hero.wingLeft.visible = false;
      this.hero.wingRight.visible = false;
      this.hero.wingLeft.scale.x = THREE.MathUtils.lerp(this.hero.wingLeft.scale.x, 0.75, dt * 10);
      this.hero.wingRight.scale.x = THREE.MathUtils.lerp(this.hero.wingRight.scale.x, 0.75, dt * 10);
      this.hero.thrusterLeft.visible = false;
      this.hero.thrusterRight.visible = false;
    } else {
      // Airborne hero pose: Spider-Man crouched dive while coming down!
      const comingDown = !this.isGliding && this.pvy < -1.0;
      if (comingDown) {
        this.hero.bodyGroup.rotation.x = THREE.MathUtils.lerp(this.hero.bodyGroup.rotation.x, 0.52, Math.min(1, dt * 10));
        this.hero.bodyGroup.rotation.y = THREE.MathUtils.lerp(this.hero.bodyGroup.rotation.y, 0.26, Math.min(1, dt * 10));
        this.hero.bodyGroup.position.y = THREE.MathUtils.lerp(this.hero.bodyGroup.position.y, -0.14, Math.min(1, dt * 10));
        this.hero.leftLeg.rotation.x = THREE.MathUtils.lerp(this.hero.leftLeg.rotation.x, -1.1, Math.min(1, dt * 10));
        this.hero.leftLeg.rotation.z = THREE.MathUtils.lerp(this.hero.leftLeg.rotation.z, -0.18, Math.min(1, dt * 10));
        this.hero.rightLeg.rotation.x = THREE.MathUtils.lerp(this.hero.rightLeg.rotation.x, 0.55, Math.min(1, dt * 10));
        this.hero.rightLeg.rotation.z = THREE.MathUtils.lerp(this.hero.rightLeg.rotation.z, 0.16, Math.min(1, dt * 10));
        this.hero.rightArm.rotation.x = THREE.MathUtils.lerp(this.hero.rightArm.rotation.x, -0.82, Math.min(1, dt * 10));
        this.hero.rightArm.rotation.z = THREE.MathUtils.lerp(this.hero.rightArm.rotation.z, 0.18, Math.min(1, dt * 10));
        this.hero.leftArm.rotation.x = THREE.MathUtils.lerp(this.hero.leftArm.rotation.x, 0.72, Math.min(1, dt * 10));
        this.hero.leftArm.rotation.z = THREE.MathUtils.lerp(this.hero.leftArm.rotation.z, 0.58, Math.min(1, dt * 10));
      } else {
        this.hero.bodyGroup.rotation.x = this.isGliding ? 0.65 : 0.18;
        this.hero.leftLeg.rotation.x = this.isGliding ? 0.28 : 0.18;
        this.hero.rightLeg.rotation.x = this.isGliding ? 0.12 : -0.15;
        this.hero.leftArm.rotation.x = this.isGliding ? -0.35 : -0.55;
        this.hero.rightArm.rotation.x = this.isGliding ? -0.35 : -0.55;
      }
      this.hero.wingLeft.visible = this.isGliding;
      this.hero.wingRight.visible = this.isGliding;
      this.hero.wingLeft.scale.x = THREE.MathUtils.lerp(this.hero.wingLeft.scale.x, this.isGliding ? 1.55 : 1.0, dt * 10);
      this.hero.wingRight.scale.x = THREE.MathUtils.lerp(this.hero.wingRight.scale.x, this.isGliding ? 1.55 : 1.0, dt * 10);
      this.hero.thrusterLeft.visible = this.isGliding || this.pvy > 4;
      this.hero.thrusterRight.visible = this.isGliding || this.pvy > 4;
      const pulseScale = 0.8 + Math.random() * 0.45;
      this.hero.thrusterLeft.scale.set(1, pulseScale, 1);
      this.hero.thrusterRight.scale.set(1, pulseScale, 1);
    }

    // Articulated 3-phase boxing combo pose (torso twist, hip dip, guard arm, hook/uppercut arc)
    if (this.punchTimer > 0) {
      const p = THREE.MathUtils.clamp(1 - this.punchTimer / Math.max(0.01, this.punchDuration), 0, 1);
      // 0..0.24 wind-up -> 0.24..0.44 explosive snap -> 0.44..1.0 follow-through recovery
      const windup = p < 0.24 ? Math.sin((p / 0.24) * Math.PI * 0.5) : 0;
      const snap =
        p >= 0.24 && p < 0.44
          ? THREE.MathUtils.clamp((p - 0.24) / 0.2, 0, 1)
          : p >= 0.44
          ? Math.max(0, 1 - (p - 0.44) / 0.56)
          : 0;
      const easeSnap = 1 - Math.pow(1 - snap, 3);

      if (this.punchStep === 0) {
        // Left Jab: quick forward drive, tight right guard
        const ext = easeSnap - windup * 0.3;
        this.hero.bodyGroup.rotation.y = 0.32 * windup - 0.48 * easeSnap;
        this.hero.bodyGroup.rotation.x += 0.16 * easeSnap;
        this.hero.bodyGroup.position.y = -0.05 * windup;
        this.hero.leftArm.rotation.x = -0.42 - ext * 1.28;
        this.hero.leftArm.rotation.z = 0.18 - 0.24 * easeSnap;
        this.hero.rightArm.rotation.x = -0.95;
        this.hero.rightArm.rotation.z = -0.28;
      } else if (this.punchStep === 1) {
        // Right Cross: deep torso coil into explosive straight strike
        const ext = easeSnap - windup * 0.48;
        this.hero.bodyGroup.rotation.y = -0.52 * windup + 0.66 * easeSnap;
        this.hero.bodyGroup.rotation.x += 0.26 * easeSnap - 0.08 * windup;
        this.hero.bodyGroup.position.y = -0.08 * windup;
        this.hero.rightArm.rotation.x = -0.35 - ext * 1.42;
        this.hero.rightArm.rotation.z = -0.22 + 0.34 * easeSnap;
        this.hero.leftArm.rotation.x = -1.05;
        this.hero.leftArm.rotation.z = 0.32;
      } else {
        // Heavy Uppercut / Haymaker Finisher: low crouch coil -> rising powerhouse arc!
        const ext = easeSnap - windup * 0.55;
        this.hero.bodyGroup.rotation.y = -0.68 * windup + 0.88 * easeSnap;
        this.hero.bodyGroup.rotation.x += 0.28 * windup - 0.18 * easeSnap;
        this.hero.bodyGroup.position.y = -0.16 * windup + 0.1 * easeSnap;
        this.hero.rightArm.rotation.x = 0.18 * windup - ext * 2.15;
        this.hero.rightArm.rotation.z = -0.48 * windup + 0.52 * easeSnap;
        this.hero.leftArm.rotation.x = -0.75 + 0.35 * easeSnap;
        this.hero.leftArm.rotation.z = 0.42;
      }
      if (this.grounded) {
        this.hero.leftLeg.rotation.x = this.punchStep === 0 ? -0.32 * easeSnap : 0.25 * easeSnap;
        this.hero.rightLeg.rotation.x = this.punchStep === 0 ? 0.28 * easeSnap : -0.38 * easeSnap;
      }
    } else if (this.kickTimer > 0) {
      // Articulated martial-arts high snap kick pose
      const p = THREE.MathUtils.clamp(1 - this.kickTimer / Math.max(0.01, this.kickDuration), 0, 1);
      const windup = p < 0.24 ? Math.sin((p / 0.24) * Math.PI * 0.5) : 0;
      const snap =
        p >= 0.24 && p < 0.52
          ? THREE.MathUtils.clamp((p - 0.24) / 0.28, 0, 1)
          : p >= 0.52
          ? Math.max(0, 1 - (p - 0.52) / 0.48)
          : 0;
      const easeSnap = 1 - Math.pow(1 - snap, 3);
      this.hero.bodyGroup.rotation.x = 0.14 * windup - 0.34 * easeSnap;
      this.hero.bodyGroup.rotation.y = 0.24 * windup - 0.42 * easeSnap;
      this.hero.bodyGroup.position.y = -0.06 * windup + 0.08 * easeSnap;
      this.hero.rightLeg.rotation.x = 0.52 * windup - 1.82 * easeSnap;
      this.hero.leftLeg.rotation.x = -0.1 * windup + 0.32 * easeSnap;
      this.hero.leftArm.rotation.x = -0.68 * easeSnap;
      this.hero.leftArm.rotation.z = 0.45 * easeSnap;
      this.hero.rightArm.rotation.x = 0.38 * easeSnap;
      this.hero.rightArm.rotation.z = -0.42 * easeSnap;
    } else if (this.landPoseTimer > 0 && this.grounded) {
      // Iconic Spider-Man 3-point superhero landing crouch!
      const p = THREE.MathUtils.clamp(1 - this.landPoseTimer / Math.max(0.01, this.landPoseDuration), 0, 1);
      // Let player break out smoothly if sprinting after the crisp impact hold
      if (p > 0.34 && horizSpeed > 5.0) {
        this.landPoseTimer = 0;
      }
      const w =
        p < 0.14
          ? p / 0.14
          : p < 0.62
          ? 1.0
          : Math.max(0, 1 - (p - 0.62) / 0.38);
      const easeW = 1 - Math.pow(1 - w, 3);
      this.hero.bodyGroup.position.y = -0.34 * easeW;
      this.hero.bodyGroup.rotation.x = 0.6 * easeW;
      this.hero.bodyGroup.rotation.y = 0.34 * easeW;
      this.hero.leftLeg.rotation.x = -1.24 * easeW;
      this.hero.leftLeg.rotation.z = -0.2 * easeW;
      this.hero.rightLeg.rotation.x = 0.66 * easeW;
      this.hero.rightLeg.rotation.z = 0.16 * easeW;
      this.hero.rightArm.rotation.x = -1.08 * easeW;
      this.hero.rightArm.rotation.z = 0.22 * easeW;
      this.hero.leftArm.rotation.x = 0.9 * easeW;
      this.hero.leftArm.rotation.z = 0.64 * easeW;
    } else if (this.grounded || this.pvy >= -1.0 || this.isGliding) {
      this.hero.bodyGroup.rotation.y = THREE.MathUtils.lerp(this.hero.bodyGroup.rotation.y, 0, Math.min(1, dt * 14));
      this.hero.bodyGroup.position.y = THREE.MathUtils.lerp(this.hero.bodyGroup.position.y, 0, Math.min(1, dt * 14));
      this.hero.leftArm.rotation.z = THREE.MathUtils.lerp(this.hero.leftArm.rotation.z, 0, Math.min(1, dt * 14));
      this.hero.rightArm.rotation.z = THREE.MathUtils.lerp(this.hero.rightArm.rotation.z, 0, Math.min(1, dt * 14));
      this.hero.leftLeg.rotation.z = THREE.MathUtils.lerp(this.hero.leftLeg.rotation.z, 0, Math.min(1, dt * 14));
      this.hero.rightLeg.rotation.z = THREE.MathUtils.lerp(this.hero.rightLeg.rotation.z, 0, Math.min(1, dt * 14));
    }
    this.weaponRecoil = Math.max(0, this.weaponRecoil - dt * 5.2);
    if (this.weaponDrawn && this.punchTimer <= 0 && this.kickTimer <= 0 && this.landPoseTimer <= 0) {
      const spec = WEAPONS.find((w) => w.id === this.saveData.activeWeapon) || WEAPONS[0];
      // Negative camPitch looks UP, so +camPitch pitches the arm upward cleanly toward the reticle!
      const aimPitchX = -Math.PI * 0.50 + this.camPitch * 0.80 + this.weaponRecoil * 0.30;
      const rightOutZ = spec.twoHanded ? -0.08 : -0.13;
      this.hero.rightArm.rotation.x = THREE.MathUtils.lerp(this.hero.rightArm.rotation.x, aimPitchX, Math.min(1, dt * 16));
      this.hero.rightArm.rotation.z = THREE.MathUtils.lerp(this.hero.rightArm.rotation.z, rightOutZ, Math.min(1, dt * 14));
      if (spec.id === 'dualpistol') {
        this.hero.leftArm.rotation.x = THREE.MathUtils.lerp(this.hero.leftArm.rotation.x, aimPitchX, Math.min(1, dt * 16));
        this.hero.leftArm.rotation.z = THREE.MathUtils.lerp(this.hero.leftArm.rotation.z, 0.13, Math.min(1, dt * 14));
      } else if (spec.twoHanded) {
        this.hero.leftArm.rotation.x = THREE.MathUtils.lerp(this.hero.leftArm.rotation.x, aimPitchX * 0.96, Math.min(1, dt * 16));
        this.hero.leftArm.rotation.z = THREE.MathUtils.lerp(this.hero.leftArm.rotation.z, -0.46, Math.min(1, dt * 14));
      }
    }
    this.hero.muzzleFlash.visible = this.muzzleTimer > 0;
  }

  private updateDriving(dt: number, v: WorldVehicle): void {
    const spec = v.handle.spec;
    const cfg = v.isPersonal ? this.saveData.vehicleConfigs[v.vehicleId] : this.saveData.vehicleConfigs[v.vehicleId];
    const engineMult = 1 + (cfg.upgrades.engine - 1) * 0.14;
    const turboMult = 1 + (cfg.upgrades.turbo - 1) * 0.18;
    const handlingMult = 1 + (cfg.upgrades.handling - 1) * 0.12;

    const throttle = (this.keys.has('KeyW') ? 1 : 0) -
                     (this.keys.has('KeyS') ? 1 : 0);
    const steer = (this.keys.has('KeyA') ? 1 : 0) -
                  (this.keys.has('KeyD') ? 1 : 0);
    const nitroOn = (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')) && throttle > 0 && this.nitro > 4;

    if (nitroOn) {
      this.nitro = Math.max(0, this.nitro - dt * 28);
    }

    const maxSpeed = spec.baseSpeed * engineMult * (nitroOn ? 1.38 * Math.min(1.25, turboMult) : 1);
    const accel = spec.baseAccel * engineMult * (nitroOn ? 1.65 : 1);

    if (throttle > 0) {
      v.speed = THREE.MathUtils.lerp(v.speed, maxSpeed, Math.min(1, dt * (accel / Math.max(12, maxSpeed)) * 1.4));
    } else if (throttle < 0) {
      v.speed = THREE.MathUtils.lerp(v.speed, -maxSpeed * 0.42, Math.min(1, dt * 3.5));
    } else {
      v.speed = THREE.MathUtils.lerp(v.speed, 0, Math.min(1, dt * 2.2));
    }

    // Handbrake / Drift snap
    const drifting = this.keys.has('Space');
    if (drifting) {
      v.speed *= Math.pow(0.45, dt);
    }

    const steerRate = spec.baseHandling * handlingMult * (drifting ? 1.35 : 1.0);
    const speedFactor = Math.min(1, Math.abs(v.speed) / 9);
    if (Math.abs(v.speed) > 0.4) {
      v.yaw += steer * steerRate * speedFactor * Math.sign(v.speed) * dt;
    }

    v.steerAngle = THREE.MathUtils.lerp(v.steerAngle, steer * 0.42, Math.min(1, dt * 10));
    v.vx = Math.sin(v.yaw) * v.speed;
    v.vz = Math.cos(v.yaw) * v.speed;

    const prevY = v.y;
    const prevGround = this.getGroundHeightAt(v.x, v.z, v.y);

    const carRadius = Math.max(v.handle.spec.width, 1.65) * 0.68;
    const driveDist = Math.hypot(v.vx * dt, v.vz * dt);
    const driveSteps = Math.max(1, Math.min(4, Math.ceil(driveDist / 0.85)));
    const driveSubDt = dt / driveSteps;
    let crashedSolid = false;
    for (let s = 0; s < driveSteps; s++) {
      const pushedB = this.pushOutOfBuildings(v.x + v.vx * driveSubDt, v.z + v.vz * driveSubDt, carRadius, v.y);
      const pushedV = this.resolveSolidVehicles(pushedB.x, pushedB.z, carRadius, v.y, v);
      const finalB = this.pushOutOfBuildings(pushedV.x, pushedV.z, carRadius, v.y);
      if (pushedB.hit || pushedV.hit || finalB.hit) {
        crashedSolid = true;
      }
      v.x = finalB.x;
      v.z = finalB.z;
    }
    if (crashedSolid) {
      if (Math.abs(v.speed) > 6) {
        this.camShake = Math.max(this.camShake, 0.22);
        this.audio.playImpact(false);
      }
      v.speed = 0;
    }

    const groundY = this.getGroundHeightAt(v.x, v.z, v.y + 0.8);
    if (groundY > prevGround + 0.02 && prevY <= prevGround + 0.25) {
      // Smoothly ascend stunt ramp & carry upward launch momentum!
      v.y = groundY;
      v.vy = Math.max(v.vy, ((groundY - prevGround) / dt) * 0.72);
    } else if (v.y > groundY || v.vy > 0) {
      v.vy -= 26 * dt;
      v.y += v.vy * dt;
      if (v.y <= groundY) {
        if (v.airTime > 0.65) {
          const bonus = Math.round(v.airTime * 180);
          this.saveData.cash += bonus;
          this.score += bonus;
          this.saveProgress();
          this.audio.playPickup(false);
          this.showToast(`Stunt air · +$${bonus}`, 'amber');
          this.spawnBurst(v.x, v.y + 0.4, v.z, 0xffb703, 12);
        }
        v.y = groundY;
        v.vy = 0;
        v.airTime = 0;
      } else {
        v.airTime += dt;
      }
    } else {
      v.y = groundY;
      v.airTime = 0;
    }

    // Ram Syndicate enemies at high speed!
    if (Math.abs(v.speed) > 10) {
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const en = this.enemies[i];
        if (Math.hypot(en.x - v.x, en.z - v.z) < 2.9 && Math.abs(en.y - v.y) < 3.6) {
          this.damageEnemy(i, 999);
          this.camShake = 0.4;
        }
      }
    }

    // Sync hero position with vehicle
    this.px = v.x;
    this.py = v.y;
    this.pz = v.z;
    this.pyaw = v.yaw;
    this.nearGarage = Math.hypot(v.x - this.city.garageCenter.x, v.z - this.city.garageCenter.z) < 13.5;

    // Gentle auto-align chase camera while driving (unless user is dragging or moving camera with arrow keys!)
    if (!this.isPointerDragging && !this.isArrowCamHeld() && Math.abs(v.speed) > 3) {
      const targetCamYaw = v.yaw + Math.PI;
      let diff = targetCamYaw - this.camYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.camYaw += diff * Math.min(1, dt * 3.8);
    }

    // Visual wheel spin, steering, brake lights & nitro flames
    const spinDelta = (v.speed * dt) / Math.max(0.2, spec.wheelRadius);
    v.handle.wheels.forEach((w) => (w.rotation.x += spinDelta));
    v.handle.frontSteerPivots.forEach((p) => (p.rotation.y = v.steerAngle));
    v.handle.brakeLightsMat.emissiveIntensity = throttle < 0 || drifting ? 3.5 : 1.1;
    v.handle.nitroFlames.forEach((fl) => {
      fl.visible = nitroOn;
      if (nitroOn) fl.scale.set(1, 0.8 + Math.random() * 0.55, 1);
    });

    v.handle.group.position.set(v.x, v.y, v.z);
    v.handle.group.rotation.y = v.yaw;
    // Subtle pitch when airborne
    v.handle.group.rotation.x = THREE.MathUtils.lerp(
      v.handle.group.rotation.x,
      THREE.MathUtils.clamp(-v.vy * 0.025, -0.32, 0.32),
      Math.min(1, dt * 6)
    );
  }

  private updateTrafficAndVehicles(dt: number): void {
    const wanted = Math.floor(this.threatLevel);
    const flashRed = Math.sin(this.elapsed * 14) > 0;
    for (const v of this.vehicles) {
      if (v.isPolice && v.policeLights && !v.broken) {
        v.policeLights.redMat.emissiveIntensity = flashRed ? 4.2 : 0.3;
        v.policeLights.blueMat.emissiveIntensity = flashRed ? 0.3 : 4.2;
      }
      // Rising engine smoke starting from Hit 1, thickening every hit into broken wreck
      const hits = v.hitCount ?? 0;
      if (v.broken || hits >= 1) {
        v.smokeTimer = (v.smokeTimer ?? 0) - dt;
        if (v.smokeTimer <= 0) {
          v.smokeTimer = v.broken
            ? 0.16
            : hits >= 4
            ? 0.19
            : hits === 3
            ? 0.28
            : hits === 2
            ? 0.38
            : 0.48;
          const smokeColor = v.broken
            ? 0x1f242b
            : hits >= 4
            ? 0x374151
            : hits === 3
            ? 0x5b6370
            : hits === 2
            ? 0x7b8491
            : 0x9ca3af;
          const smokeSize = v.broken
            ? 2.8
            : hits >= 4
            ? 2.3
            : hits === 3
            ? 1.95
            : hits === 2
            ? 1.65
            : 1.4;
          const hoodX = v.x + Math.sin(v.yaw) * 1.45;
          const hoodZ = v.z + Math.cos(v.yaw) * 1.45;
          this.spawnSmokePuff(
            hoodX + (Math.random() - 0.5) * 0.4,
            v.y + 1.05,
            hoodZ + (Math.random() - 0.5) * 0.4,
            smokeColor,
            smokeSize
          );
          if ((v.broken && Math.random() < 0.38) || (hits >= 4 && Math.random() < 0.24)) {
            this.spawnSmokePuff(hoodX, v.y + 1.0, hoodZ, 0xff6b2b, 1.35);
          }
        }
      }
      if (v === this.activeVehicle) continue;

      if ((v.knockTimer ?? 0) > 0) {
        v.knockTimer = Math.max(0, (v.knockTimer ?? 0) - dt);
        const kvx = v.knockVx ?? 0;
        const kvz = v.knockVz ?? 0;
        let kvy = (v.knockVy ?? 0) - 24 * dt;
        const pushedB = this.pushOutOfBuildings(v.x + kvx * dt, v.z + kvz * dt, 1.9, v.y);
        const pushedV = this.resolveSolidVehicles(pushedB.x, pushedB.z, 1.85, v.y, v);
        if (pushedB.hit || pushedV.hit) {
          v.knockVx = 0;
          v.knockVz = 0;
          v.knockSpin = 0;
          this.audio.playImpact(false);
        } else {
          v.knockVx = kvx * Math.pow(0.28, dt);
          v.knockVz = kvz * Math.pow(0.28, dt);
        }
        v.x = pushedV.x;
        v.z = pushedV.z;
        const groundY = this.getGroundHeightAt(v.x, v.z, v.y + 0.8);
        v.y += kvy * dt;
        if (v.y <= groundY) {
          v.y = groundY;
          if (kvy < -4.5) {
            kvy = -kvy * 0.3;
          } else {
            kvy = 0;
            v.knockVx = (v.knockVx ?? 0) * Math.pow(0.18, dt);
            v.knockVz = (v.knockVz ?? 0) * Math.pow(0.18, dt);
          }
        }
        v.knockVy = kvy;
        v.yaw += (v.knockSpin ?? 0) * dt;
        v.knockSpin = (v.knockSpin ?? 0) * Math.pow(0.25, dt);
        v.handle.wheels.forEach((w) => (w.rotation.x += (Math.hypot(kvx, kvz) * dt) / 0.42));
        v.handle.group.position.set(v.x, v.y, v.z);
        v.handle.group.rotation.y = v.yaw;
        v.handle.group.rotation.x = THREE.MathUtils.clamp(-kvy * 0.032, -0.35, 0.35);
        v.handle.group.rotation.z = THREE.MathUtils.clamp((v.knockSpin ?? 0) * 0.06, -0.28, 0.28);
        if (v.knockTimer <= 0) {
          v.knockVx = 0;
          v.knockVy = 0;
          v.knockVz = 0;
          v.knockSpin = 0;
          v.handle.group.rotation.x = 0;
          v.handle.group.rotation.z = 0;
        }
        continue;
      }

      if (v.isPolice && (v.policeDeployCd ?? 0) > 0) {
        v.policeDeployCd = Math.max(0, (v.policeDeployCd ?? 0) - dt);
      }
      if (v.isPolice && wanted === 0 && v.policeDeployed && (v.policeDeployCd ?? 0) <= 0) {
        v.policeDeployed = false;
      }

      if (v.isPolice && wanted >= 1 && v.isTraffic) {
        // Active Police Pursuit toward player — brake and deploy real officers with shields & pistols!
        const dx = this.px - v.x;
        const dz = this.pz - v.z;
        const dist = Math.hypot(dx, dz);
        if (!v.policeDeployed && dist > 18) {
          const chaseSpd = 14 + wanted * 2.2;
          const desiredYaw = Math.atan2(dx, dz);
          let diff = desiredYaw - v.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          v.yaw += diff * Math.min(1, dt * 3.5);
          const nx = v.x + Math.sin(v.yaw) * chaseSpd * dt;
          const nz = v.z + Math.cos(v.yaw) * chaseSpd * dt;
          const pushed = this.pushOutOfBuildings(nx, nz, 1.8, 0);
          v.x = pushed.x;
          v.z = pushed.z;
          v.handle.wheels.forEach((w) => (w.rotation.x += (chaseSpd * dt) / 0.5));
          if (pushed.hit && dist < 34) {
            this.deployOfficersFromPoliceCar(v);
          }
        } else if (!v.policeDeployed && dist <= 22) {
          // Screech to a halt and send out real uniformed officers from the car doors!
          this.deployOfficersFromPoliceCar(v);
        }
      } else if (v.isTraffic) {
        const cruise = 11.5;
        if (v.laneAxis === 'z') {
          v.z += v.laneDir * cruise * dt;
          if (v.z > 108) v.laneDir = -1;
          if (v.z < -108) v.laneDir = 1;
          v.yaw = v.laneDir === 1 ? 0 : Math.PI;
        } else {
          v.x += v.laneDir * cruise * dt;
          if (v.x > 102) v.laneDir = -1;
          if (v.x < -102) v.laneDir = 1;
          v.yaw = v.laneDir === 1 ? Math.PI / 2 : -Math.PI / 2;
        }
        v.handle.wheels.forEach((w) => (w.rotation.x += (cruise * dt) / 0.4));
      } else {
        v.speed = THREE.MathUtils.lerp(v.speed, 0, Math.min(1, dt * 4));
      }
      v.handle.group.position.set(v.x, v.y, v.z);
      v.handle.group.rotation.y = v.yaw;
      const targetPitch = v.broken ? 0.055 : (v.hitCount ?? 0) >= 3 ? 0.025 : 0;
      const targetRoll = v.broken ? 0.085 : (v.hitCount ?? 0) >= 2 ? 0.025 : 0;
      v.handle.group.rotation.x = THREE.MathUtils.lerp(v.handle.group.rotation.x, targetPitch, Math.min(1, dt * 8));
      v.handle.group.rotation.z = THREE.MathUtils.lerp(v.handle.group.rotation.z, targetRoll, Math.min(1, dt * 8));
    }
  }

  private updateChoppers(dt: number): void {
    const wanted = Math.floor(this.threatLevel);
    const flashRed = Math.sin(this.elapsed * 16) > 0;
    for (let i = 0; i < this.choppers.length; i++) {
      const ch = this.choppers[i];
      ch.handle.mainRotor.rotation.y += dt * 26;
      ch.handle.tailRotor.rotation.x += dt * 32;
      ch.handle.redMat.emissiveIntensity = flashRed ? 4.5 : 0.3;
      ch.handle.blueMat.emissiveIntensity = flashRed ? 0.3 : 4.5;

      const chasing = wanted >= 3;
      ch.handle.spotlight.visible = chasing;
      ch.angle += dt * (chasing ? 0.48 : 0.24) * (i === 0 ? 1 : -1);
      const centerX = chasing ? this.px : 0;
      const centerZ = chasing ? this.pz : 0;
      const radius = chasing ? 28 + i * 10 : ch.orbitRadius;
      const targetX = centerX + Math.cos(ch.angle) * radius;
      const targetZ = centerZ + Math.sin(ch.angle) * radius;
      const targetY = chasing ? 24 + i * 6 : ch.baseY + Math.sin(this.elapsed * 1.2 + i) * 2.5;
      ch.x = THREE.MathUtils.lerp(ch.x, targetX, Math.min(1, dt * 1.8));
      ch.y = THREE.MathUtils.lerp(ch.y, targetY, Math.min(1, dt * 1.8));
      ch.z = THREE.MathUtils.lerp(ch.z, targetZ, Math.min(1, dt * 1.8));
      ch.handle.group.position.set(ch.x, ch.y, ch.z);
      ch.handle.group.rotation.y = Math.atan2(targetX - ch.x, targetZ - ch.z) || ch.angle + Math.PI * 0.5;
      ch.handle.group.rotation.x = 0.08;

      if (chasing) {
        ch.fireCd -= dt;
        if (ch.fireCd <= 0) {
          ch.fireCd = 1.65 + i * 0.4;
          const dx = this.px - ch.x;
          const dy = this.py + 1.0 - (ch.y - 1.0);
          const dz = this.pz - ch.z;
          const len = Math.max(0.01, Math.hypot(dx, dy, dz));
          const bullet = createBulletModel();
          bullet.scale.setScalar(1.05);
          bullet.position.set(ch.x, ch.y - 1.0, ch.z);
          bullet.lookAt(ch.x + dx, ch.y - 1.0 + dy, ch.z + dz);
          this.scene.add(bullet);
          this.projectiles.push({
            mesh: bullet,
            x: ch.x,
            y: ch.y - 1.0,
            z: ch.z,
            vx: (dx / len) * 38,
            vy: (dy / len) * 38,
            vz: (dz / len) * 38,
            fromPlayer: false,
            life: 2.2,
            damage: 6,
          });
        }
      }
    }
  }

  private updateCivilians(dt: number): void {
    for (const civ of this.civilians) {
      let spd = civ.speed;
      if (civ.fleeTimer > 0) {
        civ.fleeTimer -= dt;
        spd *= 2.4;
        const dx = civ.x - this.px;
        const dz = civ.z - this.pz;
        const len = Math.max(0.01, Math.hypot(dx, dz));
        civ.x += (dx / len) * spd * dt;
        civ.z += (dz / len) * spd * dt;
        civ.yaw = Math.atan2(dx, dz);
      } else {
        if (civ.axis === 'z') {
          civ.z += civ.dir * spd * dt;
          if (civ.z > 104) civ.dir = -1;
          if (civ.z < -104) civ.dir = 1;
          civ.yaw = civ.dir === 1 ? 0 : Math.PI;
        } else {
          civ.x += civ.dir * spd * dt;
          if (civ.x > 104) civ.dir = -1;
          if (civ.x < -104) civ.dir = 1;
          civ.yaw = civ.dir === 1 ? Math.PI / 2 : -Math.PI / 2;
        }
      }
      const pushed = this.pushOutOfBuildings(civ.x, civ.z, 0.7, 0);
      civ.x = pushed.x;
      civ.z = pushed.z;
      civ.walkPhase += dt * spd * 2.8;
      const swing = Math.sin(civ.walkPhase) * 0.55;
      civ.handle.leftLeg.rotation.x = swing;
      civ.handle.rightLeg.rotation.x = -swing;
      civ.handle.leftArm.rotation.x = -swing * 0.7;
      civ.handle.rightArm.rotation.x = swing * 0.7;
      civ.handle.group.position.set(civ.x, 0, civ.z);
      civ.handle.group.rotation.y = civ.yaw;
    }
  }

  private updateSnowChildren(dt: number): void {
    if (this.selectedState !== 'jammu-kashmir') return;
    const count = this.snowChildren.length;
    for (let i = 0; i < count; i++) {
      const ch = this.snowChildren[i];
      if (ch.hitHopTimer > 0) ch.hitHopTimer = Math.max(0, ch.hitHopTimer - dt);

      if (ch.windupTimer > 0) {
        // Aim at a friend in the same play group and wind up arm to throw snowball!
        ch.windupTimer -= dt;
        const target = this.snowChildren[ch.throwTargetIdx];
        if (target) {
          ch.yaw = Math.atan2(target.x - ch.x, target.z - ch.z);
        }
        const t = THREE.MathUtils.clamp(1 - ch.windupTimer / 0.42, 0, 1);
        ch.handle.heldSnowball.visible = true;
        ch.handle.rightArm.rotation.x = THREE.MathUtils.lerp(-0.4, -2.55, t);
        ch.handle.leftArm.rotation.x = -0.35;
        ch.handle.leftLeg.rotation.x *= Math.pow(0.05, dt);
        ch.handle.rightLeg.rotation.x *= Math.pow(0.05, dt);

        if (ch.windupTimer <= 0 && target) {
          ch.handle.heldSnowball.visible = false;
          ch.handle.rightArm.rotation.x = -0.9;
          // Launch playful parabolic snowball toward friend
          const sx = ch.x + Math.sin(ch.yaw) * 0.35;
          const sy = 1.05;
          const sz = ch.z + Math.cos(ch.yaw) * 0.35;
          const dx = target.x - sx;
          const dz = target.z - sz;
          const dist = Math.max(1.2, Math.hypot(dx, dz));
          const flightTime = THREE.MathUtils.clamp(dist / 9.2, 0.32, 0.95);
          const vx = dx / flightTime;
          const vz = dz / flightTime;
          const vy = (0.78 - sy + 0.5 * 14 * flightTime * flightTime) / flightTime;

          const mesh = new THREE.Mesh(this.snowballGeo, this.snowballMat);
          mesh.position.set(sx, sy, sz);
          mesh.castShadow = true;
          this.scene.add(mesh);
          this.flyingSnowballs.push({
            mesh,
            x: sx,
            y: sy,
            z: sz,
            vx,
            vy,
            vz,
            life: 2.0,
            targetIdx: ch.throwTargetIdx,
          });
          ch.throwCd = 1.65 + Math.random() * 1.9;
        }
      } else {
        // Skip playfully around home snow patch
        const dxT = ch.targetX - ch.x;
        const dzT = ch.targetZ - ch.z;
        const distT = Math.hypot(dxT, dzT);
        if (distT < 0.35) {
          const ang = Math.random() * Math.PI * 2;
          const rad = 1.6 + Math.random() * 2.8;
          ch.targetX = ch.homeX + Math.cos(ang) * rad;
          ch.targetZ = ch.homeZ + Math.sin(ang) * rad;
        } else {
          const spd = 2.05;
          ch.x += (dxT / distT) * spd * dt;
          ch.z += (dzT / distT) * spd * dt;
          ch.yaw = Math.atan2(dxT, dzT);
        }
        ch.movePhase += dt * 7.8;
        const swing = Math.sin(ch.movePhase) * 0.62;
        ch.handle.leftLeg.rotation.x = swing;
        ch.handle.rightLeg.rotation.x = -swing;
        ch.handle.leftArm.rotation.x = -swing * 0.72;
        ch.handle.rightArm.rotation.x = THREE.MathUtils.lerp(ch.handle.rightArm.rotation.x, swing * 0.72, Math.min(1, dt * 8));
        ch.handle.heldSnowball.visible = false;

        ch.throwCd -= dt;
        if (ch.throwCd <= 0) {
          // Pick a peer in the same snowball play group
          const peers: number[] = [];
          for (let j = 0; j < count; j++) {
            if (j !== i && this.snowChildren[j].groupId === ch.groupId) peers.push(j);
          }
          if (peers.length > 0) {
            ch.throwTargetIdx = peers[Math.floor(Math.random() * peers.length)];
            ch.windupTimer = 0.42;
          } else {
            ch.throwCd = 2.0;
          }
        }
      }

      // Cute bounce when running or hopped on snowball hit
      const runBob = ch.windupTimer > 0 ? 0 : Math.abs(Math.sin(ch.movePhase)) * 0.08;
      const hitHop = ch.hitHopTimer > 0 ? Math.sin((ch.hitHopTimer / 0.35) * Math.PI) * 0.42 : 0;
      ch.y = runBob + hitHop;
      ch.handle.group.position.set(ch.x, ch.y, ch.z);
      ch.handle.group.rotation.y = ch.yaw;
    }

    // Update flying snowballs (harmless playful arcs + snow-puff bursts)
    for (let i = this.flyingSnowballs.length - 1; i >= 0; i--) {
      const sb = this.flyingSnowballs[i];
      sb.life -= dt;
      sb.vy -= 14 * dt;
      sb.x += sb.vx * dt;
      sb.y += sb.vy * dt;
      sb.z += sb.vz * dt;
      sb.mesh.position.set(sb.x, sb.y, sb.z);
      sb.mesh.rotation.x += dt * 7;

      let burst = sb.life <= 0 || sb.y <= 0.1;
      if (!burst) {
        const tgt = this.snowChildren[sb.targetIdx];
        if (tgt && Math.hypot(sb.x - tgt.x, sb.z - tgt.z) < 0.55 && Math.abs(sb.y - (tgt.y + 0.72)) < 0.65) {
          tgt.hitHopTimer = 0.35;
          burst = true;
        }
      }
      if (burst) {
        this.spawnBurst(sb.x, Math.max(0.18, sb.y), sb.z, 0xf2f7fc, 5);
        this.scene.remove(sb.mesh);
        this.flyingSnowballs.splice(i, 1);
      }
    }
  }

  private updateDropsAndProps(dt: number): void {
    // Physical enemy Cash & Medkit drops with magnetic pull!
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.life -= dt;
      d.mesh.rotation.y += dt * 2.4;
      d.mesh.position.y = d.y + Math.sin(this.elapsed * 3.5 + i) * 0.2;
      const dist = Math.hypot(d.x - this.px, d.z - this.pz);
      const magnetRange = 10 + this.saveData.heroSkills.magnet * 3.5;
      if (dist < magnetRange) {
        const pull = (16 + this.saveData.heroSkills.magnet * 3) * dt;
        d.x += ((this.px - d.x) / Math.max(0.1, dist)) * pull;
        d.z += ((this.pz - d.z) / Math.max(0.1, dist)) * pull;
        d.mesh.position.x = d.x;
        d.mesh.position.z = d.z;
      }
      if (dist < 2.2) {
        if (d.kind === 'cash') {
          this.saveData.cash += d.value;
          this.score += d.value;
          this.saveProgress();
          this.showToast(`+$${d.value} Cash`, 'emerald');
        } else {
          this.health = Math.min(this.maxHealth, this.health + d.value);
          this.showToast(`+${d.value} Armor Medkit`, 'emerald');
        }
        this.audio.playPickup(false);
        this.scene.remove(d.mesh);
        this.drops.splice(i, 1);
      } else if (d.life <= 0) {
        this.scene.remove(d.mesh);
        this.drops.splice(i, 1);
      }
    }

    // Destructible cones & wooden crates
    for (const sp of this.city.streetProps) {
      if (!sp.alive) {
        sp.respawnTimer -= dt;
        if (sp.respawnTimer <= 0) {
          sp.alive = true;
          sp.mesh.visible = true;
        }
        continue;
      }
      if (this.activeVehicle && Math.abs(this.activeVehicle.speed) > 4) {
        if (Math.hypot(sp.x - this.px, sp.z - this.pz) < 2.3) {
          this.smashProp(sp);
        }
      }
    }

    // Fade instant Arc Beam laser tracers
    for (let i = this.beams.length - 1; i >= 0; i--) {
      const b = this.beams[i];
      b.life -= dt;
      (b.line.material as THREE.LineBasicMaterial).opacity = Math.max(0, b.life / b.maxLife);
      if (b.life <= 0) {
        this.scene.remove(b.line);
        b.line.geometry.dispose();
        (b.line.material as THREE.Material).dispose();
        this.beams.splice(i, 1);
      }
    }
  }

  private updateEnemies(dt: number): void {
    for (const en of this.enemies) {
      const dx = this.px - en.x;
      const dz = this.pz - en.z;
      const dist = Math.hypot(dx, dz);

      en.vy -= 26 * dt;
      en.y = Math.max(0, en.y + en.vy * dt);
      if (en.y === 0) en.vy = 0;
      const isPolice = en.type === 'police';
      let isMoving = false;
      const moveStopDist = isPolice ? 10.5 : 9;
      if (dist < (isPolice ? 48 : 38) && dist > moveStopDist) {
        const spd = isPolice ? 5.2 : 4.6;
        en.x += (dx / dist) * spd * dt;
        en.z += (dz / dist) * spd * dt;
        isMoving = true;
      }

      // Apply shockwave knockback velocity
      en.x += en.vx * dt;
      en.z += en.vz * dt;
      en.vx = THREE.MathUtils.lerp(en.vx, 0, Math.min(1, dt * 5));
      en.vz = THREE.MathUtils.lerp(en.vz, 0, Math.min(1, dt * 5));

      const pushed = this.pushOutOfBuildings(en.x, en.z, 1.0, en.y);
      en.x = pushed.x;
      en.z = pushed.z;

      const facingYaw = Math.atan2(dx, dz);
      en.mesh.position.set(en.x, en.y, en.z);
      en.mesh.rotation.y = facingYaw;

      // Articulated police officer stride, shield stance & pistol recoil/muzzle flash
      if (isPolice && en.policeHandle) {
        const ph = en.policeHandle;
        en.muzzleTimer = Math.max(0, (en.muzzleTimer ?? 0) - dt);
        ph.muzzleFlash.visible = en.muzzleTimer > 0;
        if (isMoving) {
          en.walkPhase = (en.walkPhase ?? 0) + dt * 8.8;
          const swing = Math.sin(en.walkPhase) * 0.56;
          ph.leftLeg.rotation.x = swing;
          ph.rightLeg.rotation.x = -swing;
          ph.bodyGroup.position.y = Math.abs(Math.sin(en.walkPhase)) * 0.05;
        } else {
          ph.leftLeg.rotation.x = THREE.MathUtils.lerp(ph.leftLeg.rotation.x, 0.14, Math.min(1, dt * 10));
          ph.rightLeg.rotation.x = THREE.MathUtils.lerp(ph.rightLeg.rotation.x, -0.14, Math.min(1, dt * 10));
          ph.bodyGroup.position.y = THREE.MathUtils.lerp(ph.bodyGroup.position.y, 0, Math.min(1, dt * 10));
        }
        // Subtle shield brace & pistol recoil kick
        ph.leftArm.rotation.x = THREE.MathUtils.lerp(ph.leftArm.rotation.x, -0.05, Math.min(1, dt * 8));
        const recoil = en.muzzleTimer > 0 ? -0.22 : 0;
        ph.rightArm.rotation.x = THREE.MathUtils.lerp(ph.rightArm.rotation.x, recoil, Math.min(1, dt * 18));
      }

      // Enemy / Police pistol fire (boss fires heavy dual volley!)
      en.fireCooldown -= dt;
      if (en.fireCooldown <= 0 && dist < (en.type === 'boss' ? 52 : isPolice ? 42 : 38)) {
        const isBoss = en.type === 'boss';
        en.fireCooldown = isBoss ? 1.55 : isPolice ? 1.25 + Math.random() * 0.7 : 1.9 + Math.random() * 1.2;
        if (isPolice) {
          en.muzzleTimer = 0.085;
        }
        // Spawn police shot right from the pistol barrel on the right side of the shield
        const rightX = Math.cos(facingYaw);
        const rightZ = -Math.sin(facingYaw);
        const fwdX = Math.sin(facingYaw);
        const fwdZ = Math.cos(facingYaw);
        const sx = isPolice ? en.x + rightX * 0.32 + fwdX * 0.85 : en.x;
        const sz = isPolice ? en.z + rightZ * 0.32 + fwdZ * 0.85 : en.z;
        const shotY = en.y + (isBoss ? 3.8 : isPolice ? 1.38 : 1.25);
        const tx = this.px - sx;
        const ty = this.py + 1.0 - shotY;
        const tz = this.pz - sz;
        const len = Math.max(0.01, Math.hypot(tx, ty, tz));
        const bullet = createBulletModel();
        bullet.scale.setScalar(isBoss ? 1.85 : isPolice ? 0.82 : 0.9);
        bullet.position.set(sx, shotY, sz);
        bullet.lookAt(sx + tx, shotY + ty, sz + tz);
        this.scene.add(bullet);
        const spd = isBoss ? 32 : isPolice ? 36 : 28;
        this.projectiles.push({
          mesh: bullet,
          x: sx,
          y: shotY,
          z: sz,
          vx: (tx / len) * spd,
          vy: (ty / len) * spd,
          vz: (tz / len) * spd,
          fromPlayer: false,
          life: 2.2,
          damage: isBoss ? 14 : isPolice ? 8 : 7,
        });
      }
    }
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      if (p.gravity) p.vy -= 18 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.mesh.position.set(p.x, p.y, p.z);

      let remove = p.life <= 0 || p.y < 0;
      if (!remove) {
        for (const c of this.city.colliders) {
          if (p.x >= c.minX && p.x <= c.maxX && p.z >= c.minZ && p.z <= c.maxZ && p.y <= c.height) {
            this.spawnBurst(p.x, p.y, p.z, p.fromPlayer ? 0x22f0ff : 0xff4d6d, 4);
            remove = true;
            break;
          }
        }
      }

      if (!remove) {
        for (const v of this.vehicles) {
          if (v === this.activeVehicle) continue;
          if (!p.fromPlayer && v.isPolice) continue;
          if (Math.hypot(v.x - p.x, v.z - p.z) < 2.2 && p.y >= v.y && p.y <= v.y + 2.1) {
            this.damageVehicle(v, 1);
            if (v.isPolice && !v.policeDeployed && !v.broken) {
              this.deployOfficersFromPoliceCar(v);
            }
            remove = true;
            break;
          }
        }
      }

      if (!remove && p.fromPlayer) {
        for (let ei = this.enemies.length - 1; ei >= 0; ei--) {
          const en = this.enemies[ei];
          const hitY = en.y + 1.0;
          if (Math.hypot(en.x - p.x, hitY - p.y, en.z - p.z) < (p.explosiveRadius ? 2.6 : 1.9)) {
            if (p.explosiveRadius) {
              this.detonatePlasmaOrb(p.x, p.y, p.z, p.explosiveRadius, p.damage);
            } else {
              this.damageEnemy(ei, p.damage);
            }
            remove = true;
            break;
          }
        }
      } else if (!remove && !p.fromPlayer && this.invulnTimer <= 0) {
        const hitDist = this.drivingTank || this.flyingHeli || this.activeVehicle ? 3.0 : 1.4;
        if (Math.hypot(this.px - p.x, this.py + 1.0 - p.y, this.pz - p.z) < hitDist) {
          if (this.drivingTank) {
            this.tank.hull = Math.max(100, this.tank.hull - p.damage * 0.45);
          } else if (this.flyingHeli) {
            this.heli.hull = Math.max(80, this.heli.hull - p.damage * 0.7);
          } else if (this.activeVehicle) {
            this.damageVehicle(this.activeVehicle, 1);
          } else if (!this.isDead) {
            this.health = Math.max(0, this.health - p.damage);
            if (this.health <= 0) {
              // Die immediately — NO instant hospital heal! Wake up after 3 seconds in Jail.
              this.isDead = true;
              this.deathTimer = 3.0;
              this.weaponDrawn = false;
              this.syncHeldWeapon();
              this.pvx = 0;
              this.pvy = 0;
              this.pvz = 0;
              this.isGliding = false;
              this.audio.playExplosion();
              this.camShake = 0.4;
              this.spawnBurst(this.px, this.py + 0.9, this.pz, 0xff4d6d, 14);
              this.emitHud();
            }
          }
          this.invulnTimer = 0.25;
          this.camShake = 0.14;
          remove = true;
        }
      }

      if (remove) {
        if (p.explosiveRadius && p.life <= 0) {
          this.detonatePlasmaOrb(p.x, p.y, p.z, p.explosiveRadius, p.damage);
        }
        this.scene.remove(p.mesh);
        this.projectiles.splice(i, 1);
      }
    }
  }

  private detonatePlasmaOrb(x: number, y: number, z: number, radius: number, damage: number): void {
    this.audio.playShockwave();
    this.camShake = 0.42;
    this.spawnBurst(x, y, z, 0xff6b4a, 22);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xff6b4a, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
    const ringMesh = new THREE.Mesh(this.shockGeo, ringMat);
    ringMesh.position.set(x, Math.max(0.3, y), z);
    this.scene.add(ringMesh);
    this.shockwaves.push({ mesh: ringMesh, radius: 1, maxRadius: radius, life: 0.35, maxLife: 0.35 });
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const en = this.enemies[i];
      if (Math.hypot(en.x - x, en.z - z) <= radius) {
        this.damageEnemy(i, damage);
      }
    }
    for (const sp of this.city.streetProps) {
      if (sp.alive && Math.hypot(sp.x - x, sp.z - z) <= radius) this.smashProp(sp);
    }
  }

  private updateCollectiblesAndRings(): void {
    const px = this.px;
    const py = this.py + 1.1;
    const pz = this.pz;

    for (const c of this.city.crystals) {
      if (c.collected) continue;
      if (Math.hypot(c.x - px, c.y - py, c.z - pz) < 3.6) {
        c.collected = true;
        c.mesh.visible = false;
        const reward = c.isRoof ? 650 : 350;
        this.saveData.cash += reward;
        this.saveData.crystalsCollected += 1;
        this.score += reward;
        this.energy = this.maxEnergy;
        this.health = this.maxHealth;
        this.saveProgress();
        this.audio.playPickup(c.isRoof);
        this.spawnBurst(c.x, c.y, c.z, c.isRoof ? 0xffd166 : 0x22f0ff, 18);
        this.advanceMissionProgress('crystal');
        this.showToast(c.isRoof ? `Rooftop crystal · +$${reward}` : `Energy crystal · +$${reward}`, 'emerald');
      }
    }


    // Hidden Golden Loot Crates
    for (const lc of this.city.lootCrates) {
      if (lc.collected) continue;
      lc.mesh.rotation.y += 0.025;
      if (Math.hypot(lc.x - px, lc.y - this.py, lc.z - pz) < 3.4) {
        lc.collected = true;
        lc.mesh.visible = false;
        this.saveData.cash += 450;
        this.saveData.lootFound += 1;
        this.score += 450;
        this.awardXp(120);
        this.saveProgress();
        this.audio.playPickup(true);
        this.spawnBurst(lc.x, lc.y + 0.8, lc.z, 0xfde047, 18);
        this.showToast('Secret Loot Crate · +$450 +120 XP', 'amber');
      }
    }
  }

  private updateTank(dt: number): void {
    const t = this.tank;
    t.fireCd = Math.max(0, t.fireCd - dt);
    const throttle = (this.keys.has('KeyW') ? 1 : 0) -
                     (this.keys.has('KeyS') ? 1 : 0);
    const steer = (this.keys.has('KeyA') ? 1 : 0) -
                  (this.keys.has('KeyD') ? 1 : 0);
    t.speed = THREE.MathUtils.lerp(t.speed, throttle * 16.5, Math.min(1, dt * 3.5));
    t.yaw += steer * 1.45 * dt;
    const pushedB = this.pushOutOfBuildings(
      t.x + Math.sin(t.yaw) * t.speed * dt,
      t.z + Math.cos(t.yaw) * t.speed * dt,
      2.6,
      0
    );
    const pushedV = this.resolveSolidVehicles(pushedB.x, pushedB.z, 2.5, t.y, null);
    if (pushedB.hit || pushedV.hit) {
      t.speed = 0;
    }
    t.x = pushedV.x;
    t.z = pushedV.z;
    t.y = this.getGroundHeightAt(t.x, t.z, 0.5);
    t.turretYaw = (this.camYaw + Math.PI) - t.yaw;
    t.handle.group.position.set(t.x, t.y, t.z);
    t.handle.group.rotation.y = t.yaw;
    t.handle.turret.rotation.y = t.turretYaw;
    this.px = t.x;
    this.py = t.y;
    this.pz = t.z;
    this.pyaw = t.yaw;
    // Smash enemies & props effortlessly!
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      if (Math.hypot(this.enemies[i].x - t.x, this.enemies[i].z - t.z) < 4.2 && Math.abs(t.speed) > 3) {
        this.damageEnemy(i, 999);
      }
    }
    for (const sp of this.city.streetProps) {
      if (sp.alive && Math.hypot(sp.x - t.x, sp.z - t.z) < 3.5) this.smashProp(sp);
    }
  }

  private updateFlyableHeli(dt: number): void {
    const h = this.heli;
    h.fireCd = Math.max(0, h.fireCd - dt);
    const f = (this.keys.has('KeyW') ? 1 : 0) -
              (this.keys.has('KeyS') ? 1 : 0);
    const turn = (this.keys.has('KeyA') ? 1 : 0) -
                 (this.keys.has('KeyD') ? 1 : 0);
    const lift = (this.keys.has('Space') ? 1 : 0) - (this.keys.has('KeyQ') ? 1 : 0);

    h.yaw += turn * 2.0 * dt;
    h.speed = THREE.MathUtils.lerp(h.speed, f * 34, Math.min(1, dt * 2.8));
    h.vy = THREE.MathUtils.lerp(h.vy, lift * 16, Math.min(1, dt * 3.5));
    const nextHx = THREE.MathUtils.clamp(h.x + Math.sin(h.yaw) * h.speed * dt, -145, 196);
    const nextHz = THREE.MathUtils.clamp(h.z + Math.cos(h.yaw) * h.speed * dt, -135, 135);
    h.y = THREE.MathUtils.clamp(h.y + h.vy * dt, 0.2, 85);
    const pushedH = this.pushOutOfBuildings(nextHx, nextHz, 3.0, h.y);
    if (pushedH.hit && Math.abs(h.speed) > 4) {
      h.speed *= -0.15;
      this.audio.playImpact(false);
    }
    h.x = pushedH.x;
    h.z = pushedH.z;

    h.handle.group.position.set(h.x, h.y, h.z);
    h.handle.group.rotation.y = h.yaw;
    h.handle.group.rotation.x = THREE.MathUtils.clamp(h.speed * 0.008, -0.22, 0.22);
    this.px = h.x;
    this.py = h.y;
    this.pz = h.z;
    this.pyaw = h.yaw;
    if (!this.isPointerDragging && !this.isArrowCamHeld()) {
      const targetCamYaw = h.yaw + Math.PI;
      let diff = targetCamYaw - this.camYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.camYaw += diff * Math.min(1, dt * 3.2);
    }
  }

  private updateGrenades(dt: number): void {
    for (let i = this.grenades.length - 1; i >= 0; i--) {
      const g = this.grenades[i];
      g.fuse -= dt;
      g.vy -= 26 * dt;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.z += g.vz * dt;
      const gy = this.getGroundHeightAt(g.x, g.z, g.y) + 0.28;
      if (g.y < gy) {
        g.y = gy;
        g.vy *= -0.45;
        g.vx *= 0.65;
        g.vz *= 0.65;
      }
      g.mesh.position.set(g.x, g.y, g.z);
      if (g.fuse <= 0) {
        this.detonatePlasmaOrb(g.x, g.y, g.z, 13, 155);
        this.audio.playExplosion();
        this.scene.remove(g.mesh);
        this.grenades.splice(i, 1);
      }
    }
  }

  private updateSpecialActivities(dt: number): void {
    // Hospital Healing Pad (disabled while dead!)
    if (!this.isDead && Math.hypot(this.px - this.city.hospitalCenter.x, this.pz - this.city.hospitalCenter.z) < 6.5) {
      this.health = Math.min(this.maxHealth, this.health + dt * 45);
      this.energy = Math.min(this.maxEnergy, this.energy + dt * 45);
    }
    // Skill Regen passive (disabled while dead!)
    if (!this.isDead && this.saveData.heroSkills.regen > 0) {
      this.health = Math.min(this.maxHealth, this.health + dt * this.saveData.heroSkills.regen * 1.4);
    }
    // Check Street Race Checkpoint
    if (this.raceActive) {
      this.raceTimeLeft -= dt;
      this.city.raceGate.rotation.y += dt * 1.2;
      const [gx, gz] = this.raceCheckpoints[this.raceCheckpoint];
      if (Math.hypot(this.px - gx, this.pz - gz) < 8.5) {
        this.raceCheckpoint += 1;
        this.audio.playPickup(false);
        this.spawnBurst(gx, 3.0, gz, 0x38f3ff, 14);
        if (this.raceCheckpoint >= this.raceCheckpoints.length) {
          this.raceActive = false;
          this.city.raceGate.visible = false;
          this.saveData.cash += 1200;
          this.saveData.racesWon += 1;
          this.awardXp(350);
          this.saveProgress();
          this.audio.playLevelUp();
          this.showToast('Race Victory! +$1,200 +350 XP', 'emerald');
        } else {
          const [nx, nz] = this.raceCheckpoints[this.raceCheckpoint];
          this.city.raceGate.position.set(nx, 4.0, nz);
          this.showToast(`Gate ${this.raceCheckpoint}/${this.raceCheckpoints.length}`, 'cyan');
        }
      } else if (this.raceTimeLeft <= 0) {
        this.raceActive = false;
        this.city.raceGate.visible = false;
        this.showToast('Race time up! Try again at Ocean Drive', 'coral');
      }
    }
    this.nearRace = Math.hypot(this.px - this.city.raceStart.x, this.pz - this.city.raceStart.z) < 8.5;
  }

  private updateParticlesAndWaves(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.rise) {
        pt.vy += 1.6 * dt;
        const progress = 1 - Math.max(0, pt.life / pt.maxLife);
        pt.mesh.scale.setScalar(pt.scaleRate * (0.7 + progress * 1.15));
        const mat = pt.mesh.material;
        if (mat instanceof THREE.MeshBasicMaterial && mat.transparent) {
          mat.opacity = Math.max(0, (1 - progress) * 0.65);
        }
        pt.mesh.position.x += pt.vx * dt;
        pt.mesh.position.y += pt.vy * dt;
        pt.mesh.position.z += pt.vz * dt;
      } else if (pt.isDebris) {
        pt.vy -= 22 * dt;
        pt.mesh.position.x += pt.vx * dt;
        pt.mesh.position.y += pt.vy * dt;
        pt.mesh.position.z += pt.vz * dt;
        pt.mesh.rotation.x += (pt.rx ?? 0) * dt;
        pt.mesh.rotation.y += (pt.ry ?? 0) * dt;
        pt.mesh.rotation.z += (pt.rz ?? 0) * dt;
        const floor = pt.floorY ?? 0.08;
        if (pt.mesh.position.y <= floor) {
          pt.mesh.position.y = floor;
          if (pt.vy < -2.2) {
            pt.vy = -pt.vy * 0.32;
            pt.vx *= 0.68;
            pt.vz *= 0.68;
            pt.rx = (pt.rx ?? 0) * 0.6;
            pt.ry = (pt.ry ?? 0) * 0.6;
            pt.rz = (pt.rz ?? 0) * 0.6;
          } else {
            pt.vy = 0;
            pt.vx *= Math.pow(0.12, dt);
            pt.vz *= Math.pow(0.12, dt);
            pt.rx = (pt.rx ?? 0) * Math.pow(0.1, dt);
            pt.ry = (pt.ry ?? 0) * Math.pow(0.1, dt);
            pt.rz = (pt.rz ?? 0) * Math.pow(0.1, dt);
          }
        }
        if (pt.life < 0.45) {
          const fade = Math.max(0.01, pt.life / 0.45);
          pt.mesh.scale.multiplyScalar(Math.pow(fade, dt * 8));
        }
      } else {
        pt.vy -= 18 * dt;
        const s = Math.max(0.01, pt.life / pt.maxLife);
        pt.mesh.scale.setScalar(s);
        pt.mesh.position.x += pt.vx * dt;
        pt.mesh.position.y += pt.vy * dt;
        pt.mesh.position.z += pt.vz * dt;
      }
      if (pt.life <= 0) {
        this.scene.remove(pt.mesh);
        if ((pt.rise || pt.isDebris) && pt.mesh.material instanceof THREE.Material) {
          pt.mesh.material.dispose();
        }
        if (pt.ownsGeo) {
          pt.mesh.geometry.dispose();
        }
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      const t = 1 - Math.max(0, sw.life / sw.maxLife);
      const r = THREE.MathUtils.lerp(1.2, sw.maxRadius, 1 - Math.pow(1 - t, 3));
      sw.mesh.scale.setScalar(r);
      (sw.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - t) * 0.9);
      if (sw.life <= 0) {
        this.scene.remove(sw.mesh);
        (sw.mesh.material as THREE.Material).dispose();
        this.shockwaves.splice(i, 1);
      }
    }
  }

  private isArrowCamHeld(): boolean {
    return (
      this.keys.has('ArrowLeft') ||
      this.keys.has('ArrowRight') ||
      this.keys.has('ArrowUp') ||
      this.keys.has('ArrowDown')
    );
  }

  private updateGameplayCamera(dt: number): void {
    if (this.phase === 'playing') {
      const yawInput = (this.keys.has('ArrowLeft') ? 1 : 0) - (this.keys.has('ArrowRight') ? 1 : 0);
      const pitchInput = (this.keys.has('ArrowDown') ? 1 : 0) - (this.keys.has('ArrowUp') ? 1 : 0);
      if (yawInput !== 0) {
        this.camYaw += yawInput * 2.2 * dt;
      }
      if (pitchInput !== 0) {
        const minPitch = this.weaponDrawn && !this.activeVehicle ? -0.52 : -0.06;
        const maxPitch = this.weaponDrawn && !this.activeVehicle ? 0.78 : 0.78;
        const pitchRate = this.weaponDrawn && this.saveData.activeWeapon === 'sniper' ? 1.05 : 1.7;
        this.camPitch = THREE.MathUtils.clamp(this.camPitch + pitchInput * pitchRate * dt, minPitch, maxPitch);
      }
    }

    const isDriving = Boolean(this.activeVehicle);
    const isAerial = this.cameraMode === 'aerial';
    const isClose = this.cameraMode === 'hood';
    const isAimingWeapon = this.weaponDrawn && !isDriving && !isAerial;
    const isSniper = isAimingWeapon && this.saveData.activeWeapon === 'sniper';

    // Roblox Rivals–inspired competitive TPS weapon camera, pulled back slightly
    // so your entire hero body AND right-hand weapon remain clearly visible:
    // razor-snappy tracking, wide high-awareness FOV, clean elevated shoulder view,
    // crisp straight-ahead sightline through the center tactical crosshair.
    const dist = isAerial
      ? isDriving
        ? 22
        : 18
      : isAimingWeapon
      ? isSniper
        ? 2.55
        : 3.45
      : isClose
      ? isDriving
        ? 2.2
        : 2.15
      : isDriving
      ? 10.5
      : 3.05;
    const heightOff = isAerial
      ? isDriving
        ? 14
        : 13
      : isAimingWeapon
      ? isSniper
        ? 0.36
        : 0.62
      : isClose
      ? isDriving
        ? 2.0
        : 0.46
      : isDriving
      ? 3.8
      : 0.52;
    const shoulderRight = isDriving || isAerial ? 0 : isAimingWeapon ? (isSniper ? 0.72 : 0.90) : isClose ? 0.4 : 0.24;

    const rightX = Math.cos(this.camYaw);
    const rightZ = -Math.sin(this.camYaw);
    const speedOnFoot = Math.hypot(this.pvx, this.pvz);
    const aimBob = isAimingWeapon && this.grounded && speedOnFoot > 1.2 ? Math.sin(this.walkPhase * 1.15) * 0.022 : 0;
    const recoilLift = isAimingWeapon ? this.weaponRecoil * 0.045 : 0;

    const targetX = this.px + rightX * shoulderRight;
    const targetY =
      this.py +
      (isDriving ? 1.45 : isAerial ? 1.75 : isAimingWeapon ? 1.66 + aimBob + recoilLift : isClose ? 1.60 : 1.48);
    const targetZ = this.pz + rightZ * shoulderRight;

    if (isClose && isDriving && this.activeVehicle) {
      const v = this.activeVehicle;
      _v1.set(v.x + Math.sin(v.yaw) * 0.6, v.y + 1.85, v.z + Math.cos(v.yaw) * 0.6);
      _v2.set(v.x + Math.sin(v.yaw) * 24, v.y + 1.6, v.z + Math.cos(v.yaw) * 24);
    } else {
      const sinP = Math.sin(this.camPitch);
      const cosP = Math.cos(this.camPitch);
      const pitchLift = isDriving || isAerial ? sinP * dist * 0.65 : isAimingWeapon ? sinP * dist * 0.95 : sinP * dist * 0.85;
      let cx = targetX + Math.sin(this.camYaw) * dist * cosP;
      let cz = targetZ + Math.cos(this.camYaw) * dist * cosP;
      const minCamY = isDriving ? 1.2 : isAimingWeapon ? Math.max(0.65, this.py + 0.60) : Math.max(0.75, this.py + 0.65);
      const cy = Math.max(minCamY, targetY + heightOff + pitchLift);

      // Keep the close on-foot camera from clipping inside buildings
      if (!isDriving && !isAerial) {
        const safe = this.pushOutOfBuildings(cx, cz, 0.45, cy);
        cx = safe.x;
        cz = safe.z;
      }

      _v1.set(cx, cy, cz);
      if (isAimingWeapon) {
        // Project the look target far downrange straight through the center crosshair
        const lookDist = 60;
        const fwdX = -Math.sin(this.camYaw) * cosP;
        const fwdY = -sinP - recoilLift * 0.2;
        const fwdZ = -Math.cos(this.camYaw) * cosP;
        _v2.set(cx + fwdX * lookDist, cy + fwdY * lookDist, cz + fwdZ * lookDist);
      } else {
        _v2.set(targetX, targetY, targetZ);
      }
    }

    if (this.camShake > 0) {
      _v1.x += (Math.random() - 0.5) * this.camShake;
      _v1.y += (Math.random() - 0.5) * this.camShake;
    }

    const dampSpeed = isDriving || isAerial ? 11 : isAimingWeapon ? 36 : 14;
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _v1.x, dampSpeed, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _v1.y, dampSpeed, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _v1.z, dampSpeed, dt);
    this.camera.lookAt(_v2);

    // Dynamic FOV: wide competitive Rivals weapon FOV (68°, 73° sprinting),
    // crisp sniper zoom (38°), smooth exploration/driving FOV
    const onFootRunning =
      !isDriving &&
      !isAerial &&
      (this.runMode || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')) &&
      speedOnFoot > 13.5;
    const targetFov = isAimingWeapon
      ? isSniper
        ? 38
        : (onFootRunning ? 73 : 68) - this.weaponRecoil * 1.2
      : this.isGliding
      ? 68
      : isDriving && this.activeVehicle && (this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')) && Math.abs(this.activeVehicle.speed) > 20
      ? 74
      : isDriving
      ? 65
      : isAerial
      ? 62
      : isClose
      ? onFootRunning
        ? 60
        : 56
      : onFootRunning
      ? 63
      : 58;
    if (Math.abs(this.camera.fov - targetFov) > 0.1) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, isAimingWeapon ? 14 : 7, dt);
      this.camera.updateProjectionMatrix();
    }
  }

  private updateGarageCamera(dt: number): void {
    if (this.garageFocus === 'hero') {
      const hx = this.px;
      const hy = this.py;
      const hz = this.pz;
      const rad = 4.1;
      _v3.set(hx + Math.sin(this.garageOrbitAngle) * rad, hy + 1.55, hz + Math.cos(this.garageOrbitAngle) * rad);
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _v3.x, 8, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _v3.y, 8, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _v3.z, 8, dt);
      this.camera.lookAt(hx, hy + 1.15, hz);
      return;
    }
    const v = this.activeVehicle || this.personalVehicle;
    const rad = Math.max(6.8, v.handle.spec.length * 1.65);
    _v3.set(v.x + Math.sin(this.garageOrbitAngle) * rad, v.y + 2.65, v.z + Math.cos(this.garageOrbitAngle) * rad);
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _v3.x, 8, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _v3.y, 8, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _v3.z, 8, dt);
    this.camera.lookAt(v.x, v.y + 0.75, v.z);
  }

  private updateShopCamera(dt: number): void {
    // Frame the hero standing tall and clearly visible on the RIGHT side of the screen
    // holding the active 3D weapon while the left side holds the Weapons categories panel.
    const hx = this.px;
    const hy = this.py;
    const hz = this.pz;
    const a = this.shopOrbitAngle;
    const rad = 3.55;
    // Screen-left vector perpendicular to look direction (-sin(a), -cos(a))
    const rightX = Math.cos(a);
    const rightZ = -Math.sin(a);
    const shiftLeft = -1.28; // negative right => shifts camera & lookAt left => hero stands on RIGHT!

    const targetX = hx + rightX * shiftLeft;
    const targetY = hy + 1.12;
    const targetZ = hz + rightZ * shiftLeft;

    _v3.set(targetX + Math.sin(a) * rad, hy + 1.42, targetZ + Math.cos(a) * rad);
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _v3.x, 10, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _v3.y, 10, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _v3.z, 10, dt);
    this.camera.lookAt(targetX, targetY, targetZ);

    if (Math.abs(this.camera.fov - 50) > 0.1) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, 50, 9, dt);
      this.camera.updateProjectionMatrix();
    }

    // Proud ready pose so every weapon stands out clearly in the hero's hands on the right
    this.hero.bodyGroup.position.y = Math.sin(this.elapsed * 2.1) * 0.015;
    this.hero.bodyGroup.rotation.set(0, 0, 0);
    this.hero.leftLeg.rotation.set(0.05, 0, 0);
    this.hero.rightLeg.rotation.set(-0.05, 0, 0);
    const spec = WEAPONS.find((w) => w.id === this.saveData.activeWeapon) || WEAPONS[0];
    this.hero.rightArm.rotation.x = THREE.MathUtils.lerp(this.hero.rightArm.rotation.x, -Math.PI * 0.44, Math.min(1, dt * 10));
    this.hero.rightArm.rotation.z = THREE.MathUtils.lerp(this.hero.rightArm.rotation.z, -0.14, Math.min(1, dt * 10));
    if (spec.id === 'dualpistol') {
      this.hero.leftArm.rotation.x = THREE.MathUtils.lerp(this.hero.leftArm.rotation.x, -Math.PI * 0.44, Math.min(1, dt * 10));
      this.hero.leftArm.rotation.z = THREE.MathUtils.lerp(this.hero.leftArm.rotation.z, 0.14, Math.min(1, dt * 10));
    } else if (spec.twoHanded) {
      this.hero.leftArm.rotation.x = THREE.MathUtils.lerp(this.hero.leftArm.rotation.x, -Math.PI * 0.42, Math.min(1, dt * 10));
      this.hero.leftArm.rotation.z = THREE.MathUtils.lerp(this.hero.leftArm.rotation.z, -0.46, Math.min(1, dt * 10));
    } else {
      this.hero.leftArm.rotation.x = THREE.MathUtils.lerp(this.hero.leftArm.rotation.x, 0.06, Math.min(1, dt * 10));
      this.hero.leftArm.rotation.z = THREE.MathUtils.lerp(this.hero.leftArm.rotation.z, 0.08, Math.min(1, dt * 10));
    }
    this.hero.muzzleFlash.visible = false;
  }

  private updateTitleCamera(): void {
    const cx = 36 + Math.cos(this.titleOrbitAngle) * 32;
    const cz = 16 + Math.sin(this.titleOrbitAngle) * 28;
    this.camera.position.set(cx, 14 + Math.sin(this.titleOrbitAngle * 2) * 1.8, cz);
    this.camera.lookAt(24, 4, 4);
  }

  private emitHud(): void {
    const entities: MinimapEntity[] = [
      { x: this.city.garageCenter.x, z: this.city.garageCenter.z, type: 'garage' },
    ];
    for (const r of this.city.ramps) {
      entities.push({ x: r.x, z: r.z, type: 'ramp' });
    }
    for (const c of this.city.crystals) {
      if (!c.collected) entities.push({ x: c.x, z: c.z, type: 'crystal' });
    }
    for (const v of this.vehicles) {
      if (v === this.activeVehicle) continue;
      entities.push({ x: v.x, z: v.z, type: v.isPolice ? 'police' : 'vehicle' });
    }
    for (const ch of this.choppers) {
      entities.push({ x: ch.x, z: ch.z, type: 'chopper' });
    }
    for (const s of this.city.shopKiosks) {
      entities.push({ x: s.x, z: s.z, type: 'shop' });
    }
    for (const a of this.city.atms) {
      if (a.cooldown <= 0) entities.push({ x: a.x, z: a.z, type: 'atm' });
    }
    for (const en of this.enemies) {
      entities.push({ x: en.x, z: en.z, type: en.type === 'boss' ? 'boss' : 'enemy' });
    }
    entities.push({ x: this.city.hospitalCenter.x, z: this.city.hospitalCenter.z, type: 'hospital' });
    entities.push({ x: this.city.pdCenter.x, z: this.city.pdCenter.z, type: 'pd' });
    entities.push({ x: this.city.baseCenter.x, z: this.city.baseCenter.z, type: 'base' });
    entities.push({ x: this.city.arenaCenter.x, z: this.city.arenaCenter.z, type: 'arena' });
    entities.push({ x: this.city.raceStart.x, z: this.city.raceStart.z, type: 'race' });
    if (!this.drivingTank) entities.push({ x: this.tank.x, z: this.tank.z, type: 'tank' });
    if (!this.flyingHeli) entities.push({ x: this.heli.x, z: this.heli.z, type: 'heli' });
    for (const lc of this.city.lootCrates) {
      if (!lc.collected) entities.push({ x: lc.x, z: lc.z, type: 'loot' });
    }
    if (this.mission) {
      entities.push({ x: this.mission.targetX, z: this.mission.targetZ, type: 'mission' });
    }

    const activeSpec = this.activeVehicle ? this.activeVehicle.handle.spec : this.personalVehicle.handle.spec;
    const inAnyVehicle = Boolean(this.activeVehicle || this.drivingTank || this.flyingHeli);
    this.onHudUpdate({
      phase: this.phase,
      selectedState: this.selectedState,
      season: this.selectedSeason,
      health: Math.round(this.health),
      maxHealth: this.maxHealth,
      energy: Math.round(this.energy),
      maxEnergy: this.maxEnergy,
      nitro: Math.round(this.nitro),
      cash: this.saveData.cash,
      score: this.score,
      level: this.saveData.level,
      xp: this.saveData.xp,
      xpToNext: xpNeededForLevel(this.saveData.level),
      skillPoints: this.saveData.skillPoints,
      grenades: this.saveData.grenades,
      combo: this.combo,
      comboTimer: this.comboTimer,
      threatLevel: Math.floor(this.threatLevel),
      inVehicle: inAnyVehicle,
      isDrivingTank: this.drivingTank,
      isFlyingHeli: this.flyingHeli,
      vehicleName: this.drivingTank ? 'Battle Tank' : this.flyingHeli ? 'Attack Heli' : activeSpec.name,
      vehicleHull: Math.round(this.drivingTank ? this.tank.hull : this.flyingHeli ? this.heli.hull : this.activeVehicle ? this.activeVehicle.hull : this.personalVehicle.hull),
      vehicleMaxHull: this.drivingTank ? this.tank.maxHull : this.flyingHeli ? this.heli.maxHull : this.activeVehicle ? this.activeVehicle.maxHull : this.personalVehicle.maxHull,
      speedKmh: this.drivingTank
        ? Math.round(Math.abs(this.tank.speed) * 3.6)
        : this.flyingHeli
        ? Math.round(Math.hypot(this.heli.speed, this.heli.vy) * 3.6)
        : this.activeVehicle
        ? Math.round(Math.abs(this.activeVehicle.speed) * 3.6)
        : 0,
      radioStation: this.radioStation,
      nearVehicleName:
        Math.hypot(this.tank.x - this.px, this.tank.z - this.pz) < 6.4
          ? 'Battle Tank'
          : Math.hypot(this.heli.x - this.px, this.heli.z - this.pz) < 6.8
          ? 'Attack Heli'
          : this.nearVehicle
          ? this.nearVehicle.handle.spec.name
          : null,
      nearGarage: this.nearGarage,
      nearShop: this.nearShop,
      nearAtm: Boolean(this.nearAtm),
      nearHospital: this.nearHospital,
      nearArena: this.nearArena,
      nearRace: this.nearRace,
      waveState: { active: this.waveActive, wave: this.waveNumber, remaining: this.enemies.length },
      raceState: {
        active: this.raceActive,
        checkpoint: this.raceCheckpoint,
        total: this.raceCheckpoints.length,
        timeLeft: Math.max(0, Math.ceil(this.raceTimeLeft)),
      },
      wantedEscapeProgress: this.threatLevel > 0 ? Math.max(0, Math.min(1, 1 - this.threatDecayTimer / 11)) : 0,
      isGliding: this.isGliding,
      isAirborne: !this.grounded,
      isRunning: this.runMode || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight'),
      isDead: this.isDead,
      deathTimer: Math.max(0, this.deathTimer),
      shockwaveCooldown: this.shockwaveCooldown / this.shockwaveMaxCd,
      shockwaveReady: this.shockwaveCooldown <= 0 && this.energy >= 22,
      repulsorCooldown: this.repulsorCooldown,
      timeOfDay: this.timeOfDay,
      cameraMode: this.cameraMode,
      muted: this.audio.isMuted(),
      playerX: this.px,
      playerZ: this.pz,
      playerYaw: this.pyaw,
      districtName: getDistrictName(this.px, this.pz, this.selectedState),
      mission: this.mission ? { ...this.mission } : null,
      toast: this.toast,
      entities,
      crystalsCollected: this.city.crystals.filter((c) => c.collected).length,
      totalCrystals: this.city.crystals.length,
      missionsCompleted: this.saveData.missionsCompleted,
      defeatedEnemies: this.saveData.defeatedEnemies,
      wantedStars: Math.min(5, Math.floor(this.threatLevel)),
      activeWeapon: this.saveData.activeWeapon,
      weaponDrawn: this.weaponDrawn,
      garageFocus: this.garageFocus,
      saveData: {
        ...this.saveData,
        ownedWeapons: [...this.saveData.ownedWeapons],
        heroStats: { ...this.saveData.heroStats },
        heroSkills: { ...this.saveData.heroSkills },
        vehicleConfigs: { ...this.saveData.vehicleConfigs },
      },
    });
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointerdown', this.onPointerDown);
    canvas.removeEventListener('webglcontextlost', this.onContextLostEvent);

    if (this.snowPoints) {
      this.snowPoints.geometry.dispose();
      (this.snowPoints.material as THREE.Material).dispose();
    }
    this.snowTexture?.dispose();
    this.snowballGeo.dispose();
    this.snowballMat.dispose();
    this.city.disposables.forEach((d) => d.dispose());
    this.textures.dispose();
    this.audio.dispose();
    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}
