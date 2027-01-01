import * as THREE from 'three';
import {
  HERO_OUTFITS,
  HeroOutfitConfig,
  RIM_OPTIONS,
  VehicleConfig,
  VehicleId,
  VEHICLE_SPECS,
  VehicleSpec,
  WeaponId,
} from './types';

export interface HeroModelHandle {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  wingLeft: THREE.Mesh;
  wingRight: THREE.Mesh;
  thrusterLeft: THREE.Mesh;
  thrusterRight: THREE.Mesh;
  muzzleFlash: THREE.Mesh;
  shadowPlane: THREE.Mesh;
  capeGroup: THREE.Group;
  suitMat: THREE.MeshStandardMaterial;
  armorMat: THREE.MeshPhysicalMaterial;
  accentMat: THREE.MeshStandardMaterial;
  glowMat: THREE.MeshStandardMaterial;
  thrusterMat: THREE.MeshBasicMaterial;
}

export function createHeroModel(
  shadowTex: THREE.CanvasTexture,
  outfit: HeroOutfitConfig = HERO_OUTFITS[0]
): HeroModelHandle {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  // Faithful low-poly flat-shaded materials matching the user's reference character
  const suitMat = new THREE.MeshStandardMaterial({
    color: outfit.primaryColor, // Dark olive-charcoal short-sleeve shirt
    roughness: 0.9,
    metalness: 0.04,
    flatShading: true,
  });
  const armorMat = new THREE.MeshPhysicalMaterial({
    color: outfit.secondaryColor, // Warm khaki-olive cargo pants
    roughness: 0.92,
    metalness: 0.03,
    clearcoat: 0,
    flatShading: true,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: outfit.accentColor, // Brass buckles & strap frames
    roughness: 0.36,
    metalness: 0.68,
    flatShading: true,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: outfit.visorColor,
    emissive: outfit.visorColor,
    emissiveIntensity: 1.8,
    roughness: 0.25,
    flatShading: true,
  });

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xc9a882, // Warm tan skin
    roughness: 0.88,
    metalness: 0.02,
    flatShading: true,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x3b2416, // Deep espresso brown shaggy hair
    roughness: 0.92,
    metalness: 0.04,
    flatShading: true,
  });
  const hairDarkMat = new THREE.MeshStandardMaterial({
    color: 0x26170d,
    roughness: 0.95,
    metalness: 0.02,
    flatShading: true,
  });
  const packOliveMat = new THREE.MeshStandardMaterial({
    color: 0x3e412d, // Olive-drab canvas pack body & pouches
    roughness: 0.92,
    metalness: 0.04,
    flatShading: true,
  });
  const packStrapMat = new THREE.MeshStandardMaterial({
    color: 0x4b4e36, // Slightly lighter olive webbing straps
    roughness: 0.88,
    metalness: 0.05,
    flatShading: true,
  });
  const packFlapDarkMat = new THREE.MeshStandardMaterial({
    color: 0x313424, // Recessed canvas shade under flaps
    roughness: 0.95,
    metalness: 0.02,
    flatShading: true,
  });
  const bedrollMat = new THREE.MeshStandardMaterial({
    color: 0x6c5534, // Wide rolled brown sleeping mat
    roughness: 0.92,
    metalness: 0.02,
    flatShading: true,
  });
  const bedrollEndMat = new THREE.MeshStandardMaterial({
    color: 0x42331f, // Darker inner roll spiral
    roughness: 0.95,
    metalness: 0.02,
    flatShading: true,
  });
  const pocketDarkMat = new THREE.MeshStandardMaterial({
    color: 0x463d28, // Darker side cargo pocket flap
    roughness: 0.93,
    metalness: 0.02,
    flatShading: true,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x2b2d31, // Dark charcoal low-poly boots/sneakers
    roughness: 0.86,
    metalness: 0.06,
    flatShading: true,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: 0x16181b,
    roughness: 0.95,
    metalness: 0.02,
    flatShading: true,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x1e1612,
    roughness: 0.6,
  });

  // ── Helper for realistic rectangular brass frame buckles ──
  const makeBrassBuckle = (w = 0.056, h = 0.068): THREE.Group => {
    const bg = new THREE.Group();
    const frameThick = 0.011;
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(w, frameThick, 0.018), accentMat);
    topBar.position.y = h * 0.42;
    const botBar = new THREE.Mesh(new THREE.BoxGeometry(w, frameThick, 0.018), accentMat);
    botBar.position.y = -h * 0.42;
    const lBar = new THREE.Mesh(new THREE.BoxGeometry(frameThick, h, 0.018), accentMat);
    lBar.position.x = -w * 0.42;
    const rBar = new THREE.Mesh(new THREE.BoxGeometry(frameThick, h, 0.018), accentMat);
    rBar.position.x = w * 0.42;
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(frameThick * 0.85, h * 0.62, 0.022), accentMat);
    tongue.position.y = h * 0.05;
    bg.add(topBar, botBar, lBar, rBar, tongue);
    return bg;
  };

  // ── Hips / Cargo Waist (matching smooth transition below shirt hem) ──
  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.205, 0.24, 8), armorMat);
  pelvis.scale.set(1.16, 1, 0.78);
  pelvis.position.set(0, 0.94, 0);
  pelvis.castShadow = true;
  bodyGroup.add(pelvis);

  // Subtle belt line tucked under shirt hem
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.055, 8), pocketDarkMat);
  belt.scale.set(1.14, 1, 0.77);
  belt.position.set(0, 1.03, 0);
  bodyGroup.add(belt);

  // ── Torso: Faceted Dark Olive Short-Sleeve Shirt ──
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.195, 0.56, 8), suitMat);
  torso.scale.set(1.16, 1, 0.74);
  torso.position.set(0, 1.32, 0);
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Flared bottom shirt hem resting loosely over cargo pants
  const shirtHem = new THREE.Mesh(new THREE.CylinderGeometry(0.198, 0.218, 0.14, 8), suitMat);
  shirtHem.scale.set(1.16, 1, 0.77);
  shirtHem.position.set(0, 1.06, 0);
  shirtHem.castShadow = true;
  bodyGroup.add(shirtHem);

  // Upper chest / shoulder yoke
  const shoulders = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 0.28), suitMat);
  shoulders.position.set(0, 1.54, 0);
  shoulders.castShadow = true;
  bodyGroup.add(shoulders);

  // Crew neck collar rim
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.135, 0.07, 8), packFlapDarkMat);
  collar.position.set(0, 1.62, 0.005);
  bodyGroup.add(collar);

  // Subtle front shirt chest pocket & seam
  const chestPocket = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.1, 0.025), packFlapDarkMat);
  chestPocket.position.set(0.11, 1.43, 0.165);
  bodyGroup.add(chestPocket);

  // ── Neck & Low-Poly Head (+Z forward, -Z back) ──
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.08, 0.15, 7), skinMat);
  neck.position.set(0, 1.68, 0.005);
  neck.castShadow = true;
  bodyGroup.add(neck);

  // Sculpted angular jaw + cranium
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.165, 1), skinMat);
  head.scale.set(0.86, 1.08, 0.96);
  head.position.set(0, 1.86, 0.015);
  head.castShadow = true;
  bodyGroup.add(head);

  // Chin / Jaw taper
  const chin = new THREE.Mesh(new THREE.ConeGeometry(0.105, 0.12, 6), skinMat);
  chin.rotation.x = Math.PI;
  chin.scale.set(0.92, 1, 0.78);
  chin.position.set(0, 1.72, 0.045);
  bodyGroup.add(chin);

  // Low-poly ears
  [-0.14, 0.14].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.072, 0.055), skinMat);
    ear.position.set(ex, 1.85, -0.005);
    bodyGroup.add(ear);
  });

  // Simple stylized front face (nose, brows, dark eyes)
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.065, 4), skinMat);
  nose.rotation.x = Math.PI * 0.45;
  nose.position.set(0, 1.835, 0.168);
  bodyGroup.add(nose);
  [-0.05, 0.05].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.022, 0.018), eyeMat);
    eye.position.set(ex, 1.865, 0.155);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.016, 0.022), hairDarkMat);
    brow.position.set(ex, 1.898, 0.155);
    bodyGroup.add(eye, brow);
  });

  // ── Signature Shaggy Low-Poly Espresso Hair (jagged nape locks matching screenshot!) ──
  const hairGroup = new THREE.Group();
  const hairCrown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 1), hairMat);
  hairCrown.scale.set(0.92, 0.9, 1.02);
  hairCrown.position.set(0, 1.925, -0.01);
  hairCrown.castShadow = true;
  hairGroup.add(hairCrown);

  // Back hair bulk covering upper rear head cleanly
  const hairBackDome = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.162, 0.2, 9), hairMat);
  hairBackDome.scale.set(0.92, 1, 0.72);
  hairBackDome.position.set(0, 1.865, -0.058);
  hairBackDome.castShadow = true;
  hairGroup.add(hairBackDome);

  // 9 spiky downward jagged nape & side locks (defining silhouette from the back camera!)
  const spikeGeo = new THREE.ConeGeometry(0.036, 0.125, 4);
  spikeGeo.translate(0, -0.055, 0);
  const backAngles = [-1.15, -0.82, -0.52, -0.25, 0, 0.25, 0.52, 0.82, 1.15];
  backAngles.forEach((ang, idx) => {
    const spike = new THREE.Mesh(spikeGeo, idx % 2 === 0 ? hairMat : hairDarkMat);
    const rad = 0.14;
    spike.position.set(
      Math.sin(ang) * rad * 0.98,
      1.805 + (idx === 4 ? -0.015 : idx % 2 === 0 ? 0.008 : -0.006),
      -Math.cos(ang) * rad * 0.92 - 0.018
    );
    spike.rotation.z = -ang * 0.22;
    spike.rotation.x = Math.PI + (Math.abs(ang) < 0.6 ? 0.16 : 0.05);
    spike.scale.set(0.95, 0.92 + (idx % 3) * 0.16, 0.65);
    hairGroup.add(spike);
  });

  // Layered spiky side/top ridge tufts & front fringe
  for (let i = -2; i <= 2; i++) {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.11, 4), hairMat);
    tuft.position.set(i * 0.045, 2.025, 0.03 + Math.abs(i) * -0.018);
    tuft.rotation.x = -0.35 + (i % 2) * 0.15;
    tuft.rotation.z = -i * 0.14;
    hairGroup.add(tuft);
  }
  // Front messy bangs
  for (let i = -2; i <= 2; i++) {
    const bang = new THREE.Mesh(spikeGeo, hairMat);
    bang.position.set(i * 0.042, 1.945, 0.142 - Math.abs(i) * 0.015);
    bang.rotation.x = Math.PI - 0.25;
    bang.rotation.z = i * 0.1;
    bang.scale.set(0.85, 0.78, 0.55);
    hairGroup.add(bang);
  }
  bodyGroup.add(hairGroup);

  // ── Signature Explorer Bedroll Backpack (mounted on back -Z, toggled with Pack On/Off!) ──
  const capeGroup = new THREE.Group();

  // Front-looping shoulder straps (so the pack sits physically on the man's shoulders)
  [-0.145, 0.145].forEach((sx) => {
    const frontStrap = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.52, 0.03), packStrapMat);
    frontStrap.position.set(sx, 1.38, 0.162);
    frontStrap.rotation.x = -0.06;
    const topLoop = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.035, 0.36), packStrapMat);
    topLoop.position.set(sx, 1.622, 0.0);
    capeGroup.add(frontStrap, topLoop);
  });

  // Main olive canvas pack body
  const packMain = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.23, 0.48, 8), packOliveMat);
  packMain.scale.set(1.22, 1, 0.68);
  packMain.position.set(0, 1.31, -0.255);
  packMain.castShadow = true;
  capeGroup.add(packMain);

  // Angled top lid flap of main pack
  const packLid = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.232, 0.14, 8), packStrapMat);
  packLid.scale.set(1.22, 1, 0.72);
  packLid.position.set(0, 1.49, -0.265);
  packLid.rotation.x = 0.14;
  capeGroup.add(packLid);

  const packLidShade = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.04, 0.1), packFlapDarkMat);
  packLidShade.position.set(0, 1.43, -0.355);
  capeGroup.add(packLidShade);

  // Wide Rolled Brown Sleeping Mat / Bedroll horizontally across the top (wider than shoulders!)
  const bedroll = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.9, 10), bedrollMat);
  bedroll.rotation.z = Math.PI / 2;
  bedroll.position.set(0, 1.6, -0.255);
  bedroll.castShadow = true;
  capeGroup.add(bedroll);

  // Slight flare taper on bedroll ends matching screenshot
  [-0.452, 0.452].forEach((ex) => {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.02, 8), bedrollEndMat);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(ex, 1.6, -0.255);
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.026, 6), bedrollMat);
    inner.rotation.z = Math.PI / 2;
    inner.position.set(ex, 1.6, -0.255);
    capeGroup.add(cap, inner);
  });

  // Two vertical olive webbing straps looping up over the bedroll with brass buckles!
  [-0.145, 0.145].forEach((sx) => {
    const strapTop = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.028, 0.22), packStrapMat);
    strapTop.position.set(sx, 1.69, -0.25);
    const strapBack = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.31, 0.028), packStrapMat);
    strapBack.position.set(sx, 1.525, -0.365);
    strapBack.rotation.x = -0.14;
    const strapLower = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.11, 0.024), packFlapDarkMat);
    strapLower.position.set(sx, 1.33, -0.402);

    const buckle = makeBrassBuckle(0.058, 0.07);
    buckle.position.set(sx, 1.375, -0.398);
    capeGroup.add(strapTop, strapBack, strapLower, buckle);
  });

  // Protruding Lower Utility Pouches (1 wide center pouch + 2 angled side pouches)
  const centerPouch = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.14), packOliveMat);
  centerPouch.position.set(0, 1.18, -0.39);
  centerPouch.castShadow = true;
  const centerFlap = new THREE.Mesh(new THREE.BoxGeometry(0.335, 0.075, 0.155), packStrapMat);
  centerFlap.position.set(0, 1.255, -0.395);
  centerFlap.rotation.x = 0.08;
  const centerStrap = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.18, 0.024), packFlapDarkMat);
  centerStrap.position.set(0, 1.19, -0.468);
  const centerBuckle = makeBrassBuckle(0.058, 0.068);
  centerBuckle.position.set(0, 1.16, -0.472);
  capeGroup.add(centerPouch, centerFlap, centerStrap, centerBuckle);

  [-0.235, 0.235].forEach((px, idx) => {
    const side = idx === 0 ? -1 : 1;
    const pouchG = new THREE.Group();
    pouchG.position.set(px, 1.19, -0.34);
    pouchG.rotation.y = side * -0.38;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.19, 0.125), packOliveMat);
    body.castShadow = true;
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.07, 0.138), packStrapMat);
    flap.position.y = 0.07;
    const clip = makeBrassBuckle(0.036, 0.044);
    clip.position.set(side * 0.078, 0.0, 0.0);
    clip.rotation.y = side * Math.PI * 0.5;
    pouchG.add(body, flap, clip);
    capeGroup.add(pouchG);
  });

  // Pack bottom padding bar
  const packBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.2), packFlapDarkMat);
  packBase.position.set(0, 1.07, -0.29);
  capeGroup.add(packBase);

  capeGroup.visible = outfit.capeVisible;
  bodyGroup.add(capeGroup);

  // ── Glide Wings & Thrusters (tucked away on foot, flare out when air-gliding!) ──
  const wingGeo = new THREE.BoxGeometry(0.58, 0.16, 0.04);
  const wingLeft = new THREE.Mesh(wingGeo, accentMat);
  wingLeft.position.set(-0.38, 1.48, -0.28);
  wingLeft.rotation.z = 0.24;
  wingLeft.visible = false;
  bodyGroup.add(wingLeft);
  const wingRight = new THREE.Mesh(wingGeo, accentMat);
  wingRight.position.set(0.38, 1.48, -0.28);
  wingRight.rotation.z = -0.24;
  wingRight.visible = false;
  bodyGroup.add(wingRight);

  const thrusterGeo = new THREE.ConeGeometry(0.068, 0.5, 7);
  thrusterGeo.translate(0, -0.25, 0);
  const thrusterMat = new THREE.MeshBasicMaterial({
    color: outfit.visorColor,
    transparent: true,
    opacity: 0.85,
  });
  const thrusterLeft = new THREE.Mesh(thrusterGeo, thrusterMat);
  thrusterLeft.position.set(-0.14, 1.06, -0.32);
  thrusterLeft.visible = false;
  bodyGroup.add(thrusterLeft);
  const thrusterRight = new THREE.Mesh(thrusterGeo, thrusterMat);
  thrusterRight.position.set(0.14, 1.06, -0.32);
  thrusterRight.visible = false;
  bodyGroup.add(thrusterRight);

  // ── Arms: Dark Olive Short Sleeves + Rolled Cuffs + Bare Tan Forearms & Articulated Hands ──
  const makeArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.305, 1.52, 0);

    // Rolled short sleeve angled naturally outward
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.105, 0.24, 7), suitMat);
    sleeve.position.set(side * 0.035, -0.1, 0);
    sleeve.rotation.z = side * 0.22;
    sleeve.castShadow = true;
    pivot.add(sleeve);

    // Folded sleeve cuff ring
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.108, 0.055, 7), packFlapDarkMat);
    cuff.position.set(side * 0.058, -0.205, 0);
    cuff.rotation.z = side * 0.22;
    pivot.add(cuff);

    // Bare tan muscular low-poly forearm (upper + tapered wrist)
    const elbow = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.072, 0.17, 6), skinMat);
    elbow.position.set(side * 0.065, -0.295, 0.01);
    elbow.rotation.z = side * 0.1;
    elbow.castShadow = true;
    pivot.add(elbow);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.23, 6), skinMat);
    forearm.position.set(side * 0.062, -0.46, 0.03);
    forearm.rotation.x = -0.12;
    forearm.castShadow = true;
    pivot.add(forearm);

    // Bare low-poly hand (palm + thumb + curved fingers matching silhouette)
    const hand = new THREE.Group();
    hand.position.set(side * 0.06, -0.605, 0.048);
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.095, 0.088), skinMat);
    const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.055, 0.028), skinMat);
    thumb.position.set(-side * 0.018, -0.025, 0.048);
    thumb.rotation.x = -0.45;
    const finger1 = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.075, 0.026), skinMat);
    finger1.position.set(0, -0.075, 0.025);
    finger1.rotation.z = -side * 0.16;
    const finger2 = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.082, 0.028), skinMat);
    finger2.position.set(0, -0.08, -0.005);
    finger2.rotation.z = -side * 0.2;
    const finger3 = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.068, 0.024), skinMat);
    finger3.position.set(0, -0.072, -0.032);
    finger3.rotation.z = -side * 0.22;
    hand.add(palm, thumb, finger1, finger2, finger3);
    pivot.add(hand);

    return pivot;
  };
  const leftArm = makeArm(1);
  const rightArm = makeArm(-1);
  bodyGroup.add(leftArm, rightArm);

  // Subtle Repulsor Muzzle Flash on Right Hand
  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 8, 8),
    new THREE.MeshBasicMaterial({ color: outfit.visorColor, transparent: true, opacity: 0.92 })
  );
  muzzleFlash.position.set(-0.06, -0.92, 0.08);
  muzzleFlash.visible = false;
  rightArm.add(muzzleFlash);

  // ── Legs: Khaki Cargo Pants with Side Pockets & Chunky Dark Charcoal Boots ──
  const makeLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.132, 0.89, 0);

    // Upper thigh (slightly baggier cargo fit)
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.1, 0.43, 7), armorMat);
    thigh.scale.set(0.96, 1, 1.04);
    thigh.position.set(side * 0.015, -0.21, 0);
    thigh.castShadow = true;
    pivot.add(thigh);

    // Darker olive outer cargo pocket matching reference screenshot!
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.18, 0.135), pocketDarkMat);
    pocket.position.set(side * 0.105, -0.26, -0.005);
    pocket.rotation.z = -side * 0.06;
    pivot.add(pocket);

    // Lower shin/calf with crisp low-poly taper
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.088, 0.39, 7), armorMat);
    shin.scale.set(0.96, 1, 1.02);
    shin.position.set(side * 0.02, -0.59, -0.01);
    shin.castShadow = true;
    pivot.add(shin);

    // Rolled cargo ankle cuff
    const ankleCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.09, 0.065, 7), armorMat);
    ankleCuff.position.set(side * 0.02, -0.76, -0.01);
    pivot.add(ankleCuff);

    // Chunky low-poly dark charcoal shoe/boot
    const shoeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.095, 0.275), shoeMat);
    shoeUpper.position.set(side * 0.02, -0.835, 0.052);
    shoeUpper.castShadow = true;
    pivot.add(shoeUpper);

    const toeSlope = new THREE.Mesh(new THREE.BoxGeometry(0.138, 0.065, 0.1), shoeMat);
    toeSlope.position.set(side * 0.02, -0.85, 0.165);
    toeSlope.rotation.x = 0.25;
    pivot.add(toeSlope);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.152, 0.042, 0.295), soleMat);
    sole.position.set(side * 0.02, -0.878, 0.058);
    pivot.add(sole);

    return pivot;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  bodyGroup.add(leftLeg, rightLeg);

  // Soft Ground Contact Shadow
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.04;
  group.add(shadowPlane);

  return {
    group,
    bodyGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    wingLeft,
    wingRight,
    thrusterLeft,
    thrusterRight,
    muzzleFlash,
    shadowPlane,
    capeGroup,
    suitMat,
    armorMat,
    accentMat,
    glowMat,
    thrusterMat,
  };
}

export function applyHeroOutfit(handle: HeroModelHandle, outfit: HeroOutfitConfig): void {
  handle.suitMat.color.set(outfit.primaryColor);
  handle.armorMat.color.set(outfit.secondaryColor);
  handle.accentMat.color.set(outfit.accentColor);
  handle.glowMat.color.set(outfit.visorColor);
  handle.glowMat.emissive.set(outfit.visorColor);
  handle.thrusterMat.color.set(outfit.visorColor);
  (handle.muzzleFlash.material as THREE.MeshBasicMaterial).color.set(outfit.visorColor);
  handle.capeGroup.visible = outfit.capeVisible;
}

export interface VehicleModelHandle {
  group: THREE.Group;
  spec: VehicleSpec;
  paintMaterials: THREE.MeshPhysicalMaterial[];
  rimMaterials: THREE.MeshStandardMaterial[];
  underglowMat: THREE.MeshBasicMaterial;
  underglowPlane: THREE.Mesh;
  underglowBars: THREE.Mesh[];
  wheels: THREE.Group[];
  frontSteerPivots: THREE.Group[];
  spoilerLip: THREE.Group;
  spoilerGT: THREE.Group;
  liveryCenter: THREE.Group;
  liverySide: THREE.Group;
  nitroFlames: THREE.Mesh[];
  brakeLightsMat: THREE.MeshStandardMaterial;
  shadowPlane: THREE.Mesh;
}

export function createVehicleModel(
  id: VehicleId,
  config: VehicleConfig,
  shadowTex: THREE.CanvasTexture
): VehicleModelHandle {
  const spec = VEHICLE_SPECS.find((v) => v.id === id) || VEHICLE_SPECS[0];
  const group = new THREE.Group();

  // Crisp low-poly faceted automotive materials matching the reference supercar
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: config.bodyColor,
    metalness: 0.14,
    roughness: 0.42,
    clearcoat: 0.25,
    clearcoatRoughness: 0.35,
    flatShading: true,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x1c1f24, // Matte charcoal/black aero splitter, skirts, diffuser & vents
    roughness: 0.72,
    metalness: 0.18,
    flatShading: true,
  });
  const trimDarkMat = new THREE.MeshStandardMaterial({
    color: 0x0f1114, // Deep recessed mesh & wheel well cavity
    roughness: 0.92,
    metalness: 0.08,
    flatShading: true,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a1d22, // Deep smoked low-poly windshield & side glass
    roughness: 0.24,
    metalness: 0.38,
    clearcoat: 0.6,
    clearcoatRoughness: 0.18,
    flatShading: true,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x191b1f,
    roughness: 0.9,
    metalness: 0.05,
    flatShading: true,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x1e2126,
    roughness: 0.45,
    metalness: 0.55,
    flatShading: true,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0x181b21, // Smoked aggressive headlight housing matching reference
    emissive: 0xfff3c4,
    emissiveIntensity: 0.45,
    roughness: 0.18,
    metalness: 0.6,
    flatShading: true,
  });
  const sideMarkerMat = new THREE.MeshBasicMaterial({
    color: 0xf8fafc,
  });
  const badgeGoldMat = new THREE.MeshStandardMaterial({
    color: 0xd4a93a,
    roughness: 0.3,
    metalness: 0.8,
  });
  const brakeLightsMat = new THREE.MeshStandardMaterial({
    color: 0xff2a3c,
    emissive: 0xff1e32,
    emissiveIntensity: 1.5,
    flatShading: true,
  });
  const liveryMat = new THREE.MeshStandardMaterial({
    color: 0x1c1f24,
    roughness: 0.42,
    metalness: 0.2,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    flatShading: true,
  });
  const underglowMat = new THREE.MeshBasicMaterial({
    color: 0x06d6e8,
    transparent: true,
    opacity: 0.85,
  });

  const paintMaterials = [paintMat];
  const rimMaterials = [rimMat];
  const wheels: THREE.Group[] = [];
  const frontSteerPivots: THREE.Group[] = [];
  const underglowBars: THREE.Mesh[] = [];
  const nitroFlames: THREE.Mesh[] = [];

  const spoilerLip = new THREE.Group();
  const spoilerGT = new THREE.Group();
  const liveryCenter = new THREE.Group();
  const liverySide = new THREE.Group();

  const w = spec.width;
  const l = spec.length;
  const r = spec.wheelRadius;
  const chassisBottom = r * 0.56;

  // Multi-spoke (10 radial Y-spokes) low-poly performance wheel matching the reference rims!
  const makeWheel = (radius: number, width: number): THREE.Group => {
    const wg = new THREE.Group();
    const tireOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, width, 18),
      tireMat
    );
    tireOuter.rotation.z = Math.PI / 2;
    tireOuter.castShadow = true;
    wg.add(tireOuter);

    // Subtle rim lip ring on outer & inner face
    const rimRing = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.72, radius * 0.72, width + 0.015, 16),
      rimMat
    );
    rimRing.rotation.z = Math.PI / 2;
    wg.add(rimRing);

    const innerCavity = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.65, radius * 0.65, width + 0.022, 14),
      trimDarkMat
    );
    innerCavity.rotation.z = Math.PI / 2;
    wg.add(innerCavity);

    // Brake disc visible behind the spokes
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.5, radius * 0.5, width * 0.55, 12),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.7 })
    );
    disc.rotation.z = Math.PI / 2;
    wg.add(disc);

    // 10 crisp radiating multi-spokes for authentic supercar wheel look
    const spokeGeo = new THREE.BoxGeometry(width + 0.032, radius * 1.24, radius * 0.085);
    for (let i = 0; i < 5; i++) {
      const sp = new THREE.Mesh(spokeGeo, rimMat);
      sp.rotation.x = (i * Math.PI) / 5;
      wg.add(sp);
    }

    // Center lock hub cap
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.16, radius * 0.16, width + 0.044, 8),
      rimMat
    );
    hub.rotation.z = Math.PI / 2;
    wg.add(hub);

    return wg;
  };

  if (id === 'apex') {
    // Low-poly Street Superbike
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.38, 1.55), paintMat);
    frame.position.set(0, chassisBottom + 0.42, 0);
    frame.castShadow = true;
    group.add(frame);

    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.85), paintMat);
    tank.position.set(0, chassisBottom + 0.62, 0.18);
    tank.rotation.x = 0.18;
    tank.castShadow = true;
    group.add(tank);

    const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.72), paintMat);
    cowl.position.set(0, chassisBottom + 0.68, 0.72);
    cowl.rotation.x = -0.38;
    group.add(cowl);

    const windscreen = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.06), glassMat);
    windscreen.position.set(0, chassisBottom + 0.9, 0.84);
    windscreen.rotation.x = -0.7;
    group.add(windscreen);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.72), trimMat);
    seat.position.set(0, chassisBottom + 0.61, -0.45);
    group.add(seat);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.62), paintMat);
    tail.position.set(0, chassisBottom + 0.66, -0.84);
    tail.rotation.x = 0.25;
    group.add(tail);

    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.84, 6), trimMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, chassisBottom + 0.87, 0.56);
    group.add(bar);

    const headLight = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.08), headlightMat);
    headLight.position.set(0, chassisBottom + 0.64, 1.04);
    group.add(headLight);

    const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.075, 0.07), brakeLightsMat);
    tailLight.position.set(0, chassisBottom + 0.68, -1.12);
    group.add(tailLight);

    const frontPivot = new THREE.Group();
    frontPivot.position.set(0, r, 0.94);
    const fw = makeWheel(r, 0.24);
    frontPivot.add(fw);
    wheels.push(fw);
    frontSteerPivots.push(frontPivot);
    group.add(frontPivot);

    const rw = makeWheel(r * 1.04, 0.3);
    rw.position.set(0, r * 1.04, -0.92);
    wheels.push(rw);
    group.add(rw);

    const sL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.11, 1.28), liveryMat);
    sL.position.set(-0.25, chassisBottom + 0.48, 0);
    const sR = sL.clone();
    sR.position.x = 0.25;
    liverySide.add(sL, sR);

    const cStrip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.8), liveryMat);
    cStrip.position.set(0, chassisBottom + 0.8, 0.2);
    cStrip.rotation.x = 0.18;
    liveryCenter.add(cStrip);

    const ub = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.04, 1.25), underglowMat);
    ub.position.set(0, chassisBottom + 0.16, 0);
    underglowBars.push(ub);
    group.add(ub);

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 0.85, 8).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x22e8ff, transparent: true, opacity: 0.88 })
    );
    flame.position.set(0, chassisBottom + 0.38, -1.52);
    flame.visible = false;
    nitroFlames.push(flame);
    group.add(flame);
  } else if (id === 'corsair') {
    // ── Iconic Low-Poly Wedge Supercar (Lamborghini Aventador SV style) ──
    const scaleX = w / 2.02;
    const scaleZ = l / 4.54;
    const wzF = 1.38 * scaleZ;
    const wzR = -1.36 * scaleZ;
    const deckY = 0.88;

    const addExtrudedSideProfile = (
      pts: [number, number][],
      widthVal: number,
      bevelSize: number,
      mat: THREE.Material,
      cast = true
    ): THREE.Mesh => {
      const sh = new THREE.Shape();
      pts.forEach(([sx, sy], i) => {
        if (i === 0) sh.moveTo(sx * scaleZ, sy);
        else sh.lineTo(sx * scaleZ, sy);
      });
      sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, {
        depth: widthVal,
        bevelEnabled: bevelSize > 0,
        bevelThickness: bevelSize,
        bevelSize,
        bevelSegments: 1,
      });
      geo.translate(0, 0, -widthVal / 2);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.y = -Math.PI / 2; // Shape +X -> car +Z front!
      mesh.castShadow = cast;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    };

    // 1. Main low-slung wedge body core (nose -> sweeping fenders -> flat rear deck)
    addExtrudedSideProfile(
      [
        [2.24, 0.32],
        [2.27, 0.44],
        [1.92, 0.59],
        [1.26, 0.78],
        [0.82, 0.82],
        [-1.08, 0.92],
        [-1.82, 0.92],
        [-2.2, 0.84],
        [-2.24, 0.58],
        [-2.14, 0.25],
        [-1.78, 0.23],
        [1.82, 0.23],
      ],
      w * 0.88,
      0.06,
      paintMat
    );

    // 2. Sculpted upper front fender humps (flanking lower center hood crease!)
    [-w * 0.33, w * 0.33].forEach((fx) => {
      const sh = new THREE.Shape();
      sh.moveTo(2.1 * scaleZ, 0.44);
      sh.lineTo(1.62 * scaleZ, 0.72);
      sh.lineTo(1.06 * scaleZ, 0.81);
      sh.lineTo(0.84 * scaleZ, 0.76);
      sh.lineTo(1.2 * scaleZ, 0.32);
      sh.lineTo(2.04 * scaleZ, 0.3);
      sh.closePath();
      const fg = new THREE.ExtrudeGeometry(sh, {
        depth: 0.38 * scaleX,
        bevelEnabled: true,
        bevelThickness: 0.045,
        bevelSize: 0.035,
        bevelSegments: 1,
      });
      fg.translate(0, 0, -0.19 * scaleX);
      const fm = new THREE.Mesh(fg, paintMat);
      fm.rotation.y = -Math.PI / 2;
      fm.position.x = fx;
      fm.castShadow = true;
      group.add(fm);
    });

    // 3. Sculpted sweeping low-poly roof canopy + painted side frame + dark greenhouse
    addExtrudedSideProfile(
      [
        [0.98, 0.79],
        [0.2, 1.18],
        [-0.36, 1.21],
        [-0.96, 1.09],
        [-1.58, 0.91],
        [-1.3, 0.78],
        [0.72, 0.76],
      ],
      w * 0.76,
      0.03,
      paintMat
    );

    // Raked dark smoked front windshield & wraparound side windows (slightly proud of inner frame)
    addExtrudedSideProfile(
      [
        [0.95, 0.805],
        [0.22, 1.15],
        [-0.1, 1.16],
        [0.12, 0.805],
      ],
      w * 0.735,
      0.025,
      glassMat,
      false
    );

    // Side window cutouts (left & right angular trapezoidal glass panels!)
    [-1, 1].forEach((side) => {
      const winSh = new THREE.Shape();
      winSh.moveTo(0.68 * scaleZ, 0.82);
      winSh.lineTo(0.14 * scaleZ, 1.11);
      winSh.lineTo(-0.46 * scaleZ, 1.1);
      winSh.lineTo(-0.78 * scaleZ, 0.91);
      winSh.closePath();
      const wg = new THREE.ExtrudeGeometry(winSh, { depth: 0.04, bevelEnabled: false });
      wg.translate(0, 0, -0.02);
      const wm = new THREE.Mesh(wg, glassMat);
      wm.rotation.y = -Math.PI / 2;
      wm.position.x = side * (w * 0.39);
      group.add(wm);

      // Sleek matte-black side window B/C pillar vent triangle behind side glass
      const rearTri = new THREE.Shape();
      rearTri.moveTo(-0.78 * scaleZ, 0.92);
      rearTri.lineTo(-0.5 * scaleZ, 1.08);
      rearTri.lineTo(-0.98 * scaleZ, 1.0);
      rearTri.closePath();
      const tg = new THREE.ExtrudeGeometry(rearTri, { depth: 0.045, bevelEnabled: false });
      tg.translate(0, 0, -0.022);
      const tm = new THREE.Mesh(tg, trimDarkMat);
      tm.rotation.y = -Math.PI / 2;
      tm.position.x = side * (w * 0.39);
      group.add(tm);
    });

    // 4. Aggressive Matte-Black SV Front Bumper Splitter & Diagonal Intake Blades
    const frontChin = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, 0.14, 0.56 * scaleZ), trimMat);
    frontChin.position.set(0, 0.23, 2.02 * scaleZ);
    group.add(frontChin);

    // Wide recessed dark honeycomb intake grille
    const frontIntakeCenter = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.88, 0.2, 0.18 * scaleZ),
      trimDarkMat
    );
    frontIntakeCenter.position.set(0, 0.31, 2.16 * scaleZ);
    frontIntakeCenter.rotation.x = 0.22;
    group.add(frontIntakeCenter);

    // Sharp front center splitter lip & diagonal body-color SV blades framing intakes
    const noseLip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.42, 0.055, 0.14), paintMat);
    noseLip.position.set(0, 0.38, 2.25 * scaleZ);
    group.add(noseLip);

    [-1, 1].forEach((side) => {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.26, 0.16), paintMat);
      blade.position.set(side * w * 0.26, 0.35, 2.21 * scaleZ);
      blade.rotation.z = side * 0.72;
      blade.rotation.x = 0.2;
      group.add(blade);

      // Angular corner splitter fang
      const cornerSplitter = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.38), trimMat);
      cornerSplitter.position.set(side * w * 0.42, 0.23, 2.02 * scaleZ);
      cornerSplitter.rotation.y = side * -0.18;
      group.add(cornerSplitter);
    });

    // Nose crest emblem (crisp gold/black shield on sloped front tip)
    const badgeBack = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.032, 0.02, 5), trimDarkMat);
    badgeBack.rotation.x = -Math.PI * 0.38;
    badgeBack.position.set(0, 0.495, 2.16 * scaleZ);
    const badgeCore = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.02, 0.024, 5), badgeGoldMat);
    badgeCore.rotation.x = -Math.PI * 0.38;
    badgeCore.position.set(0, 0.498, 2.162 * scaleZ);
    group.add(badgeBack, badgeCore);

    // 5. Recessed Angular Smoked Headlights + White Side Markers + Upper Fender Vents
    [-1, 1].forEach((side) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.08, 0.42 * scaleZ), headlightMat);
      hl.position.set(side * w * 0.31, 0.625, 1.82 * scaleZ);
      hl.rotation.x = 0.32;
      hl.rotation.y = side * 0.38;
      hl.rotation.z = side * -0.14;
      group.add(hl);

      // Tiny white horizontal side marker light ahead of front wheel arch
      const marker = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.04, 0.2), sideMarkerMat);
      marker.position.set(side * (w * 0.495), 0.47, 1.88 * scaleZ);
      group.add(marker);

      // Tiny dark upper hood vent strip near base of windshield
      const hoodVent = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.07), trimDarkMat);
      hoodVent.position.set(side * w * 0.34, 0.8, 0.92 * scaleZ);
      hoodVent.rotation.y = side * -0.18;
      group.add(hoodVent);
    });

    // Subtle windshield wiper blade
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.025, 0.03), trimDarkMat);
    wiper.position.set(0.06, 0.835, 0.91 * scaleZ);
    wiper.rotation.y = 0.08;
    group.add(wiper);

    // 6. Signature Matte-Black Angular Side Skirts, Door Cut & Triangular Side Air Intakes!
    [-1, 1].forEach((side) => {
      // Lower rocker aero skirt between wheels
      const sideSkirt = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.13, 1.9 * scaleZ),
        trimMat
      );
      sideSkirt.position.set(side * (w * 0.465), 0.24, 0.02 * scaleZ);
      group.add(sideSkirt);

      const skirtFin = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.22, 0.26 * scaleZ),
        trimMat
      );
      skirtFin.position.set(side * (w * 0.455), 0.32, -0.78 * scaleZ);
      skirtFin.rotation.x = 0.38;
      group.add(skirtFin);

      // Signature sculpted triangular side air intake scoop ahead of rear wheel!
      const intakeFrame = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.44, 0.36 * scaleZ),
        trimDarkMat
      );
      intakeFrame.position.set(side * (w * 0.46), 0.62, -0.7 * scaleZ);
      intakeFrame.rotation.x = -0.35;
      intakeFrame.rotation.y = side * 0.16;
      group.add(intakeFrame);

      // Diagonal body-color side crease rib leading into the intake
      const crease = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.07, 1.25 * scaleZ),
        paintMat
      );
      crease.position.set(side * (w * 0.49), 0.64, -0.02 * scaleZ);
      crease.rotation.x = -0.18;
      group.add(crease);

      // Door handle notch
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.025, 0.18), trimMat);
      handle.position.set(side * (w * 0.48), 0.77, -0.35 * scaleZ);
      group.add(handle);

      // Angular matte-black side wing mirror on slim stalk
      const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.06), trimMat);
      stalk.position.set(side * (w * 0.46), 0.85, 0.46 * scaleZ);
      stalk.rotation.z = side * 0.28;
      const mirrorCap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.095, 0.14), trimMat);
      mirrorCap.position.set(side * (w * 0.56), 0.9, 0.46 * scaleZ);
      mirrorCap.rotation.y = side * -0.25;
      group.add(stalk, mirrorCap);
    });

    // 7. Rear Engine Deck Louvers & Rear Diffuser + Taillights
    [-0.38, 0.38].forEach((vx) => {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.58 * scaleZ), trimDarkMat);
      vent.position.set(vx * scaleX, 0.94, -1.28 * scaleZ);
      vent.rotation.x = 0.06;
      group.add(vent);
    });
    const centerLouver = new THREE.Mesh(
      new THREE.BoxGeometry(0.58 * scaleX, 0.035, 0.68 * scaleZ),
      trimMat
    );
    centerLouver.position.set(0, 0.945, -1.28 * scaleZ);
    centerLouver.rotation.x = 0.08;
    group.add(centerLouver);

    // Wide black rear diffuser + side fins
    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(w * 0.94, 0.3, 0.22), trimMat);
    diffuser.position.set(0, 0.36, -2.14 * scaleZ);
    group.add(diffuser);
    [-0.55, -0.2, 0.2, 0.55].forEach((fx) => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.18), trimDarkMat);
      fin.position.set(fx * scaleX, 0.32, -2.21 * scaleZ);
      group.add(fin);
    });

    // Crisp slim LED taillight strip
    const tailL = new THREE.Mesh(new THREE.BoxGeometry(w * 0.34, 0.09, 0.08), brakeLightsMat);
    tailL.position.set(-w * 0.3, 0.72, -2.18 * scaleZ);
    const tailR = tailL.clone();
    tailR.position.x = w * 0.3;
    const tailCenter = new THREE.Mesh(new THREE.BoxGeometry(w * 0.28, 0.06, 0.08), trimDarkMat);
    tailCenter.position.set(0, 0.72, -2.18 * scaleZ);
    group.add(tailL, tailR, tailCenter);

    // Recessed dark wheel wells (so the low-poly wheels sit deep inside realistic cavities!)
    const wellGeo = new THREE.CylinderGeometry(r + 0.055, r + 0.055, 0.38, 12);
    wellGeo.rotateZ(Math.PI / 2);
    const wx = w / 2 - 0.12;
    [-wx, wx].forEach((px) => {
      [wzF, wzR].forEach((pz) => {
        const well = new THREE.Mesh(wellGeo, trimDarkMat);
        well.position.set(px * 0.92, r + 0.02, pz);
        group.add(well);
      });
    });

    // Dual Exhaust Tips & Nitro Flames
    const exGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.2, 8).rotateX(Math.PI / 2);
    const flameGeo = new THREE.ConeGeometry(0.11, 0.92, 8).rotateX(-Math.PI / 2);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0x22e8ff, transparent: true, opacity: 0.86 });
    [-0.3, 0.3].forEach((ex) => {
      const pipe = new THREE.Mesh(exGeo, trimDarkMat);
      pipe.position.set(ex, 0.34, -2.24 * scaleZ);
      group.add(pipe);
      const fl = new THREE.Mesh(flameGeo, flameMat);
      fl.position.set(ex, 0.34, -2.24 * scaleZ - 0.56);
      fl.visible = false;
      nitroFlames.push(fl);
      group.add(fl);
    });

    // Multi-spoke Matte-Black Performance Wheels
    const wheelW = 0.34;
    [-wx, wx].forEach((px) => {
      const pivot = new THREE.Group();
      pivot.position.set(px, r, wzF);
      const fw = makeWheel(r, wheelW);
      pivot.add(fw);
      wheels.push(fw);
      frontSteerPivots.push(pivot);
      group.add(pivot);

      const rw = makeWheel(r, wheelW);
      rw.position.set(px, r, wzR);
      wheels.push(rw);
      group.add(rw);
    });

    // Optional Street Lip Spoiler
    const lipMesh = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.075, 0.2), trimMat);
    lipMesh.position.set(0, deckY + 0.07, -2.06 * scaleZ);
    spoilerLip.add(lipMesh);

    // Signature Twin-Pylon Matte-Black Curved GT Wing (matching reference supercar!)
    const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, 0.052, 0.29), trimMat);
    wingBlade.position.set(0, deckY + 0.3, -2.05 * scaleZ);
    wingBlade.rotation.x = 0.1;
    wingBlade.castShadow = true;
    spoilerGT.add(wingBlade);
    [-w * 0.48, w * 0.48].forEach((ex, i) => {
      const endPlate = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.11, 0.31), trimMat);
      endPlate.position.set(ex, deckY + 0.275, -2.05 * scaleZ);
      endPlate.rotation.z = (i === 0 ? 1 : -1) * 0.22;
      spoilerGT.add(endPlate);
    });
    [-w * 0.22, w * 0.22].forEach((sx) => {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.26, 0.14), trimMat);
      pylon.position.set(sx, deckY + 0.16, -2.01 * scaleZ);
      pylon.rotation.x = -0.22;
      spoilerGT.add(pylon);
    });

    // Optional Racing Livery Stripes
    [-0.16, 0.16].forEach((sx) => {
      const hoodS = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 1.15 * scaleZ), liveryMat);
      hoodS.position.set(sx, 0.68, 1.54 * scaleZ);
      hoodS.rotation.x = 0.26;
      liveryCenter.add(hoodS);
      const roofS = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.72 * scaleZ), liveryMat);
      roofS.position.set(sx, 1.21, -0.1 * scaleZ);
      liveryCenter.add(roofS);
    });
    [-w * 0.49, w * 0.49].forEach((sx) => {
      const sideS = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.08, 2.2 * scaleZ), liveryMat);
      sideS.position.set(sx, 0.42, 0.1 * scaleZ);
      liverySide.add(sideS);
    });

    // Optional Neon Underglow Side Bars
    const barGeo = new THREE.BoxGeometry(0.07, 0.04, 1.9 * scaleZ);
    [-w * 0.44, w * 0.44].forEach((bx) => {
      const b = new THREE.Mesh(barGeo, underglowMat);
      b.position.set(bx, 0.18, 0);
      underglowBars.push(b);
      group.add(b);
    });

  } else if (id === 'sabre') {
    // ── Sculpted Mid-Engine Exotic Supercar (Ferrari 488 / F8 Rosso style) ──
    const scaleX = w / 2.04;
    const scaleZ = l / 4.62;
    const wzF = 1.38 * scaleZ;
    const wzR = -1.36 * scaleZ;

    // Lower matte-black aero floorpan & side rocker splitters
    const floorPan = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, 0.16, l * 0.94), trimMat);
    floorPan.position.set(0, chassisBottom + 0.08, 0);
    floorPan.castShadow = true;
    group.add(floorPan);

    // Sweeping low sculpted front-to-rear body silhouette (extruded rounded side profile)
    const fShape = new THREE.Shape();
    fShape.moveTo(-2.28, 0.24);
    fShape.lineTo(-2.3, 0.64);
    fShape.quadraticCurveTo(-2.15, 0.88, -1.55, 0.92); // low rounded tail deck
    fShape.lineTo(-0.92, 0.95); // rear engine deck
    fShape.quadraticCurveTo(-0.42, 1.24, 0.18, 1.22); // sweeping roofline
    fShape.quadraticCurveTo(0.76, 1.16, 1.16, 0.79); // curved windshield
    fShape.quadraticCurveTo(1.75, 0.68, 2.24, 0.44); // curved Ferrari nose cone
    fShape.quadraticCurveTo(2.34, 0.34, 2.26, 0.22); // rounded front chin
    fShape.lineTo(-2.28, 0.22);

    const fGeo = new THREE.ExtrudeGeometry(fShape, {
      depth: w * 0.88,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.08,
      bevelThickness: 0.09,
    });
    fGeo.rotateY(Math.PI / 2);
    fGeo.translate(-(w * 0.44), 0, 0);
    const fBody = new THREE.Mesh(fGeo, paintMat);
    fBody.scale.set(1, 1, scaleZ);
    fBody.castShadow = true;
    fBody.receiveShadow = true;
    group.add(fBody);

    // Flared sculpted front & rear fenders over wheels
    [wzF, wzR].forEach((wz, idx) => {
      [-1, 1].forEach((side) => {
        const arch = new THREE.Mesh(
          new THREE.CylinderGeometry(r + 0.15, r + 0.18, 0.36, 10).rotateZ(Math.PI / 2),
          paintMat
        );
        arch.position.set(side * (w * 0.41), r + 0.06, wz);
        arch.scale.set(1, idx === 1 ? 1.06 : 0.95, 1.18);
        group.add(arch);

        // Dark recessed wheel-well cavity
        const well = new THREE.Mesh(
          new THREE.CylinderGeometry(r + 0.07, r + 0.07, 0.38, 10).rotateZ(Math.PI / 2),
          trimDarkMat
        );
        well.position.set(side * (w * 0.36), r + 0.04, wz);
        group.add(well);
      });
    });

    // Signature sculpted side air-intake scallops along the doors
    [-1, 1].forEach((side) => {
      const scallop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.92 * scaleZ), trimDarkMat);
      scallop.position.set(side * (w * 0.49), 0.54, -0.35 * scaleZ);
      scallop.rotation.x = -0.08;
      group.add(scallop);

      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.68 * scaleZ), paintMat);
      blade.position.set(side * (w * 0.5), 0.56, -0.32 * scaleZ);
      group.add(blade);

      // Sleek aero side mirror on stalk
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.14), paintMat);
      mirror.position.set(side * (w * 0.53), 0.86, 0.66 * scaleZ);
      group.add(mirror);
    });

    // Curved panoramic smoked windshield & side glass
    const ws = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.44, 0.9 * scaleZ), glassMat);
    ws.position.set(0, 1.01, 0.68 * scaleZ);
    ws.rotation.x = -0.96;
    group.add(ws);

    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, 0.3, 1.28 * scaleZ), glassMat);
    sideWin.position.set(0, 0.99, 0.12 * scaleZ);
    group.add(sideWin);

    // Signature rear transparent engine bay window revealing red V8 manifold!
    const engineGlass = new THREE.Mesh(new THREE.BoxGeometry(w * 0.52, 0.08, 1.05 * scaleZ), glassMat);
    engineGlass.position.set(0, 0.96, -1.16 * scaleZ);
    engineGlass.rotation.x = 0.12;
    group.add(engineGlass);
    const v8Block = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.34, 0.14, 0.68 * scaleZ),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.38, metalness: 0.5, flatShading: true })
    );
    v8Block.position.set(0, 0.86, -1.15 * scaleZ);
    group.add(v8Block);

    // Wide smiling Ferrari front air-dam grille + vertical chrome slats
    const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(w * 0.78, 0.18, 0.12), trimDarkMat);
    frontGrille.position.set(0, 0.31, 2.26 * scaleZ);
    group.add(frontGrille);
    const frontBadge = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.04), badgeGoldMat);
    frontBadge.position.set(0, 0.52, 2.18 * scaleZ);
    frontBadge.rotation.x = -0.95;
    group.add(frontBadge);

    // Swept vertical LED-style headlights on curved nose corners
    [-1, 1].forEach((side) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.62 * scaleZ), headlightMat);
      hl.position.set(side * (w * 0.36), 0.6, 1.72 * scaleZ);
      hl.rotation.set(0.32, side * 0.18, 0);
      group.add(hl);
    });

    // Subtle integrated rear ducktail spoiler lip
    const ducktail = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, 0.08, 0.24), paintMat);
    ducktail.position.set(0, 0.9, -2.2 * scaleZ);
    ducktail.rotation.x = -0.28;
    group.add(ducktail);

    // Signature Quad Round Glowing Red Taillights!
    [-0.68, -0.44, 0.44, 0.68].forEach((tx) => {
      const tl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.095, 0.09, 12).rotateX(Math.PI / 2),
        brakeLightsMat
      );
      tl.position.set(tx * scaleX, 0.68, -2.31 * scaleZ);
      group.add(tl);
    });

    // Rear lower diffuser & quad chrome exhaust tips
    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(w * 0.82, 0.2, 0.18), trimDarkMat);
    diffuser.position.set(0, 0.28, -2.26 * scaleZ);
    group.add(diffuser);
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.9 });
    const flameGeo = new THREE.ConeGeometry(0.11, 0.92, 8).rotateX(-Math.PI / 2);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88 });
    [-0.38, -0.22, 0.22, 0.38].forEach((ex, i) => {
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.18, 10).rotateX(Math.PI / 2), chromeMat);
      tip.position.set(ex * scaleX, 0.3, -2.34 * scaleZ);
      group.add(tip);
      if (i === 1 || i === 2) {
        const fl = new THREE.Mesh(flameGeo, flameMat);
        fl.position.set(ex * scaleX, 0.3, -2.78 * scaleZ);
        fl.visible = false;
        nitroFlames.push(fl);
        group.add(fl);
      }
    });

    // Wheels
    const wheelW = 0.34;
    const wx = w * 0.44;
    [-wx, wx].forEach((px) => {
      const pivot = new THREE.Group();
      pivot.position.set(px, r, wzF);
      const fw = makeWheel(r, wheelW);
      pivot.add(fw);
      wheels.push(fw);
      frontSteerPivots.push(pivot);
      group.add(pivot);

      const rw = makeWheel(r, wheelW + 0.04);
      rw.position.set(px, r, wzR);
      wheels.push(rw);
      group.add(rw);
    });

    // Optional livery & underglow hooks (kept compatible with garage customization)
    [-0.14, 0.14].forEach((sx) => {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.025, 2.2 * scaleZ), liveryMat);
      stripe.position.set(sx, 0.72, 1.18 * scaleZ);
      stripe.rotation.x = 0.24;
      liveryCenter.add(stripe);
    });
    const barGeo = new THREE.BoxGeometry(0.07, 0.04, 1.9 * scaleZ);
    [-w * 0.44, w * 0.44].forEach((bx) => {
      const b = new THREE.Mesh(barGeo, underglowMat);
      b.position.set(bx, 0.18, 0);
      underglowBars.push(b);
      group.add(b);
    });
  } else {
    // ── Low-Poly Faceted Off-Road 4x4 (Nomad) & Armored Luxury SUV (Sentinel) ──
    const bodyHeight = id === 'sentinel' ? 0.84 : 0.54;
    const cabinHeight = id === 'sentinel' ? 0.72 : 0.6;
    const cabinLen = id === 'sentinel' ? l * 0.66 : l * 0.5;
    const cabinZ = id === 'sentinel' ? -0.25 : -0.1;

    const skirt = new THREE.Mesh(new THREE.BoxGeometry(w * 0.96, 0.22, l * 0.96), trimMat);
    skirt.position.set(0, chassisBottom + 0.12, 0);
    group.add(skirt);

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, bodyHeight, l), paintMat);
    body.position.set(0, chassisBottom + 0.18 + bodyHeight / 2, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    if (id === 'nomad') {
      const roof = new THREE.Mesh(new THREE.BoxGeometry(w * 0.76, 0.08, cabinLen * 0.9), trimMat);
      roof.position.set(0, chassisBottom + 0.18 + bodyHeight + cabinHeight, cabinZ);
      roof.castShadow = true;
      group.add(roof);

      const lightBar = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, 0.1, 0.12), sideMarkerMat);
      lightBar.position.set(0, chassisBottom + 0.24 + bodyHeight + cabinHeight, cabinZ + cabinLen * 0.42);
      group.add(lightBar);

      [
        [-w * 0.36, cabinZ + cabinLen * 0.4],
        [w * 0.36, cabinZ + cabinLen * 0.4],
        [-w * 0.36, cabinZ - cabinLen * 0.4],
        [w * 0.36, cabinZ - cabinLen * 0.4],
      ].forEach(([px, pz]) => {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, cabinHeight + 0.1, 6), trimMat);
        p.position.set(px, chassisBottom + 0.18 + bodyHeight + cabinHeight / 2, pz);
        group.add(p);
      });
      const ws = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.5, 0.06), glassMat);
      ws.position.set(0, chassisBottom + 0.42 + bodyHeight, cabinZ + cabinLen * 0.48);
      ws.rotation.x = -0.35;
      group.add(ws);
      // Rear-mounted off-road spare tire
      const spare = makeWheel(r * 0.76, 0.34);
      spare.rotation.y = Math.PI / 2;
      spare.position.set(0, chassisBottom + 0.38 + bodyHeight, -l / 2 - 0.16);
      group.add(spare);
    } else {
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(w * 0.86, cabinHeight, cabinLen), glassMat);
      cabin.position.set(0, chassisBottom + 0.18 + bodyHeight + cabinHeight / 2 - 0.03, cabinZ);
      cabin.castShadow = true;
      group.add(cabin);

      const roofCap = new THREE.Mesh(new THREE.BoxGeometry(w * 0.8, 0.09, cabinLen * 0.82), paintMat);
      roofCap.position.set(0, chassisBottom + 0.16 + bodyHeight + cabinHeight, cabinZ);
      group.add(roofCap);

      // Rugged luxury SUV roof rack, front bullbar & rear spare wheel
      [-w * 0.36, w * 0.36].forEach((rx) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, cabinLen * 0.76), trimMat);
        rail.position.set(rx, chassisBottom + 0.25 + bodyHeight + cabinHeight, cabinZ);
        group.add(rail);
      });
      const bullbar = new THREE.Mesh(new THREE.BoxGeometry(w * 0.68, 0.34, 0.16), trimDarkMat);
      bullbar.position.set(0, chassisBottom + 0.42, l / 2 + 0.12);
      group.add(bullbar);
      const spare = makeWheel(r * 0.82, 0.32);
      spare.rotation.y = Math.PI / 2;
      spare.position.set(0, chassisBottom + 0.56 + bodyHeight * 0.4, -l / 2 - 0.16);
      group.add(spare);

      // Matte black SUV wing mirrors
      [-1, 1].forEach((side) => {
        const mir = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.14), trimMat);
        mir.position.set(side * (w * 0.52), chassisBottom + bodyHeight + 0.36, cabinZ + cabinLen * 0.38);
        group.add(mir);
      });
    }

    const grille = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.22, 0.1), trimDarkMat);
    grille.position.set(0, chassisBottom + 0.42, l / 2 + 0.01);
    group.add(grille);

    const hlGeo = new THREE.BoxGeometry(0.42, 0.14, 0.08);
    const hlL = new THREE.Mesh(hlGeo, headlightMat);
    hlL.position.set(-w * 0.34, chassisBottom + 0.56, l / 2 + 0.015);
    const hlR = hlL.clone();
    hlR.position.x = w * 0.34;
    group.add(hlL, hlR);

    const tlGeo = new THREE.BoxGeometry(0.44, 0.12, 0.08);
    const tlL = new THREE.Mesh(tlGeo, brakeLightsMat);
    tlL.position.set(-w * 0.33, chassisBottom + 0.54, -l / 2 - 0.015);
    const tlR = tlL.clone();
    tlR.position.x = w * 0.33;
    group.add(tlL, tlR);

    const exGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.22, 8).rotateX(Math.PI / 2);
    const flameGeo = new THREE.ConeGeometry(0.12, 0.95, 8).rotateX(-Math.PI / 2);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0x22e8ff, transparent: true, opacity: 0.86 });
    [-0.46, 0.46].forEach((ex) => {
      const pipe = new THREE.Mesh(exGeo, trimDarkMat);
      pipe.position.set(ex, chassisBottom + 0.18, -l / 2 - 0.06);
      group.add(pipe);
      const fl = new THREE.Mesh(flameGeo, flameMat);
      fl.position.set(ex, chassisBottom + 0.18, -l / 2 - 0.62);
      fl.visible = false;
      nitroFlames.push(fl);
      group.add(fl);
    });

    const wheelW = id === 'nomad' ? 0.44 : 0.38;
    const wx = w / 2 - 0.06;
    const wzF = l * 0.31;
    const wzR = -l * 0.31;
    [-wx, wx].forEach((px) => {
      const pivot = new THREE.Group();
      pivot.position.set(px, r, wzF);
      const fw = makeWheel(r, wheelW);
      pivot.add(fw);
      wheels.push(fw);
      frontSteerPivots.push(pivot);
      group.add(pivot);

      const rw = makeWheel(r, wheelW);
      rw.position.set(px, r, wzR);
      wheels.push(rw);
      group.add(rw);
    });

    const deckY = chassisBottom + 0.18 + bodyHeight;
    const lipMesh = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.09, 0.2), trimMat);
    lipMesh.position.set(0, deckY + 0.06, -l / 2 + 0.12);
    spoilerLip.add(lipMesh);

    const wing = new THREE.Mesh(new THREE.BoxGeometry(w * 1.02, 0.06, 0.34), trimMat);
    wing.position.set(0, deckY + 0.36, -l / 2 + 0.08);
    wing.rotation.x = 0.09;
    const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.36, 0.16), trimMat);
    strutL.position.set(-w * 0.28, deckY + 0.18, -l / 2 + 0.12);
    const strutR = strutL.clone();
    strutR.position.x = w * 0.28;
    spoilerGT.add(wing, strutL, strutR);

    [-0.18, 0.18].forEach((sx) => {
      const hoodS = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, l * 0.96), liveryMat);
      hoodS.position.set(sx, deckY + 0.02, 0);
      liveryCenter.add(hoodS);
      if (id !== 'nomad') {
        const roofS = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, cabinLen * 0.8), liveryMat);
        roofS.position.set(sx, chassisBottom + 0.21 + bodyHeight + cabinHeight, cabinZ);
        liveryCenter.add(roofS);
      }
    });
    [-w / 2 - 0.015, w / 2 + 0.015].forEach((sx) => {
      const sideS = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, l * 0.86), liveryMat);
      sideS.position.set(sx, chassisBottom + 0.38, 0);
      liverySide.add(sideS);
    });

    const barGeo = new THREE.BoxGeometry(0.08, 0.05, l * 0.72);
    [-w * 0.46, w * 0.46].forEach((bx) => {
      const b = new THREE.Mesh(barGeo, underglowMat);
      b.position.set(bx, chassisBottom + 0.06, 0);
      underglowBars.push(b);
      group.add(b);
    });
  }

  // Soft Neon Underglow Ground Plane
  const underglowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 1.45, l * 1.25),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      color: 0x06d6e8,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
  );
  underglowPlane.rotation.x = -Math.PI / 2;
  underglowPlane.position.y = 0.05;
  group.add(underglowPlane);

  // Soft Ground Contact Shadow
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 1.5, l * 1.3),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.03;
  group.add(shadowPlane);

  group.add(spoilerLip, spoilerGT, liveryCenter, liverySide);

  const handle: VehicleModelHandle = {
    group,
    spec,
    paintMaterials,
    rimMaterials,
    underglowMat,
    underglowPlane,
    underglowBars,
    wheels,
    frontSteerPivots,
    spoilerLip,
    spoilerGT,
    liveryCenter,
    liverySide,
    nitroFlames,
    brakeLightsMat,
    shadowPlane,
  };

  applyVehicleConfig(handle, config);
  return handle;
}

export function applyVehicleConfig(handle: VehicleModelHandle, config: VehicleConfig): void {
  const { paintMaterials, rimMaterials, underglowMat, underglowPlane, underglowBars, spoilerLip, spoilerGT, liveryCenter, liverySide } = handle;

  // Paint & Finish (keeps crisp flat-shaded low-poly facets across all finishes)
  paintMaterials.forEach((m) => {
    m.color.set(config.bodyColor);
    m.flatShading = true;
    if (config.finish === 'metallic') {
      m.metalness = 0.62;
      m.roughness = 0.28;
      m.clearcoat = 0.85;
      m.clearcoatRoughness = 0.14;
    } else if (config.finish === 'matte') {
      m.metalness = 0.08;
      m.roughness = 0.48;
      m.clearcoat = 0.18;
      m.clearcoatRoughness = 0.42;
    } else {
      // chrome
      m.metalness = 0.96;
      m.roughness = 0.12;
      m.clearcoat = 1.0;
      m.clearcoatRoughness = 0.05;
    }
    m.needsUpdate = true;
  });

  // Rim Style
  const rimOpt = RIM_OPTIONS.find((r) => r.id === config.rimStyle) || RIM_OPTIONS[0];
  rimMaterials.forEach((m) => {
    m.color.set(rimOpt.hex);
    m.emissive.set(config.rimStyle === 'cyan' ? 0x06d6e8 : config.rimStyle === 'crimson' ? 0x991b1b : 0x000000);
    m.emissiveIntensity = config.rimStyle === 'cyan' ? 0.5 : config.rimStyle === 'crimson' ? 0.35 : 0;
  });

  // Underglow
  if (config.underglow === 'none') {
    underglowPlane.visible = false;
    underglowBars.forEach((b) => (b.visible = false));
  } else {
    underglowMat.color.set(config.underglow);
    (underglowPlane.material as THREE.MeshBasicMaterial).color.set(config.underglow);
    underglowPlane.visible = true;
    underglowBars.forEach((b) => (b.visible = true));
  }

  // Spoilers
  spoilerLip.visible = config.spoiler === 'lip';
  spoilerGT.visible = config.spoiler === 'gt';

  // Livery
  liveryCenter.visible = config.livery === 'center';
  liverySide.visible = config.livery === 'side';
}

export interface PoliceOfficerHandle {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  head: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  shield: THREE.Group;
  pistol: THREE.Group;
  muzzleFlash: THREE.Mesh;
}

let cachedPoliceShieldLabelTex: THREE.CanvasTexture | null = null;
function getPoliceShieldLabelTexture(): THREE.CanvasTexture {
  if (cachedPoliceShieldLabelTex) return cachedPoliceShieldLabelTex;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '800 108px "Inter", "Arial", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('POLICE', canvas.width / 2, canvas.height / 2 + 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cachedPoliceShieldLabelTex = tex;
  return tex;
}

/**
 * Low-poly two-tone semi-automatic pistol matching reference:
 * slate-gray slide with diagonal rear serrations, ejection port, hammer,
 * front/rear sights, charcoal frame, angular trigger guard, curved trigger,
 * and 4 horizontal rubber grip ribs. Barrel points along +Z.
 */
export function createPolicePistolModel(): THREE.Group {
  const gun = new THREE.Group();
  const slideMat = new THREE.MeshStandardMaterial({
    color: 0x707783,
    roughness: 0.42,
    metalness: 0.56,
    flatShading: true,
  });
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x3c4048,
    roughness: 0.58,
    metalness: 0.35,
    flatShading: true,
  });
  const recessMat = new THREE.MeshStandardMaterial({
    color: 0x474c56,
    roughness: 0.6,
    metalness: 0.35,
    flatShading: true,
  });
  const darkGripMat = new THREE.MeshStandardMaterial({
    color: 0x1d2026,
    roughness: 0.82,
    metalness: 0.15,
    flatShading: true,
  });

  // Slide body (rear block, top-recessed ejection port section, front muzzle block)
  const slideRear = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.072, 0.14), slideMat);
  slideRear.position.set(0, 0.056, -0.07);
  slideRear.castShadow = true;
  gun.add(slideRear);

  const slideMid = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.062, 0.095), slideMat);
  slideMid.position.set(0, 0.051, 0.045);
  gun.add(slideMid);

  const ejectionPort = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.022, 0.068), recessMat);
  ejectionPort.position.set(0, 0.074, 0.052);
  gun.add(ejectionPort);

  const slideFront = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.072, 0.115), slideMat);
  slideFront.position.set(0, 0.056, 0.148);
  slideFront.castShadow = true;
  gun.add(slideFront);

  // Subtle chamfered slide spine ridge
  const slideSpine = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.012, 0.32), slideMat);
  slideSpine.position.set(0, 0.093, 0.032);
  gun.add(slideSpine);

  // 4 diagonal rear slide serrations on both sides
  for (let i = 0; i < 4; i++) {
    const zPos = -0.108 + i * 0.022;
    const serrL = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.048, 0.009), darkGripMat);
    serrL.position.set(-0.034, 0.056, zPos);
    serrL.rotation.x = 0.36;
    const serrR = serrL.clone();
    serrR.position.x = 0.034;
    gun.add(serrL, serrR);
  }

  // Rear sight, angled front blade sight, protruding hammer & dark barrel tip
  const rearSight = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.018, 0.018), slideMat);
  rearSight.position.set(0, 0.098, -0.115);
  const frontSight = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.032), frameMat);
  frontSight.position.set(0, 0.097, 0.168);
  frontSight.rotation.x = -0.22;
  const hammer = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 6), recessMat);
  hammer.rotation.z = Math.PI / 2;
  hammer.position.set(0, 0.072, -0.146);
  const barrelTip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 6), darkGripMat);
  barrelTip.rotation.x = Math.PI / 2;
  barrelTip.position.set(0, 0.06, 0.214);
  gun.add(rearSight, frontSight, hammer, barrelTip);

  // Lower charcoal receiver & under-rail dust cover
  const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.046, 0.28), frameMat);
  receiver.position.set(0, 0.008, -0.005);
  receiver.castShadow = true;
  gun.add(receiver);

  const railBlock = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.024, 0.072), frameMat);
  railBlock.position.set(0, 0.014, 0.17);
  gun.add(railBlock);

  // Angular trigger guard + front finger hook + curved dark trigger
  const guardBottom = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.016, 0.096), frameMat);
  guardBottom.position.set(0, -0.062, 0.006);
  guardBottom.rotation.x = -0.12;
  const guardFront = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.056, 0.016), frameMat);
  guardFront.position.set(0, -0.036, 0.056);
  guardFront.rotation.x = 0.28;
  const guardLip = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.022, 0.022), frameMat);
  guardLip.position.set(0, -0.056, 0.058);
  guardLip.rotation.x = -0.4;
  const trigger = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.042, 0.012), darkGripMat);
  trigger.position.set(0, -0.03, -0.006);
  trigger.rotation.x = -0.42;
  gun.add(guardBottom, guardFront, guardLip, trigger);

  // Angled pistol grip + 4 horizontal rubber grip ribs on front strap
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.175, 0.082), frameMat);
  grip.position.set(0, -0.092, -0.088);
  grip.rotation.x = -0.26;
  grip.castShadow = true;
  gun.add(grip);

  const gripBase = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.018, 0.09), frameMat);
  gripBase.position.set(0, -0.178, -0.112);
  gripBase.rotation.x = -0.26;
  gun.add(gripBase);

  for (let i = 0; i < 4; i++) {
    const t = i / 3;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.018, 0.026), darkGripMat);
    rib.position.set(0, -0.068 - t * 0.088, -0.044 - t * 0.024);
    rib.rotation.x = -0.26;
    gun.add(rib);
  }

  return gun;
}

// Cached geometries & materials for the low-poly faceted bullet cartridge
// (matching reference: octagonal brass casing with extractor groove & rim flange + copper-rose ogive nose).
let _bulletParts: {
  rimGeo: THREE.CylinderGeometry;
  grooveGeo: THREE.CylinderGeometry;
  caseGeo: THREE.CylinderGeometry;
  mouthGeo: THREE.CylinderGeometry;
  bandGeo: THREE.CylinderGeometry;
  shoulderGeo: THREE.CylinderGeometry;
  tipGeo: THREE.ConeGeometry;
  brassMat: THREE.MeshStandardMaterial;
  grooveMat: THREE.MeshStandardMaterial;
  copperMat: THREE.MeshStandardMaterial;
} | null = null;

function getBulletParts() {
  if (_bulletParts) return _bulletParts;
  const makeCyl = (rt: number, rb: number, h: number) => {
    const g = new THREE.CylinderGeometry(rt, rb, h, 8);
    g.rotateX(Math.PI / 2);
    return g;
  };
  const tipGeo = new THREE.ConeGeometry(0.025, 0.028, 8);
  tipGeo.rotateX(Math.PI / 2);

  _bulletParts = {
    rimGeo: makeCyl(0.044, 0.044, 0.015),
    grooveGeo: makeCyl(0.032, 0.032, 0.018),
    caseGeo: makeCyl(0.044, 0.044, 0.112),
    mouthGeo: makeCyl(0.0385, 0.044, 0.008),
    bandGeo: makeCyl(0.037, 0.0385, 0.038),
    shoulderGeo: makeCyl(0.025, 0.037, 0.038),
    tipGeo,
    brassMat: new THREE.MeshStandardMaterial({
      color: 0xd4c986,
      emissive: 0x3b3316,
      emissiveIntensity: 0.25,
      roughness: 0.48,
      metalness: 0.38,
      flatShading: true,
    }),
    grooveMat: new THREE.MeshStandardMaterial({
      color: 0xb5a866,
      roughness: 0.58,
      metalness: 0.35,
      flatShading: true,
    }),
    copperMat: new THREE.MeshStandardMaterial({
      color: 0xd88369,
      emissive: 0x5c2414,
      emissiveIntensity: 0.28,
      roughness: 0.46,
      metalness: 0.32,
      flatShading: true,
    }),
  };
  return _bulletParts;
}

/**
 * Low-poly octagonal bullet cartridge matching reference:
 * pale brass rim flange & extractor groove, straight 8-sided brass casing,
 * beveled mouth, and faceted salmon/copper-rose ogive nose pointing along +Z.
 */
export function createBulletModel(): THREE.Group {
  const p = getBulletParts();
  const bullet = new THREE.Group();

  const rim = new THREE.Mesh(p.rimGeo, p.brassMat);
  rim.position.z = -0.105;

  const groove = new THREE.Mesh(p.grooveGeo, p.grooveMat);
  groove.position.z = -0.089;

  const casing = new THREE.Mesh(p.caseGeo, p.brassMat);
  casing.position.z = -0.024;

  const mouth = new THREE.Mesh(p.mouthGeo, p.brassMat);
  mouth.position.z = 0.036;

  const band = new THREE.Mesh(p.bandGeo, p.copperMat);
  band.position.z = 0.058;

  const shoulder = new THREE.Mesh(p.shoulderGeo, p.copperMat);
  shoulder.position.z = 0.096;

  const tip = new THREE.Mesh(p.tipGeo, p.copperMat);
  tip.position.z = 0.129;

  bullet.add(rim, groove, casing, mouth, band, shoulder, tip);
  return bullet;
}

// Cached flat-shaded materials for the rusted broken car hulk matching user's reference image.
let _wreckMats: {
  rust: THREE.MeshStandardMaterial;
  tan: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  bumper: THREE.MeshStandardMaterial;
  cavity: THREE.MeshStandardMaterial;
  wheelDark: THREE.MeshStandardMaterial;
} | null = null;

function getWreckMats() {
  if (_wreckMats) return _wreckMats;
  _wreckMats = {
    rust: new THREE.MeshStandardMaterial({
      color: 0x826345, // Warm matte rusted brown body shell
      roughness: 0.94,
      metalness: 0.08,
      flatShading: true,
    }),
    tan: new THREE.MeshStandardMaterial({
      color: 0x9e8b6f, // Weathered khaki-tan oxidation patches & inner wheel wells
      roughness: 0.92,
      metalness: 0.06,
      flatShading: true,
    }),
    steel: new THREE.MeshStandardMaterial({
      color: 0xaab0bd, // Bare peeled light steel-gray metal patches & recessed grille
      roughness: 0.78,
      metalness: 0.16,
      flatShading: true,
    }),
    bumper: new THREE.MeshStandardMaterial({
      color: 0x25282c, // Matte charcoal-black lower bumper & trim
      roughness: 0.9,
      metalness: 0.15,
      flatShading: true,
    }),
    cavity: new THREE.MeshStandardMaterial({
      color: 0x6f5339, // Shaded interior rusted floor pan
      roughness: 0.96,
      metalness: 0.05,
      flatShading: true,
    }),
    wheelDark: new THREE.MeshStandardMaterial({
      color: 0x1e2024, // Dark tire arcs peeking inside the cabin arches & crooked wheels
      roughness: 0.92,
      metalness: 0.1,
      flatShading: true,
    }),
  };
  return _wreckMats;
}

function makeFlatPatch(
  pts: Array<[number, number]>,
  thickness: number,
  mat: THREE.Material
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    shape.lineTo(pts[i][0], pts[i][1]);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
  geo.rotateX(Math.PI / 2);
  return new THREE.Mesh(geo, mat);
}

/**
 * Hollow rusted-out broken car hulk matching reference:
 * warm rusted brown shell, khaki-tan and bare light-gray steel patches,
 * completely open/shattered windshield & side windows, hollow interior revealing
 * rounded tan inner wheel-well arches with black tire wedges, recessed wide
 * light-gray front grille bar, thick dark charcoal lower bumper, and crooked wheels.
 * Front faces +Z, base sits at y = 0.
 */
export function createBrokenCarModel(
  targetWidth = 1.98,
  targetLength = 4.55
): THREE.Group {
  const m = getWreckMats();
  const root = new THREE.Group();
  root.name = 'brokenCarShell';

  const body = new THREE.Group();
  root.add(body);

  // --- Lower dark charcoal bumpers & rocker skirt ---
  const lowerFloor = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.24, 4.38), m.bumper);
  lowerFloor.position.set(0, 0.26, 0);
  lowerFloor.castShadow = true;
  lowerFloor.receiveShadow = true;
  body.add(lowerFloor);

  const frontBumperLow = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.28, 0.44), m.bumper);
  frontBumperLow.position.set(0, 0.28, 2.08);
  frontBumperLow.castShadow = true;
  body.add(frontBumperLow);

  const rearBumperLow = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.30, 0.42), m.bumper);
  rearBumperLow.position.set(0, 0.30, -2.08);
  rearBumperLow.castShadow = true;
  body.add(rearBumperLow);

  // --- Front fascia with wide recessed light-gray grille bar ---
  const frontMid = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.14, 0.32), m.rust);
  frontMid.position.set(0, 0.46, 2.10);
  body.add(frontMid);

  const grilleRecess = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.22, 0.08), m.steel);
  grilleRecess.position.set(0, 0.62, 2.15);
  body.add(grilleRecess);

  const frontCheekL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.34), m.rust);
  frontCheekL.position.set(-0.85, 0.62, 2.05);
  frontCheekL.rotation.y = -0.18;
  const frontCheekR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.34), m.rust);
  frontCheekR.position.set(0.85, 0.62, 2.05);
  frontCheekR.rotation.y = 0.18;
  body.add(frontCheekL, frontCheekR);

  const frontBrow = new THREE.Mesh(new THREE.BoxGeometry(1.90, 0.14, 0.34), m.rust);
  frontBrow.position.set(0, 0.78, 2.04);
  frontBrow.rotation.x = 0.12;
  body.add(frontBrow);

  // --- Bent rusted front hood (slopes slightly forward toward +Z) ---
  const hoodGroup = new THREE.Group();
  hoodGroup.position.set(0, 0.68, 1.38);
  hoodGroup.rotation.x = 0.085;
  body.add(hoodGroup);

  const hoodBase = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.36, 1.46), m.rust);
  hoodBase.castShadow = true;
  hoodBase.receiveShadow = true;
  hoodGroup.add(hoodBase);

  // Crumpled hood lip edge across front
  const hoodLip = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.07, 0.16), m.rust);
  hoodLip.position.set(0, 0.18, 0.66);
  hoodLip.rotation.z = -0.02;
  hoodGroup.add(hoodLip);

  // Hood oxidation patches (flush on top of hoodBase where y = +0.18)
  // Viewer's right = +X, viewer's left = -X when looking at the front (+Z).
  const hoodTanPatch = makeFlatPatch(
    [
      [0.06, -0.52],
      [0.52, -0.40],
      [0.92, 0.02],
      [0.93, 0.56],
      [0.24, 0.62],
      [0.06, 0.14],
    ],
    0.032,
    m.tan
  );
  hoodTanPatch.position.set(0, 0.214, 0.14);
  hoodGroup.add(hoodTanPatch);

  // Bare steel triangle on front-right tip (+X, +Z)
  const hoodSteelCorner = makeFlatPatch(
    [
      [0.56, 0.44],
      [0.93, 0.16],
      [0.93, 0.62],
    ],
    0.036,
    m.steel
  );
  hoodSteelCorner.position.set(0, 0.218, 0.14);
  hoodGroup.add(hoodSteelCorner);

  // Weathered tan strip along windshield cowl (rear edge of hood, negative Z)
  const cowlTan = makeFlatPatch(
    [
      [-0.78, -0.68],
      [0.58, -0.68],
      [0.34, -0.44],
      [-0.18, -0.34],
      [-0.66, -0.48],
    ],
    0.03,
    m.tan
  );
  cowlTan.position.set(0, 0.214, 0.0);
  hoodGroup.add(cowlTan);

  // --- Side body walls & fenders (angled hollow cabin walls) ---
  for (const side of [-1, 1] as const) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 4.02), m.rust);
    sideWall.position.set(side * 0.90, 0.62, -0.02);
    sideWall.rotation.z = side * -0.08;
    sideWall.castShadow = true;
    sideWall.receiveShadow = true;
    body.add(sideWall);

    const sideBelt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 3.86), m.rust);
    sideBelt.position.set(side * 0.87, 0.88, -0.04);
    body.add(sideBelt);
  }

  // Bare light-gray steel patch on front-left fender (viewer's left = -X)
  const fenderSteelL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.92), m.steel);
  fenderSteelL.position.set(-0.91, 0.66, 1.48);
  fenderSteelL.rotation.z = 0.08;
  fenderSteelL.rotation.x = 0.06;
  body.add(fenderSteelL);

  // --- Hollow open cabin interior & iconic inner rounded wheel-well arches ---
  const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.10, 2.08), m.cavity);
  cabinFloor.position.set(0, 0.42, -0.20);
  cabinFloor.receiveShadow = true;
  body.add(cabinFloor);

  // Lower dashboard bulkhead ridge inside cabin base
  const dashBase = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.24, 0.34), m.rust);
  dashBase.position.set(0, 0.56, 0.62);
  body.add(dashBase);

  // Curved beige/tan inner wheel wells sticking into the hollow cabin (visible through open windshield!)
  const archGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.28, 9, 1, false, 0, Math.PI);
  archGeo.rotateZ(Math.PI / 2);
  const innerTireGeo = new THREE.CylinderGeometry(0.30, 0.30, 0.16, 8);
  innerTireGeo.rotateZ(Math.PI / 2);

  for (const side of [-1, 1] as const) {
    const well = new THREE.Mesh(archGeo, m.tan);
    well.position.set(side * 0.68, 0.47, -0.34);
    well.castShadow = true;
    body.add(well);

    const innerTire = new THREE.Mesh(innerTireGeo, m.wheelDark);
    innerTire.position.set(side * 0.54, 0.48, -0.34);
    body.add(innerTire);
  }

  // --- Rear trunk deck (rusted brown with subtle weathered patches) ---
  const rearDeck = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.46, 1.18), m.rust);
  rearDeck.position.set(0, 0.68, -1.62);
  rearDeck.rotation.x = -0.06;
  rearDeck.castShadow = true;
  rearDeck.receiveShadow = true;
  body.add(rearDeck);

  const rearBar = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.18, 0.08), m.steel);
  rearBar.position.set(0, 0.64, -2.20);
  body.add(rearBar);

  const trunkTan = makeFlatPatch(
    [
      [-0.65, -0.4],
      [0.25, -0.45],
      [0.10, 0.28],
      [-0.58, 0.22],
    ],
    0.03,
    m.tan
  );
  trunkTan.position.set(0, 0.92, -1.62);
  trunkTan.rotation.x = -0.06;
  body.add(trunkTan);

  // --- Hollow open greenhouse (pillars + roof panel, ZERO glass!) ---
  const addPillar = (
    x1: number,
    y1: number,
    z1: number,
    x2: number,
    y2: number,
    z2: number,
    thickness: number,
    mat: THREE.Material
  ) => {
    const p1 = new THREE.Vector3(x1, y1, z1);
    const p2 = new THREE.Vector3(x2, y2, z2);
    const len = p1.distanceTo(p2);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(thickness, len, thickness), mat);
    mesh.position.copy(p1).add(p2).multiplyScalar(0.5);
    const dir = new THREE.Vector3().subVectors(p2, p1).normalize();
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    mesh.castShadow = true;
    body.add(mesh);
  };

  // Left A-pillar (rusted brown), Right A-pillar (bare light-gray steel matching reference!)
  addPillar(-0.84, 0.88, 0.80, -0.74, 1.44, 0.26, 0.11, m.rust);
  addPillar(0.84, 0.88, 0.80, 0.74, 1.44, 0.26, 0.12, m.steel);

  // B-pillars & C-pillars (thin rusted/tan frame with open hollow side windows)
  addPillar(-0.84, 0.88, -0.22, -0.74, 1.44, -0.22, 0.08, m.tan);
  addPillar(0.84, 0.88, -0.22, 0.74, 1.44, -0.22, 0.08, m.steel);
  addPillar(-0.82, 0.88, -1.16, -0.74, 1.43, -0.84, 0.12, m.rust);
  addPillar(0.82, 0.88, -1.16, 0.74, 1.43, -0.84, 0.12, m.rust);

  // Roof panel (rusted brown) + front header + large irregular bare steel-gray patch!
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.09, 1.24), m.rust);
  roof.position.set(0, 1.44, -0.32);
  roof.castShadow = true;
  roof.receiveShadow = true;
  body.add(roof);

  const roofHeaderSteel = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.095, 0.14), m.steel);
  roofHeaderSteel.position.set(0.20, 1.44, 0.25);
  body.add(roofHeaderSteel);

  const roofSteelPatch = makeFlatPatch(
    [
      [-0.48, 0.18],
      [-0.24, 0.58],
      [0.24, 0.62],
      [0.74, 0.42],
      [0.74, -0.26],
      [0.12, -0.32],
      [-0.36, -0.18],
    ],
    0.032,
    m.steel
  );
  roofSteelPatch.position.set(0, 1.505, -0.32);
  body.add(roofSteelPatch);

  // Subtle side steel strip peeking along top right roof rail (+X)
  const rightRailSteel = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, 0.66), m.steel);
  rightRailSteel.position.set(0.75, 1.44, -0.02);
  body.add(rightRailSteel);

  // --- Crooked, sunken matte charcoal wheels ---
  const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.24, 8);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelCoords: Array<[number, number, number, number]> = [
    [-0.90, 0.32, 1.38, 0.14],
    [0.90, 0.30, 1.38, -0.16],
    [-0.90, 0.31, -1.36, -0.10],
    [0.90, 0.29, -1.36, 0.12],
  ];
  for (const [wx, wy, wz, tilt] of wheelCoords) {
    const w = new THREE.Mesh(wheelGeo, m.wheelDark);
    w.position.set(wx, wy, wz);
    w.rotation.z = tilt;
    w.castShadow = true;
    root.add(w);
  }

  // Scale uniformly to match the broken vehicle's footprint
  root.scale.set(targetWidth / 1.98, 1, targetLength / 4.55);
  return root;
}

/**
 * Low-poly 3D handheld weapon models for all 15 arsenal weapons.
 * Barrel points along +Z, top sights along +Y, grip anchored near (0, 0, 0).
 */
export function createWeaponModel(id: WeaponId): THREE.Group {
  if (id === 'pistol' || id === 'dualpistol') {
    const p = createPolicePistolModel();
    p.scale.setScalar(1.36);
    p.position.set(0, 0.05, 0.09);
    return p;
  }

  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x525a66, roughness: 0.42, metalness: 0.52, flatShading: true });
  const dark = new THREE.MeshStandardMaterial({ color: 0x262b34, roughness: 0.62, metalness: 0.28, flatShading: true });
  const steel = new THREE.MeshStandardMaterial({ color: 0x9aa6b5, roughness: 0.34, metalness: 0.62, flatShading: true });
  const wood = new THREE.MeshStandardMaterial({ color: 0x8e5630, roughness: 0.78, metalness: 0.05, flatShading: true });
  const olive = new THREE.MeshStandardMaterial({ color: 0x566a45, roughness: 0.72, metalness: 0.12, flatShading: true });

  const glow = (hex: number) =>
    new THREE.MeshBasicMaterial({ color: hex });
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    g.add(mesh);
    return mesh;
  };
  const cyl = (r1: number, r2: number, h: number, seg: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const geo = new THREE.CylinderGeometry(r1, r2, h, seg);
    geo.rotateX(Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    g.add(mesh);
    return mesh;
  };

  if (id === 'repulsor') {
    box(0.09, 0.095, 0.34, 0, 0.05, 0.08, steel);
    box(0.075, 0.06, 0.22, 0, 0.02, 0.02, dark);
    cyl(0.032, 0.032, 0.05, 8, 0, 0.055, 0.26, glow(0x22f0ff));
    box(0.096, 0.02, 0.16, 0, 0.095, 0.12, glow(0x22f0ff));
    box(0.055, 0.14, 0.07, 0, -0.06, -0.02, dark).rotation.x = -0.22;
  } else if (id === 'smg') {
    box(0.075, 0.10, 0.38, 0, 0.06, 0.08, metal);
    box(0.045, 0.03, 0.26, 0, 0.12, 0.08, dark); // top rail
    cyl(0.02, 0.02, 0.18, 6, 0, 0.075, 0.34, dark); // barrel
    box(0.045, 0.18, 0.06, 0, -0.07, 0.14, dark).rotation.x = 0.2; // mag
    box(0.055, 0.14, 0.065, 0, -0.06, -0.04, dark).rotation.x = -0.22; // grip
    box(0.04, 0.06, 0.20, 0, 0.06, -0.20, metal); // folded stock
  } else if (id === 'shotgun') {
    box(0.08, 0.10, 0.42, 0, 0.06, 0.04, dark);
    cyl(0.024, 0.024, 0.56, 7, 0, 0.09, 0.42, steel); // barrel
    cyl(0.02, 0.02, 0.42, 7, 0, 0.04, 0.34, metal); // mag tube
    box(0.082, 0.07, 0.22, 0, 0.035, 0.34, wood); // pump forend
    box(0.065, 0.14, 0.32, 0, 0.01, -0.30, wood).rotation.x = -0.15; // stock
  } else if (id === 'autoshotgun') {
    box(0.095, 0.12, 0.48, 0, 0.065, 0.08, metal);
    cyl(0.034, 0.034, 0.40, 8, 0, 0.085, 0.42, dark); // shrouded barrel
    cyl(0.11, 0.11, 0.09, 10, 0, -0.07, 0.18, dark); // drum mag
    box(0.06, 0.15, 0.07, 0, -0.07, -0.04, dark).rotation.x = -0.22;
    box(0.07, 0.12, 0.26, 0, 0.04, -0.28, metal);
    box(0.055, 0.03, 0.16, 0, 0.13, 0.12, glow(0xf97316));
  } else if (id === 'carbine') {
    // Detailed low-poly FN SCAR-H battle rifle (inspired by Kristian M's Scar-H on Poly Pizza)
    const tan = new THREE.MeshStandardMaterial({ color: 0xc9ab76, roughness: 0.62, metalness: 0.14, flatShading: true });
    const tanDark = new THREE.MeshStandardMaterial({ color: 0xa68754, roughness: 0.68, metalness: 0.12, flatShading: true });
    // Upper receiver & side rails
    box(0.078, 0.088, 0.56, 0, 0.076, 0.14, tan);
    box(0.092, 0.022, 0.22, 0, 0.068, 0.30, dark); // left/right handguard rails
    box(0.036, 0.018, 0.60, 0, 0.128, 0.16, dark); // full-length top Picatinny rail
    // Lower receiver & magwell
    box(0.064, 0.068, 0.34, 0, 0.016, 0.08, tanDark);
    // Signature straight 7.62×51 magazine + dark floorplate
    box(0.044, 0.18, 0.085, 0, -0.09, 0.18, tanDark).rotation.x = 0.08;
    box(0.048, 0.022, 0.09, 0, -0.18, 0.187, dark).rotation.x = 0.08;
    // Pistol grip & angled tactical foregrip
    box(0.05, 0.15, 0.068, 0, -0.065, -0.03, dark).rotation.x = -0.24;
    box(0.042, 0.095, 0.05, 0, -0.026, 0.34, dark).rotation.x = 0.38;
    // Front gas block, extended fluted barrel & multi-port muzzle brake
    box(0.056, 0.072, 0.09, 0, 0.078, 0.46, dark);
    cyl(0.02, 0.02, 0.28, 7, 0, 0.074, 0.56, steel);
    cyl(0.026, 0.024, 0.065, 7, 0, 0.074, 0.71, dark);
    // Flip-up iron sights (front & rear)
    box(0.024, 0.042, 0.028, 0, 0.132, 0.46, dark);
    box(0.03, 0.032, 0.032, 0, 0.152, -0.10, dark);
    // Holographic optic hood + glowing amber reticle window
    box(0.056, 0.052, 0.11, 0, 0.162, 0.08, dark);
    box(0.042, 0.028, 0.012, 0, 0.162, 0.138, glow(0xfbbf24));
    // Side charging handle (visible on camera-facing side!)
    box(0.048, 0.02, 0.026, -0.056, 0.086, 0.18, steel);
    // Iconic SCAR-H folding "boot" buttstock with cheek riser & rubber pad
    box(0.062, 0.095, 0.055, 0, 0.06, -0.16, dark); // hinge knuckle
    box(0.064, 0.11, 0.26, 0, 0.045, -0.29, tan); // stock body
    box(0.056, 0.038, 0.18, 0, 0.106, -0.25, tanDark); // raised cheek riser
    box(0.066, 0.135, 0.035, 0, 0.025, -0.42, dark); // angled buttpad
  } else if (id === 'akrifle') {
    box(0.076, 0.105, 0.46, 0, 0.06, 0.08, metal);
    box(0.07, 0.085, 0.28, 0, 0.055, 0.38, wood); // wood handguard
    cyl(0.018, 0.018, 0.30, 6, 0, 0.07, 0.58, dark); // barrel
    cyl(0.014, 0.014, 0.22, 6, 0, 0.115, 0.40, metal); // gas tube
    box(0.046, 0.22, 0.075, 0, -0.09, 0.18, steel).rotation.x = 0.38; // banana mag
    box(0.052, 0.14, 0.068, 0, -0.06, -0.04, wood).rotation.x = -0.24;
    box(0.065, 0.125, 0.32, 0, 0.02, -0.28, wood).rotation.x = -0.14;
  } else if (id === 'beam') {
    box(0.09, 0.11, 0.44, 0, 0.06, 0.08, steel);
    box(0.032, 0.045, 0.46, -0.032, 0.07, 0.42, dark); // twin rail L
    box(0.032, 0.045, 0.46, 0.032, 0.07, 0.42, dark); // twin rail R
    box(0.035, 0.035, 0.50, 0, 0.07, 0.40, glow(0x34d399)); // glowing core
    box(0.055, 0.15, 0.07, 0, -0.06, -0.04, dark).rotation.x = -0.22;
    box(0.07, 0.12, 0.26, 0, 0.04, -0.24, metal);
  } else if (id === 'sniper') {
    box(0.08, 0.10, 0.48, 0, 0.06, 0.04, dark);
    cyl(0.02, 0.024, 0.78, 7, 0, 0.08, 0.62, steel); // long rail barrel
    cyl(0.038, 0.034, 0.30, 8, 0, 0.155, 0.12, metal); // large scope
    cyl(0.03, 0.03, 0.02, 8, 0, 0.155, 0.275, glow(0xa78bfa)); // scope lens
    box(0.045, 0.03, 0.24, 0, 0.11, 0.46, glow(0xa78bfa)); // rail glow
    box(0.055, 0.15, 0.068, 0, -0.06, -0.06, dark).rotation.x = -0.22;
    box(0.07, 0.14, 0.34, 0, 0.035, -0.32, dark); // heavy stock
  } else if (id === 'flamer') {
    box(0.11, 0.12, 0.46, 0, 0.06, 0.12, dark);
    cyl(0.042, 0.042, 0.36, 8, 0, 0.08, 0.46, steel); // wide nozzle
    cyl(0.055, 0.055, 0.24, 8, 0, -0.07, 0.18, new THREE.MeshStandardMaterial({ color: 0xd9480f, roughness: 0.45, metalness: 0.2, flatShading: true })); // fuel tank
    cyl(0.026, 0.026, 0.05, 6, 0, 0.08, 0.66, glow(0xfb923c)); // pilot flame
    box(0.06, 0.15, 0.07, 0, -0.06, -0.04, dark).rotation.x = -0.22;
    box(0.075, 0.11, 0.22, 0, 0.04, -0.20, metal);
  } else if (id === 'plasma') {
    box(0.14, 0.15, 0.52, 0, 0.07, 0.12, metal);
    cyl(0.075, 0.058, 0.26, 8, 0, 0.08, 0.46, dark); // emitter dish
    cyl(0.06, 0.06, 0.08, 8, 0, 0.08, 0.26, glow(0xff6b4a)); // energy coil
    cyl(0.06, 0.06, 0.08, 8, 0, 0.08, 0.38, glow(0xff6b4a));
    box(0.06, 0.16, 0.075, 0, -0.07, -0.05, dark).rotation.x = -0.22;
    box(0.09, 0.13, 0.24, 0, 0.05, -0.22, dark);
  } else if (id === 'grenadelauncher') {
    box(0.10, 0.12, 0.30, 0, 0.06, -0.02, dark);
    cyl(0.115, 0.115, 0.18, 8, 0, 0.065, 0.18, metal); // revolving drum
    cyl(0.048, 0.048, 0.30, 8, 0, 0.09, 0.38, dark); // wide launcher tube
    cyl(0.038, 0.038, 0.02, 8, 0, 0.09, 0.535, glow(0x84cc16));
    box(0.058, 0.15, 0.072, 0, -0.06, -0.08, dark).rotation.x = -0.22;
    box(0.07, 0.12, 0.26, 0, 0.035, -0.28, olive);
  } else if (id === 'minigun') {
    box(0.15, 0.16, 0.36, 0, 0.06, 0.08, dark);
    box(0.05, 0.06, 0.22, 0, 0.17, 0.10, steel); // carry handle
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      cyl(0.016, 0.016, 0.62, 6, Math.cos(a) * 0.048, 0.07 + Math.sin(a) * 0.048, 0.52, steel);
    }
    cyl(0.072, 0.072, 0.04, 8, 0, 0.07, 0.72, glow(0xfacc15)); // barrel clamp
    box(0.13, 0.16, 0.20, 0.11, -0.06, 0.14, olive); // ammo box
    box(0.06, 0.14, 0.075, 0, -0.06, -0.06, dark);
  } else if (id === 'rocket') {
    cyl(0.078, 0.078, 1.06, 8, 0, 0.12, 0.14, olive); // shoulder tube
    cyl(0.105, 0.078, 0.16, 8, 0, 0.12, -0.44, dark); // exhaust cone
    cyl(0.085, 0.085, 0.08, 8, 0, 0.12, 0.66, dark); // muzzle ring
    const warhead = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.24, 8), glow(0xfb7185));
    warhead.rotation.x = Math.PI / 2;
    warhead.position.set(0, 0.12, 0.78);
    g.add(warhead); // protruding rocket warhead!
    box(0.055, 0.16, 0.07, 0, -0.02, 0.02, dark); // pistol grip
    box(0.04, 0.08, 0.05, -0.08, 0.19, 0.28, dark); // side sight
  }

  return g;
}

/**
 * Low-poly matte-black ballistic POLICE riot shield matching reference:
 * arched polygonal top, chamfered bottom corners, real rectangular viewport hole
 * with tinted ballistic glass, side mounting lugs, rear grip bar, and crisp white
 * "POLICE" stencil text below the window. Front face points along +Z.
 */
export function createPoliceShieldModel(): THREE.Group {
  const shield = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x15181d,
    roughness: 0.62,
    metalness: 0.28,
    flatShading: true,
  });
  const lugMat = new THREE.MeshStandardMaterial({
    color: 0x22262e,
    roughness: 0.55,
    metalness: 0.42,
    flatShading: true,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x8db0c4,
    roughness: 0.14,
    metalness: 0.5,
    transparent: true,
    opacity: 0.34,
  });

  // Polygonal arched silhouette with chamfered bottom corners
  const shape = new THREE.Shape();
  const hw = 0.33;
  shape.moveTo(-0.24, -0.58);
  shape.lineTo(0.24, -0.58);
  shape.lineTo(hw, -0.49);
  shape.lineTo(hw, 0.44);
  shape.lineTo(0.22, 0.55);
  shape.lineTo(0, 0.6);
  shape.lineTo(-0.22, 0.55);
  shape.lineTo(-hw, 0.44);
  shape.lineTo(-hw, -0.49);
  shape.closePath();

  // Rectangular ballistic viewport cutout near top
  const hole = new THREE.Path();
  hole.moveTo(-0.17, 0.3);
  hole.lineTo(0.17, 0.3);
  hole.lineTo(0.17, 0.44);
  hole.lineTo(-0.17, 0.44);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.044,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 1,
    curveSegments: 2,
  });
  geo.center();
  const plate = new THREE.Mesh(geo, bodyMat);
  plate.castShadow = true;
  plate.receiveShadow = true;
  shield.add(plate);

  // Subtle vertical raised center armor spine for 3-facet look
  const spineLower = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.84, 0.008), lugMat);
  spineLower.position.set(0, -0.14, 0.028);
  shield.add(spineLower);

  // Tinted ballistic glass inside the viewport slot
  const visorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.145), visorMat);
  visorGlass.position.set(0, 0.36, 0.002);
  shield.add(visorGlass);

  // Crisp white "POLICE" stencil text flush on the front face right under the viewport
  const labelMat = new THREE.MeshBasicMaterial({
    map: getPoliceShieldLabelTexture(),
    transparent: true,
    depthWrite: false,
  });
  const labelPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.21), labelMat);
  labelPlane.position.set(0, 0.14, 0.036);
  shield.add(labelPlane);

  // Two small mounting lugs on each side edge
  for (const sy of [-0.04, 0.22]) {
    const lugL = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.058, 0.048), lugMat);
    lugL.position.set(-hw - 0.01, sy, 0);
    const lugR = lugL.clone();
    lugR.position.x = hw + 0.01;
    shield.add(lugL, lugR);
  }

  // Rear forearm handle & horizontal grip bar
  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.085), lugMat);
  handle.position.set(0, 0.08, -0.055);
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.075), lugMat);
  strap.position.set(0, -0.1, -0.05);
  shield.add(handle, strap);

  return shield;
}

/**
 * Articulated uniformed policeman holding the black POLICE riot shield in his
 * left hand and aiming the two-tone semi-automatic pistol in his right hand.
 */
export function createPoliceOfficerModel(shadowTex: THREE.CanvasTexture): PoliceOfficerHandle {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const uniformMat = new THREE.MeshStandardMaterial({ color: 0x243b63, roughness: 0.72, flatShading: true });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1b2944, roughness: 0.78, flatShading: true });
  const vestMat = new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.68, metalness: 0.2, flatShading: true });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x13161b, roughness: 0.55, flatShading: true });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a87e, roughness: 0.68, flatShading: true });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x18253d, roughness: 0.62, flatShading: true });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd9b24c, roughness: 0.35, metalness: 0.72 });
  const badgeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.85 });

  // Legs with tactical combat boots
  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.78, 0.19), pantsMat);
  leftLeg.position.set(-0.13, 0.42, 0);
  leftLeg.castShadow = true;
  const leftBoot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.27), bootMat);
  leftBoot.position.set(0, -0.34, 0.04);
  leftLeg.add(leftBoot);

  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.78, 0.19), pantsMat);
  rightLeg.position.set(0.13, 0.42, 0);
  rightLeg.castShadow = true;
  const rightBoot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.27), bootMat);
  rightBoot.position.set(0, -0.34, 0.04);
  rightLeg.add(rightBoot);
  bodyGroup.add(leftLeg, rightLeg);

  // Duty belt + silver buckle + side pouches
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.31), bootMat);
  belt.position.set(0, 0.84, 0);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.075, 0.04), badgeMat);
  buckle.position.set(0, 0.84, 0.155);
  const pouchL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.12), bootMat);
  pouchL.position.set(-0.26, 0.82, 0.02);
  const holsterR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.11), bootMat);
  holsterR.position.set(0.26, 0.78, 0.02);
  bodyGroup.add(belt, buckle, pouchL, holsterR);

  // Navy shirt torso + black ballistic tactical vest + silver police chest badge
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.56, 0.28), uniformMat);
  torso.position.set(0, 1.15, 0);
  torso.castShadow = true;
  bodyGroup.add(torso);

  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.51, 0.44, 0.32), vestMat);
  vest.position.set(0, 1.14, 0.01);
  vest.castShadow = true;
  bodyGroup.add(vest);

  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.095, 0.025), badgeMat);
  badge.position.set(-0.13, 1.24, 0.175);
  bodyGroup.add(badge);

  const patchL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.15), goldMat);
  patchL.position.set(-0.21, 1.44, 0);
  const patchR = patchL.clone();
  patchR.position.x = 0.21;
  bodyGroup.add(patchL, patchR);

  // Head + neck + eyes + classic peaked police cap
  const head = new THREE.Group();
  head.position.set(0, 1.56, 0);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.12, 6), skinMat);
  neck.position.set(0, -0.09, 0);
  const face = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.28, 0.27), skinMat);
  face.castShadow = true;
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.028, 0.02), bootMat);
  eyeL.position.set(-0.06, 0.025, 0.138);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.06;

  // Peaked police cap with glossy visor brim, gold band, and silver emblem
  const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.11, 8), capMat);
  capCrown.position.set(0, 0.185, -0.01);
  capCrown.castShadow = true;
  const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.166, 0.166, 0.032, 8), goldMat);
  capBand.position.set(0, 0.142, 0);
  const capBrim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.024, 0.17), bootMat);
  capBrim.position.set(0, 0.126, 0.155);
  capBrim.rotation.x = 0.16;
  const capCrest = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.06, 0.025), badgeMat);
  capCrest.position.set(0, 0.185, 0.162);
  head.add(neck, face, eyeL, eyeR, capCrown, capBand, capBrim, capCrest);
  bodyGroup.add(head);

  // Left arm carrying the black POLICE ballistic riot shield forward!
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.32, 1.34, 0);
  const leftSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.48, 0.15), uniformMat);
  leftSleeve.position.set(0, -0.18, 0.12);
  leftSleeve.rotation.x = -1.05;
  leftSleeve.castShadow = true;
  const leftHand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.11), skinMat);
  leftHand.position.set(0, -0.32, 0.34);
  const shield = createPoliceShieldModel();
  shield.position.set(0.14, -0.28, 0.48);
  leftArm.add(leftSleeve, leftHand, shield);
  bodyGroup.add(leftArm);

  // Right arm aiming the two-tone semi-auto pistol around the right edge of the shield!
  const rightArm = new THREE.Group();
  rightArm.position.set(0.32, 1.34, 0);
  const rightSleeve = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.5, 0.15), uniformMat);
  rightSleeve.position.set(0, -0.05, 0.22);
  rightSleeve.rotation.x = -1.48;
  rightSleeve.castShadow = true;
  const rightHand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.11), skinMat);
  rightHand.position.set(0, -0.04, 0.48);
  const pistol = createPolicePistolModel();
  pistol.position.set(0, 0.015, 0.56);
  pistol.scale.setScalar(1.18);
  const muzzleFlash = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.32, 6),
    new THREE.MeshBasicMaterial({ color: 0xffd166 })
  );
  muzzleFlash.rotation.x = Math.PI / 2;
  muzzleFlash.position.set(0, 0.075, 0.88);
  muzzleFlash.visible = false;
  rightArm.add(rightSleeve, rightHand, pistol, muzzleFlash);
  bodyGroup.add(rightArm);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.45, 1.45),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.5 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.04;
  group.add(shadow);

  return { group, bodyGroup, head, leftLeg, rightLeg, leftArm, rightArm, shield, pistol, muzzleFlash };
}

export interface CivilianHandle {
  group: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
}

const CIV_SHIRTS = [0xff6b6b, 0x4ecdc4, 0xffe66d, 0xf7fff7, 0xff9f1c, 0x5c7cfa, 0xf06595];
const CIV_SHORTS = [0x2b2d42, 0x4a5568, 0xd4a373, 0x1d3557, 0x6c757d];
const CIV_SKINS = [0xf1c27d, 0xe0ac69, 0xc68642, 0x8d5524, 0xffdbac];

export function createCivilianModel(seed: number): CivilianHandle {
  const group = new THREE.Group();
  const shirtMat = new THREE.MeshStandardMaterial({ color: CIV_SHIRTS[seed % CIV_SHIRTS.length], roughness: 0.8 });
  const shortsMat = new THREE.MeshStandardMaterial({ color: CIV_SHORTS[seed % CIV_SHORTS.length], roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: CIV_SKINS[seed % CIV_SKINS.length], roughness: 0.72 });

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.65, 0.16), shortsMat);
  leftLeg.position.set(-0.1, 0.325, 0);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.65, 0.16), shortsMat);
  rightLeg.position.set(0.1, 0.325, 0);
  group.add(leftLeg, rightLeg);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.24), shirtMat);
  torso.position.set(0, 0.92, 0);
  torso.castShadow = true;
  group.add(torso);

  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.48, 0.12), skinMat);
  leftArm.position.set(-0.28, 0.94, 0);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.48, 0.12), skinMat);
  rightArm.position.set(0.28, 0.94, 0);
  group.add(leftArm, rightArm);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.26), skinMat);
  head.position.set(0, 1.38, 0);
  head.castShadow = true;
  group.add(head);

  const glasses = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.06, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.2, metalness: 0.7 })
  );
  glasses.position.set(0, 1.4, 0.13);
  group.add(glasses);

  return { group, leftLeg, rightLeg, leftArm, rightArm };
}

export interface SnowChildHandle {
  group: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  heldSnowball: THREE.Mesh;
}

const CHILD_COATS = [0xc9423a, 0x2b7a9e, 0xd99a26, 0x6b4d8a, 0x2e7d5f, 0xd96b43];
const CHILD_HATS = [0xf2c94c, 0xe85d75, 0x56ccf2, 0xedf2f7, 0xf2994a, 0x6fcf97];
const CHILD_PANTS = [0x2a3342, 0x3b4252, 0x4a3d31, 0x263845];
const CHILD_SKINS = [0xd8b18a, 0xc99c72, 0xe2be98, 0xb88b61];

export function createSnowChildModel(seed: number, shadowTex: THREE.CanvasTexture): SnowChildHandle {
  const group = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({
    color: CHILD_COATS[seed % CHILD_COATS.length],
    roughness: 0.82,
    flatShading: true,
  });
  const hatMat = new THREE.MeshStandardMaterial({
    color: CHILD_HATS[seed % CHILD_HATS.length],
    roughness: 0.9,
    flatShading: true,
  });
  const pantMat = new THREE.MeshStandardMaterial({
    color: CHILD_PANTS[seed % CHILD_PANTS.length],
    roughness: 0.88,
    flatShading: true,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: CHILD_SKINS[seed % CHILD_SKINS.length],
    roughness: 0.72,
    flatShading: true,
  });
  const bootMat = new THREE.MeshStandardMaterial({
    color: 0x23262b,
    roughness: 0.86,
    flatShading: true,
  });
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8fc,
    roughness: 0.9,
    flatShading: true,
  });

  // Soft contact shadow so child sits flush on snow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.75, 0.75),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.5, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  group.add(shadow);

  // Articulated legs pivoted at hip (y = 0.42)
  const makeLeg = (x: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(x, 0.42, 0);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.34, 6), pantMat);
    leg.position.y = -0.17;
    leg.castShadow = true;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.16), bootMat);
    boot.position.set(0, -0.37, 0.025);
    boot.castShadow = true;
    legPivot.add(leg, boot);
    return legPivot;
  };
  const leftLeg = makeLeg(-0.09);
  const rightLeg = makeLeg(0.09);
  group.add(leftLeg, rightLeg);

  // Padded winter jacket / short pheran-style coat (total child height ~1.18m)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.215, 0.42, 7), coatMat);
  torso.scale.set(1.12, 1, 0.84);
  torso.position.set(0, 0.62, 0);
  torso.castShadow = true;
  group.add(torso);

  // Fluffy scarf around neck with little back tail
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.042, 6, 8), hatMat);
  scarf.rotation.x = Math.PI / 2;
  scarf.position.set(0, 0.83, 0);
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.22, 0.03), hatMat);
  scarfTail.position.set(0.07, 0.72, -0.16);
  scarfTail.rotation.x = 0.25;
  group.add(scarf, scarfTail);

  // Articulated arms pivoted at shoulders (y = 0.77)
  const makeArm = (x: number, withSnowball: boolean) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(x, 0.77, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.048, 0.28, 6), coatMat);
    sleeve.position.y = -0.14;
    sleeve.castShadow = true;
    const mitten = new THREE.Mesh(new THREE.IcosahedronGeometry(0.055, 0), hatMat);
    mitten.position.y = -0.29;
    armPivot.add(sleeve, mitten);
    let ball: THREE.Mesh | null = null;
    if (withSnowball) {
      ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09, 0), snowMat);
      ball.position.set(0, -0.35, 0.07);
      ball.visible = false;
      armPivot.add(ball);
    }
    return { armPivot, ball };
  };
  const left = makeArm(-0.22, false);
  const right = makeArm(0.22, true);
  group.add(left.armPivot, right.armPivot);

  // Expressive oversized low-poly child head
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 1), skinMat);
  head.position.set(0, 0.99, 0.01);
  head.castShadow = true;
  group.add(head);

  // Rosy cold-weather cheeks & tiny dark eyes
  const cheekMat = new THREE.MeshBasicMaterial({ color: 0xe28a82 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1a1a1d });
  [-0.058, 0.058].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, 0.02), eyeMat);
    eye.position.set(ex, 1.0, 0.155);
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.02, 0.016), cheekMat);
    cheek.position.set(ex * 1.45, 0.955, 0.145);
    group.add(eye, cheek);
  });

  // Cozy knit beanie hat + white pom-pom
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.172, 0.065, 8), snowMat);
  hatBand.position.set(0, 1.07, 0);
  const hatTop = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.18, 8), hatMat);
  hatTop.position.set(0, 1.18, -0.01);
  hatTop.rotation.x = -0.18;
  hatTop.castShadow = true;
  const pom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.052, 0), snowMat);
  pom.position.set(0, 1.27, -0.045);
  group.add(hatBand, hatTop, pom);

  return {
    group,
    leftLeg,
    rightLeg,
    leftArm: left.armPivot,
    rightArm: right.armPivot,
    heldSnowball: right.ball!,
  };
}

export interface PoliceLightbarHandle {
  redMat: THREE.MeshStandardMaterial;
  blueMat: THREE.MeshStandardMaterial;
}

export function createPoliceCarModel(
  shadowTex: THREE.CanvasTexture
): { handle: VehicleModelHandle; lights: PoliceLightbarHandle } {
  const baseSpec = VEHICLE_SPECS.find((v) => v.id === 'sabre') || VEHICLE_SPECS[0];
  const spec: VehicleSpec = {
    ...baseSpec,
    name: 'Vice PD Cruiser',
    category: 'Patrol Sedan',
    baseSpeed: 42,
    baseAccel: 26,
    baseHandling: 2.55,
    baseArmor: 170,
    length: 4.55,
    width: 1.98,
    height: 1.46,
    wheelRadius: 0.37,
  };
  const group = new THREE.Group();

  const blackMat = new THREE.MeshPhysicalMaterial({
    color: 0x26282c, // Matte charcoal-black hood, trunk, bumpers & lower trim
    roughness: 0.62,
    metalness: 0.14,
    clearcoat: 0.15,
    flatShading: true,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xdce0e4, // Crisp light gray-white roof & side door panels
    roughness: 0.56,
    metalness: 0.08,
    flatShading: true,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x32353b, // Dark smoked flat-shaded glass
    roughness: 0.32,
    metalness: 0.28,
    flatShading: true,
  });
  const grilleMat = new THREE.MeshStandardMaterial({
    color: 0x9ca2a9, // Wide matte silver-gray faceted front grille
    roughness: 0.45,
    metalness: 0.42,
    flatShading: true,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xe6be82, // Warm amber-cream headlights matching reference
    emissive: 0xe5b970,
    emissiveIntensity: 0.55,
    roughness: 0.28,
    flatShading: true,
  });
  const brakeLightsMat = new THREE.MeshStandardMaterial({
    color: 0xd93832,
    emissive: 0xef4444,
    emissiveIntensity: 1.2,
    flatShading: true,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x191b1f,
    roughness: 0.9,
    metalness: 0.04,
    flatShading: true,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x33373e,
    roughness: 0.42,
    metalness: 0.55,
    flatShading: true,
  });
  const underglowMat = new THREE.MeshBasicMaterial({
    color: 0x3b82f6,
    transparent: true,
    opacity: 0.0,
  });

  const w = spec.width;
  const l = spec.length;
  const r = spec.wheelRadius;

  // Extrude helper: shape +X maps to +Z front, shape +Y maps to +Y up
  const addExtruded = (
    pts: [number, number][],
    widthVal: number,
    bevel: number,
    mat: THREE.Material,
    cast = true
  ): THREE.Mesh => {
    const sh = new THREE.Shape();
    pts.forEach(([sx, sy], i) => {
      if (i === 0) sh.moveTo(sx, sy);
      else sh.lineTo(sx, sy);
    });
    sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, {
      depth: widthVal,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 1,
    });
    geo.translate(0, 0, -widthVal / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.y = -Math.PI / 2;
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  // 1. Matte Charcoal-Black Lower Sedan Body (sloped curved nose -> flat trunk)
  addExtruded(
    [
      [2.16, 0.28],
      [2.28, 0.46],
      [2.2, 0.66],
      [1.92, 0.78],
      [1.04, 0.91],
      [-1.12, 0.94],
      [-1.98, 0.9],
      [-2.24, 0.8],
      [-2.26, 0.44],
      [-2.14, 0.24],
      [1.96, 0.24],
    ],
    w * 0.88,
    0.09,
    blackMat
  );

  // Subtle curved front nose bumper rounding
  const frontNose = new THREE.Mesh(new THREE.BoxGeometry(w * 0.82, 0.36, 0.3), blackMat);
  frontNose.position.set(0, 0.44, 2.18);
  group.add(frontNose);

  // 2. White Side Door Panels (classic black-and-white police sedan contrast!)
  [-1, 1].forEach((side) => {
    const doorSh = new THREE.Shape();
    doorSh.moveTo(0.84, 0.3);
    doorSh.lineTo(0.92, 0.88);
    doorSh.lineTo(-0.96, 0.91);
    doorSh.lineTo(-0.88, 0.3);
    doorSh.closePath();
    const dg = new THREE.ExtrudeGeometry(doorSh, { depth: 0.08, bevelEnabled: false });
    dg.translate(0, 0, -0.04);
    const dm = new THREE.Mesh(dg, whiteMat);
    dm.rotation.y = -Math.PI / 2;
    dm.position.x = side * (w * 0.46);
    group.add(dm);
  });

  // 3. Crisp Light Gray-White Upper Cabin & Roof Cap
  addExtruded(
    [
      [1.0, 0.89],
      [0.44, 1.4],
      [-0.58, 1.4],
      [-1.24, 0.92],
    ],
    w * 0.78,
    0.045,
    whiteMat
  );

  // Raked Dark Smoked Windshield & Rear Glass
  addExtruded(
    [
      [0.98, 0.91],
      [0.48, 1.37],
      [0.24, 1.37],
      [0.62, 0.91],
    ],
    w * 0.76,
    0.025,
    glassMat,
    false
  );
  addExtruded(
    [
      [-0.42, 1.37],
      [-0.56, 1.37],
      [-1.18, 0.93],
      [-0.9, 0.93],
    ],
    w * 0.75,
    0.025,
    glassMat,
    false
  );

  // Dark Smoked Side Windows framed cleanly inside the white pillars
  [-1, 1].forEach((side) => {
    const sw = new THREE.Shape();
    sw.moveTo(0.76, 0.92);
    sw.lineTo(0.38, 1.33);
    sw.lineTo(-0.5, 1.33);
    sw.lineTo(-0.98, 0.94);
    sw.closePath();
    const sg = new THREE.ExtrudeGeometry(sw, { depth: 0.05, bevelEnabled: false });
    sg.translate(0, 0, -0.025);
    const sm = new THREE.Mesh(sg, glassMat);
    sm.rotation.y = -Math.PI / 2;
    sm.position.x = side * (w * 0.405);
    group.add(sm);
  });

  // 4. Wide Silver-Gray Faceted Front Grille (with subtle V-dip matching reference!)
  const grilleSh = new THREE.Shape();
  grilleSh.moveTo(-0.48, 0.62);
  grilleSh.lineTo(0.48, 0.62);
  grilleSh.lineTo(0.42, 0.48);
  grilleSh.lineTo(0, 0.4);
  grilleSh.lineTo(-0.42, 0.48);
  grilleSh.closePath();
  const grilleGeo = new THREE.ExtrudeGeometry(grilleSh, {
    depth: 0.14,
    bevelEnabled: false,
  });
  grilleGeo.translate(0, 0, -0.07);
  const grilleMesh = new THREE.Mesh(grilleGeo, grilleMat);
  grilleMesh.position.set(0, 0, 2.28);
  group.add(grilleMesh);

  // 5. Warm Amber-Cream Low-Poly Headlights flanking the silver grille
  [-1, 1].forEach((side) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.17, 0.14), headlightMat);
    hl.position.set(side * 0.72, 0.56, 2.23);
    hl.rotation.y = side * 0.24;
    hl.rotation.z = side * -0.08;
    group.add(hl);
  });

  // Rear Taillights
  [-0.68, 0.68].forEach((tx) => {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.15, 0.1), brakeLightsMat);
    tl.position.set(tx, 0.64, -2.28);
    group.add(tl);
  });

  // 6. Matte-Black Angled Side Wing Mirrors on slim stalks
  [-1, 1].forEach((side) => {
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.06), blackMat);
    stalk.position.set(side * (w * 0.46), 0.96, 0.72);
    stalk.rotation.z = side * 0.25;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.12, 0.13), blackMat);
    cap.position.set(side * (w * 0.55), 1.0, 0.71);
    cap.rotation.y = side * -0.22;
    group.add(stalk, cap);
  });

  // 7. Signature Beveled 3-Section Roof Lightbar (Blue left / White center / Red right from front view!)
  const barGroup = new THREE.Group();
  const barPad = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.06, 0.34), blackMat);
  barPad.position.y = 0.02;
  barGroup.add(barPad);

  const blueMat = new THREE.MeshStandardMaterial({
    color: 0x4a86e8,
    emissive: 0x3b82f6,
    emissiveIntensity: 1.8,
    roughness: 0.25,
    flatShading: true,
  });
  const whiteBarMat = new THREE.MeshStandardMaterial({
    color: 0xeef2f6,
    emissive: 0xf8fafc,
    emissiveIntensity: 0.3,
    roughness: 0.3,
    flatShading: true,
  });
  const redMat = new THREE.MeshStandardMaterial({
    color: 0xe05a52,
    emissive: 0xef4444,
    emissiveIntensity: 1.8,
    roughness: 0.25,
    flatShading: true,
  });

  // When looking at front (+Z) of the car: +X is viewer's LEFT (Blue), -X is viewer's RIGHT (Red)!
  const blueLamp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.26), blueMat);
  blueLamp.position.set(0.28, 0.1, 0);
  const centerLamp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.26), whiteBarMat);
  centerLamp.position.set(0, 0.1, 0);
  const redLamp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.26), redMat);
  redLamp.position.set(-0.28, 0.1, 0);
  barGroup.add(blueLamp, centerLamp, redLamp);
  barGroup.position.set(0, 1.44, -0.06);
  group.add(barGroup);

  // 8. Low-Poly Multi-Spoke Wheels
  const wheels: THREE.Group[] = [];
  const frontSteerPivots: THREE.Group[] = [];
  const makeWheel = (): THREE.Group => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.3, 14), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.65, r * 0.65, 0.32, 10), rimMat);
    rim.rotation.z = Math.PI / 2;
    wg.add(tire, rim);
    const spokeGeo = new THREE.BoxGeometry(0.34, r * 1.18, r * 0.12);
    for (let i = 0; i < 4; i++) {
      const sp = new THREE.Mesh(spokeGeo, blackMat);
      sp.rotation.x = (i * Math.PI) / 4;
      wg.add(sp);
    }
    return wg;
  };
  const wx = w / 2 - 0.1;
  [-wx, wx].forEach((px) => {
    const pivot = new THREE.Group();
    pivot.position.set(px, r, 1.38);
    const fw = makeWheel();
    pivot.add(fw);
    wheels.push(fw);
    frontSteerPivots.push(pivot);
    group.add(pivot);

    const rw = makeWheel();
    rw.position.set(px, r, -1.36);
    wheels.push(rw);
    group.add(rw);
  });

  // Exhaust flames for hijacking boost
  const nitroFlames: THREE.Mesh[] = [];
  const flameGeo = new THREE.ConeGeometry(0.11, 0.85, 8).rotateX(-Math.PI / 2);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0x22e8ff, transparent: true, opacity: 0.86 });
  [-0.4, 0.4].forEach((ex) => {
    const fl = new THREE.Mesh(flameGeo, flameMat);
    fl.position.set(ex, 0.28, -2.7);
    fl.visible = false;
    nitroFlames.push(fl);
    group.add(fl);
  });

  // Underglow placeholder (hidden) & soft contact shadow
  const underglowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 1.4, l * 1.2),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0, depthWrite: false })
  );
  underglowPlane.rotation.x = -Math.PI / 2;
  underglowPlane.position.y = 0.05;
  underglowPlane.visible = false;
  group.add(underglowPlane);

  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 1.48, l * 1.28),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.03;
  group.add(shadowPlane);

  const handle: VehicleModelHandle = {
    group,
    spec,
    paintMaterials: [blackMat],
    rimMaterials: [rimMat],
    underglowMat,
    underglowPlane,
    underglowBars: [],
    wheels,
    frontSteerPivots,
    spoilerLip: new THREE.Group(),
    spoilerGT: new THREE.Group(),
    liveryCenter: new THREE.Group(),
    liverySide: new THREE.Group(),
    nitroFlames,
    brakeLightsMat,
    shadowPlane,
  };
  return { handle, lights: { redMat, blueMat } };
}

export function attachPoliceLightbar(vehicle: VehicleModelHandle): PoliceLightbarHandle {
  const barGroup = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.06, 0.34),
    new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.6, flatShading: true })
  );
  const blueMat = new THREE.MeshStandardMaterial({
    color: 0x4a86e8,
    emissive: 0x3b82f6,
    emissiveIntensity: 2.2,
    flatShading: true,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xeef2f6,
    emissive: 0xf8fafc,
    emissiveIntensity: 0.3,
    flatShading: true,
  });
  const redMat = new THREE.MeshStandardMaterial({
    color: 0xe05a52,
    emissive: 0xef4444,
    emissiveIntensity: 2.2,
    flatShading: true,
  });
  const blueLamp = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.14, 0.26), blueMat);
  blueLamp.position.set(0.29, 0.08, 0);
  const centerLamp = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.14, 0.26), whiteMat);
  centerLamp.position.set(0, 0.08, 0);
  const redLamp = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.14, 0.26), redMat);
  redLamp.position.set(-0.29, 0.08, 0);
  barGroup.add(base, blueLamp, centerLamp, redLamp);

  const roofY = vehicle.spec.height + 0.08;
  barGroup.position.set(0, roofY, -0.08);
  vehicle.group.add(barGroup);
  return { redMat, blueMat };
}

export function createDropModel(kind: 'cash' | 'medkit'): THREE.Group {
  const g = new THREE.Group();
  if (kind === 'cash') {
    const stack = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.28, 0.42),
      new THREE.MeshStandardMaterial({
        color: 0x22c55e,
        emissive: 0x16a34a,
        emissiveIntensity: 1.2,
        roughness: 0.3,
      })
    );
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.3, 0.44),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.4 })
    );
    g.add(stack, band);
  } else {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.52, 0.38),
      new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        emissive: 0xef4444,
        emissiveIntensity: 0.4,
        roughness: 0.25,
      })
    );
    const crossMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.4,
    });
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.42), crossMat);
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.42), crossMat);
    g.add(box, c1, c2);
  }
  return g;
}

export function createStreetCrateModel(isCone: boolean): THREE.Group {
  const g = new THREE.Group();
  if (isCone) {
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.08, 0.62),
      new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.85 })
    );
    base.position.y = 0.04;
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.85, 8),
      new THREE.MeshStandardMaterial({ color: 0xff6b35, roughness: 0.5 })
    );
    cone.position.y = 0.48;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.15, 0.14, 8),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xe2e8f0, emissiveIntensity: 0.25 })
    );
    band.position.y = 0.56;
    g.add(base, cone, band);
  } else {
    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.1, 1.1),
      new THREE.MeshStandardMaterial({ color: 0xc28a52, roughness: 0.85 })
    );
    crate.position.y = 0.55;
    crate.castShadow = true;
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.16, 0.14, 1.16),
      new THREE.MeshStandardMaterial({ color: 0x7c4d25, roughness: 0.9 })
    );
    frame.position.y = 0.55;
    g.add(crate, frame);
  }
  return g;
}

export interface FerrisWheelHandle {
  group: THREE.Group;
  wheel: THREE.Group;
  gondolas: THREE.Group[];
}

export function createFerrisWheelModel(): FerrisWheelHandle {
  const group = new THREE.Group();
  const supportMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.4, metalness: 0.2 });
  const rimNeonMat = new THREE.MeshStandardMaterial({
    color: 0xff6b4a,
    emissive: 0xff5a36,
    emissiveIntensity: 1.4,
    roughness: 0.3,
  });
  const cyanRimMat = new THREE.MeshStandardMaterial({
    color: 0x22f0ff,
    emissive: 0x06d6e8,
    emissiveIntensity: 1.4,
    roughness: 0.3,
  });

  // A-frame support legs on both sides
  [-2.6, 2.6].forEach((sideZ) => {
    const legA = new THREE.Mesh(new THREE.BoxGeometry(1.1, 18.5, 0.9), supportMat);
    legA.position.set(-4.2, 8.2, sideZ);
    legA.rotation.z = -0.24;
    legA.castShadow = true;
    const legB = new THREE.Mesh(new THREE.BoxGeometry(1.1, 18.5, 0.9), supportMat);
    legB.position.set(4.2, 8.2, sideZ);
    legB.rotation.z = 0.24;
    legB.castShadow = true;
    group.add(legA, legB);
  });

  // Axle
  const axle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 0.9, 6.2, 12).rotateX(Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.35 })
  );
  axle.position.y = 16.5;
  group.add(axle);

  // Rotating wheel rim, spokes & colorful gondolas
  const wheel = new THREE.Group();
  wheel.position.y = 16.5;
  group.add(wheel);

  const outerRimA = new THREE.Mesh(new THREE.TorusGeometry(11.5, 0.34, 8, 36), rimNeonMat);
  outerRimA.position.z = -1.6;
  const outerRimB = new THREE.Mesh(new THREE.TorusGeometry(11.5, 0.34, 8, 36), cyanRimMat);
  outerRimB.position.z = 1.6;
  wheel.add(outerRimA, outerRimB);

  const spokeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.6, roughness: 0.35 });
  const gondolaColors = [0xff6b4a, 0x06d6e8, 0xffb703, 0x10b981, 0xf43f5e, 0x38bdf8];
  const gondolas: THREE.Group[] = [];
  const count = 12;
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.22, 11.5, 0.22), spokeMat);
    spoke.position.set(Math.cos(ang) * 5.75, Math.sin(ang) * 5.75, -1.6);
    spoke.rotation.z = ang - Math.PI / 2;
    const spokeB = spoke.clone();
    spokeB.position.z = 1.6;
    wheel.add(spoke, spokeB);

    const gPivot = new THREE.Group();
    gPivot.position.set(Math.cos(ang) * 11.5, Math.sin(ang) * 11.5, 0);
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 1.85, 2.5),
      new THREE.MeshStandardMaterial({
        color: gondolaColors[i % gondolaColors.length],
        roughness: 0.35,
        metalness: 0.2,
      })
    );
    cabin.position.y = -0.95;
    cabin.castShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.24, 2.65), supportMat);
    roof.position.y = -0.02;
    gPivot.add(cabin, roof);
    wheel.add(gPivot);
    gondolas.push(gPivot);
  }

  return { group, wheel, gondolas };
}

export function createBoatModel(accentHex: number): THREE.Group {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.2 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.35, metalness: 0.3 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.6, clearcoat: 1 });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.4, 12.5), hullMat);
  hull.position.y = 0.4;
  hull.castShadow = true;
  const bow = new THREE.Mesh(new THREE.ConeGeometry(2.96, 4.2, 4).rotateY(Math.PI / 4).rotateX(Math.PI / 2), hullMat);
  bow.scale.set(1, 0.48, 1);
  bow.position.set(0, 0.42, 8.2);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(4.32, 0.36, 12.6), accentMat);
  stripe.position.y = 0.78;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.65, 5.4), hullMat);
  cabin.position.set(0, 1.85, -0.6);
  cabin.castShadow = true;
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.7, 2.2), glassMat);
  windshield.position.set(0, 2.05, 1.4);
  const wake = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 10).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55 })
  );
  wake.position.set(0, -0.25, -10.5);
  g.add(hull, bow, stripe, cabin, windshield, wake);
  return g;
}

export interface PoliceChopperHandle {
  group: THREE.Group;
  mainRotor: THREE.Group;
  tailRotor: THREE.Mesh;
  redMat: THREE.MeshStandardMaterial;
  blueMat: THREE.MeshStandardMaterial;
  spotlight: THREE.Mesh;
}

function buildOliveUtilityHeli(): {
  group: THREE.Group;
  mainRotor: THREE.Group;
  tailRotor: THREE.Mesh;
} {
  const group = new THREE.Group();

  const oliveMat = new THREE.MeshStandardMaterial({
    color: 0x5c6427, // Olive-drab fuselage & tail boom
    roughness: 0.78,
    metalness: 0.08,
    flatShading: true,
  });
  const yellowMat = new THREE.MeshStandardMaterial({
    color: 0xc9a32a, // Mustard yellow engine housing & horizontal tail planes
    roughness: 0.72,
    metalness: 0.1,
    flatShading: true,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x202327, // Charcoal black tail fin, rocket pods, rotor hub & tires
    roughness: 0.76,
    metalness: 0.18,
    flatShading: true,
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x9aa2a8, // Cool gray main rotor blades
    roughness: 0.56,
    metalness: 0.35,
    flatShading: true,
  });
  const strutMat = new THREE.MeshStandardMaterial({
    color: 0x8e959c, // Silver-gray landing gear struts
    roughness: 0.48,
    metalness: 0.45,
    flatShading: true,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc2983b, // Tan-gold rocket pod front collar
    roughness: 0.55,
    metalness: 0.32,
    flatShading: true,
  });
  const redTipMat = new THREE.MeshStandardMaterial({
    color: 0xd1332a, // Bright red rocket tip cone
    roughness: 0.5,
    metalness: 0.15,
    flatShading: true,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x3b84ab, // Crisp sky-blue cockpit & side windows
    roughness: 0.24,
    metalness: 0.25,
    flatShading: true,
  });

  // ── Main Low-Poly Fuselage (extruded side profile, +Z nose forward) ──
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-3.9, 1.48);
  hullShape.lineTo(-2.35, 0.85);
  hullShape.lineTo(2.75, 0.85);
  hullShape.lineTo(4.05, 1.05);
  hullShape.lineTo(4.55, 1.38);
  hullShape.lineTo(4.15, 1.72);
  hullShape.lineTo(2.95, 1.88);
  hullShape.lineTo(1.85, 2.75);
  hullShape.lineTo(-2.2, 2.75);
  hullShape.lineTo(-3.95, 1.98);
  hullShape.closePath();

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 2.02,
    bevelEnabled: true,
    bevelThickness: 0.13,
    bevelSize: 0.11,
    bevelSegments: 1,
  });
  // Center on X and rotate so shape +X maps to +Z (forward)
  hullGeo.translate(0, 0, -1.01);
  hullGeo.rotateY(-Math.PI / 2);
  const hullMesh = new THREE.Mesh(hullGeo, oliveMat);
  hullMesh.castShadow = true;
  hullMesh.receiveShadow = true;
  group.add(hullMesh);

  // Rounded faceted olive nose block jutting cleanly ahead of the windshield
  const nose = new THREE.Mesh(new THREE.IcosahedronGeometry(1.02, 1), oliveMat);
  nose.scale.set(0.95, 0.56, 1.25);
  nose.position.set(0, 1.36, 3.68);
  nose.castShadow = true;
  group.add(nose);

  // Tapering olive tail boom extending straight back
  const boomGeo = new THREE.CylinderGeometry(0.28, 0.56, 5.2, 4);
  boomGeo.rotateY(Math.PI / 4);
  boomGeo.rotateX(Math.PI / 2);
  const boom = new THREE.Mesh(boomGeo, oliveMat);
  boom.scale.set(0.88, 0.92, 1.0);
  boom.position.set(0, 1.82, -5.65);
  boom.rotation.x = -0.06;
  boom.castShadow = true;
  group.add(boom);

  // ── Front Twin-Pane Raked Windshield (sky-blue glass) ──
  const wsAngle = Math.atan2(2.75 - 1.88, 2.95 - 1.85);
  const wsGroup = new THREE.Group();
  wsGroup.position.set(0, 2.34, 2.48);
  wsGroup.rotation.x = -(Math.PI / 2 - wsAngle);
  [-0.5, 0.5].forEach((wx) => {
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.18, 0.08), glassMat);
    pane.position.set(wx, 0, 0.04);
    wsGroup.add(pane);
  });
  group.add(wsGroup);

  // ── 3 Side Windows Per Side (cockpit, door, rear cabin) ──
  [-1, 1].forEach((side) => {
    const xPos = side * 1.14;
    const wins: [number, number, number, number][] = [
      [1.7, 2.08, 0.72, 0.66], // Front small cockpit window
      [0.35, 2.08, 1.3, 0.68], // Middle door window
      [-1.32, 2.08, 1.56, 0.68], // Wide rear passenger window
    ];
    wins.forEach(([wz, wy, wl, wh]) => {
      const wPane = new THREE.Mesh(new THREE.BoxGeometry(0.06, wh, wl), glassMat);
      wPane.position.set(xPos, wy, wz);
      group.add(wPane);
    });
  });

  // ── Mustard-Yellow Raised Roof Engine Housing ──
  const cowlingShape = new THREE.Shape();
  cowlingShape.moveTo(-1.85, 0);
  cowlingShape.lineTo(1.55, 0);
  cowlingShape.lineTo(1.88, 0.25);
  cowlingShape.lineTo(1.88, 0.76);
  cowlingShape.lineTo(1.48, 0.94);
  cowlingShape.lineTo(-1.72, 0.94);
  cowlingShape.lineTo(-2.12, 0.7);
  cowlingShape.lineTo(-2.12, 0.16);
  cowlingShape.closePath();

  const cowlingGeo = new THREE.ExtrudeGeometry(cowlingShape, {
    depth: 1.52,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.07,
    bevelSegments: 1,
  });
  cowlingGeo.translate(0, 0, -0.76);
  cowlingGeo.rotateY(-Math.PI / 2);
  const cowling = new THREE.Mesh(cowlingGeo, yellowMat);
  cowling.position.set(0, 2.74, -0.1);
  cowling.castShadow = true;
  group.add(cowling);

  // ── Side-Mounted Black Turbine / Rocket Pods with Brass Collar & Red Nosecone ──
  [-1.08, 1.08].forEach((px) => {
    const pod = new THREE.Group();
    pod.position.set(px, 3.16, 0.1);

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.26, 2.25, 8).rotateX(Math.PI / 2),
      darkMat
    );
    body.castShadow = true;
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 0.44, 8).rotateX(Math.PI / 2),
      brassMat
    );
    collar.position.z = 1.32;
    const tip = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.38, 8).rotateX(Math.PI / 2),
      redTipMat
    );
    tip.position.z = 1.72;
    pod.add(body, collar, tip);
    group.add(pod);
  });

  // ── Tall Swept-Back Black Vertical Tail Fin & Mustard-Yellow Horizontal Stabilizers ──
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0);
  finShape.lineTo(-0.85, 0);
  finShape.lineTo(-1.35, 1.65);
  finShape.lineTo(-0.82, 1.78);
  finShape.lineTo(-0.18, 0.45);
  finShape.closePath();

  const finGeo = new THREE.ExtrudeGeometry(finShape, {
    depth: 0.18,
    bevelEnabled: false,
  });
  finGeo.translate(0, 0, -0.09);
  finGeo.rotateY(-Math.PI / 2);
  const tailFin = new THREE.Mesh(finGeo, darkMat);
  tailFin.position.set(0, 2.02, -7.25);
  tailFin.castShadow = true;
  group.add(tailFin);

  // Horizontal mustard-yellow tail wings
  [-1, 1].forEach((side) => {
    const stab = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 0.56), yellowMat);
    stab.position.set(side * 0.72, 2.08, -7.95);
    stab.rotation.y = side * 0.18;
    stab.castShadow = true;
    group.add(stab);
  });

  // Compact tail rotor mounted on the side of the black fin
  const tailRotor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.55, 0.18), bladeMat);
  tailRotor.position.set(0.22, 3.05, -8.12);
  group.add(tailRotor);

  // ── 4-Blade Cool-Gray Main Rotor Assembly ──
  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 4.46, 0.15);

  const rotorBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.14, 10), darkMat);
  rotorBase.position.y = -0.7;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.76, 8), darkMat);
  mast.position.y = -0.34;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.16, 8), darkMat);
  hub.position.y = 0.04;
  const bladeA = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.06, 0.26), bladeMat);
  bladeA.position.y = 0.06;
  bladeA.castShadow = true;
  const bladeB = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 12.8), bladeMat);
  bladeB.position.y = 0.06;
  bladeB.castShadow = true;
  mainRotor.add(rotorBase, mast, hub, bladeA, bladeB);
  group.add(mainRotor);

  // ── 3-Point Wheeled Landing Gear (silver-gray struts + charcoal tires) ──
  const makeWheel = (radius: number, width: number) => {
    const wGroup = new THREE.Group();
    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, width, 10).rotateZ(Math.PI / 2),
      darkMat
    );
    tire.castShadow = true;
    const hubCap = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.45, radius * 0.45, width + 0.03, 8).rotateZ(Math.PI / 2),
      strutMat
    );
    wGroup.add(tire, hubCap);
    return wGroup;
  };

  // Front twin main wheels resting squarely on y = 0
  [-1.12, 1.12].forEach((sx) => {
    const wheel = makeWheel(0.38, 0.24);
    wheel.position.set(sx, 0.38, 1.65);
    group.add(wheel);

    // Main angled strut
    const mainStrut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.96, 0.14), strutMat);
    mainStrut.position.set(sx * 0.96, 0.72, 1.65);
    mainStrut.rotation.z = sx > 0 ? 0.18 : -0.18;
    group.add(mainStrut);

    // Diagonal brace back toward lower cabin
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.05, 0.1), strutMat);
    brace.position.set(sx * 0.72, 0.68, 1.4);
    brace.rotation.z = sx > 0 ? -0.58 : 0.58;
    brace.rotation.x = 0.28;
    group.add(brace);
  });

  // Rear angled tail-wheel strut & smaller wheel under tail boom
  const tailWheel = makeWheel(0.24, 0.16);
  tailWheel.position.set(0, 0.56, -6.55);
  group.add(tailWheel);

  const tailStrutA = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.45, 0.12), strutMat);
  tailStrutA.position.set(0, 1.15, -6.1);
  tailStrutA.rotation.x = 0.58;
  const tailStrutB = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.12, 0.1), strutMat);
  tailStrutB.position.set(0, 1.02, -6.9);
  tailStrutB.rotation.x = -0.46;
  group.add(tailStrutA, tailStrutB);

  return { group, mainRotor, tailRotor };
}

export function createPoliceChopperModel(): PoliceChopperHandle {
  const { group, mainRotor, tailRotor } = buildOliveUtilityHeli();
  // Shift slightly down so airborne patrol choppers pivot around cabin center
  group.children.forEach((child) => {
    child.position.y -= 1.85;
  });

  const redMat = new THREE.MeshStandardMaterial({ color: 0xff2a3c, emissive: 0xff1e32, emissiveIntensity: 3.0 });
  const blueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x3b82f6, emissiveIntensity: 3.0 });

  const beaconRed = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), redMat);
  beaconRed.position.set(-0.55, -1.06, 0.9);
  const beaconBlue = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), blueMat);
  beaconBlue.position.set(0.55, -1.06, 0.9);
  group.add(beaconRed, beaconBlue);

  // Searchlight cone pointing downward
  const spotlight = new THREE.Mesh(
    new THREE.ConeGeometry(7.5, 34, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xfff8d6,
      transparent: true,
      opacity: 0.13,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  spotlight.position.set(0, -18, 1.8);
  spotlight.visible = false;
  group.add(spotlight);

  return { group, mainRotor, tailRotor, redMat, blueMat, spotlight };
}

export interface BossMechHandle {
  group: THREE.Group;
  hpBarFill: THREE.Mesh;
}

export function createBossMechModel(shadowTex: THREE.CanvasTexture): BossMechHandle {
  const group = new THREE.Group();
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 4.8),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.62, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.06;
  group.add(shadow);

  // Palette matched to reference boss mech
  const maroonMat = new THREE.MeshStandardMaterial({
    color: 0x621b1f,
    roughness: 0.48,
    metalness: 0.24,
    flatShading: true,
  });
  const maroonDarkMat = new THREE.MeshStandardMaterial({
    color: 0x491216,
    roughness: 0.54,
    metalness: 0.22,
    flatShading: true,
  });
  const blackMat = new THREE.MeshStandardMaterial({
    color: 0x1b1d22,
    roughness: 0.62,
    metalness: 0.32,
    flatShading: true,
  });
  const cavityMat = new THREE.MeshStandardMaterial({
    color: 0x101114,
    roughness: 0.85,
    metalness: 0.15,
    flatShading: true,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    emissive: 0xdbeafe,
    emissiveIntensity: 0.35,
    roughness: 0.32,
    metalness: 0.1,
    flatShading: true,
  });
  const opticMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xeff6ff,
    emissiveIntensity: 2.0,
    roughness: 0.15,
  });

  // Reusable matte-black drum joint with bright white circular end caps
  const makeJointDrum = (radius: number, width: number): THREE.Group => {
    const jg = new THREE.Group();
    const drum = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, width, 12).rotateZ(Math.PI / 2),
      blackMat
    );
    drum.castShadow = true;
    jg.add(drum);
    [-1, 1].forEach((side) => {
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.6, radius * 0.6, 0.06, 12).rotateZ(Math.PI / 2),
        whiteMat
      );
      cap.position.x = side * (width * 0.5 + 0.01);
      jg.add(cap);
    });
    return jg;
  };

  // Coiled black-and-white banded hydraulic cable along a curve
  const makeBandedCable = (pts: [number, number, number][], radius: number, segments: number): THREE.Group => {
    const cg = new THREE.Group();
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < segments; i++) {
      const t0 = i / segments;
      const t1 = (i + 1) / segments;
      const p0 = curve.getPoint(t0);
      const p1 = curve.getPoint(t1);
      const dir = new THREE.Vector3().subVectors(p1, p0);
      const len = Math.max(0.05, dir.length() * 1.12);
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, len, 7),
        i % 2 === 0 ? whiteMat : blackMat
      );
      seg.position.lerpVectors(p0, p1, 0.5);
      seg.quaternion.setFromUnitVectors(up, dir.normalize());
      cg.add(seg);
    }
    return cg;
  };

  // Helper to build a mechanical clawed hand
  const makeHand = (curl: number): THREE.Group => {
    const hg = new THREE.Group();
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.24), blackMat);
    palm.castShadow = true;
    hg.add(palm);

    // 3 heavy splayed fingers + thumb
    [-0.16, 0, 0.16].forEach((fx, i) => {
      const fPivot = new THREE.Group();
      fPivot.position.set(fx, -0.2, 0.04);
      fPivot.rotation.x = -curl * (0.9 + i * 0.08);
      fPivot.rotation.z = fx * -0.9;
      const seg1 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.3, 0.12), maroonMat);
      seg1.position.y = -0.14;
      const seg2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.26, 0.1), maroonDarkMat);
      seg2.position.set(0, -0.34, 0.04);
      seg2.rotation.x = -curl * 0.85;
      fPivot.add(seg1, seg2);
      hg.add(fPivot);
    });
    const thumb = new THREE.Group();
    thumb.position.set(0.24, -0.05, 0.12);
    thumb.rotation.set(-curl * 0.45, 0, -0.75);
    const tSeg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.28, 0.12), maroonMat);
    tSeg.position.y = -0.13;
    thumb.add(tSeg);
    hg.add(thumb);
    return hg;
  };

  // === Root Body Group (scaled slightly for imposing street presence) ===
  const mech = new THREE.Group();
  mech.scale.setScalar(1.06);
  group.add(mech);

  // ── 1. Feet, Heavy Armored Legs & White-Capped Hip/Knee Drums ──
  [-0.78, 0.78].forEach((lx) => {
    const side = lx < 0 ? -1 : 1;
    const leg = new THREE.Group();
    leg.position.set(lx, 0, 0);

    // Wide black ankle base + chunky maroon toe block + rear heel spur
    const ankleBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.32, 0.68), blackMat);
    ankleBase.position.set(0, 0.18, 0);
    const toe = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.38, 0.62), maroonMat);
    toe.position.set(0, 0.2, 0.46);
    toe.rotation.x = 0.24;
    toe.castShadow = true;
    const heel = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.3, 0.44), maroonDarkMat);
    heel.position.set(0, 0.16, -0.44);
    heel.rotation.x = -0.25;
    leg.add(ankleBase, toe, heel);

    // Black structural shin struts
    const shinRod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.5, 6), blackMat);
    shinRod.position.set(0, 1.05, -0.02);
    const outerStrut = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.38, 0.24), blackMat);
    outerStrut.position.set(side * 0.2, 1.02, 0.08);
    leg.add(shinRod, outerStrut);

    // Front maroon shin armor plate (angled forward)
    const shinPlate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.15, 0.38), maroonMat);
    shinPlate.position.set(0, 1.02, 0.34);
    shinPlate.rotation.x = 0.12;
    shinPlate.castShadow = true;
    leg.add(shinPlate);

    // Bulky sculpted maroon calf shell sweeping out at the back
    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 1.55, 6), maroonDarkMat);
    calf.scale.set(1.05, 1, 1.28);
    calf.position.set(0, 1.18, -0.34);
    calf.rotation.x = -0.14;
    calf.castShadow = true;
    leg.add(calf);

    // Internal white hydraulic pistons inside the lower leg
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.85, 6), whiteMat);
    piston.position.set(-side * 0.16, 1.12, 0.14);
    piston.rotation.z = side * 0.16;
    leg.add(piston);

    // Curved maroon knee guard wrapping front of knee drum
    const kneeShield = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.38, 0.82, 6, 1, false, -0.9, 1.8), maroonMat);
    kneeShield.position.set(0, 1.85, 0.32);
    kneeShield.rotation.x = -0.18;
    kneeShield.castShadow = true;
    leg.add(kneeShield);

    // Signature black-and-white knee / hip drum joints
    const kneeDrum = makeJointDrum(0.42, 0.72);
    kneeDrum.position.set(0, 2.02, 0);
    leg.add(kneeDrum);

    // Short thigh core connecting up to hip drum
    const thighFrame = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.75, 0.56), blackMat);
    thighFrame.position.set(0, 2.38, -0.02);
    leg.add(thighFrame);

    const hipCable = makeBandedCable(
      [
        [side * 0.12, 2.15, 0.2],
        [side * 0.34, 2.45, 0.28],
        [side * 0.18, 2.75, 0.14],
      ],
      0.09,
      6
    );
    leg.add(hipCable);

    mech.add(leg);
  });

  // ── 2. Pelvis, Waist Armor Skirts & Iconic Banded Hydraulic Hoses ──
  const pelvisCore = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.92), blackMat);
  pelvisCore.position.set(0, 2.52, 0);
  mech.add(pelvisCore);

  [-0.86, 0.86].forEach((sx) => {
    const side = sx < 0 ? -1 : 1;
    // Chunky sculpted maroon hip skirt blocks
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.05, 1.16), maroonMat);
    skirt.position.set(sx, 2.58, 0.08);
    skirt.rotation.z = side * -0.1;
    skirt.castShadow = true;
    mech.add(skirt);

    // Two coiled black-and-white hydraulic hoses looping ribcage -> hip skirt
    const hoseOuter = makeBandedCable(
      [
        [side * 0.42, 3.38, 0.35],
        [side * 0.72, 3.05, 0.52],
        [side * 0.62, 2.66, 0.36],
      ],
      0.11,
      7
    );
    const hoseInner = makeBandedCable(
      [
        [side * 0.28, 3.35, 0.25],
        [side * 0.48, 3.02, 0.48],
        [side * 0.4, 2.68, 0.24],
      ],
      0.085,
      6
    );
    mech.add(hoseOuter, hoseInner);
  });

  // Midsection dark rib core
  const waistCore = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 0.88), blackMat);
  waistCore.position.set(0, 3.12, -0.04);
  mech.add(waistCore);
  const waistPlate = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.68, 0.32), maroonDarkMat);
  waistPlate.position.set(0, 3.12, 0.42);
  mech.add(waistPlate);

  // ── 3. Stepped Black Collar / Chin Louvers Under Chest Visor ──
  [0, 1, 2].forEach((i) => {
    const w = 1.65 - i * 0.22;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, 0.72 - i * 0.06), blackMat);
    rib.position.set(0, 3.65 - i * 0.18, 0.42 - i * 0.08);
    rib.rotation.x = 0.22;
    mech.add(rib);
  });

  // ── 4. Wide Trapezoidal Maroon Chest Housing & 4 Glowing White Eyes ──
  const chestBox = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.32, 1.48), maroonMat);
  chestBox.position.set(0, 4.35, 0.1);
  chestBox.castShadow = true;
  mech.add(chestBox);

  // Top beveled armor brow overhanging visor
  const chestBrow = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.34, 1.56), maroonDarkMat);
  chestBrow.position.set(0, 4.92, 0.18);
  chestBrow.rotation.x = 0.18;
  mech.add(chestBrow);

  // Lower visor bezel lip
  const visorLip = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.18, 0.38), maroonMat);
  visorLip.position.set(0, 3.84, 0.84);
  mech.add(visorLip);

  // Recessed matte-black rectangular visor cavity on chest front
  const visorScreen = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.68, 0.18), cavityMat);
  visorScreen.position.set(0, 4.28, 0.82);
  mech.add(visorScreen);

  // 4 signature glowing white circular optic eyes (two angled pairs!)
  const eyeCoords: [number, number, number][] = [
    [-0.64, 4.42, 0.92],
    [-0.38, 4.18, 0.92],
    [0.36, 4.16, 0.92],
    [0.64, 4.4, 0.92],
  ];
  eyeCoords.forEach(([ex, ey, ez], idx) => {
    const rad = idx === 0 || idx === 3 ? 0.18 : 0.16;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(rad, 10, 10), opticMat);
    eye.position.set(ex, ey, ez);
    eye.scale.set(1, 1, 0.55);
    mech.add(eye);
  });

  // Back reactor pack
  const backPack = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.45, 0.72), maroonDarkMat);
  backPack.position.set(0, 4.35, -0.82);
  backPack.castShadow = true;
  mech.add(backPack);

  // ── 5. Compact Top Sensor Head & Coiled Neck Stalk ──
  const neckCable = makeBandedCable(
    [
      [0, 4.88, -0.1],
      [-0.14, 5.18, -0.02],
      [0.04, 5.42, 0.08],
    ],
    0.1,
    5
  );
  mech.add(neckCable);

  const headPod = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), maroonMat);
  headPod.scale.set(0.82, 1.18, 1.18);
  headPod.position.set(0, 5.45, 0.08);
  headPod.castShadow = true;
  const headBase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.66), blackMat);
  headBase.position.set(0, 5.18, 0.05);
  mech.add(headPod, headBase);

  // ── 6. Oversized Hexagonal Shoulder Pauldrons with Recessed Black Vents ──
  [-1.78, 1.78].forEach((sx) => {
    const side = sx < 0 ? -1 : 1;
    const pauldron = new THREE.Group();
    pauldron.position.set(sx, 4.62, 0.06);
    pauldron.rotation.z = side * -0.16;

    const shell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88, 1.02, 1.42, 6).rotateZ(Math.PI / 2),
      maroonMat
    );
    shell.scale.set(1, 0.92, 1.08);
    shell.castShadow = true;
    pauldron.add(shell);

    // Big recessed matte-black hexagonal vent facing outward
    const vent = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.58, 0.16, 6).rotateZ(Math.PI / 2),
      cavityMat
    );
    vent.position.x = side * 0.69;
    pauldron.add(vent);

    // Inner white vent collar accent behind the back edge
    const shoulderDrum = makeJointDrum(0.36, 0.52);
    shoulderDrum.position.set(-side * 0.22, -0.58, 0);
    pauldron.add(shoulderDrum);

    mech.add(pauldron);
  });

  // ── 7. Heavy Articulated Arms, White-Capped Elbow/Wrist Drums & Claws ──
  const buildArm = (side: -1 | 1, shoulderRotX: number, shoulderRotZ: number, elbowRotX: number, clawCurl: number): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(side * 1.68, 4.02, 0.08);
    arm.rotation.set(shoulderRotX, 0, shoulderRotZ);

    // Upper bicep armor slab & black strut
    const upperRod = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.08, 0.34), blackMat);
    upperRod.position.y = -0.52;
    const bicepArmor = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.92, 0.64), maroonMat);
    bicepArmor.position.set(side * 0.14, -0.52, -0.02);
    bicepArmor.castShadow = true;
    arm.add(upperRod, bicepArmor);

    // Elbow drum joint
    const elbow = new THREE.Group();
    elbow.position.set(0, -1.06, 0);
    elbow.rotation.x = elbowRotX;
    const elbowDrum = makeJointDrum(0.36, 0.64);
    elbow.add(elbowDrum);

    // Banded hydraulic cable looping across the elbow
    const elbowCable = makeBandedCable(
      [
        [-side * 0.08, -0.08, 0.28],
        [side * 0.12, -0.45, 0.44],
        [side * 0.06, -0.82, 0.22],
      ],
      0.085,
      6
    );
    elbow.add(elbowCable);

    // Forearm armor shell + wrist drum
    const forearmRod = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.02, 0.32), blackMat);
    forearmRod.position.set(0, -0.54, 0);
    const forearmPlate = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.94, 0.68), maroonDarkMat);
    forearmPlate.position.set(side * 0.14, -0.5, -0.04);
    forearmPlate.castShadow = true;
    const wristDrum = makeJointDrum(0.28, 0.56);
    wristDrum.position.set(0, -1.08, 0);
    elbow.add(forearmRod, forearmPlate, wristDrum);

    // Clawed hand
    const hand = makeHand(clawCurl);
    hand.position.set(0, -1.36, 0.02);
    elbow.add(hand);

    arm.add(elbow);
    return arm;
  };

  // Dynamic stance matching reference: right arm poised raised with curled claws, left arm extended outward with spread claws
  const leftArm = buildArm(-1, -0.55, -0.22, -1.15, 0.72);
  const rightArm = buildArm(1, 0.16, 0.28, -0.32, 0.18);
  mech.add(leftArm, rightArm);

  // Floating overhead health bar above top sensor pod
  const hpBg = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 0.34),
    new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.DoubleSide })
  );
  hpBg.position.y = 6.75;
  const hpBarFill = new THREE.Mesh(
    new THREE.PlaneGeometry(3.22, 0.22),
    new THREE.MeshBasicMaterial({ color: 0xff4d6d, side: THREE.DoubleSide })
  );
  hpBarFill.position.set(0, 6.75, 0.02);
  group.add(hpBg, hpBarFill);

  return { group, hpBarFill };
}

export function createAtmKioskModel(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 2.3, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.55 })
  );
  body.position.y = 1.15;
  body.castShadow = true;
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.65, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 1.8 })
  );
  screen.position.set(0, 1.48, 0.44);
  const topSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.34, 0.96),
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 1.4 })
  );
  topSign.position.y = 2.4;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.0, 0.1, 8, 28).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.72 })
  );
  ring.position.y = 0.12;
  g.add(body, screen, topSign, ring);
  return g;
}

export function createShopKioskModel(): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 3.0, 3.2),
    new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.7 })
  );
  base.position.y = 1.5;
  base.castShadow = true;
  const counter = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 1.1, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
  );
  counter.position.set(0, 0.65, 1.6);
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(5.0, 0.45, 2.2),
    new THREE.MeshStandardMaterial({ color: 0xff6b4a, emissive: 0xff5a36, emissiveIntensity: 0.65 })
  );
  awning.position.set(0, 3.1, 1.3);
  awning.rotation.x = 0.25;
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.5, 0.3),
    new THREE.MeshStandardMaterial({ color: 0xffb703, emissive: 0xf59e0b, emissiveIntensity: 1.6 })
  );
  sign.position.set(0, 3.65, 0.9);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.6, 0.12, 8, 32).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.78 })
  );
  ring.position.y = 0.14;
  g.add(base, counter, awning, sign, ring);
  return g;
}

export interface BattleTankHandle {
  group: THREE.Group;
  turret: THREE.Group;
}

export function createBattleTankModel(shadowTex: THREE.CanvasTexture): BattleTankHandle {
  const group = new THREE.Group();
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 7.6),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.65, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.05;
  group.add(shadow);

  const oliveMat = new THREE.MeshStandardMaterial({ color: 0x3b4a3a, roughness: 0.58, metalness: 0.35 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e2422, roughness: 0.72, metalness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.6 });

  // Heavy Treads
  [-1.55, 1.55].forEach((tx) => {
    const tread = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 6.2), darkMat);
    tread.position.set(tx, 0.58, 0);
    tread.castShadow = true;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.22, 6.4), oliveMat);
    guard.position.set(tx, 1.18, 0);
    group.add(tread, guard);
  });

  // Armored Hull
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.05, 5.6), oliveMat);
  hull.position.set(0, 1.05, 0);
  hull.castShadow = true;
  hull.receiveShadow = true;
  const glacis = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.36, 1.2), goldMat);
  glacis.position.set(0, 1.22, 2.55);
  glacis.rotation.x = 0.32;
  group.add(hull, glacis);

  // Rotating Turret + Long Cannon Barrel
  const turret = new THREE.Group();
  turret.position.set(0, 1.95, -0.1);
  const tBody = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.9, 2.9), oliveMat);
  tBody.castShadow = true;
  const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 0.22, 10), darkMat);
  hatch.position.set(0, 0.52, -0.35);
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.2, 4.4, 10).rotateX(Math.PI / 2),
    darkMat
  );
  barrel.position.set(0, 0.08, 2.85);
  barrel.castShadow = true;
  const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.52), goldMat);
  muzzle.position.set(0, 0.08, 5.0);
  turret.add(tBody, hatch, barrel, muzzle);
  group.add(turret);

  return { group, turret };
}

export interface FlyableHeliHandle {
  group: THREE.Group;
  mainRotor: THREE.Group;
  tailRotor: THREE.Mesh;
}

export function createFlyableHeliModel(): FlyableHeliHandle {
  return buildOliveUtilityHeli();
}

export function createHospitalModel(): THREE.Group {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 6.2, 7.5),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.48 })
  );
  wall.position.y = 3.1;
  wall.castShadow = true;
  wall.receiveShadow = true;
  const crossMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.5 });
  const c1 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.72, 0.25), crossMat);
  c1.position.set(0, 4.5, 3.8);
  const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.72, 2.6, 0.25), crossMat);
  c2.position.set(0, 4.5, 3.8);
  const roofTrim = new THREE.Mesh(
    new THREE.BoxGeometry(10.9, 0.45, 7.9),
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.9 })
  );
  roofTrim.position.y = 6.35;
  const healRing = new THREE.Mesh(
    new THREE.TorusGeometry(4.4, 0.16, 8, 36).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.85 })
  );
  healRing.position.set(0, 0.15, 6.6);
  g.add(wall, c1, c2, roofTrim, healRing);
  return g;
}

export function createPoliceStationModel(): THREE.Group {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 5.4, 6.8),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.52, metalness: 0.25 })
  );
  wall.position.y = 2.7;
  wall.castShadow = true;
  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(10.0, 0.42, 7.2),
    new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x2563eb, emissiveIntensity: 1.6 })
  );
  trim.position.y = 5.5;
  const badge = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.95, 0),
    new THREE.MeshStandardMaterial({ color: 0x60a5fa, emissive: 0x3b82f6, emissiveIntensity: 1.8 })
  );
  badge.position.set(0, 6.8, 0);
  g.add(wall, trim, badge);
  return g;
}

export function createLootCrateModel(): THREE.Group {
  const g = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.72, 0.82),
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.9,
      roughness: 0.25,
      metalness: 0.7,
    })
  );
  box.position.y = 0.55;
  const band = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.16, 0.86),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
  );
  band.position.y = 0.55;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.06, 8, 24).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.8 })
  );
  ring.position.y = 0.12;
  g.add(box, band, ring);
  return g;
}

export function createArenaMarkerModel(): THREE.Group {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(11.5, 0.28, 10, 8).rotateX(Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xff4d6d, emissive: 0xe11d48, emissiveIntensity: 1.8 })
  );
  ring.position.y = 0.22;
  const inner = new THREE.Mesh(
    new THREE.TorusGeometry(4.0, 0.18, 8, 28).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.85 })
  );
  inner.position.y = 0.18;
  g.add(ring, inner);
  return g;
}

export function createRaceStartModel(): THREE.Group {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
  const neonMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 1.7 });
  [-6.5, 6.5].forEach((px) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.65, 6.2, 0.65), poleMat);
    p.position.set(px, 3.1, 0);
    g.add(p);
  });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.9, 0.75), neonMat);
  bar.position.y = 6.2;
  const pad = new THREE.Mesh(
    new THREE.TorusGeometry(3.8, 0.16, 8, 32).rotateX(Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
  );
  pad.position.y = 0.16;
  g.add(bar, pad);
  return g;
}
