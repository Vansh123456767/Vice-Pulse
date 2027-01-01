import * as THREE from 'three';
import {
  FerrisWheelHandle,
  createArenaMarkerModel,
  createAtmKioskModel,
  createBoatModel,
  createFerrisWheelModel,
  createHospitalModel,
  createLootCrateModel,
  createPoliceStationModel,
  createRaceStartModel,
  createShopKioskModel,
  createStreetCrateModel,
} from './models';
import { CityTextures } from './textures';
import { BuildingCollider, RampData, StateId } from './types';

export interface StreetProp {
  mesh: THREE.Group;
  x: number;
  z: number;
  isCone: boolean;
  alive: boolean;
  respawnTimer: number;
}

export interface CollectibleItem {
  id: number;
  mesh: THREE.Group;
  x: number;
  y: number;
  z: number;
  baseY: number;
  collected: boolean;
  isRoof: boolean;
}

export interface StuntRing {
  id: number;
  mesh: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  yaw: number;
  radius: number;
  cooldown: number;
}

export interface OceanBoat {
  mesh: THREE.Group;
  x: number;
  z: number;
  dir: 1 | -1;
  speed: number;
  bobOffset: number;
}

export interface AtmNode {
  mesh: THREE.Group;
  x: number;
  z: number;
  cooldown: number;
}

export interface ShopNode {
  mesh: THREE.Group;
  x: number;
  z: number;
}

export interface CircleCollider {
  x: number;
  z: number;
  radius: number;
  height: number;
}

export interface LootCrateNode {
  mesh: THREE.Group;
  x: number;
  y: number;
  z: number;
  collected: boolean;
}

export interface SeasonMaterials {
  waterMat: THREE.MeshPhysicalMaterial;
  landMat: THREE.MeshStandardMaterial;
  valleyMat: THREE.MeshStandardMaterial;
  beachMat: THREE.MeshStandardMaterial;
  plazaGrassMat: THREE.MeshStandardMaterial;
  westGreenMat: THREE.MeshStandardMaterial;
  roadNSMat: THREE.MeshStandardMaterial;
  roadEWMat: THREE.MeshStandardMaterial;
  interMat: THREE.MeshStandardMaterial;
  broadleafMat: THREE.MeshStandardMaterial;
}

export interface BuiltCity {
  cityGroup: THREE.Group;
  stateId: StateId;
  seasonMaterials: SeasonMaterials;
  colliders: BuildingCollider[];
  circleColliders: CircleCollider[];
  ramps: RampData[];
  crystals: CollectibleItem[];
  rings: StuntRing[];
  streetProps: StreetProp[];
  ferrisWheel: FerrisWheelHandle;
  oceanBoats: OceanBoat[];
  atms: AtmNode[];
  shopKiosks: ShopNode[];
  lootCrates: LootCrateNode[];
  baseCenter: { x: number; z: number };
  hospitalCenter: { x: number; z: number };
  jailCenter: { x: number; z: number };
  pdCenter: { x: number; z: number };
  arenaCenter: { x: number; z: number };
  raceStart: { x: number; z: number };
  raceGate: THREE.Mesh;
  waterMesh: THREE.Mesh;
  garageCenter: { x: number; z: number };
  garageBeacon: THREE.Mesh;
  missionBeacon: THREE.Group;
  missionRing: THREE.Mesh;
  roadCoords: number[];
  cityBound: number;
  disposables: { dispose: () => void }[];
}

export function buildViceCity(
  scene: THREE.Scene,
  textures: CityTextures,
  stateId: StateId = 'jammu-kashmir'
): BuiltCity {
  const isDelhi = stateId === 'delhi';
  const cityGroup = new THREE.Group();
  scene.add(cityGroup);

  const colliders: BuildingCollider[] = [];
  const circleColliders: CircleCollider[] = [];
  const ramps: RampData[] = [];
  const crystals: CollectibleItem[] = [];
  const rings: StuntRing[] = [];
  const streetProps: StreetProp[] = [];
  const disposables: { dispose: () => void }[] = [];

  const roadCoords = [-90, -30, 30, 90];
  const roadWidth = 16;
  const cityBound = 135;

  // Water body: Glacial slate-blue Dal Lake (J&K) or sunlit teal Yamuna River (Delhi)
  const waterGeo = new THREE.PlaneGeometry(3600, 3600, 1, 1);
  const waterMat = new THREE.MeshPhysicalMaterial({
    map: textures.water,
    color: isDelhi ? 0x2f6f76 : 0x3b6e84,
    roughness: isDelhi ? 0.2 : 0.16,
    metalness: 0.28,
    clearcoat: 0.72,
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.y = -1.6;
  waterMesh.receiveShadow = true;
  cityGroup.add(waterMesh);

  // Main Landmass: snow-dusted stone (J&K) or warm buff Agra sandstone (Delhi)
  const landGeo = new THREE.BoxGeometry(246, 2.0, 256);
  const landMat = new THREE.MeshStandardMaterial({
    map: textures.sidewalk,
    color: isDelhi ? 0xe6d6bf : 0xe6edf2,
    roughness: 0.9,
    metalness: 0.02,
  });
  const land = new THREE.Mesh(landGeo, landMat);
  land.position.set(-10, -1.0, 0);
  land.receiveShadow = true;
  cityGroup.add(land);

  // Outer shelf extending to horizon: winter snow (J&K) or lush Delhi plains (Delhi)
  const valleySnowMat = new THREE.MeshStandardMaterial({
    map: textures.grass,
    color: isDelhi ? 0x62964e : 0xe8f0f6,
    roughness: 0.95,
    metalness: 0,
    flatShading: true,
  });
  const westShelf = new THREE.Mesh(new THREE.BoxGeometry(460, 2.0, 1100), valleySnowMat);
  westShelf.position.set(-360, -1.25, 0);
  westShelf.receiveShadow = true;
  const northShelf = new THREE.Mesh(new THREE.BoxGeometry(360, 2.0, 440), valleySnowMat);
  northShelf.position.set(-40, -1.35, -340);
  northShelf.receiveShadow = true;
  const southShelf = new THREE.Mesh(new THREE.BoxGeometry(360, 2.0, 440), valleySnowMat);
  southShelf.position.set(-40, -1.35, 340);
  southShelf.receiveShadow = true;
  cityGroup.add(westShelf, northShelf, southShelf);

  // East shoreline: snowy Dal Lake bank (J&K) or sandy Yamuna ghat embankment (Delhi)
  const beachGeo = new THREE.BoxGeometry(52, 1.5, 256);
  const beachMat = new THREE.MeshStandardMaterial({
    map: textures.sand,
    color: isDelhi ? 0xd9bc91 : 0xeaf2f8,
    roughness: 0.94,
    metalness: 0,
  });
  const beach = new THREE.Mesh(beachGeo, beachMat);
  beach.position.set(137, -1.25, 0);
  beach.receiveShadow = true;
  cityGroup.add(beach);

  // Boulevard embankment edge
  const seawall = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.75, 256),
    new THREE.MeshStandardMaterial({ color: isDelhi ? 0xc29368 : 0xd4dde5, roughness: 0.88 })
  );
  seawall.position.set(112, 0.15, 0);
  seawall.receiveShadow = true;
  cityGroup.add(seawall);

  // Wooden pier extending over water
  const pierDeck = new THREE.Mesh(
    new THREE.BoxGeometry(46, 0.8, 16),
    new THREE.MeshStandardMaterial({ color: isDelhi ? 0x9b6d49 : 0x6f533c, roughness: 0.9 })
  );
  pierDeck.position.set(164, -0.1, 0);
  pierDeck.receiveShadow = true;
  cityGroup.add(pierDeck);
  // Subtle frost strips (J&K) or warm sandstone curb rails (Delhi)
  [-7.5, 7.5].forEach((rz) => {
    const frostEdge = new THREE.Mesh(
      new THREE.BoxGeometry(46, 0.14, 0.9),
      new THREE.MeshStandardMaterial({ color: isDelhi ? 0xcfa57c : 0xe9f1f7, roughness: 0.92 })
    );
    frostEdge.position.set(164, 0.34, rz);
    cityGroup.add(frostEdge);
  });
  for (let px = 144; px <= 184; px += 10) {
    [-6.5, 6.5].forEach((pz) => {
      const piling = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.55, 3.2, 8),
        new THREE.MeshStandardMaterial({ color: isDelhi ? 0x6e4b30 : 0x4b3828, roughness: 0.92 })
      );
      piling.position.set(px, -1.6, pz);
      cityGroup.add(piling);
    });
  }

  // West Park / Greenbelt Edge
  const westGreenMat = new THREE.MeshStandardMaterial({
    map: textures.grass,
    color: isDelhi ? 0x5c9449 : 0xffffff,
    roughness: 0.95,
  });
  const westGreen = new THREE.Mesh(new THREE.BoxGeometry(28, 0.12, 240), westGreenMat);
  westGreen.position.set(-124, 0.01, 0);
  westGreen.receiveShadow = true;
  cityGroup.add(westGreen);

  // Road Network (layered cleanly above landmass at y=0.04 to prevent Z-fighting)
  const roadNSMat = new THREE.MeshStandardMaterial({
    map: textures.roadNS,
    roughness: 0.82,
    metalness: 0.05,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const roadEWMat = new THREE.MeshStandardMaterial({
    map: textures.roadEW,
    roughness: 0.82,
    metalness: 0.05,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const interMat = new THREE.MeshStandardMaterial({
    map: textures.intersection,
    roughness: 0.82,
    metalness: 0.05,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });

  const roadSegGeo = new THREE.PlaneGeometry(roadWidth, 44);
  const roadSegEWGeo = new THREE.PlaneGeometry(44, roadWidth);
  const interGeo = new THREE.PlaneGeometry(roadWidth, roadWidth);

  const segmentCenters = [-116, -60, 0, 60, 116];

  // N-S roads
  roadCoords.forEach((rx) => {
    segmentCenters.forEach((sz) => {
      const m = new THREE.Mesh(roadSegGeo, roadNSMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(rx, 0.045, sz);
      m.receiveShadow = true;
      cityGroup.add(m);
    });
  });
  // E-W roads
  roadCoords.forEach((rz) => {
    segmentCenters.forEach((sx) => {
      const m = new THREE.Mesh(roadSegEWGeo, roadEWMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(sx, 0.042, rz);
      m.receiveShadow = true;
      cityGroup.add(m);
    });
  });
  // Intersections
  roadCoords.forEach((rx) => {
    roadCoords.forEach((rz) => {
      const m = new THREE.Mesh(interGeo, interMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(rx, 0.055, rz);
      m.receiveShadow = true;
      cityGroup.add(m);
    });
  });

  // Shared flat-shaded materials for the user's classical low-poly stone buildings
  const bldgStoneMat = new THREE.MeshStandardMaterial({
    color: 0x8e949c, // Cool slate-gray main facade
    roughness: 0.88,
    metalness: 0.04,
    flatShading: true,
  });
  const bldgStoneLightMat = new THREE.MeshStandardMaterial({
    color: 0x989ea6, // Slightly brighter gable / dome accent
    roughness: 0.86,
    metalness: 0.04,
    flatShading: true,
  });
  const bldgBaseMat = new THREE.MeshStandardMaterial({
    color: 0x7b8188, // Plinth & overhanging roof cornice
    roughness: 0.9,
    metalness: 0.05,
    flatShading: true,
  });
  const bldgRoofInnerMat = new THREE.MeshStandardMaterial({
    color: 0xdce6ef, // Snow-dusted flat roof tray
    roughness: 0.94,
    metalness: 0.02,
    flatShading: true,
  });
  const bldgMoldingMat = new THREE.MeshStandardMaterial({
    color: 0xd0cdc2, // Cream-beige horizontal stringcourses & window frames
    roughness: 0.84,
    metalness: 0.03,
    flatShading: true,
  });
  const bldgShadowLineMat = new THREE.MeshStandardMaterial({
    color: 0x5c6269, // Subtle dark edge under cornice & pediments
    roughness: 0.95,
    metalness: 0.02,
    flatShading: true,
  });
  const bldgGlassMat = new THREE.MeshStandardMaterial({
    color: 0x26292d, // Dark 2x2 paned window glass
    roughness: 0.36,
    metalness: 0.25,
    flatShading: true,
  });
  const bldgDoorMat = new THREE.MeshStandardMaterial({
    color: 0x3e2d1a, // Dark brown arched wooden double doors
    roughness: 0.82,
    metalness: 0.06,
    flatShading: true,
  });
  const bldgStepMat = new THREE.MeshStandardMaterial({
    color: 0xa5abb2,
    roughness: 0.88,
    metalness: 0.02,
    flatShading: true,
  });

  // Helper: chamfered 8-corner rectangle extruded vertically along Y
  const makeChamferedBox = (
    bw: number,
    bd: number,
    bh: number,
    chamfer: number,
    mat: THREE.Material
  ): THREE.Mesh => {
    const hw = bw / 2;
    const hd = bd / 2;
    const c = Math.min(chamfer, hw * 0.45, hd * 0.45);
    const sh = new THREE.Shape();
    sh.moveTo(-hw + c, -hd);
    sh.lineTo(hw - c, -hd);
    sh.lineTo(hw, -hd + c);
    sh.lineTo(hw, hd - c);
    sh.lineTo(hw - c, hd);
    sh.lineTo(-hw + c, hd);
    sh.lineTo(-hw, hd - c);
    sh.lineTo(-hw, -hd + c);
    sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, {
      depth: bh,
      bevelEnabled: false,
    });
    geo.rotateX(-Math.PI / 2); // Extrude +Y upward
    const m = new THREE.Mesh(geo, mat);
    return m;
  };

  // Helper: 2x2 paned cream-framed window with cross mullions & peaked pediment cap
  const makeClassicWindow = (winW: number, winH: number): THREE.Group => {
    const wg = new THREE.Group();
    const frameThick = Math.max(0.22, winW * 0.09);
    // Outer cream stone surround
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(winW + frameThick * 2, winH + frameThick * 1.8, 0.24),
      bldgMoldingMat
    );
    // Recessed dark glass pane
    const glass = new THREE.Mesh(
      new THREE.BoxGeometry(winW, winH, 0.28),
      bldgGlassMat
    );
    // Cream cross mullions dividing into 2x2 panes
    const vBar = new THREE.Mesh(
      new THREE.BoxGeometry(frameThick * 0.68, winH + 0.04, 0.31),
      bldgMoldingMat
    );
    const hBar = new THREE.Mesh(
      new THREE.BoxGeometry(winW + 0.04, frameThick * 0.68, 0.31),
      bldgMoldingMat
    );
    hBar.position.y = winH * 0.08;
    // Lower stone sill
    const sill = new THREE.Mesh(
      new THREE.BoxGeometry(winW + frameThick * 2.5, frameThick * 0.72, 0.36),
      bldgMoldingMat
    );
    sill.position.y = -(winH / 2 + frameThick * 0.9);
    // Peaked triangular pediment cap above window
    const pedW = winW + frameThick * 3.1;
    const pedH = Math.max(0.45, winW * 0.26);
    const pedSh = new THREE.Shape();
    pedSh.moveTo(-pedW / 2, 0);
    pedSh.lineTo(pedW / 2, 0);
    pedSh.lineTo(0, pedH);
    pedSh.closePath();
    const pedGeo = new THREE.ExtrudeGeometry(pedSh, { depth: 0.38, bevelEnabled: false });
    pedGeo.translate(0, 0, -0.19);
    const pediment = new THREE.Mesh(pedGeo, bldgMoldingMat);
    pediment.position.y = winH / 2 + frameThick * 0.85;
    // Subtle dark cap trim hugging pediment peak
    const capL = new THREE.Mesh(
      new THREE.BoxGeometry(Math.hypot(pedW / 2, pedH) * 1.04, frameThick * 0.5, 0.44),
      bldgShadowLineMat
    );
    capL.position.set(-pedW * 0.25, winH / 2 + frameThick * 0.85 + pedH * 0.55, 0.02);
    capL.rotation.z = Math.atan2(pedH, pedW / 2);
    const capR = capL.clone();
    capR.position.x = pedW * 0.25;
    capR.rotation.z = -Math.atan2(pedH, pedW / 2);

    wg.add(frame, glass, vBar, hBar, sill, pediment, capL, capR);
    return wg;
  };

  // Helper: arched brown wooden double door with pale stone arch surround & 3 steps
  const makeArchedEntrance = (doorW: number, doorH: number): THREE.Group => {
    const dg = new THREE.Group();
    const archR = doorW * 0.5;
    const straightH = Math.max(0.6, doorH - archR);

    // Outer cream-stone arch surround
    const outR = archR + 0.34;
    const outSh = new THREE.Shape();
    outSh.moveTo(-outR, 0);
    outSh.lineTo(outR, 0);
    outSh.lineTo(outR, straightH);
    outSh.absarc(0, straightH, outR, 0, Math.PI, false);
    outSh.closePath();
    const outGeo = new THREE.ExtrudeGeometry(outSh, { depth: 0.26, bevelEnabled: false });
    outGeo.translate(0, 0, -0.13);
    const surround = new THREE.Mesh(outGeo, bldgMoldingMat);
    dg.add(surround);

    // Dark brown arched double wooden doors
    const dSh = new THREE.Shape();
    dSh.moveTo(-archR, 0);
    dSh.lineTo(archR, 0);
    dSh.lineTo(archR, straightH);
    dSh.absarc(0, straightH, archR, 0, Math.PI, false);
    dSh.closePath();
    const dGeo = new THREE.ExtrudeGeometry(dSh, { depth: 0.3, bevelEnabled: false });
    dGeo.translate(0, 0, -0.15);
    const door = new THREE.Mesh(dGeo, bldgDoorMat);
    dg.add(door);

    // Center door seam
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.1, doorH * 0.9, 0.34), bldgShadowLineMat);
    seam.position.y = doorH * 0.45;
    dg.add(seam);

    // 3 stone entrance steps protruding onto the sidewalk
    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(outR * 2.18, 0.24, 0.42 + s * 0.34),
        bldgStepMat
      );
      step.position.set(0, 0.56 - s * 0.22, 0.16 + s * 0.16);
      dg.add(step);
    }
    return dg;
  };

  // Helper: Baroque stepped/curved gable crown with half-round top dome
  const makeBaroqueGable = (gw: number, gh: number): THREE.Group => {
    const gg = new THREE.Group();
    const sh = new THREE.Shape();
    const hw = gw / 2;
    sh.moveTo(-hw, 0);
    sh.lineTo(hw, 0);
    sh.lineTo(hw, gh * 0.22);
    sh.bezierCurveTo(hw * 0.72, gh * 0.28, hw * 0.62, gh * 0.66, hw * 0.34, gh * 0.78);
    sh.lineTo(hw * 0.36, gh * 0.96);
    sh.lineTo(-hw * 0.36, gh * 0.96);
    sh.lineTo(-hw * 0.34, gh * 0.78);
    sh.bezierCurveTo(-hw * 0.62, gh * 0.66, -hw * 0.72, gh * 0.28, -hw, gh * 0.22);
    sh.closePath();

    const gGeo = new THREE.ExtrudeGeometry(sh, { depth: 0.95, bevelEnabled: false });
    gGeo.translate(0, 0, -0.475);
    const gableMesh = new THREE.Mesh(gGeo, bldgStoneLightMat);
    gableMesh.castShadow = true;
    gg.add(gableMesh);

    // Cream stepped pediment cap bar across upper gable
    const topCap = new THREE.Mesh(new THREE.BoxGeometry(gw * 0.78, gh * 0.12, 1.15), bldgBaseMat);
    topCap.position.y = gh * 0.92;
    gg.add(topCap);

    // Small half-round decorative dome crest at very top
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(gw * 0.19, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      bldgStoneLightMat
    );
    dome.scale.set(1.1, 0.72, 0.75);
    dome.position.y = gh * 0.96;
    gg.add(dome);

    return gg;
  };

  // Helper to add the classical flat-shaded low-poly building matching the user's reference
  const addBuilding = (
    cx: number,
    cz: number,
    w: number,
    d: number,
    h: number,
    _facadeIdx: number,
    _accentHex: number,
    hasPenthouse = false
  ) => {
    const bg = new THREE.Group();
    bg.position.set(cx, 0, cz);
    const chamfer = Math.min(w, d) * 0.11;
    const bayW = w * 0.34;
    const bayD = d + Math.min(3.8, d * 0.18);
    const bayChamfer = chamfer * 0.72;

    // 1. Main chamfered slate-gray building body
    const mainBody = makeChamferedBox(w, d, h, chamfer, bldgStoneMat);
    mainBody.castShadow = true;
    mainBody.receiveShadow = true;
    bg.add(mainBody);

    // 2. Projecting chamfered central entrance bay running full height (front + back!)
    const centerBay = makeChamferedBox(bayW, bayD, h + 0.35, bayChamfer, bldgStoneLightMat);
    centerBay.castShadow = true;
    centerBay.receiveShadow = true;
    bg.add(centerBay);

    // 3. Stepped base plinth around ground floor
    const plinthH = Math.max(1.2, h * 0.065);
    const mainPlinth = makeChamferedBox(w + 0.55, d + 0.55, plinthH, chamfer + 0.15, bldgBaseMat);
    const bayPlinth = makeChamferedBox(bayW + 0.55, bayD + 0.55, plinthH, bayChamfer + 0.15, bldgBaseMat);
    bg.add(mainPlinth, bayPlinth);

    // 4. Crisp cream-beige horizontal stringcourse moldings between floors
    const floorBands = [0.24, 0.52, 0.78, 0.94];
    floorBands.forEach((ratio) => {
      const by = h * ratio;
      const bandMain = makeChamferedBox(w + 0.34, d + 0.34, 0.42, chamfer + 0.08, bldgMoldingMat);
      bandMain.position.y = by;
      const bandBay = makeChamferedBox(bayW + 0.34, bayD + 0.34, 0.44, bayChamfer + 0.08, bldgMoldingMat);
      bandBay.position.y = by;
      const lineMain = makeChamferedBox(w + 0.38, d + 0.38, 0.12, chamfer + 0.08, bldgShadowLineMat);
      lineMain.position.y = by + 0.42;
      const lineBay = makeChamferedBox(bayW + 0.38, bayD + 0.38, 0.12, bayChamfer + 0.08, bldgShadowLineMat);
      lineBay.position.y = by + 0.44;
      bg.add(bandMain, bandBay, lineMain, lineBay);
    });

    // 5. Overhanging Roof Cornice & Recessed Walkable Flat Roof Tray
    const corniceMain = makeChamferedBox(w + 1.4, d + 1.4, 0.85, chamfer + 0.35, bldgBaseMat);
    corniceMain.position.y = h - 0.15;
    const corniceBay = makeChamferedBox(bayW + 1.2, bayD + 1.2, 0.92, bayChamfer + 0.3, bldgBaseMat);
    corniceBay.position.y = h + 0.1;
    const innerRoof = makeChamferedBox(w - 0.8, d - 0.8, 0.25, chamfer * 0.85, bldgRoofInnerMat);
    innerRoof.position.y = h + 0.52;
    bg.add(corniceMain, corniceBay, innerRoof);

    // 6. Ornate Stepped Baroque Gable Crowns on front (+Z) & rear (-Z) central bays
    const gableH = hasPenthouse ? 5.2 : 3.8;
    const frontGable = makeBaroqueGable(bayW * 0.98, gableH);
    frontGable.position.set(0, h + 0.85, bayD / 2 - 0.42);
    const backGable = frontGable.clone();
    backGable.position.z = -(bayD / 2 - 0.42);
    bg.add(frontGable, backGable);

    // 7. Windows on all 4 floors (ground, 2nd, grand 3rd, attic 4th)
    const floors: Array<{ yRatio: number; hRatio: number }> = [
      { yRatio: 0.135, hRatio: 0.105 }, // Ground floor
      { yRatio: 0.38, hRatio: 0.115 }, // 2nd floor
      { yRatio: 0.65, hRatio: 0.135 }, // Tall grand 3rd floor
      { yRatio: 0.86, hRatio: 0.088 }, // Shorter 4th floor
    ];
    const wingX = w * 0.325;
    const winW = Math.min(2.6, Math.max(1.5, w * 0.11));

    [-1, 1].forEach((fz) => {
      // Face +Z and -Z
      floors.forEach(({ yRatio, hRatio }, fIdx) => {
        const wy = h * yRatio;
        const winH = Math.min(3.8, Math.max(1.6, h * hRatio));

        // Flanking wing windows on main body
        [-wingX, wingX].forEach((wx) => {
          const wMesh = makeClassicWindow(winW, winH);
          wMesh.position.set(wx, wy, fz * (d / 2 + 0.04));
          if (fz === -1) wMesh.rotation.y = Math.PI;
          bg.add(wMesh);
        });

        // Central bay: Arched wooden double door on Ground Floor, windows on upper floors
        if (fIdx === 0) {
          const ent = makeArchedEntrance(Math.min(3.0, bayW * 0.48), Math.min(4.6, h * 0.19));
          ent.position.set(0, 0.12, fz * (bayD / 2 + 0.04));
          if (fz === -1) ent.rotation.y = Math.PI;
          bg.add(ent);
        } else {
          const cWin = makeClassicWindow(winW * 1.02, winH);
          cWin.position.set(0, wy, fz * (bayD / 2 + 0.04));
          if (fz === -1) cWin.rotation.y = Math.PI;
          bg.add(cWin);
        }
      });

      // Side facades (-X and +X): 2 balanced columns of pediment windows
      const sideZOffset = d * 0.23;
      floors.forEach(({ yRatio, hRatio }) => {
        const wy = h * yRatio;
        const winH = Math.min(3.8, Math.max(1.6, h * hRatio));
        [-sideZOffset, sideZOffset].forEach((wz) => {
          const sWin = makeClassicWindow(winW * 0.95, winH);
          sWin.position.set(fz * (w / 2 + 0.04), wy, wz);
          sWin.rotation.y = fz === 1 ? Math.PI / 2 : -Math.PI / 2;
          bg.add(sWin);
        });
      });
    });

    cityGroup.add(bg);

    colliders.push({
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
      height: h + 0.72,
    });
  };

  // Central Plaza (0, 0) — Chinar Chowk (J&K) or Kartavya Path / India Gate (Delhi)
  const plazaGrassMat = new THREE.MeshStandardMaterial({
    map: textures.grass,
    color: isDelhi ? 0x5c9646 : 0xffffff,
    roughness: 0.92,
  });
  const plazaGrass = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), plazaGrassMat);
  plazaGrass.rotation.x = -Math.PI / 2;
  plazaGrass.position.set(0, 0.05, 0);
  plazaGrass.receiveShadow = true;
  cityGroup.add(plazaGrass);

  const plazaTile = new THREE.Mesh(
    new THREE.CylinderGeometry(12, 12.5, 0.25, 24),
    new THREE.MeshStandardMaterial({ color: isDelhi ? 0xd9b896 : 0xd9e3ec, roughness: 0.86 })
  );
  plazaTile.position.set(0, 0.12, 0);
  plazaTile.receiveShadow = true;
  cityGroup.add(plazaTile);

  if (isDelhi) {
    // === Delhi Monument 1: India Gate in Kartavya Path Plaza ===
    const ig = new THREE.Group();
    const redSandMat = new THREE.MeshStandardMaterial({ color: 0xa64b34, roughness: 0.84, flatShading: true });
    const dholpurMat = new THREE.MeshStandardMaterial({ color: 0xe3b886, roughness: 0.78, flatShading: true });
    const trimStoneMat = new THREE.MeshStandardMaterial({ color: 0xc89566, roughness: 0.8, flatShading: true });
    const flameMat = new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0xff7b00,
      emissiveIntensity: 2.8,
    });

    // Stepped Bharatpur red sandstone pedestal
    const step1 = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.55, 6.2), redSandMat);
    step1.position.y = 0.42;
    step1.receiveShadow = true;
    const step2 = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.55, 5.2), redSandMat);
    step2.position.y = 0.92;
    step2.castShadow = true;
    ig.add(step1, step2);

    // Twin monumental sandstone piers framing the iconic central vaulted arch
    const leftPier = new THREE.Mesh(new THREE.BoxGeometry(2.65, 11.2, 4.1), dholpurMat);
    leftPier.position.set(-3.0, 6.6, 0);
    leftPier.castShadow = true;
    const rightPier = leftPier.clone();
    rightPier.position.x = 3.0;
    ig.add(leftPier, rightPier);

    // Inner recessed trim moldings on both piers
    [-1.72, 1.72].forEach((tx) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 9.2, 4.25), trimStoneMat);
      strip.position.set(tx, 6.1, 0);
      ig.add(strip);
    });

    // Side cross-arch cutouts (ornamental dark recesses)
    [-4.34, 4.34].forEach((sx) => {
      const niche = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 5.4, 1.65),
        new THREE.MeshStandardMaterial({ color: 0x6b452e, roughness: 0.86, flatShading: true })
      );
      niche.position.set(sx, 4.4, 0);
      ig.add(niche);
    });

    // Archway lintel bridge & stepped curved arch crown
    const archBridge = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.2, 4.1), dholpurMat);
    archBridge.position.set(0, 11.1, 0);
    archBridge.castShadow = true;
    const archCurveL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.5, 4.08), trimStoneMat);
    archCurveL.position.set(-1.55, 9.6, 0);
    archCurveL.rotation.z = -0.58;
    const archCurveR = archCurveL.clone();
    archCurveR.position.x = 1.55;
    archCurveR.rotation.z = 0.58;
    ig.add(archBridge, archCurveL, archCurveR);

    // Monumental stepped cornice frieze + attic inscription band + domed flame bowl
    const cornice1 = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.72, 4.75), trimStoneMat);
    cornice1.position.y = 12.45;
    const attic = new THREE.Mesh(new THREE.BoxGeometry(8.5, 2.2, 4.05), dholpurMat);
    attic.position.y = 13.88;
    attic.castShadow = true;
    const nameBand = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.62, 4.18), redSandMat);
    nameBand.position.y = 13.9;
    const cornice2 = new THREE.Mesh(new THREE.BoxGeometry(9.1, 0.62, 4.5), trimStoneMat);
    cornice2.position.y = 15.25;
    const topStep = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.9, 3.6), dholpurMat);
    topStep.position.y = 16.0;
    const domeCap = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.45, 0.95, 12), trimStoneMat);
    domeCap.position.y = 16.92;
    const topFinial = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.48, 0.9, 8), redSandMat);
    topFinial.position.y = 17.8;
    ig.add(cornice1, attic, nameBand, cornice2, topStep, domeCap, topFinial);

    // Amar Jawan Jyoti — inverted rifle & glowing eternal flame pedestal right in the center!
    const ajjBase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.65, 1.5), new THREE.MeshStandardMaterial({ color: 0x26262a, roughness: 0.5 }));
    ajjBase.position.set(0, 1.48, 0);
    const ajjFlame = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.72, 6), flameMat);
    ajjFlame.position.set(0, 2.15, 0);
    ig.add(ajjBase, ajjFlame);

    cityGroup.add(ig);
    circleColliders.push({ x: 0, z: 0, radius: 5.5, height: 18.2 });
  } else {
    const fountainRim = new THREE.Mesh(
      new THREE.CylinderGeometry(5.5, 5.8, 1.0, 20),
      new THREE.MeshStandardMaterial({ color: 0xe6edf2, roughness: 0.72 })
    );
    fountainRim.position.set(0, 0.5, 0);
    fountainRim.castShadow = true;
    cityGroup.add(fountainRim);

    const fountainWater = new THREE.Mesh(
      new THREE.CylinderGeometry(4.9, 4.9, 0.2, 20),
      new THREE.MeshPhysicalMaterial({ color: 0x7cb2cc, roughness: 0.12, metalness: 0.22, clearcoat: 1 })
    );
    fountainWater.position.set(0, 0.92, 0);
    cityGroup.add(fountainWater);

    // === J&K Monument 1: Lal Chowk Ghanta Ghar (Srinagar Clock Tower) in Chinar Chowk Plaza ===
    const clockGroup = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe6e0d5, roughness: 0.84, flatShading: true });
    const brickMat = new THREE.MeshStandardMaterial({ color: 0x9b3a2e, roughness: 0.86, flatShading: true });
    const darkArchMat = new THREE.MeshStandardMaterial({ color: 0x1e2530, roughness: 0.72, flatShading: true });
    const roofSlateMat = new THREE.MeshStandardMaterial({ color: 0x3b4856, roughness: 0.62, metalness: 0.25, flatShading: true });
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9, flatShading: true });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf5c451, roughness: 0.28, metalness: 0.82, flatShading: true });
    const clockFaceMat = new THREE.MeshStandardMaterial({
      color: 0xfffaf0,
      emissive: 0xffe8b0,
      emissiveIntensity: 0.65,
      roughness: 0.35,
    });
    const handMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });

    // Stepped plinth rising out of frozen fountain basin
    const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.35, 5.2), stoneMat);
    plinth1.position.y = 1.45;
    plinth1.castShadow = true;
    const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.1, 4.2), brickMat);
    plinth2.position.y = 2.68;
    plinth2.castShadow = true;
    clockGroup.add(plinth1, plinth2);

    // Lower arched colonnade shaft
    const shaftLower = new THREE.Mesh(new THREE.BoxGeometry(3.45, 5.2, 3.45), stoneMat);
    shaftLower.position.y = 5.8;
    shaftLower.castShadow = true;
    clockGroup.add(shaftLower);

    // Banded terracotta mid-collar & upper clock belfry
    const midCornice = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.45, 4.0), brickMat);
    midCornice.position.y = 8.55;
    const midSnow = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.16, 4.1), snowMat);
    midSnow.position.y = 8.85;
    const belfry = new THREE.Mesh(new THREE.BoxGeometry(3.15, 4.0, 3.15), brickMat);
    belfry.position.y = 10.85;
    belfry.castShadow = true;
    const topCornice = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.42, 3.85), stoneMat);
    topCornice.position.y = 13.0;
    clockGroup.add(midCornice, midSnow, belfry, topCornice);

    // Glowing clock faces & arched niches on all 4 cardinal sides
    [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((rot) => {
      const side = new THREE.Group();
      side.rotation.y = rot;
      // Arched ground niche
      const arch = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.4, 0.2), darkArchMat);
      arch.position.set(0, 5.1, 1.66);
      // Glowing circular clock dial + hour/minute hands
      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 0.95, 0.16, 16).rotateX(Math.PI / 2),
        goldMat
      );
      rim.position.set(0, 10.95, 1.56);
      const face = new THREE.Mesh(
        new THREE.CylinderGeometry(0.8, 0.8, 0.18, 16).rotateX(Math.PI / 2),
        clockFaceMat
      );
      face.position.set(0, 10.95, 1.58);
      const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.04), handMat);
      hourHand.position.set(0.14, 11.08, 1.69);
      hourHand.rotation.z = -0.65;
      const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.62, 0.04), handMat);
      minHand.position.set(0, 11.2, 1.7);
      side.add(arch, rim, face, hourHand, minHand);
      clockGroup.add(side);
    });

    // Kashmiri pitched pyramidal roof dusted with snow + golden spire finial
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 3.6, 4), roofSlateMat);
    roof.position.y = 15.0;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;
    const roofSnow = new THREE.Mesh(new THREE.ConeGeometry(2.55, 2.2, 4), snowMat);
    roofSnow.position.y = 15.85;
    roofSnow.rotation.y = Math.PI / 4;
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.24, 2.6, 8), goldMat);
    spire.position.y = 17.8;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), goldMat);
    orb.position.y = 19.0;
    clockGroup.add(roof, roofSnow, spire, orb);

    cityGroup.add(clockGroup);
    circleColliders.push({ x: 0, z: 0, radius: 5.75, height: 19.5 });
  }

  // Vice Custom Garage Showroom Landmark at (60, 0)
  const garageCenter = { x: 60, z: 0 };
  const garageFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshStandardMaterial({
      map: textures.garageFloor,
      roughness: 0.35,
      metalness: 0.45,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
  );
  garageFloor.rotation.x = -Math.PI / 2;
  garageFloor.position.set(garageCenter.x, 0.08, garageCenter.z);
  garageFloor.receiveShadow = true;
  cityGroup.add(garageFloor);

  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x162033, roughness: 0.42, metalness: 0.6 });
  const cyanNeonMat = new THREE.MeshStandardMaterial({
    color: 0x22f0ff,
    emissive: 0x06d6e8,
    emissiveIntensity: 2.0,
  });

  // Back wall + Roof canopy (open sides so player can drive right in!)
  const gRoof = new THREE.Mesh(new THREE.BoxGeometry(22, 0.9, 18), canopyMat);
  gRoof.position.set(garageCenter.x, 7.6, garageCenter.z);
  gRoof.castShadow = true;
  cityGroup.add(gRoof);

  const gNeonTrim = new THREE.Mesh(new THREE.BoxGeometry(22.4, 0.35, 18.4), cyanNeonMat);
  gNeonTrim.position.set(garageCenter.x, 7.25, garageCenter.z);
  cityGroup.add(gNeonTrim);

  [
    [-10, -8],
    [10, -8],
    [-10, 8],
    [10, 8],
  ].forEach(([px, pz]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(1.1, 7.4, 1.1), canopyMat);
    col.position.set(garageCenter.x + px, 3.7, garageCenter.z + pz);
    col.castShadow = true;
    cityGroup.add(col);
    colliders.push({
      minX: garageCenter.x + px - 0.65,
      maxX: garageCenter.x + px + 0.65,
      minZ: garageCenter.z + pz - 0.65,
      maxZ: garageCenter.z + pz + 0.65,
      height: 7.6,
    });
  });

  // Glowing rotating floor ring beacon at Garage bay
  const garageBeacon = new THREE.Mesh(
    new THREE.TorusGeometry(6.8, 0.22, 10, 42),
    new THREE.MeshBasicMaterial({ color: 0x22f0ff, transparent: true, opacity: 0.85 })
  );
  garageBeacon.rotation.x = Math.PI / 2;
  garageBeacon.position.set(garageCenter.x, 0.22, garageCenter.z);
  cityGroup.add(garageBeacon);

  // Skyline Blocks surrounding the road grid (skip (0,0) Plaza and (60,0) Garage)
  const blockSpecs: Array<{
    cx: number;
    cz: number;
    buildings: Array<[number, number, number, number, number, number, number, boolean?]>;
  }> = [
    // NW Financial District
    {
      cx: -60, cz: -60,
      buildings: [
        [-8, -6, 18, 18, 42, 2, 0x06d6e8, true],
        [10, 8, 14, 16, 28, 1, 0x83c5be, false],
      ],
    },
    // North Midtown
    {
      cx: 0, cz: -60,
      buildings: [
        [-9, 0, 16, 26, 36, 0, 0xff6b4a, true],
        [10, -4, 15, 22, 26, 3, 0x5ea8a7, false],
      ],
    },
    // NE Oceanfront Hotels
    {
      cx: 60, cz: -60,
      buildings: [
        [6, -6, 20, 18, 32, 0, 0xffb703, true],
        [-10, 9, 14, 14, 20, 1, 0x06d6e8, false],
      ],
    },
    // West Downtown
    {
      cx: -60, cz: 0,
      buildings: [
        [-6, 0, 22, 24, 48, 2, 0x06d6e8, true],
        [12, 8, 12, 12, 22, 4, 0xff6b4a, false],
      ],
    },
    // SW Art Deco Quarter
    {
      cx: -60, cz: 60,
      buildings: [
        [-8, 6, 18, 20, 24, 4, 0xffb703, false],
        [10, -6, 14, 18, 30, 3, 0x22d3ee, true],
      ],
    },
    // South Strip
    {
      cx: 0, cz: 60,
      buildings: [
        [-9, -6, 16, 16, 24, 1, 0x83c5be, false],
        [9, 6, 18, 18, 34, 0, 0xff6b4a, true],
      ],
    },
    // SE Coastal Residences
    {
      cx: 60, cz: 60,
      buildings: [
        [4, 4, 20, 20, 28, 3, 0xffd166, true],
        [-11, -9, 12, 14, 18, 4, 0xff6b4a, false],
      ],
    },
  ];

  blockSpecs.forEach((blk) => {
    blk.buildings.forEach(([ox, oz, w, d, h, fi, accent, ph]) => {
      addBuilding(blk.cx + ox, blk.cz + oz, w, d, h, fi, accent, ph);
    });
  });

  // Outer perimeter mid-rise skyline accents (west & north/south edges)
  for (let z = -112; z <= 112; z += 38) {
    if (Math.abs(z) === 30 || Math.abs(z) === 90) continue;
    addBuilding(-112, z, 14, 20, 18 + ((Math.abs(z) * 3) % 16), (Math.abs(z) + 1) % 5, 0x06d6e8, false);
  }

  // Helper: 6 Golden Stunt Ramps placed on clear avenues & beach!
  const addRamp = (x: number, z: number, yaw: number, width = 8.5, length = 12, height = 3.2) => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(length, 0);
    shape.lineTo(length, height);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
    // Center width on Z, align ramp rising along +Z in local space
    geo.translate(-length / 2, 0, -width / 2);
    geo.rotateY(-Math.PI / 2); // now rises toward +Z

    const rampMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.38,
      metalness: 0.35,
    });
    const mesh = new THREE.Mesh(geo, rampMat);
    mesh.position.set(x, 0.02, z);
    mesh.rotation.y = yaw;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    cityGroup.add(mesh);

    // Glowing cyan directional stripe down ramp center
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.12, Math.hypot(length, height)),
      cyanNeonMat
    );
    stripe.position.set(0, height / 2 + 0.06, 0);
    stripe.rotation.x = -Math.atan2(height, length);
    mesh.add(stripe);

    ramps.push({ x, z, width, length, height, yaw });
  };

  addRamp(90, -56, 0); // Ocean Drive north ramp
  addRamp(90, 56, Math.PI); // Ocean Drive south ramp
  addRamp(-30, -58, Math.PI); // Midtown West
  addRamp(-30, 56, 0); // South Avenue
  addRamp(132, 34, 0, 9, 13, 3.6); // Sandy Beach jump!
  addRamp(126, -34, Math.PI, 9, 13, 3.6); // North Beach jump!

  // === Jammu & Kashmir Surroundings: Snow-Capped Himalayan Mountain Ring ===
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x52606e,
    roughness: 0.95,
    metalness: 0.04,
    flatShading: true,
  });
  const snowPeakMat = new THREE.MeshStandardMaterial({
    color: 0xeef4f9,
    roughness: 0.88,
    metalness: 0.02,
    flatShading: true,
  });
  const foothillMat = new THREE.MeshStandardMaterial({
    color: 0x627280,
    roughness: 0.94,
    metalness: 0.02,
    flatShading: true,
  });
  const mountainGroup = new THREE.Group();
  if (isDelhi) {
    // Low rolling dusty-green Aravalli hills framing Delhi plains (no snowy Himalayan peaks!)
    const aravalliMat = new THREE.MeshStandardMaterial({
      color: 0x6f8463,
      roughness: 0.96,
      flatShading: true,
    });
    const aravalliShadeMat = new THREE.MeshStandardMaterial({
      color: 0x877b68,
      roughness: 0.96,
      flatShading: true,
    });
    for (let i = 0; i < 22; i++) {
      const angle = (i / 22) * Math.PI * 2;
      const dist = 365 + Math.sin(i * 2.1) * 44;
      const px = Math.cos(angle) * dist;
      const pz = Math.sin(angle) * dist;
      if (px > 125 && px < 290 && Math.abs(pz) < 185) continue; // keep Yamuna corridor open
      const h = 24 + (i % 4) * 10;
      const rad = 76 + (i % 3) * 24;
      const ridge = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 8), i % 2 === 0 ? aravalliMat : aravalliShadeMat);
      ridge.position.set(px, h * 0.36 - 8, pz);
      ridge.scale.set(1.25, 0.72, 1.0);
      ridge.rotation.y = i * 0.8;
      mountainGroup.add(ridge);
    }
  } else {
    // Outer dramatic Pir Panjal / Zabarwan snow-capped peaks (360° horizon)
    const peakCount = 28;
    for (let i = 0; i < peakCount; i++) {
      const angle = (i / peakCount) * Math.PI * 2;
      const dist = 390 + Math.sin(i * 2.7) * 58 + (i % 3) * 28;
      const px = Math.cos(angle) * dist;
      const pz = Math.sin(angle) * dist;
      const h = 105 + Math.abs(Math.sin(i * 1.9 + 0.6)) * 95 + (i % 4 === 0 ? 35 : 0);
      const rad = 78 + (i % 5) * 18;
      const segs = 6 + (i % 3);

      const base = new THREE.Mesh(new THREE.ConeGeometry(rad, h, segs), rockMat);
      base.position.set(px, h * 0.42 - 10, pz);
      base.rotation.y = i * 0.93;
      mountainGroup.add(base);

      const capH = h * 0.52;
      const capRad = rad * 0.54;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(capRad, capH, segs), snowPeakMat);
      cap.position.set(px, h * 0.42 - 10 + (h - capH) * 0.5 + 1.2, pz);
      cap.rotation.y = i * 0.93;
      mountainGroup.add(cap);
    }
    // Closer snowy foothills behind west, north, south, and far across Dal Lake
    const foothillCount = 20;
    for (let i = 0; i < foothillCount; i++) {
      const angle = (i / foothillCount) * Math.PI * 2 + 0.14;
      const px = Math.cos(angle) * (255 + (i % 3) * 32);
      const pz = Math.sin(angle) * (265 + (i % 2) * 38);
      if (px > 120 && px < 290 && Math.abs(pz) < 185) continue;
      const h = 44 + (i % 4) * 18;
      const rad = 52 + (i % 3) * 16;
      const hill = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 7), foothillMat);
      hill.position.set(px, h * 0.42 - 5, pz);
      hill.rotation.y = i * 1.3;
      mountainGroup.add(hill);

      const capH = h * 0.46;
      const hCap = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.5, capH, 7), snowPeakMat);
      hCap.position.set(px, h * 0.42 - 5 + (h - capH) * 0.5 + 0.8, pz);
      hCap.rotation.y = i * 1.3;
      mountainGroup.add(hCap);
    }
    // Distant Zabarwan ridge rising right across the far side of Dal Lake
    for (let z = -260; z <= 260; z += 74) {
      const rx = 385 + Math.cos(z * 0.02) * 34;
      const rh = 115 + Math.abs(Math.sin(z * 0.017)) * 75;
      const rRad = 86 + (Math.abs(z) % 3) * 18;
      const ridge = new THREE.Mesh(new THREE.ConeGeometry(rRad, rh, 7), rockMat);
      ridge.position.set(rx, rh * 0.42 - 10, z);
      ridge.rotation.y = z * 0.05;
      const rCap = new THREE.Mesh(new THREE.ConeGeometry(rRad * 0.55, rh * 0.52, 7), snowPeakMat);
      rCap.position.set(rx, rh * 0.42 - 10 + rh * 0.24 + 1.4, z);
      rCap.rotation.y = z * 0.05;
      mountainGroup.add(ridge, rCap);
    }
  }
  cityGroup.add(mountainGroup);

  // === Instanced Trees: ~50% Conical Snow-Dusted Pines, ~50% Low-Poly Branching Green Trees ===
  const allTreePositions: [number, number, number][] = [];
  for (let z = -108; z <= 108; z += 18) {
    if (Math.abs(z) < 12) continue; // clear Dal Lake pier
    allTreePositions.push([116 + Math.sin(z) * 2.2, 0, z]);
    if (Math.abs(z) > 42) allTreePositions.push([140 + Math.cos(z) * 6, -0.5, z + 5]);
  }
  // Foothill edge trees on west greenbelt and north/south edges
  for (let z = -150; z <= 150; z += 22) {
    allTreePositions.push([-144 - (Math.abs(z * 7) % 24), 0, z]);
    allTreePositions.push([-175 - (Math.abs(z * 3) % 20), 0, z + 10]);
  }
  for (let x = -120; x <= 100; x += 28) {
    allTreePositions.push([x, 0, -142 - (Math.abs(x * 5) % 18)]);
    allTreePositions.push([x, 0, 142 + (Math.abs(x * 5) % 18)]);
  }
  // Boulevard rows
  for (let z = -105; z <= 105; z += 26) {
    if (Math.abs(Math.abs(z) - 30) < 10 || Math.abs(Math.abs(z) - 90) < 10) continue;
    allTreePositions.push([41, 0, z]);
    allTreePositions.push([-41, 0, z]);
  }
  // Central Plaza ring
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2;
    allTreePositions.push([Math.cos(ang) * 16, 0, Math.sin(ang) * 16]);
  }

  // J&K: ~50/50 split between snowy Deodar pines & branching green broadleaf trees.
  // Delhi: 100% lush non-snowy branching Neem/Peepal/Banyan broadleaf trees!
  const pinePositions: [number, number, number][] = [];
  const broadleafPositions: [number, number, number][] = [];
  allTreePositions.forEach((pos, i) => {
    if (isDelhi || i % 2 === 0) {
      broadleafPositions.push(pos);
    } else {
      pinePositions.push(pos);
    }
  });

  const dummy = new THREE.Object3D();
  const colorVar = new THREE.Color();

  // --- Conical Tiered Snow-Dusted Pine Trees (~50%) ---
  const pineTrunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 3.2, 6);
  pineTrunkGeo.translate(0, 1.6, 0);
  const pineTrunkMat = new THREE.MeshStandardMaterial({ color: 0x4f3b2b, roughness: 0.94, flatShading: true });
  const pineTrunks = new THREE.InstancedMesh(pineTrunkGeo, pineTrunkMat, pinePositions.length);
  pineTrunks.castShadow = true;

  const pineTierGeo = new THREE.ConeGeometry(2.3, 4.4, 7);
  pineTierGeo.translate(0, 2.2, 0);
  const pineFoliageMat = new THREE.MeshStandardMaterial({ color: 0x244736, roughness: 0.86, flatShading: true });
  const pineTiers = new THREE.InstancedMesh(pineTierGeo, pineFoliageMat, pinePositions.length * 3);
  pineTiers.castShadow = true;

  const pineSnowGeo = new THREE.ConeGeometry(1.55, 1.65, 7);
  pineSnowGeo.translate(0, 0.82, 0);
  const pineSnowMat = new THREE.MeshStandardMaterial({ color: 0xf0f5f9, roughness: 0.9, flatShading: true });
  const pineSnowCaps = new THREE.InstancedMesh(pineSnowGeo, pineSnowMat, pinePositions.length * 3);

  pinePositions.forEach(([px, py, pz], idx) => {
    const s = 0.88 + ((idx * 19) % 45) / 100;
    dummy.position.set(px, py, pz);
    dummy.rotation.set(0, idx * 1.15, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    pineTrunks.setMatrixAt(idx, dummy.matrix);
    circleColliders.push({ x: px, z: pz, radius: 0.56 * s, height: 10 * s });

    for (let t = 0; t < 3; t++) {
      const ti = idx * 3 + t;
      const ts = s * (1.0 - t * 0.24);
      const ty = py + (2.0 + t * 2.15) * s;
      dummy.position.set(px, ty, pz);
      dummy.rotation.set(0, idx * 0.9 + t * 0.7, 0);
      dummy.scale.set(ts, ts * 1.05, ts);
      dummy.updateMatrix();
      pineTiers.setMatrixAt(ti, dummy.matrix);
      colorVar.setHSL(0.41 + (t % 2) * 0.02, 0.32, 0.19 + (idx % 3) * 0.025 + t * 0.015);
      pineTiers.setColorAt(ti, colorVar);

      // Crisp white snow cap sitting on top of each pine tier
      dummy.position.set(px, ty + 2.85 * ts, pz);
      dummy.scale.set(ts * 0.86, ts * 0.82, ts * 0.86);
      dummy.updateMatrix();
      pineSnowCaps.setMatrixAt(ti, dummy.matrix);
    }
  });
  pineTrunks.instanceMatrix.needsUpdate = true;
  pineTiers.instanceMatrix.needsUpdate = true;
  pineSnowCaps.instanceMatrix.needsUpdate = true;
  if (pineTiers.instanceColor) pineTiers.instanceColor.needsUpdate = true;
  pineTrunks.computeBoundingSphere();
  pineTiers.computeBoundingSphere();
  pineSnowCaps.computeBoundingSphere();
  if (pinePositions.length > 0) {
    cityGroup.add(pineTrunks, pineTiers, pineSnowCaps);
  }

  // --- Low-Poly Branching Green Broadleaf Trees (~50%, matched to reference) ---
  // Sculpted flared base with pinched twisted waist widening into upper fork
  const blTrunkBase = new THREE.CylinderGeometry(0.46, 0.64, 2.9, 5, 3);
  blTrunkBase.translate(0, 1.45, 0);
  {
    const pos = blTrunkBase.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const t = vy / 2.9; // 0 = base, 1 = fork top
      // Pinch sharply around t = 0.44 and flare strongly at base and fork
      const pinch = t < 0.44
        ? 1.0 - (t / 0.44) * 0.56
        : 0.44 + ((t - 0.44) / 0.56) * 0.72;
      const twist = t * 0.52;
      const cosT = Math.cos(twist);
      const sinT = Math.sin(twist);
      const sx = vx * pinch * (t > 0.75 ? 1.18 : 1.0);
      const sz = vz * pinch * (t > 0.75 ? 0.96 : 1.0);
      pos.setXYZ(i, sx * cosT - sz * sinT, vy, sx * sinT + sz * cosT);
    }
    pos.needsUpdate = true;
  }
  const blTrunkGeo = blTrunkBase.toNonIndexed();
  blTrunkBase.dispose();
  blTrunkGeo.computeVertexNormals();

  // Warm dark chocolate-brown flat-shaded bark matching reference
  const blBarkMat = new THREE.MeshStandardMaterial({
    color: 0x5c3a2b,
    roughness: 0.92,
    metalness: 0.0,
    flatShading: true,
  });
  const blTrunks = new THREE.InstancedMesh(blTrunkGeo, blBarkMat, broadleafPositions.length);
  blTrunks.castShadow = true;

  // Tapered angular limb segment oriented between fork -> knee -> canopy tip
  const blBranchSegGeo = new THREE.CylinderGeometry(0.18, 0.28, 1.0, 5);
  blBranchSegGeo.translate(0, 0.5, 0);
  const blBranchDefs: {
    start: [number, number, number];
    elbow: [number, number, number];
    tip: [number, number, number];
    puff: [number, number, number];
    scale: [number, number, number];
  }[] = [
    // Left sweeping branch & chunky cluster
    { start: [-0.22, 2.35, 0.08], elbow: [-1.15, 3.65, 0.3], tip: [-2.0, 4.95, 0.35], puff: [-2.18, 5.45, 0.38], scale: [1.28, 0.86, 1.08] },
    // Front-right curving branch & large sweeping cluster
    { start: [0.24, 2.42, 0.2], elbow: [1.18, 3.7, 0.62], tip: [1.58, 5.1, 0.42], puff: [1.72, 5.55, 0.45], scale: [1.34, 0.94, 1.12] },
    // Upper center-right spine branch & highest peak cluster
    { start: [0.06, 2.55, -0.08], elbow: [0.26, 4.05, -0.14], tip: [0.92, 5.45, -0.25], puff: [1.05, 6.08, -0.22], scale: [1.24, 1.02, 1.08] },
    // Rear-left angled branch & back cluster
    { start: [-0.08, 2.45, -0.22], elbow: [-0.42, 3.78, -0.92], tip: [-0.72, 5.0, -1.35], puff: [-0.78, 5.48, -1.32], scale: [1.14, 0.82, 1.04] },
  ];
  const blBranches = new THREE.InstancedMesh(
    blBranchSegGeo,
    blBarkMat,
    broadleafPositions.length * blBranchDefs.length * 2
  );
  blBranches.castShadow = true;

  // Watertight craggy low-poly foliage puff (quantized-key displacement on IcosahedronGeometry)
  const blPuffBase = new THREE.IcosahedronGeometry(1.48, 1);
  {
    const pos = blPuffBase.attributes.position as THREE.BufferAttribute;
    const dispMap = new Map<string, [number, number, number]>();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const key = `${Math.round(x * 100)},${Math.round(y * 100)},${Math.round(z * 100)}`;
      let out = dispMap.get(key);
      if (!out) {
        const h1 = Math.sin(x * 3.1 + y * 2.7 + z * 1.9);
        const h2 = Math.cos(x * 2.3 - y * 3.5 + z * 2.9);
        const radial = 0.82 + 0.34 * ((h1 * 0.6 + h2 * 0.4) * 0.5 + 0.5);
        // Slightly angular crown ridges + flatter underside
        const yMul = y < 0 ? 0.68 : 1.06 + Math.max(0, h1) * 0.22;
        out = [x * radial, y * radial * yMul, z * radial];
        dispMap.set(key, out);
      }
      pos.setXYZ(i, out[0], out[1], out[2]);
    }
    pos.needsUpdate = true;
  }
  const blPuffGeo = blPuffBase.toNonIndexed();
  blPuffBase.dispose();
  blPuffGeo.computeVertexNormals();

  const blFoliageMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.84,
    metalness: 0.0,
    flatShading: true,
  });
  const blCrowns = new THREE.InstancedMesh(
    blPuffGeo,
    blFoliageMat,
    broadleafPositions.length * blBranchDefs.length
  );
  blCrowns.castShadow = true;

  const upVec = new THREE.Vector3(0, 1, 0);
  const segStart = new THREE.Vector3();
  const segEnd = new THREE.Vector3();
  const segDir = new THREE.Vector3();
  const segQuat = new THREE.Quaternion();
  const treeQuat = new THREE.Quaternion();
  const treeMat = new THREE.Matrix4();
  const localMat = new THREE.Matrix4();
  const segScale = new THREE.Vector3();

  broadleafPositions.forEach(([bx, by, bz], idx) => {
    const sc = 0.88 + ((idx * 23) % 30) / 100;
    const rotY = idx * 1.47;
    treeQuat.setFromAxisAngle(upVec, rotY);
    treeMat.compose(
      new THREE.Vector3(bx, by, bz),
      treeQuat,
      new THREE.Vector3(sc, sc, sc)
    );
    blTrunks.setMatrixAt(idx, treeMat);

    blBranchDefs.forEach((def, bIdx) => {
      // Lower & upper crooked limb segments
      const segs: [[number, number, number], [number, number, number], number][] = [
        [def.start, def.elbow, 1.05],
        [def.elbow, def.tip, 0.82],
      ];
      segs.forEach(([p0, p1, thick], sIdx) => {
        segStart.set(p0[0], p0[1], p0[2]);
        segEnd.set(p1[0], p1[1], p1[2]);
        segDir.subVectors(segEnd, segStart);
        const len = segDir.length();
        segDir.normalize();
        segQuat.setFromUnitVectors(upVec, segDir);
        segScale.set(thick, len * 1.08, thick);
        localMat.compose(segStart, segQuat, segScale);
        localMat.premultiply(treeMat);
        const bi = idx * blBranchDefs.length * 2 + bIdx * 2 + sIdx;
        blBranches.setMatrixAt(bi, localMat);
      });

      // Chunky craggy olive/lime-moss green foliage cluster perched on branch tip
      const ci = idx * blBranchDefs.length + bIdx;
      const puffPos = new THREE.Vector3(def.puff[0], def.puff[1], def.puff[2]);
      const puffQuat = new THREE.Quaternion().setFromEuler(
        new THREE.Euler((idx * 0.25 + bIdx * 0.35) % 0.6, bIdx * 1.4 + idx * 0.7, (bIdx % 2 === 0 ? 1 : -1) * 0.14)
      );
      const puffScale = new THREE.Vector3(def.scale[0], def.scale[1], def.scale[2]);
      localMat.compose(puffPos, puffQuat, puffScale);
      localMat.premultiply(treeMat);
      blCrowns.setMatrixAt(ci, localMat);
      // Natural olive/lime-moss green palette matching reference screenshot
      const hue = 0.22 + ((idx + bIdx) % 3) * 0.015;
      const sat = 0.45 + (bIdx % 2) * 0.07;
      const light = 0.43 + ((idx + bIdx * 2) % 3) * 0.04;
      colorVar.setHSL(hue, sat, light);
      blCrowns.setColorAt(ci, colorVar);
    });
  });

  blTrunks.instanceMatrix.needsUpdate = true;
  blBranches.instanceMatrix.needsUpdate = true;
  blCrowns.instanceMatrix.needsUpdate = true;
  if (blCrowns.instanceColor) blCrowns.instanceColor.needsUpdate = true;
  blTrunks.computeBoundingSphere();
  blBranches.computeBoundingSphere();
  blCrowns.computeBoundingSphere();
  broadleafPositions.forEach(([bx, , bz], idx) => {
    const sc = 0.88 + ((idx * 23) % 30) / 100;
    circleColliders.push({ x: bx, z: bz, radius: 0.68 * sc, height: 7.2 * sc });
  });
  cityGroup.add(blTrunks, blBranches, blCrowns);

  // Instanced Street Lamps lining Ocean Drive & Central Ave
  const lampPositions: [number, number][] = [];
  [-99, -21, 21, 99].forEach((lx) => {
    for (let z = -100; z <= 100; z += 40) {
      if (Math.abs(z) === 30 || Math.abs(z) === 90) continue;
      lampPositions.push([lx, z]);
    }
  });
  const poleGeo = new THREE.CylinderGeometry(0.12, 0.16, 6.2, 6);
  poleGeo.translate(0, 3.1, 0);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.7 });
  const poles = new THREE.InstancedMesh(poleGeo, poleMat, lampPositions.length);
  const bulbGeo = new THREE.SphereGeometry(0.32, 8, 8);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff3c4,
    emissive: 0xffd166,
    emissiveIntensity: 1.8,
  });
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, lampPositions.length);
  lampPositions.forEach(([lx, lz], i) => {
    dummy.position.set(lx, 0, lz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    poles.setMatrixAt(i, dummy.matrix);
    dummy.position.set(lx, 6.3, lz);
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);
    circleColliders.push({ x: lx, z: lz, radius: 0.34, height: 6.6 });
  });
  poles.instanceMatrix.needsUpdate = true;
  bulbs.instanceMatrix.needsUpdate = true;
  poles.computeBoundingSphere();
  bulbs.computeBoundingSphere();
  cityGroup.add(poles, bulbs);

  // 12 Collectible Energy Crystals (ground plazas + rooftops!)
  const crystalCoords: [number, number, number, boolean][] = [
    [0, 2.2, 16, false],
    [30, 1.8, -58, false],
    [164, 2.0, 0, false], // End of wooden pier!
    [132, 1.8, 0, false], // Beachfront
    [130, 1.8, -72, false],
    [-90, 1.8, 0, false],
    [-68, 43.8, -66, true], // NW glass tower rooftop
    [-9, 37.8, -60, true], // North Midtown rooftop
    [66, 33.8, -66, true], // NE hotel rooftop
    [-66, 49.8, 0, true], // Tallest skyscraper rooftop!
    [9, 35.8, 66, true], // South Strip rooftop
    [64, 29.8, 64, true], // SE Coastal rooftop
  ];
  const gemMat = new THREE.MeshStandardMaterial({
    color: 0x38f3ff,
    emissive: 0x06d6e8,
    emissiveIntensity: 1.9,
    roughness: 0.12,
    metalness: 0.4,
  });
  const roofGemMat = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    emissive: 0xf59e0b,
    emissiveIntensity: 2.0,
    roughness: 0.12,
    metalness: 0.5,
  });

  crystalCoords.forEach(([x, y, z, isRoof], id) => {
    const cg = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(isRoof ? 1.15 : 0.9, 0),
      isRoof ? roofGemMat : gemMat
    );
    core.scale.set(0.85, 1.35, 0.85);
    cg.add(core);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(isRoof ? 1.45 : 1.15, 0.08, 8, 24),
      new THREE.MeshBasicMaterial({ color: isRoof ? 0xffd166 : 0x22f0ff, transparent: true, opacity: 0.75 })
    );
    halo.rotation.x = Math.PI / 2;
    cg.add(halo);
    cg.position.set(x, y, z);
    cityGroup.add(cg);
    crystals.push({ id, mesh: cg, x, y, z, baseY: y, collected: false, isRoof });
  });

  // Aerial stunt rings removed per user request.

  // Active Mission Beacon Beam (moves to active contract target!)
  const missionBeacon = new THREE.Group();
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 2.2, 95, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xff6b4a,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  beam.position.y = 47.5;
  missionBeacon.add(beam);
  const missionRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.6, 0.22, 8, 32),
    new THREE.MeshBasicMaterial({ color: 0xff6b4a, transparent: true, opacity: 0.9 })
  );
  missionRing.rotation.x = Math.PI / 2;
  missionRing.position.y = 0.35;
  missionBeacon.add(missionRing);
  missionBeacon.position.set(-30, 0, -30);
  cityGroup.add(missionBeacon);

  const archGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffd185,
    emissive: 0xffb347,
    emissiveIntensity: 1.4,
  });

  if (isDelhi) {
    // --- Delhi Sandstone Yamuna Ghat Arch & Kiosks (no snow!) ---
    const sandstoneMat = new THREE.MeshStandardMaterial({ color: 0xb66041, roughness: 0.84, flatShading: true });
    const buffStoneMat = new THREE.MeshStandardMaterial({ color: 0xe2c39a, roughness: 0.8, flatShading: true });
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf6f3ee, roughness: 0.36, metalness: 0.06, flatShading: true });
    const marbleTrimMat = new THREE.MeshStandardMaterial({ color: 0xdfd8cc, roughness: 0.48, flatShading: true });
    const redFortMat = new THREE.MeshStandardMaterial({ color: 0x9c3728, roughness: 0.86, flatShading: true });
    const poolMat = new THREE.MeshPhysicalMaterial({ color: 0x389ea6, roughness: 0.14, metalness: 0.2, clearcoat: 0.9 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf3c64f, roughness: 0.26, metalness: 0.85 });

    [-7.2, 7.2].forEach((az) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 8.8, 1.4), sandstoneMat);
      pillar.position.set(142, 4.4, az);
      pillar.castShadow = true;
      cityGroup.add(pillar);
      colliders.push({ minX: 142 - 0.78, maxX: 142 + 0.78, minZ: az - 0.78, maxZ: az + 0.78, height: 9.6 });
    });
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 16.4), sandstoneMat);
    archTop.position.set(142, 8.8, 0);
    archTop.castShadow = true;
    const archCap = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.32, 16.6), buffStoneMat);
    archCap.position.set(142, 9.72, 0);
    const archStrip = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.25, 14.0), archGlowMat);
    archStrip.position.set(142, 8.05, 0);
    cityGroup.add(archTop, archCap, archStrip);

    // Sandstone Yamuna ghat kiosks (skipping Pier, Jantar Mantar -22, Humayun's Tomb +28, Red Fort -46, Lotus Temple +62)
    for (let i = 0; i < 8; i++) {
      const uz = -90 + i * 25;
      if (Math.abs(uz) < 16 || Math.abs(uz + 22) < 9 || Math.abs(uz + 46) < 14 || Math.abs(uz - 28) < 12 || Math.abs(uz - 62) < 14) continue;
      const ux = 132 + (i % 2) * 8;
      const kGroup = new THREE.Group();
      const kBase = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.28, 2.8), sandstoneMat);
      kBase.position.y = 0.14;
      [-1.1, 1.1].forEach((px) => {
        [-1.1, 1.1].forEach((pz) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.6, 0.18), sandstoneMat);
          post.position.set(px, 1.4, pz);
          kGroup.add(post);
        });
      });
      const kRoof = new THREE.Mesh(new THREE.ConeGeometry(2.5, 1.15, 6), buffStoneMat);
      kRoof.position.y = 3.15;
      const kLantern = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.28), archGlowMat);
      kLantern.position.y = 2.45;
      kGroup.add(kBase, kRoof, kLantern);
      kGroup.position.set(ux, -0.5, uz);
      cityGroup.add(kGroup);
      colliders.push({ minX: ux - 1.4, maxX: ux + 1.4, minZ: uz - 1.4, maxZ: uz + 1.4, height: 3.6 });
    }

    // === Delhi Monument 2: Red Fort (Lal Qila) + Indian Tricolor Flag (North Yamuna Bank) ===
    {
      const fort = new THREE.Group();
      // Massive red sandstone fortified ramparts
      const base = new THREE.Mesh(new THREE.BoxGeometry(12.8, 5.8, 17.6), redFortMat);
      base.position.y = 2.9;
      base.castShadow = true;
      base.receiveShadow = true;
      fort.add(base);

      // Crenellated sandstone battlements along front & rear crest
      for (let bz = -8.0; bz <= 8.0; bz += 2.0) {
        [-5.8, 5.8].forEach((bx) => {
          const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, 1.1), redFortMat);
          merlon.position.set(bx, 6.25, bz);
          fort.add(merlon);
        });
      }

      // Twin monumental octagonal front towers with white marble chhatri domes
      [-6.8, 6.8].forEach((tz) => {
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.5, 8.6, 8), redFortMat);
        tower.position.set(-5.8, 4.3, tz);
        tower.castShadow = true;
        const band = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 0.45, 8), marbleTrimMat);
        band.position.set(-5.8, 8.5, tz);
        const chhatri = new THREE.Mesh(new THREE.SphereGeometry(1.45, 10, 8), marbleMat);
        chhatri.position.set(-5.8, 10.1, tz);
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, 1.1, 6), goldMat);
        spire.position.set(-5.8, 11.75, tz);
        fort.add(tower, band, chhatri, spire);
      });

      // Recessed arched Lahori Gate portal facing West toward the city
      const gateFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 6.6, 5.2), redFortMat);
      gateFrame.position.set(-6.5, 3.6, 0);
      const gateVoid = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 4.2, 3.0),
        new THREE.MeshStandardMaterial({ color: 0x261513, roughness: 0.9 })
      );
      gateVoid.position.set(-7.1, 2.3, 0);
      fort.add(gateFrame, gateVoid);

      // Row of 3 iconic white marble chhatri pavilions atop the central rampart
      [-3.0, 0, 3.0].forEach((pz) => {
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 1.35, 8), marbleTrimMat);
        neck.position.set(-1.5, 6.6, pz);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 8), marbleMat);
        dome.position.set(-1.5, 7.65, pz);
        fort.add(neck, dome);
      });

      // Indian Tricolor Flag waving atop the central flagpole!
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 8.2, 6), marbleTrimMat);
      pole.position.set(-5.6, 10.1, 0);
      const flagSaffron = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.65, 3.1), new THREE.MeshStandardMaterial({ color: 0xff9933, roughness: 0.6 }));
      flagSaffron.position.set(-5.6, 13.7, 1.55);
      const flagWhite = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.65, 3.1), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 }));
      flagWhite.position.set(-5.6, 13.05, 1.55);
      const flagGreen = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.65, 3.1), new THREE.MeshStandardMaterial({ color: 0x138808, roughness: 0.6 }));
      flagGreen.position.set(-5.6, 12.4, 1.55);
      const chakra = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.14, 12).rotateZ(Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0x000080 })
      );
      chakra.position.set(-5.6, 13.05, 1.55);
      fort.add(pole, flagSaffron, flagWhite, flagGreen, chakra);

      fort.position.set(132, 0, -46);
      cityGroup.add(fort);
      colliders.push({ minX: 124.8, maxX: 138.8, minZ: -55.4, maxZ: -36.6, height: 14 });
    }

    // === Delhi Monument 3: Qutub Minar (Western Ridge) ===
    {
      const qutub = new THREE.Group();
      const basePlinth = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.6, 1.5, 10), buffStoneMat);
      basePlinth.position.y = 0.75;
      basePlinth.castShadow = true;
      qutub.add(basePlinth);

      // 5 iconic tapered fluted tiers (3 red sandstone + 2 white marble & sandstone top tiers)
      const tiers: [number, number, number, number, THREE.Material][] = [
        [3.15, 2.55, 8.2, 5.6, redFortMat],
        [2.45, 2.02, 5.8, 12.6, sandstoneMat],
        [1.92, 1.55, 4.8, 17.9, redFortMat],
        [1.45, 1.18, 4.0, 22.3, marbleMat],
        [1.1, 0.86, 3.4, 26.0, marbleTrimMat],
      ];
      tiers.forEach(([rBot, rTop, h, y, mat]) => {
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 14), mat);
        seg.position.y = y;
        seg.castShadow = true;
        qutub.add(seg);
        // Carved projecting balcony ring between every storey
        const balc = new THREE.Mesh(new THREE.CylinderGeometry(rTop + 0.42, rTop + 0.16, 0.48, 14), buffStoneMat);
        balc.position.y = y + h * 0.5;
        qutub.add(balc);
      });
      const crown = new THREE.Mesh(new THREE.SphereGeometry(0.86, 10, 8), marbleMat);
      crown.position.y = 28.0;
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 1.2, 6), goldMat);
      tip.position.y = 29.1;
      qutub.add(crown, tip);

      qutub.position.set(-118, 0, -62);
      cityGroup.add(qutub);
      circleColliders.push({ x: -118, z: -62, radius: 7.4, height: 29.5 });
    }

    // === Delhi Monument 4: Lotus Temple (South Yamuna Bank) ===
    {
      const lotus = new THREE.Group();
      const terrace = new THREE.Mesh(new THREE.CylinderGeometry(10.6, 11.4, 0.9, 18), buffStoneMat);
      terrace.position.y = 0.2;
      terrace.receiveShadow = true;
      lotus.add(terrace);

      // Shimmering ring of turquoise reflecting pools
      const poolRing = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 9.6, 0.18, 18), poolMat);
      poolRing.position.y = 0.7;
      lotus.add(poolRing);

      const corePodium = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.2, 1.4, 18), marbleMat);
      corePodium.position.y = 1.3;
      corePodium.castShadow = true;
      lotus.add(corePodium);

      // 3 concentric rings of crisp white marble lotus petals opening skyward!
      const petalGeo = new THREE.ConeGeometry(1.75, 5.8, 5);
      petalGeo.scale(1.0, 1.0, 0.34);
      // Outer blooming ring (9 wide petals)
      for (let i = 0; i < 9; i++) {
        const ang = (i / 9) * Math.PI * 2;
        const p = new THREE.Mesh(petalGeo, marbleMat);
        p.position.set(Math.sin(ang) * 4.5, 3.3, Math.cos(ang) * 4.5);
        p.rotation.order = 'YXZ';
        p.rotation.y = ang;
        p.rotation.x = 0.56;
        p.castShadow = true;
        lotus.add(p);
      }
      // Middle ring (9 steeper petals offset halfway)
      for (let i = 0; i < 9; i++) {
        const ang = ((i + 0.5) / 9) * Math.PI * 2;
        const p = new THREE.Mesh(petalGeo, marbleMat);
        p.scale.set(0.92, 1.18, 0.9);
        p.position.set(Math.sin(ang) * 3.1, 4.7, Math.cos(ang) * 3.1);
        p.rotation.order = 'YXZ';
        p.rotation.y = ang;
        p.rotation.x = 0.28;
        p.castShadow = true;
        lotus.add(p);
      }
      // Inner crown ring (9 tall white petals curving inward near top)
      for (let i = 0; i < 9; i++) {
        const ang = (i / 9) * Math.PI * 2;
        const p = new THREE.Mesh(petalGeo, marbleTrimMat);
        p.scale.set(0.68, 1.28, 0.85);
        p.position.set(Math.sin(ang) * 1.45, 5.85, Math.cos(ang) * 1.45);
        p.rotation.order = 'YXZ';
        p.rotation.y = ang;
        p.rotation.x = -0.18;
        p.castShadow = true;
        lotus.add(p);
      }
      const centerCore = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 8), goldMat);
      centerCore.position.y = 8.4;
      lotus.add(centerCore);

      lotus.position.set(132, 0, 62);
      cityGroup.add(lotus);
      circleColliders.push({ x: 132, z: 62, radius: 10.6, height: 10.5 });
    }

    // === Delhi Monument 5: Humayun's Tomb (East Yamuna Lawn) ===
    {
      const tomb = new THREE.Group();
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(10.8, 2.0, 10.8), redFortMat);
      plinth.position.y = 1.0;
      plinth.castShadow = true;
      const plinthTrim = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.25, 11.1), marbleMat);
      plinthTrim.position.y = 2.08;
      const mainCube = new THREE.Mesh(new THREE.BoxGeometry(7.6, 4.4, 7.6), redFortMat);
      mainCube.position.y = 4.3;
      mainCube.castShadow = true;
      const iwanW = new THREE.Mesh(new THREE.BoxGeometry(0.9, 4.8, 3.6), marbleMat);
      iwanW.position.set(-3.75, 4.4, 0);
      const iwanVoid = new THREE.Mesh(
        new THREE.BoxGeometry(0.35, 3.4, 2.2),
        new THREE.MeshStandardMaterial({ color: 0x261a18, roughness: 0.9 })
      );
      iwanVoid.position.set(-4.15, 3.8, 0);
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.45, 1.35, 14), marbleTrimMat);
      drum.position.y = 7.2;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(2.55, 14, 10), marbleMat);
      dome.scale.set(1, 1.06, 1);
      dome.position.y = 9.05;
      dome.castShadow = true;
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 1.7, 6), goldMat);
      spire.position.y = 12.1;
      tomb.add(plinth, plinthTrim, mainCube, iwanW, iwanVoid, drum, dome, spire);

      // 4 corner white marble chhatri cupolas
      [
        [-2.8, -2.8],
        [2.8, -2.8],
        [-2.8, 2.8],
        [2.8, 2.8],
      ].forEach(([cx, cz]) => {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.75, 8, 6), marbleMat);
        cap.position.set(cx, 7.25, cz);
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.75, 8), marbleTrimMat);
        col.position.set(cx, 6.65, cz);
        tomb.add(col, cap);
      });

      tomb.position.set(134, 0, 28);
      cityGroup.add(tomb);
      colliders.push({ minX: 128.4, maxX: 139.6, minZ: 22.4, maxZ: 33.6, height: 13.0 });
    }

    // === Delhi Monument 6: Jantar Mantar — Samrat Yantra Sundial (East Bank) ===
    {
      const jm = new THREE.Group();
      const ochreMat = new THREE.MeshStandardMaterial({ color: 0xc86442, roughness: 0.82, flatShading: true });
      const shape = new THREE.Shape();
      shape.moveTo(-4.0, 0);
      shape.lineTo(4.0, 0);
      shape.lineTo(-4.0, 6.2);
      shape.closePath();
      const gnomonGeo = new THREE.ExtrudeGeometry(shape, { depth: 1.0, bevelEnabled: false });
      gnomonGeo.translate(0, 0, -0.5);
      const gnomon = new THREE.Mesh(gnomonGeo, ochreMat);
      gnomon.castShadow = true;
      const marbleEdge = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.25, 1.08), marbleMat);
      marbleEdge.position.set(0.0, 3.12, 0);
      marbleEdge.rotation.z = -0.66;
      const base = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.65, 6.6), buffStoneMat);
      base.position.y = 0.2;
      const quadL = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.45, 12, 1, false, 0, Math.PI), marbleMat);
      quadL.rotation.z = Math.PI / 2;
      quadL.position.set(-0.2, 2.2, -2.1);
      const quadR = quadL.clone();
      quadR.position.z = 2.1;
      jm.add(base, gnomon, marbleEdge, quadL, quadR);

      jm.position.set(134, 0, -22);
      cityGroup.add(jm);
      colliders.push({ minX: 129.2, maxX: 138.8, minZ: -25.4, maxZ: -18.6, height: 6.8 });
    }

    // Moored traditional wooden Yamuna ghat boats
    const boatSpecs: [number, number, number][] = [
      [162, -34, 0.2],
      [168, 28, -0.35],
      [160, 56, 0.55],
    ];
    const bHullMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.88, flatShading: true });
    boatSpecs.forEach(([sx, sz, sYaw]) => {
      const sk = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.38, 5.8), bHullMat);
      hull.position.y = 0.06;
      hull.castShadow = true;
      const prow = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.9, 4), bHullMat);
      prow.rotation.x = Math.PI / 2 - 0.22;
      prow.position.set(0, 0.26, 3.6);
      const stern = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.7, 4), bHullMat);
      stern.rotation.x = -Math.PI / 2 + 0.2;
      stern.position.set(0, 0.22, -3.5);
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 0.5), new THREE.MeshStandardMaterial({ color: 0xb07c4e }));
      bench.position.set(0, 0.32, 0);
      sk.add(hull, prow, stern, bench);
      sk.position.set(sx, -1.55, sz);
      sk.rotation.y = sYaw;
      cityGroup.add(sk);
    });
  } else {
    // --- Dal Lake Cedar Pavilion & Snow-Dusted Lakeside Shelters ---
    const archMat = new THREE.MeshStandardMaterial({ color: 0x6b4e37, roughness: 0.86, flatShading: true });
    [-7.2, 7.2].forEach((az) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 8.8, 1.4), archMat);
      pillar.position.set(142, 4.4, az);
      pillar.castShadow = true;
      cityGroup.add(pillar);
      colliders.push({
        minX: 142 - 0.78,
        maxX: 142 + 0.78,
        minZ: az - 0.78,
        maxZ: az + 0.78,
        height: 9.6,
      });
    });
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 16.4), archMat);
    archTop.position.set(142, 8.8, 0);
    archTop.castShadow = true;
    cityGroup.add(archTop);
    const archSnow = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 0.38, 16.6),
      new THREE.MeshStandardMaterial({ color: 0xeef4f9, roughness: 0.9, flatShading: true })
    );
    archSnow.position.set(142, 9.72, 0);
    cityGroup.add(archSnow);
    const archStrip = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.25, 14.0), archGlowMat);
    archStrip.position.set(142, 8.05, 0);
    cityGroup.add(archStrip);

    // Kashmiri Deodar Timber Watch Shelter
    const towerGroup = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x6f5038, roughness: 0.86, flatShading: true });
    const cedarSnowMat = new THREE.MeshStandardMaterial({ color: 0xecf3f8, roughness: 0.9, flatShading: true });
    [
      [-1.4, -1.4],
      [1.4, -1.4],
      [-1.4, 1.4],
      [1.4, 1.4],
    ].forEach(([tx, tz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.8, 0.28), woodMat);
      leg.position.set(tx, 1.9, tz);
      towerGroup.add(leg);
    });
    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.3, 3.6), woodMat);
    deck.position.y = 3.8;
    const booth = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.4, 2.8), woodMat);
    booth.position.y = 5.1;
    booth.castShadow = true;
    const lRoof = new THREE.Mesh(new THREE.ConeGeometry(3.1, 1.65, 4), cedarSnowMat);
    lRoof.position.y = 7.1;
    lRoof.rotation.y = Math.PI / 4;
    towerGroup.add(deck, booth, lRoof);
    towerGroup.position.set(136, -0.5, -24);
    cityGroup.add(towerGroup);
    colliders.push({
      minX: 136 - 1.8,
      maxX: 136 + 1.8,
      minZ: -24 - 1.8,
      maxZ: -24 + 1.8,
      height: 7.8,
    });

    // Snow-capped Kashmiri wooden shikara-ghat kiosks / lanterns along the Dal Lake bank
    for (let i = 0; i < 8; i++) {
      const uz = -90 + i * 25;
      if (Math.abs(uz) < 16 || Math.abs(uz + 24) < 8 || Math.abs(uz + 46) < 12 || Math.abs(uz - 62) < 12) continue;
      const ux = 132 + (i % 2) * 8;
      const kGroup = new THREE.Group();
      const kBase = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.25, 2.8), woodMat);
      kBase.position.y = 0.12;
      [-1.1, 1.1].forEach((px) => {
        [-1.1, 1.1].forEach((pz) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.6, 0.18), woodMat);
          post.position.set(px, 1.4, pz);
          kGroup.add(post);
        });
      });
      const kRoof = new THREE.Mesh(new THREE.ConeGeometry(2.7, 1.15, 4), woodMat);
      kRoof.position.y = 3.1;
      kRoof.rotation.y = Math.PI / 4;
      const kSnow = new THREE.Mesh(new THREE.ConeGeometry(2.45, 0.55, 4), cedarSnowMat);
      kSnow.position.y = 3.48;
      kSnow.rotation.y = Math.PI / 4;
      const kLantern = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.28), archGlowMat);
      kLantern.position.y = 2.45;
      kGroup.add(kBase, kRoof, kSnow, kLantern);
      kGroup.position.set(ux, -0.5, uz);
      cityGroup.add(kGroup);
      colliders.push({
        minX: ux - 1.4,
        maxX: ux + 1.4,
        minZ: uz - 1.4,
        maxZ: uz + 1.4,
        height: 3.6,
      });
    }

    // === J&K Monument 2: Hazratbal-inspired White Marble Shrine (North Dal Lake Shore) ===
    {
      const shrine = new THREE.Group();
      const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fa, roughness: 0.38, metalness: 0.08, flatShading: true });
      const marbleShadeMat = new THREE.MeshStandardMaterial({ color: 0xd9e3ed, roughness: 0.48, flatShading: true });
      const archGlassMat = new THREE.MeshStandardMaterial({ color: 0x4b89b2, roughness: 0.24, metalness: 0.45, flatShading: true });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xf3c64f, roughness: 0.26, metalness: 0.85 });

      const base = new THREE.Mesh(new THREE.BoxGeometry(13.2, 1.0, 12.6), marbleShadeMat);
      base.position.y = 0.0;
      base.castShadow = true;
      const hall = new THREE.Mesh(new THREE.BoxGeometry(10.6, 5.8, 9.6), marbleMat);
      hall.position.y = 3.4;
      hall.castShadow = true;
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(11.3, 0.55, 10.3), marbleShadeMat);
      cornice.position.y = 6.5;
      shrine.add(base, hall, cornice);

      const iwanFrame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 6.2, 4.4), marbleMat);
      iwanFrame.position.set(-5.4, 3.6, 0);
      const iwanGlass = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.2, 2.8), archGlassMat);
      iwanGlass.position.set(-5.9, 2.9, 0);
      shrine.add(iwanFrame, iwanGlass);

      [-2.8, 0, 2.8].forEach((wz) => {
        [-1, 1].forEach((side) => {
          const win = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.3, 0.18), archGlassMat);
          win.position.set(wz, 3.3, side * 4.82);
          shrine.add(win);
        });
      });

      const drum = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 3.3, 1.5, 14), marbleShadeMat);
      drum.position.y = 7.45;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(3.35, 14, 10), marbleMat);
      dome.scale.set(1, 1.08, 1);
      dome.position.y = 9.85;
      dome.castShadow = true;
      const domeTip = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.35, 10), marbleMat);
      domeTip.position.y = 13.4;
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 2.1, 8), goldMat);
      spire.position.y = 14.8;
      shrine.add(drum, dome, domeTip, spire);

      const minaret = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.95, 13.8, 10), marbleMat);
      minaret.position.set(-5.2, 7.4, -4.6);
      minaret.castShadow = true;
      const balcony = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.85, 0.55, 10), marbleShadeMat);
      balcony.position.set(-5.2, 12.6, -4.6);
      const minDome = new THREE.Mesh(new THREE.SphereGeometry(0.68, 10, 8), marbleMat);
      minDome.position.set(-5.2, 14.6, -4.6);
      const minSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.1, 1.3, 6), goldMat);
      minSpire.position.set(-5.2, 15.65, -4.6);
      shrine.add(minaret, balcony, minDome, minSpire);

      shrine.position.set(132, 0, -46);
      cityGroup.add(shrine);
      colliders.push({ minX: 125.4, maxX: 138.6, minZ: -52.4, maxZ: -39.6, height: 16 });
    }

    // === J&K Monument 3: Shankaracharya Stone Hilltop Temple (Western Ridge) ===
    {
      const temple = new THREE.Group();
      const basaltMat = new THREE.MeshStandardMaterial({ color: 0x565d68, roughness: 0.92, flatShading: true });
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0x7c828a, roughness: 0.88, flatShading: true });
      const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9, flatShading: true });
      const warmSanctumMat = new THREE.MeshStandardMaterial({
        color: 0xffc970,
        emissive: 0xff9f1c,
        emissiveIntensity: 1.6,
      });

      const t1 = new THREE.Mesh(new THREE.CylinderGeometry(9.2, 11.4, 2.2, 8), basaltMat);
      t1.position.y = 1.1;
      t1.castShadow = true;
      const t1Snow = new THREE.Mesh(new THREE.CylinderGeometry(9.35, 9.35, 0.2, 8), snowMat);
      t1Snow.position.y = 2.22;
      const t2 = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.6, 2.2, 8), stoneMat);
      t2.position.y = 3.3;
      t2.castShadow = true;
      const t2Snow = new THREE.Mesh(new THREE.CylinderGeometry(6.95, 6.95, 0.2, 8), snowMat);
      t2Snow.position.y = 4.42;
      temple.add(t1, t1Snow, t2, t2Snow);

      for (let s = 0; s < 6; s++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.65, 3.6), stoneMat);
        step.position.set(10.2 - s * 1.05, 0.32 + s * 0.72, 0);
        temple.add(step);
      }

      const cella = new THREE.Mesh(new THREE.CylinderGeometry(4.0, 4.35, 4.8, 8), stoneMat);
      cella.position.y = 6.8;
      cella.castShadow = true;
      const portal = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.1, 2.2), stoneMat);
      portal.position.set(4.1, 6.0, 0);
      const doorGlow = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.2, 1.35), warmSanctumMat);
      doorGlow.position.set(4.78, 5.65, 0);
      const roof1 = new THREE.Mesh(new THREE.ConeGeometry(5.1, 3.2, 8), basaltMat);
      roof1.position.y = 10.6;
      roof1.castShadow = true;
      const roof2 = new THREE.Mesh(new THREE.ConeGeometry(3.4, 3.8, 8), stoneMat);
      roof2.position.y = 13.0;
      roof2.castShadow = true;
      const roofSnow = new THREE.Mesh(new THREE.ConeGeometry(2.5, 1.9, 8), snowMat);
      roofSnow.position.y = 14.35;
      temple.add(cella, portal, doorGlow, roof1, roof2, roofSnow);

      temple.position.set(-118, 0, -62);
      cityGroup.add(temple);
      circleColliders.push({ x: -118, z: -62, radius: 10.6, height: 15.5 });
    }

    // === J&K Monument 4: Mughal Garden Terraced Pavilion / Baradari (South Dal Lake Shore) ===
    {
      const baradari = new THREE.Group();
      const sandstoneMat = new THREE.MeshStandardMaterial({ color: 0xa6634b, roughness: 0.84, flatShading: true });
      const cedarMat = new THREE.MeshStandardMaterial({ color: 0x4e3524, roughness: 0.88, flatShading: true });
      const snowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9, flatShading: true });
      const iceMat = new THREE.MeshPhysicalMaterial({ color: 0x7db3cc, roughness: 0.14, metalness: 0.2, clearcoat: 1 });

      const terrace = new THREE.Mesh(new THREE.BoxGeometry(10.8, 1.1, 12.6), sandstoneMat);
      terrace.position.y = 0.05;
      terrace.castShadow = true;
      const channel = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.22, 2.2), iceMat);
      channel.position.set(1.8, 0.62, 0);
      baradari.add(terrace, channel);

      [-3.6, 3.6].forEach((px) => {
        [-4.2, -1.4, 1.4, 4.2].forEach((pz) => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 4.2, 6), cedarMat);
          col.position.set(px, 2.7, pz);
          col.castShadow = true;
          baradari.add(col);
        });
      });

      const r1 = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.45, 11.0), cedarMat);
      r1.position.y = 4.95;
      const r1Top = new THREE.Mesh(new THREE.ConeGeometry(6.9, 2.1, 4), cedarMat);
      r1Top.scale.set(0.95, 1, 1.15);
      r1Top.position.y = 6.15;
      r1Top.rotation.y = Math.PI / 4;
      r1Top.castShadow = true;
      const r1Snow = new THREE.Mesh(new THREE.ConeGeometry(6.2, 1.1, 4), snowMat);
      r1Snow.scale.set(0.95, 1, 1.15);
      r1Snow.position.y = 6.8;
      r1Snow.rotation.y = Math.PI / 4;

      const r2 = new THREE.Mesh(new THREE.ConeGeometry(3.4, 2.1, 4), cedarMat);
      r2.position.y = 8.2;
      r2.rotation.y = Math.PI / 4;
      const r2Snow = new THREE.Mesh(new THREE.ConeGeometry(2.9, 0.95, 4), snowMat);
      r2Snow.position.y = 8.85;
      r2Snow.rotation.y = Math.PI / 4;
      baradari.add(r1, r1Top, r1Snow, r2, r2Snow);

      [
        [-4.2, -3.2],
        [-4.2, 3.2],
        [4.2, -3.2],
        [4.2, 3.2],
      ].forEach(([lx, lz]) => {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.5, 0.36), archGlowMat);
        lamp.position.set(lx, 4.4, lz);
        baradari.add(lamp);
      });

      baradari.position.set(132, 0, 62);
      cityGroup.add(baradari);
      colliders.push({ minX: 126.5, maxX: 137.5, minZ: 55.6, maxZ: 68.4, height: 9.8 });
    }

    // === J&K Monument 5: Moored Traditional Kashmiri Shikara Boats on Dal Lake ===
    const shikaraSpecs: [number, number, number, number][] = [
      [162, -34, 0.25, 0xb91c1c],
      [168, 28, -0.4, 0xd97706],
      [160, 56, 0.65, 0x0d9488],
    ];
    const shHullMat = new THREE.MeshStandardMaterial({ color: 0x4b3120, roughness: 0.85, flatShading: true });
    shikaraSpecs.forEach(([sx, sz, sYaw, canopyHex]) => {
      const sk = new THREE.Group();
      const hull = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 6.4), shHullMat);
      hull.position.y = 0.06;
      hull.castShadow = true;
      const prow = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.1, 4), shHullMat);
      prow.rotation.x = Math.PI / 2 - 0.25;
      prow.position.set(0, 0.28, 3.9);
      const stern = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.8, 4), shHullMat);
      stern.rotation.x = -Math.PI / 2 + 0.2;
      stern.position.set(0, 0.22, -3.75);
      sk.add(hull, prow, stern);

      [-0.62, 0.62].forEach((px) => {
        [-1.1, 1.1].forEach((pz) => {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.25, 6), shHullMat);
          pole.position.set(px, 0.82, pz);
          sk.add(pole);
        });
      });
      const canopyMat = new THREE.MeshStandardMaterial({ color: canopyHex, roughness: 0.72, flatShading: true });
      const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 2.85, 6, 1, false, 0, Math.PI), canopyMat);
      canopy.rotation.z = Math.PI / 2;
      canopy.rotation.y = Math.PI / 2;
      canopy.position.set(0, 1.22, 0);
      canopy.castShadow = true;
      const cushionMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.88, flatShading: true });
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 1.9), cushionMat);
      cushion.position.set(0, 0.36, 0);
      sk.add(canopy, cushion);

      sk.position.set(sx, -1.55, sz);
      sk.rotation.y = sYaw;
      cityGroup.add(sk);
    });
  }

  // Destructible Street Cones & Wooden Crates along avenues
  const propSpots: [number, number, boolean][] = [
    [22, 14, true], [22, 20, true], [38, -14, true], [38, -20, true],
    [82, 16, true], [82, 22, true], [-22, -16, true], [-22, -22, true],
    [21, -44, false], [39, 44, false], [-21, 40, false], [-39, -46, false],
    [98, 40, false], [82, -48, false], [108, -12, false], [108, 18, false],
  ];
  propSpots.forEach(([px, pz, isCone]) => {
    const pm = createStreetCrateModel(isCone);
    pm.position.set(px, 0, pz);
    cityGroup.add(pm);
    streetProps.push({ mesh: pm, x: px, z: pz, isCone, alive: true, respawnTimer: 0 });
  });

  // Iconic Rotating Vice Town Ferris Wheel on the Pier Head
  const pierHead = new THREE.Mesh(
    new THREE.BoxGeometry(22, 0.9, 26),
    new THREE.MeshStandardMaterial({ color: 0xb08968, roughness: 0.88 })
  );
  pierHead.position.set(192, -0.05, 0);
  pierHead.receiveShadow = true;
  cityGroup.add(pierHead);

  const ferrisWheel = createFerrisWheelModel();
  ferrisWheel.group.position.set(194, 0.3, 0);
  ferrisWheel.group.rotation.y = Math.PI / 2;
  cityGroup.add(ferrisWheel.group);
  circleColliders.push({ x: 194, z: 0, radius: 2.3, height: 12 });

  // 2 Animated Coastal Yachts cruising off Vice Beach
  const oceanBoats: OceanBoat[] = [];
  const boatConfigs: [number, number, 1 | -1, number, number][] = [
    [226, -65, 1, 7.5, 0x06b6d4],
    [252, 72, -1, 6.2, 0xff6b4a],
  ];
  boatConfigs.forEach(([bx, bz, dir, speed, accent], i) => {
    const bm = createBoatModel(accent);
    bm.position.set(bx, -1.45, bz);
    bm.rotation.y = dir === 1 ? 0 : Math.PI;
    cityGroup.add(bm);
    oceanBoats.push({ mesh: bm, x: bx, z: bz, dir, speed, bobOffset: i * 1.9 });
  });

  // 2 Street Shop Kiosks (physically visitable or open anytime with B)
  const shopKiosks: ShopNode[] = [];
  const shopCoords: [number, number, number][] = [
    [16, -18, 0],
    [46, 20, Math.PI],
  ];
  shopCoords.forEach(([sx, sz, yaw]) => {
    const sm = createShopKioskModel();
    sm.position.set(sx, 0, sz);
    sm.rotation.y = yaw;
    cityGroup.add(sm);
    shopKiosks.push({ mesh: sm, x: sx, z: sz });
    colliders.push({
      minX: sx - 2.35,
      maxX: sx + 2.35,
      minZ: sz - 1.65,
      maxZ: sz + 1.65,
      height: 3.2,
    });
  });

  // 3 Interactive Street ATMs (bonus cash pickups with cooldown!)
  const atms: AtmNode[] = [];
  const atmCoords: [number, number, number][] = [
    [18, 16, -Math.PI / 2],
    [104, -18, -Math.PI / 2],
    [-19, 18, Math.PI / 2],
  ];
  atmCoords.forEach(([ax, az, yaw]) => {
    const am = createAtmKioskModel();
    am.position.set(ax, 0, az);
    am.rotation.y = yaw;
    cityGroup.add(am);
    atms.push({ mesh: am, x: ax, z: az, cooldown: 0 });
    circleColliders.push({ x: ax, z: az, radius: 0.85, height: 2.5 });
  });

  // --- Military Base Compound & Helipad (Tank & Flyable Chopper!) ---
  const baseCenter = { x: -94, z: 64 };
  const padFloor = new THREE.Mesh(
    new THREE.BoxGeometry(34, 0.22, 32),
    new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.82 })
  );
  padFloor.position.set(baseCenter.x, 0.08, baseCenter.z);
  padFloor.receiveShadow = true;
  cityGroup.add(padFloor);
  const helipadRing = new THREE.Mesh(
    new THREE.TorusGeometry(8.5, 0.35, 8, 32).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
  );
  helipadRing.position.set(baseCenter.x - 4, 0.22, baseCenter.z + 5);
  cityGroup.add(helipadRing);

  // --- Vice General Hospital (healing pad + respawn landmark!) ---
  const hospitalCenter = { x: -30, z: 106 };
  const hospitalMesh = createHospitalModel();
  hospitalMesh.position.set(hospitalCenter.x, 0, hospitalCenter.z + 6);
  hospitalMesh.rotation.y = Math.PI;
  cityGroup.add(hospitalMesh);
  colliders.push({
    minX: hospitalCenter.x - 5.4,
    maxX: hospitalCenter.x + 5.4,
    minZ: hospitalCenter.z + 6 - 3.9,
    maxZ: hospitalCenter.z + 6 + 3.9,
    height: 6.8,
  });

  // --- Vice PD Headquarters ---
  const pdCenter = { x: 26, z: -102 };
  const pdMesh = createPoliceStationModel();
  pdMesh.position.set(pdCenter.x, 0, pdCenter.z - 6);
  cityGroup.add(pdMesh);
  colliders.push({
    minX: pdCenter.x - 4.95,
    maxX: pdCenter.x + 4.95,
    minZ: pdCenter.z - 6 - 3.55,
    maxZ: pdCenter.z - 6 + 3.55,
    height: 5.8,
  });

  // --- Police Jail Cell (respawn location after dying) ---
  const jailCenter = { x: pdCenter.x + 10.2, z: pdCenter.z - 5.5 };
  const jailGroup = new THREE.Group();
  jailGroup.position.set(jailCenter.x, 0, jailCenter.z);
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x646b75, roughness: 0.9, metalness: 0.08, flatShading: true });
  const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x363b42, roughness: 0.85, metalness: 0.15, flatShading: true });
  const barMat = new THREE.MeshStandardMaterial({ color: 0x26292e, roughness: 0.45, metalness: 0.72, flatShading: true });

  const cellFloor = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.2, 6.2), darkTrimMat);
  cellFloor.position.set(0, 0.1, 0);
  cellFloor.receiveShadow = true;
  const cellRoof = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.42, 6.4), concreteMat);
  cellRoof.position.set(0, 3.6, 0);
  cellRoof.castShadow = true;
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.6, 3.5, 0.36), concreteMat);
  backWall.position.set(0, 1.85, -2.92);
  backWall.castShadow = true;
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.5, 6.2), concreteMat);
  leftWall.position.set(-3.12, 1.85, 0);
  leftWall.castShadow = true;
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 3.5, 6.2), concreteMat);
  rightWall.position.set(3.12, 1.85, 0);
  rightWall.castShadow = true;
  jailGroup.add(cellFloor, cellRoof, backWall, leftWall, rightWall);

  // Iron front bars with wide central walk-out doorway (-1.05..1.05 open!)
  const barGeo = new THREE.CylinderGeometry(0.055, 0.055, 3.4, 6);
  for (const bx of [-2.65, -2.15, -1.65, -1.15, 1.15, 1.65, 2.15, 2.65]) {
    const bar = new THREE.Mesh(barGeo, barMat);
    bar.position.set(bx, 1.8, 2.9);
    jailGroup.add(bar);
  }
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.12, 0.12), barMat);
  topRail.position.set(0, 3.32, 2.9);
  const midRailL = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.09, 0.1), barMat);
  midRailL.position.set(-2.05, 1.75, 2.9);
  const midRailR = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.09, 0.1), barMat);
  midRailR.position.set(2.05, 1.75, 2.9);
  jailGroup.add(topRail, midRailL, midRailR);

  // Cell cot bench & overhead amber lamp
  const cot = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 0.48, 0.95),
    new THREE.MeshStandardMaterial({ color: 0x7a5b3e, roughness: 0.85, flatShading: true })
  );
  cot.position.set(-1.6, 0.42, -1.9);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
  );
  bulb.position.set(0, 3.22, 0);
  jailGroup.add(cot, bulb);

  // Crisp "JAIL" rooftop signboard
  const jailCanvas = document.createElement('canvas');
  jailCanvas.width = 256;
  jailCanvas.height = 96;
  const jctx = jailCanvas.getContext('2d');
  if (jctx) {
    jctx.fillStyle = '#181c24';
    jctx.fillRect(0, 0, 256, 96);
    jctx.strokeStyle = '#f59e0b';
    jctx.lineWidth = 8;
    jctx.strokeRect(4, 4, 248, 88);
    jctx.fillStyle = '#f8fafc';
    jctx.font = 'bold 58px sans-serif';
    jctx.textAlign = 'center';
    jctx.textBaseline = 'middle';
    jctx.fillText('JAIL', 128, 50);
  }
  const jailTex = new THREE.CanvasTexture(jailCanvas);
  const jailSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.15),
    new THREE.MeshBasicMaterial({ map: jailTex })
  );
  jailSign.position.set(0, 4.4, 2.95);
  jailGroup.add(jailSign);

  cityGroup.add(jailGroup);
  // Colliders on back, left, and right walls ONLY (front doorway stays open to walk out!)
  colliders.push(
    { minX: jailCenter.x - 3.3, maxX: jailCenter.x + 3.3, minZ: jailCenter.z - 3.15, maxZ: jailCenter.z - 2.65, height: 3.9 },
    { minX: jailCenter.x - 3.35, maxX: jailCenter.x - 2.85, minZ: jailCenter.z - 3.1, maxZ: jailCenter.z + 3.1, height: 3.9 },
    { minX: jailCenter.x + 2.85, maxX: jailCenter.x + 3.35, minZ: jailCenter.z - 3.1, maxZ: jailCenter.z + 3.1, height: 3.9 }
  );

  // --- Survival Arena Battle Ring ---
  const arenaCenter = { x: -116, z: -10 };
  const arenaMesh = createArenaMarkerModel();
  arenaMesh.position.set(arenaCenter.x, 0, arenaCenter.z);
  cityGroup.add(arenaMesh);

  // --- Ocean Drive Street Race Start Gate + Active Checkpoint Gate ---
  const raceStart = { x: 90, z: 6 };
  const raceArch = createRaceStartModel();
  raceArch.position.set(raceStart.x, 0, raceStart.z);
  cityGroup.add(raceArch);

  const raceGate = new THREE.Mesh(
    new THREE.TorusGeometry(5.6, 0.42, 10, 28),
    new THREE.MeshBasicMaterial({ color: 0x38f3ff, transparent: true, opacity: 0.9 })
  );
  raceGate.visible = false;
  cityGroup.add(raceGate);

  // --- 8 Hidden Golden Loot Crates across Vice Bay ---
  const lootCrates: LootCrateNode[] = [];
  const lootCoords: [number, number, number][] = [
    [138, -0.5, -52], // Beach
    [136, -0.5, 68], // South Beach
    [192, 0.3, 8], // Pier Ferris Wheel deck
    [-116, 0.05, 30], // West Park
    [-68, 43.0, -60], // NW Skyscraper roof
    [60, 2.0, -2], // Behind Garage
    [-6, 0.05, 42], // South Strip alley
    [-30, 0.05, -104], // North Midtown edge
  ];
  lootCoords.forEach(([lx, ly, lz]) => {
    const lm = createLootCrateModel();
    lm.position.set(lx, ly, lz);
    cityGroup.add(lm);
    lootCrates.push({ mesh: lm, x: lx, y: ly, z: lz, collected: false });
  });

  return {
    cityGroup,
    stateId,
    seasonMaterials: {
      waterMat,
      landMat,
      valleyMat: valleySnowMat,
      beachMat,
      plazaGrassMat,
      westGreenMat,
      roadNSMat,
      roadEWMat,
      interMat,
      broadleafMat: blFoliageMat,
    },
    colliders,
    circleColliders,
    ramps,
    crystals,
    rings,
    streetProps,
    ferrisWheel,
    oceanBoats,
    atms,
    shopKiosks,
    lootCrates,
    baseCenter,
    hospitalCenter,
    jailCenter,
    pdCenter,
    arenaCenter,
    raceStart,
    raceGate,
    waterMesh,
    garageCenter,
    garageBeacon,
    missionBeacon,
    missionRing,
    roadCoords,
    cityBound,
    disposables,
  };
}
