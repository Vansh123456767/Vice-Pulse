import * as THREE from 'three';

export interface CityTextures {
  roadNS: THREE.CanvasTexture;
  roadEW: THREE.CanvasTexture;
  intersection: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  sand: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  water: THREE.CanvasTexture;
  garageFloor: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  facades: THREE.CanvasTexture[];
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTexture(canvas: HTMLCanvasElement, anisotropy: number, repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createRoadTexture(vertical: boolean, anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  // Damp winter mountain asphalt base
  ctx.fillStyle = '#2d343e';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle aggregate grain + light frost speckle
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const frosty = Math.random() > 0.92;
    if (frosty) {
      ctx.fillStyle = 'rgba(226, 236, 245, 0.28)';
    } else {
      const v = 38 + Math.floor(Math.random() * 24);
      ctx.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
    }
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.save();
  if (!vertical) {
    ctx.translate(128, 128);
    ctx.rotate(Math.PI / 2);
    ctx.translate(-128, -128);
  }
  // Soft snow / slush drift along outer road edges
  const leftSnow = ctx.createLinearGradient(0, 0, 38, 0);
  leftSnow.addColorStop(0, 'rgba(232, 240, 247, 0.85)');
  leftSnow.addColorStop(0.55, 'rgba(218, 229, 240, 0.35)');
  leftSnow.addColorStop(1, 'rgba(218, 229, 240, 0)');
  ctx.fillStyle = leftSnow;
  ctx.fillRect(0, 0, 38, 256);
  const rightSnow = ctx.createLinearGradient(256, 0, 218, 0);
  rightSnow.addColorStop(0, 'rgba(232, 240, 247, 0.85)');
  rightSnow.addColorStop(0.55, 'rgba(218, 229, 240, 0.35)');
  rightSnow.addColorStop(1, 'rgba(218, 229, 240, 0)');
  ctx.fillStyle = rightSnow;
  ctx.fillRect(218, 0, 38, 256);
  // Tire tracks cleared through light frost
  ctx.fillStyle = 'rgba(20, 25, 33, 0.3)';
  ctx.fillRect(52, 0, 22, 256);
  ctx.fillRect(182, 0, 22, 256);
  // Outer edge white lines
  ctx.fillStyle = 'rgba(236, 242, 248, 0.72)';
  ctx.fillRect(18, 0, 4, 256);
  ctx.fillRect(234, 0, 4, 256);
  // Subtle highway centerline dashes
  ctx.fillStyle = '#e5be68';
  for (let y = 12; y < 256; y += 64) {
    ctx.fillRect(122, y, 4, 34);
    ctx.fillRect(130, y, 4, 34);
  }
  ctx.restore();
  return finalizeTexture(c, anisotropy, 1, 1);
}

function createIntersectionTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#2d343e';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    if (Math.random() > 0.9) {
      ctx.fillStyle = 'rgba(226, 236, 245, 0.24)';
    } else {
      const v = 38 + Math.floor(Math.random() * 22);
      ctx.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
    }
    ctx.fillRect(x, y, 2, 2);
  }
  // Frosted crosswalk stripes on all four sides
  ctx.fillStyle = 'rgba(238, 244, 250, 0.72)';
  for (let i = 34; i < 222; i += 24) {
    ctx.fillRect(i, 10, 12, 28);
    ctx.fillRect(i, 218, 12, 28);
    ctx.fillRect(10, i, 28, 12);
    ctx.fillRect(218, i, 28, 12);
  }
  return finalizeTexture(c, anisotropy);
}

function createSidewalkTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  // Snow-dusted slate cobblestone pavement
  ctx.fillStyle = '#dde6ee';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(130, 146, 162, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  // Soft wind-blown snow drifts & cool granite specks
  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.fillStyle = Math.random() > 0.38 ? 'rgba(250,253,255,0.45)' : 'rgba(148,163,179,0.22)';
    ctx.fillRect(x, y, 4, 3);
  }
  return finalizeTexture(c, anisotropy, 12, 12);
}

function createSandTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  // Snowy pebbled Dal Lake bank
  ctx.fillStyle = '#e3ecf3';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? 'rgba(255,255,255,0.42)' : 'rgba(176,194,210,0.28)';
    ctx.fillRect(0, y, 256, 4);
  }
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = Math.random() > 0.25 ? 'rgba(248,252,255,0.48)' : 'rgba(104,118,132,0.28)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 2);
  }
  return finalizeTexture(c, anisotropy, 8, 22);
}

function createGrassTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  // Snow-blanketed Kashmiri meadow with hints of pine-green turf
  ctx.fillStyle = '#dde7ef';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1900; i++) {
    const r = Math.random();
    if (r > 0.82) ctx.fillStyle = 'rgba(72, 98, 76, 0.28)';
    else if (r > 0.45) ctx.fillStyle = 'rgba(248, 252, 255, 0.5)';
    else ctx.fillStyle = 'rgba(182, 200, 214, 0.3)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 4, 5);
  }
  return finalizeTexture(c, anisotropy, 8, 8);
}

function createWaterTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  // Serene cold glacial Dal Lake slate-blue
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#3a687f');
  grad.addColorStop(0.5, '#2d566b');
  grad.addColorStop(1, '#43738a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(218, 236, 248, 0.26)';
  ctx.lineWidth = 2.5;
  for (let y = 16; y < 256; y += 32) {
    ctx.beginPath();
    for (let x = 0; x <= 256; x += 16) {
      const wy = y + Math.sin((x / 256) * Math.PI * 4 + y) * 4;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }
  return finalizeTexture(c, anisotropy, 24, 24);
}

function createGarageFloorTexture(anisotropy: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#1b2230';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(6, 214, 232, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 248, 248);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let i = 64; i < 256; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  return finalizeTexture(c, anisotropy, 2, 2);
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.62)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.25)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createFacadeTexture(
  baseColor: string,
  trimColor: string,
  windowDark: string,
  windowLit: string,
  cols: number,
  rows: number,
  anisotropy: number
): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 256);

  // Horizontal Art Deco banding
  ctx.fillStyle = trimColor;
  const rowH = 256 / rows;
  const colW = 256 / cols;
  for (let r = 0; r < rows; r++) {
    ctx.fillRect(0, r * rowH, 256, 3);
  }
  // Recessed windows with sunlit & warm interior variation
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const wx = col * colW + colW * 0.16;
      const wy = r * rowH + rowH * 0.24;
      const ww = colW * 0.68;
      const wh = rowH * 0.56;
      // Window frame
      ctx.fillStyle = 'rgba(20, 28, 42, 0.35)';
      ctx.fillRect(wx - 1.5, wy - 1.5, ww + 3, wh + 3);
      // Glass pane
      const litRoll = Math.sin(r * 12.7 + col * 31.3) * 0.5 + 0.5;
      ctx.fillStyle = litRoll > 0.72 ? windowLit : windowDark;
      ctx.fillRect(wx, wy, ww, wh);
      // Diagonal sky reflection highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(wx, wy, ww, wh * 0.3);
    }
  }
  return finalizeTexture(c, anisotropy, 1, 1);
}

export function createCityTextures(maxAnisotropy: number): CityTextures {
  const roadNS = createRoadTexture(true, maxAnisotropy);
  const roadEW = createRoadTexture(false, maxAnisotropy);
  const intersection = createIntersectionTexture(maxAnisotropy);
  const sidewalk = createSidewalkTexture(maxAnisotropy);
  const sand = createSandTexture(maxAnisotropy);
  const grass = createGrassTexture(maxAnisotropy);
  const water = createWaterTexture(maxAnisotropy);
  const garageFloor = createGarageFloorTexture(maxAnisotropy);
  const contactShadow = createContactShadowTexture();

  const facades = [
    // Vice Art Deco Coral / Cream
    createFacadeTexture('#e89984', '#f7e5dc', '#26435e', '#ffdca8', 4, 8, maxAnisotropy),
    // Coastal Ivory / Seafoam
    createFacadeTexture('#eae4d7', '#83c5be', '#22495a', '#ffe8be', 5, 10, maxAnisotropy),
    // Sleek Sky Glass Tower
    createFacadeTexture('#2b4159', '#4f7396', '#16283b', '#87e5f2', 6, 12, maxAnisotropy),
    // Sunlit Teal Art Deco
    createFacadeTexture('#5ea8a7', '#f0f5f4', '#1a3845', '#ffd89b', 4, 6, maxAnisotropy),
    // Warm Terracotta Mid-rise
    createFacadeTexture('#d17f62', '#f2dfd3', '#2d3748', '#ffe2ad', 3, 5, maxAnisotropy),
  ];

  const all = [roadNS, roadEW, intersection, sidewalk, sand, grass, water, garageFloor, contactShadow, ...facades];

  return {
    roadNS,
    roadEW,
    intersection,
    sidewalk,
    sand,
    grass,
    water,
    garageFloor,
    contactShadow,
    facades,
    dispose: () => {
      all.forEach((t) => t.dispose());
    },
  };
}
