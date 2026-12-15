import * as THREE from 'three';

export interface ProceduralTextures {
  grassMap: THREE.CanvasTexture;
  pathMap: THREE.CanvasTexture;
  soilMap: THREE.CanvasTexture;
  entranceSignMap: THREE.CanvasTexture;
  welcomeSignMap: THREE.CanvasTexture;
  bedNumberMap: THREE.CanvasTexture;
  mushroomSignMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  const aniso = Math.min(maxAnisotropy, 8);

  // 1. Cheerful low-poly meadow grass tile
  const [grassCanvas, gCtx] = makeCanvas(256, 256);
  gCtx.fillStyle = '#92b955';
  gCtx.fillRect(0, 0, 256, 256);
  const grassPatches = ['#86ae49', '#9ec65e', '#7ea544', '#a8cf68'];
  for (let i = 0; i < 180; i++) {
    gCtx.fillStyle = grassPatches[i % grassPatches.length];
    const x = ((i * 73) % 256);
    const y = ((i * 137) % 256);
    const r = 6 + (i % 14);
    gCtx.beginPath();
    gCtx.arc(x, y, r, 0, Math.PI * 2);
    gCtx.fill();
  }
  const grassMap = finalizeTexture(grassCanvas, aniso, true, 18, 18);

  // 2. Cream stone walkway texture
  const [pathCanvas, pCtx] = makeCanvas(256, 256);
  pCtx.fillStyle = '#f1ebd8';
  pCtx.fillRect(0, 0, 256, 256);
  const stoneShades = ['#e6dec6', '#f7f2e4', '#ddd3b8'];
  for (let i = 0; i < 90; i++) {
    pCtx.fillStyle = stoneShades[i % stoneShades.length];
    const x = (i * 53) % 240;
    const y = (i * 89) % 240;
    pCtx.fillRect(x, y, 16 + (i % 14), 12 + (i % 10));
  }
  const pathMap = finalizeTexture(pathCanvas, aniso, true, 2, 10);

  // 3. Rich garden soil texture
  const [soilCanvas, sCtx] = makeCanvas(256, 256);
  sCtx.fillStyle = '#6b472b';
  sCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) {
    sCtx.fillStyle = i % 2 === 0 ? '#5c3c24' : '#7a5234';
    const x = (i * 47) % 250;
    const y = (i * 97) % 250;
    sCtx.fillRect(x, y, 10, 6);
  }
  const soilMap = finalizeTexture(soilCanvas, aniso, true, 2, 2);

  // 4. Entrance Signboard ("ศูนย์การเรียนรู้เศรษฐกิจพอเพียง")
  const [entCanvas, eCtx] = makeCanvas(512, 160);
  eCtx.fillStyle = '#6d3917';
  eCtx.fillRect(0, 0, 512, 160);
  eCtx.strokeStyle = '#d97706';
  eCtx.lineWidth = 8;
  eCtx.strokeRect(10, 10, 492, 140);
  eCtx.fillStyle = '#854d27';
  eCtx.fillRect(18, 18, 476, 124);
  eCtx.fillStyle = '#fef3c7';
  eCtx.textAlign = 'center';
  eCtx.textBaseline = 'middle';
  eCtx.font = 'bold 31px "Prompt", "Sarabun", sans-serif';
  eCtx.fillText('ศูนย์การเรียนรู้เศรษฐกิจพอเพียง', 256, 62);
  eCtx.fillStyle = '#fde68a';
  eCtx.font = '600 21px "Prompt", "Sarabun", sans-serif';
  eCtx.fillText('แผนที่ชีววิถีโรงเรียน · ชุมชนพอเพียง', 256, 108);
  const entranceSignMap = finalizeTexture(entCanvas, aniso, true);

  // 5. Welcome Signboard ("ยินดีต้อนรับ")
  const [welCanvas, wCtx] = makeCanvas(384, 160);
  wCtx.fillStyle = '#fdf6e3';
  wCtx.fillRect(0, 0, 384, 160);
  wCtx.strokeStyle = '#15803d';
  wCtx.lineWidth = 10;
  wCtx.strokeRect(8, 8, 368, 144);
  wCtx.fillStyle = '#166534';
  wCtx.textAlign = 'center';
  wCtx.textBaseline = 'middle';
  wCtx.font = 'bold 40px "Prompt", "Sarabun", sans-serif';
  wCtx.fillText('ยินดีต้อนรับ', 192, 62);
  wCtx.fillStyle = '#854d0e';
  wCtx.font = '600 22px "Prompt", "Sarabun", sans-serif';
  wCtx.fillText('ฐานเรียนรู้เกษตรพอเพียง โซนขวา', 192, 112);
  const welcomeSignMap = finalizeTexture(welCanvas, aniso, true);

  // 6. Planting Bed #18 sign
  const [bedCanvas, bCtx] = makeCanvas(128, 128);
  bCtx.fillStyle = '#b45309';
  bCtx.fillRect(0, 0, 128, 128);
  bCtx.strokeStyle = '#fef3c7';
  bCtx.lineWidth = 6;
  bCtx.strokeRect(8, 8, 112, 112);
  bCtx.fillStyle = '#fffbeb';
  bCtx.textAlign = 'center';
  bCtx.textBaseline = 'middle';
  bCtx.font = 'bold 54px "Prompt", sans-serif';
  bCtx.fillText('18', 64, 68);
  const bedNumberMap = finalizeTexture(bedCanvas, aniso, true);

  // 7. Mushroom farm sign
  const [mushCanvas, mCtx] = makeCanvas(256, 112);
  mCtx.fillStyle = '#fef3c7';
  mCtx.fillRect(0, 0, 256, 112);
  mCtx.strokeStyle = '#92400e';
  mCtx.lineWidth = 8;
  mCtx.strokeRect(6, 6, 244, 100);
  mCtx.fillStyle = '#78350f';
  mCtx.textAlign = 'center';
  mCtx.textBaseline = 'middle';
  mCtx.font = 'bold 34px "Prompt", "Sarabun", sans-serif';
  mCtx.fillText('ฟาร์มเห็ด', 128, 56);
  const mushroomSignMap = finalizeTexture(mushCanvas, aniso, true);

  // 8. Soft radial contact shadow
  const [shadCanvas, shCtx] = makeCanvas(128, 128);
  const grad = shCtx.createRadialGradient(64, 64, 10, 64, 64, 62);
  grad.addColorStop(0, 'rgba(15, 30, 12, 0.42)');
  grad.addColorStop(0.6, 'rgba(15, 30, 12, 0.16)');
  grad.addColorStop(1, 'rgba(15, 30, 12, 0)');
  shCtx.fillStyle = grad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadowMap = finalizeTexture(shadCanvas, 1, true);

  return {
    grassMap,
    pathMap,
    soilMap,
    entranceSignMap,
    welcomeSignMap,
    bedNumberMap,
    mushroomSignMap,
    contactShadowMap,
    dispose: () => {
      grassMap.dispose();
      pathMap.dispose();
      soilMap.dispose();
      entranceSignMap.dispose();
      welcomeSignMap.dispose();
      bedNumberMap.dispose();
      mushroomSignMap.dispose();
      contactShadowMap.dispose();
    },
  };
}
