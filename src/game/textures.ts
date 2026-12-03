import * as THREE from 'three';

export interface ProceduralTextures {
  templeFloor: THREE.CanvasTexture;
  templeStone: THREE.CanvasTexture;
  woodPlank: THREE.CanvasTexture;
  riverWater: THREE.CanvasTexture;
  jungleGround: THREE.CanvasTexture;
  cavernRock: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  particleGlow: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function configureTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  const rand = seededRand(4219);

  // 1. Temple Floor Pavers (3-lane stone path with carved borders and moss)
  const [floorCanvas, fCtx] = makeCanvas(512, 512);
  fCtx.fillStyle = '#5f5b4e';
  fCtx.fillRect(0, 0, 512, 512);

  // Subtle stone speckles
  for (let i = 0; i < 3500; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const v = 70 + Math.floor(rand() * 45);
    fCtx.fillStyle = `rgba(${v}, ${v - 4}, ${v - 12}, 0.35)`;
    fCtx.fillRect(x, y, 2 + rand() * 4, 2 + rand() * 4);
  }

  // Carved paver blocks (3 columns x 4 rows)
  const cols = 3;
  const rows = 4;
  const cw = 512 / cols;
  const rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = 92 + Math.floor(rand() * 24);
      fCtx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 14})`;
      fCtx.fillRect(c * cw + 5, r * rh + 5, cw - 10, rh - 10);

      // Bevel highlight & shadow
      fCtx.strokeStyle = 'rgba(255,245,220,0.16)';
      fCtx.lineWidth = 2;
      fCtx.strokeRect(c * cw + 6, r * rh + 6, cw - 12, rh - 12);

      // Carved inner trim
      fCtx.strokeStyle = 'rgba(42,38,30,0.35)';
      fCtx.lineWidth = 2;
      fCtx.strokeRect(c * cw + 16, r * rh + 16, cw - 32, rh - 32);
    }
  }

  // Lane seam grooves & moss patches
  fCtx.fillStyle = 'rgba(35, 32, 26, 0.75)';
  for (let c = 1; c < cols; c++) {
    fCtx.fillRect(c * cw - 3, 0, 6, 512);
  }
  for (let r = 0; r < rows; r++) {
    fCtx.fillRect(0, r * rh - 3, 512, 6);
  }
  for (let i = 0; i < 75; i++) {
    const mx = rand() * 512;
    const my = rand() * 512;
    const rad = 6 + rand() * 18;
    const grad = fCtx.createRadialGradient(mx, my, 1, mx, my, rad);
    grad.addColorStop(0, 'rgba(62, 108, 48, 0.55)');
    grad.addColorStop(1, 'rgba(62, 108, 48, 0)');
    fCtx.fillStyle = grad;
    fCtx.beginPath();
    fCtx.arc(mx, my, rad, 0, Math.PI * 2);
    fCtx.fill();
  }
  const templeFloor = configureTexture(floorCanvas, maxAnisotropy, 1, 3);

  // 2. Temple Stone Block (pillars, arches, boulders)
  const [stoneCanvas, sCtx] = makeCanvas(256, 256);
  sCtx.fillStyle = '#6c685b';
  sCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 4; row++) {
    const y = row * 64;
    const offset = (row % 2) * 64;
    for (let col = -1; col < 3; col++) {
      const x = col * 128 + offset;
      const tone = 95 + Math.floor(rand() * 26);
      sCtx.fillStyle = `rgb(${tone}, ${tone - 3}, ${tone - 12})`;
      sCtx.fillRect(x + 2, y + 2, 124, 60);
      sCtx.strokeStyle = 'rgba(28,26,22,0.6)';
      sCtx.lineWidth = 3;
      sCtx.strokeRect(x + 1, y + 1, 126, 62);
    }
  }
  for (let i = 0; i < 45; i++) {
    const mx = rand() * 256;
    const my = rand() * 256;
    sCtx.fillStyle = 'rgba(58, 99, 44, 0.35)';
    sCtx.beginPath();
    sCtx.arc(mx, my, 4 + rand() * 10, 0, Math.PI * 2);
    sCtx.fill();
  }
  const templeStone = configureTexture(stoneCanvas, maxAnisotropy, 1, 1);

  // 3. Weathered Wood Planks (bridges & logs)
  const [woodCanvas, wCtx] = makeCanvas(256, 256);
  wCtx.fillStyle = '#6b4728';
  wCtx.fillRect(0, 0, 256, 256);
  const plankCount = 8;
  const ph = 256 / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const y = p * ph;
    const r = 98 + Math.floor(rand() * 28);
    const g = 65 + Math.floor(rand() * 18);
    const b = 36 + Math.floor(rand() * 12);
    wCtx.fillStyle = `rgb(${r},${g},${b})`;
    wCtx.fillRect(0, y + 2, 256, ph - 4);
    // Grain lines
    wCtx.strokeStyle = 'rgba(42, 24, 12, 0.35)';
    wCtx.lineWidth = 1.5;
    for (let gLine = 0; gLine < 5; gLine++) {
      const gy = y + 5 + rand() * (ph - 10);
      wCtx.beginPath();
      wCtx.moveTo(0, gy);
      wCtx.bezierCurveTo(85, gy + (rand() - 0.5) * 6, 170, gy + (rand() - 0.5) * 6, 256, gy);
      wCtx.stroke();
    }
    wCtx.fillStyle = '#24160b';
    wCtx.fillRect(0, y, 256, 3);
  }
  const woodPlank = configureTexture(woodCanvas, maxAnisotropy, 1, 3);

  // 4. River Water Texture (flowing turquoise & foam highlights)
  const [waterCanvas, waCtx] = makeCanvas(256, 256);
  const wGrad = waCtx.createLinearGradient(0, 0, 256, 0);
  wGrad.addColorStop(0, '#0f4c5c');
  wGrad.addColorStop(0.5, '#197685');
  wGrad.addColorStop(1, '#0f4c5c');
  waCtx.fillStyle = wGrad;
  waCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const len = 18 + rand() * 44;
    waCtx.strokeStyle = rand() > 0.3 ? 'rgba(136, 226, 238, 0.35)' : 'rgba(235, 252, 255, 0.45)';
    waCtx.lineWidth = 1.5 + rand() * 2;
    waCtx.beginPath();
    waCtx.moveTo(x, y);
    waCtx.lineTo(x + (rand() - 0.5) * 8, (y + len) % 256);
    waCtx.stroke();
  }
  const riverWater = configureTexture(waterCanvas, maxAnisotropy, 2, 4);

  // 5. Jungle Ground (lush moss, earth, ferns)
  const [jungleCanvas, jCtx] = makeCanvas(256, 256);
  jCtx.fillStyle = '#234224';
  jCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 650; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const green = 55 + Math.floor(rand() * 55);
    jCtx.fillStyle = `rgba(${28 + Math.floor(rand() * 25)}, ${green}, ${22 + Math.floor(rand() * 18)}, 0.55)`;
    jCtx.beginPath();
    jCtx.arc(x, y, 3 + rand() * 8, 0, Math.PI * 2);
    jCtx.fill();
  }
  const jungleGround = configureTexture(jungleCanvas, maxAnisotropy, 2, 2);

  // 6. Cavern Rock (dark basalt with mineral shimmer)
  const [caveCanvas, cCtx] = makeCanvas(256, 256);
  cCtx.fillStyle = '#2c3138';
  cCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const v = 35 + Math.floor(rand() * 35);
    cCtx.fillStyle = `rgba(${v}, ${v + 4}, ${v + 10}, 0.5)`;
    cCtx.fillRect(x, y, 6 + rand() * 18, 6 + rand() * 16);
  }
  const cavernRock = configureTexture(caveCanvas, maxAnisotropy, 2, 2);

  // 7. Radial Contact Shadow (for explorer & monster grounding)
  const [shadowCanvas, shCtx] = makeCanvas(128, 128);
  const shGrad = shCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  shGrad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  shGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.35)');
  shGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(shadowCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;

  // 8. Soft Particle Glow
  const [partCanvas, pCtx] = makeCanvas(64, 64);
  const pGrad = pCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
  pGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  pGrad.addColorStop(0.4, 'rgba(255, 240, 180, 0.7)');
  pGrad.addColorStop(1, 'rgba(255, 200, 80, 0)');
  pCtx.fillStyle = pGrad;
  pCtx.fillRect(0, 0, 64, 64);
  const particleGlow = new THREE.CanvasTexture(partCanvas);
  particleGlow.colorSpace = THREE.SRGBColorSpace;

  return {
    templeFloor,
    templeStone,
    woodPlank,
    riverWater,
    jungleGround,
    cavernRock,
    contactShadow,
    particleGlow,
    dispose: () => {
      templeFloor.dispose();
      templeStone.dispose();
      woodPlank.dispose();
      riverWater.dispose();
      jungleGround.dispose();
      cavernRock.dispose();
      contactShadow.dispose();
      particleGlow.dispose();
    },
  };
}
