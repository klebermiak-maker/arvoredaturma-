import * as THREE from 'three';

export interface ProceduralTexturePack {
  candyCaneMap: THREE.CanvasTexture;
  barkMap: THREE.CanvasTexture;
  glowSprite: THREE.CanvasTexture;
  snowflakeSprite: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  giftPlaidMap: THREE.CanvasTexture;
  giftStarMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTexturePack {
  // 1. Candy cane diagonal red-and-white stripe texture
  const candyCanvas = document.createElement('canvas');
  candyCanvas.width = 256;
  candyCanvas.height = 256;
  const cCtx = candyCanvas.getContext('2d')!;
  cCtx.fillStyle = '#f8f5ef';
  cCtx.fillRect(0, 0, 256, 256);
  cCtx.fillStyle = '#c82333';
  for (let i = -256; i < 512; i += 48) {
    cCtx.beginPath();
    cCtx.moveTo(i, 0);
    cCtx.lineTo(i + 20, 0);
    cCtx.lineTo(i + 20 + 256, 256);
    cCtx.lineTo(i + 256, 256);
    cCtx.closePath();
    cCtx.fill();
  }
  const candyCaneMap = new THREE.CanvasTexture(candyCanvas);
  candyCaneMap.colorSpace = THREE.SRGBColorSpace;
  candyCaneMap.wrapS = THREE.RepeatWrapping;
  candyCaneMap.wrapT = THREE.RepeatWrapping;
  candyCaneMap.repeat.set(2, 4);
  candyCaneMap.anisotropy = maxAnisotropy;

  // 2. Bark wood grain texture
  const barkCanvas = document.createElement('canvas');
  barkCanvas.width = 256;
  barkCanvas.height = 256;
  const bCtx = barkCanvas.getContext('2d')!;
  bCtx.fillStyle = '#3f2818';
  bCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * 256;
    const w = 2 + Math.random() * 6;
    bCtx.fillStyle = i % 2 === 0 ? 'rgba(26, 14, 8, 0.45)' : 'rgba(92, 60, 36, 0.35)';
    bCtx.fillRect(x, 0, w, 256);
  }
  const barkMap = new THREE.CanvasTexture(barkCanvas);
  barkMap.colorSpace = THREE.SRGBColorSpace;
  barkMap.wrapS = THREE.RepeatWrapping;
  barkMap.wrapT = THREE.RepeatWrapping;
  barkMap.anisotropy = maxAnisotropy;

  // 3. Soft radial glow sprite for stardust and fairy light halos
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 128;
  glowCanvas.height = 128;
  const gCtx = glowCanvas.getContext('2d')!;
  const gGrad = gCtx.createRadialGradient(64, 64, 2, 64, 64, 64);
  gGrad.addColorStop(0, 'rgba(255, 252, 235, 1)');
  gGrad.addColorStop(0.28, 'rgba(255, 230, 165, 0.8)');
  gGrad.addColorStop(0.6, 'rgba(255, 200, 110, 0.25)');
  gGrad.addColorStop(1, 'rgba(255, 200, 110, 0)');
  gCtx.fillStyle = gGrad;
  gCtx.fillRect(0, 0, 128, 128);
  const glowSprite = new THREE.CanvasTexture(glowCanvas);
  glowSprite.colorSpace = THREE.SRGBColorSpace;

  // 4. Delicate 6-arm crystalline snowflake sprite
  const snowCanvas = document.createElement('canvas');
  snowCanvas.width = 128;
  snowCanvas.height = 128;
  const sCtx = snowCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(64, 64, 4, 64, 64, 58);
  sGrad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  sGrad.addColorStop(0.45, 'rgba(225, 240, 255, 0.82)');
  sGrad.addColorStop(1, 'rgba(225, 240, 255, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 128, 128);
  sCtx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  sCtx.lineWidth = 3;
  sCtx.translate(64, 64);
  for (let i = 0; i < 6; i++) {
    sCtx.beginPath();
    sCtx.moveTo(0, 0);
    sCtx.lineTo(0, -44);
    sCtx.stroke();
    sCtx.rotate(Math.PI / 3);
  }
  const snowflakeSprite = new THREE.CanvasTexture(snowCanvas);
  snowflakeSprite.colorSpace = THREE.SRGBColorSpace;

  // 5. Soft radial contact shadow for grounding on winter ground & physical AR desks
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const shCtx = shadowCanvas.getContext('2d')!;
  const shGrad = shCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
  shGrad.addColorStop(0, 'rgba(3, 8, 14, 0.72)');
  shGrad.addColorStop(0.5, 'rgba(3, 8, 14, 0.32)');
  shGrad.addColorStop(1, 'rgba(3, 8, 14, 0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 256, 256);
  const contactShadowMap = new THREE.CanvasTexture(shadowCanvas);
  contactShadowMap.colorSpace = THREE.SRGBColorSpace;

  // 6. Gift wrapping textures (festive tartan plaid)
  const plaidCanvas = document.createElement('canvas');
  plaidCanvas.width = 256;
  plaidCanvas.height = 256;
  const pCtx = plaidCanvas.getContext('2d')!;
  pCtx.fillStyle = '#9b222e';
  pCtx.fillRect(0, 0, 256, 256);
  pCtx.fillStyle = 'rgba(20, 74, 48, 0.55)';
  for (let i = 0; i < 256; i += 64) {
    pCtx.fillRect(i, 0, 22, 256);
    pCtx.fillRect(0, i, 256, 22);
  }
  pCtx.fillStyle = 'rgba(226, 185, 89, 0.72)';
  for (let i = 32; i < 256; i += 64) {
    pCtx.fillRect(i, 0, 4, 256);
    pCtx.fillRect(0, i, 256, 4);
  }
  const giftPlaidMap = new THREE.CanvasTexture(plaidCanvas);
  giftPlaidMap.colorSpace = THREE.SRGBColorSpace;
  giftPlaidMap.anisotropy = maxAnisotropy;

  // 7. Midnight blue & gold star wrapping paper
  const starPaperCanvas = document.createElement('canvas');
  starPaperCanvas.width = 256;
  starPaperCanvas.height = 256;
  const spCtx = starPaperCanvas.getContext('2d')!;
  spCtx.fillStyle = '#19355c';
  spCtx.fillRect(0, 0, 256, 256);
  spCtx.fillStyle = '#e2b959';
  for (let y = 24; y < 256; y += 48) {
    for (let x = 24; x < 256; x += 48) {
      const offsetX = (y / 48) % 2 === 0 ? 0 : 24;
      spCtx.beginPath();
      spCtx.arc((x + offsetX) % 256, y, 4.5, 0, Math.PI * 2);
      spCtx.fill();
    }
  }
  const giftStarMap = new THREE.CanvasTexture(starPaperCanvas);
  giftStarMap.colorSpace = THREE.SRGBColorSpace;
  giftStarMap.anisotropy = maxAnisotropy;

  return {
    candyCaneMap,
    barkMap,
    glowSprite,
    snowflakeSprite,
    contactShadowMap,
    giftPlaidMap,
    giftStarMap,
    dispose: () => {
      candyCaneMap.dispose();
      barkMap.dispose();
      glowSprite.dispose();
      snowflakeSprite.dispose();
      contactShadowMap.dispose();
      giftPlaidMap.dispose();
      giftStarMap.dispose();
    },
  };
}
