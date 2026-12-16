import * as THREE from 'three';
import { GiftBoxData, OrnamentData, OrnamentFinish, OrnamentType, ORNAMENT_COLORS } from '../types';
import { ProceduralTexturePack } from './proceduralTextures';

export interface FairyLightBulbInfo {
  index: number;
  basePos: THREE.Vector3;
  heightNorm: number;
  phase: number;
  baseColor: THREE.Color;
}

export interface CascadeLightNode {
  index: number;
  strandIndex: number;
  stepNorm: number; // 0 at top -> 1 at bottom of cascade
  isTrunk: boolean;
  basePos: THREE.Vector3;
  phase: number;
}

export interface BuiltChristmasTree {
  treeRoot: THREE.Group;
  ornamentsGroup: THREE.Group;
  giftsGroup: THREE.Group;
  topperAnchor: THREE.Group;
  garlandGroup: THREE.Group;
  cascadeGroup: THREE.Group;
  cascadeBulbsMesh: THREE.InstancedMesh;
  cascadeHaloPoints: THREE.Points;
  cascadeNodes: CascadeLightNode[];
  ledStripsGroup: THREE.Group;
  ledStripMaterials: THREE.ShaderMaterial[];
  foliageRaycastTargets: THREE.Object3D[];
  fairyBulbsMesh: THREE.InstancedMesh;
  fairyBulbs: FairyLightBulbInfo[];
  treeGlowLights: THREE.PointLight[];
  contactShadow: THREE.Mesh;
}

export interface BuiltWinterEnvironment {
  envGroup: THREE.Group;
  auroraMaterial: THREE.ShaderMaterial;
  auroraMesh: THREE.Mesh;
}

// Compute the approximate outer foliage radius of the tree at height y (0.72 to 3.62)
export function getTreeSurfaceRadius(y: number): number {
  const t = THREE.MathUtils.clamp((y - 0.65) / 3.05, 0, 1);
  // Stepped organic silhouette matching the 7 conifer tiers
  const baseRadius = THREE.MathUtils.lerp(1.22, 0.12, Math.pow(t, 0.92));
  const tierRipple = Math.sin(t * Math.PI * 14) * 0.06 * (1 - t * 0.5);
  return Math.max(0.11, baseRadius + tierRipple);
}

export function buildChristmasTree(textures: ProceduralTexturePack): BuiltChristmasTree {
  const treeRoot = new THREE.Group();
  treeRoot.name = 'christmasTreeRoot';

  const foliageRaycastTargets: THREE.Object3D[] = [];

  // 1. Soft radial contact shadow flush on y = 0.008 (grounds tree on both winter snow & AR desk)
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadowMap,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const contactShadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), contactShadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.008;
  treeRoot.add(contactShadow);

  // 2. Plush Crimson Velvet Tree Skirt + Turned Wooden Planter Base with Brass Bands
  const baseGroup = new THREE.Group();
  const skirtPts = [
    new THREE.Vector2(0.02, 0.03),
    new THREE.Vector2(0.45, 0.055),
    new THREE.Vector2(0.92, 0.042),
    new THREE.Vector2(1.22, 0.022),
    new THREE.Vector2(1.26, 0.015),
  ];
  const skirtGeo = new THREE.LatheGeometry(skirtPts, 40);
  const skirtMat = new THREE.MeshPhysicalMaterial({
    color: 0x7b1824,
    roughness: 0.82,
    metalness: 0.04,
    sheen: 0.85,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color(0xd95f6c),
  });
  const skirtMesh = new THREE.Mesh(skirtGeo, skirtMat);
  skirtMesh.receiveShadow = true;
  baseGroup.add(skirtMesh);

  // Gold embroidered hem trim on tree skirt
  const hemRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.23, 0.018, 10, 48),
    new THREE.MeshStandardMaterial({ color: 0xdfb458, metalness: 0.72, roughness: 0.32 })
  );
  hemRing.rotation.x = Math.PI / 2;
  hemRing.position.y = 0.024;
  baseGroup.add(hemRing);

  // Turned wooden planter pot
  const planterMat = new THREE.MeshStandardMaterial({
    map: textures.barkMap,
    color: 0x6b4125,
    roughness: 0.78,
    metalness: 0.06,
  });
  const planter = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.31, 0.44, 24), planterMat);
  planter.position.y = 0.24;
  planter.castShadow = true;
  planter.receiveShadow = true;
  baseGroup.add(planter);

  // Two brushed brass planter hoops
  const brassHoopMat = new THREE.MeshStandardMaterial({
    color: 0xe0b960,
    metalness: 0.9,
    roughness: 0.22,
  });
  const hoopTop = new THREE.Mesh(new THREE.TorusGeometry(0.375, 0.016, 10, 32), brassHoopMat);
  hoopTop.rotation.x = Math.PI / 2;
  hoopTop.position.y = 0.38;
  const hoopLow = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.014, 10, 32), brassHoopMat);
  hoopLow.rotation.x = Math.PI / 2;
  hoopLow.position.y = 0.14;
  baseGroup.add(hoopTop, hoopLow);

  // Textured bark trunk rising into canopy
  const trunkMat = new THREE.MeshStandardMaterial({
    map: textures.barkMap,
    color: 0x5c3a21,
    roughness: 0.92,
    metalness: 0.02,
  });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.18, 2.8, 16), trunkMat);
  trunk.position.y = 1.65;
  trunk.castShadow = true;
  baseGroup.add(trunk);
  treeRoot.add(baseGroup);

  // 3. Sculpted Multi-Tier Evergreen Pine Foliage (7 organic scalloped tiers + instanced bough clusters)
  const foliageGroup = new THREE.Group();
  const tierSpecs = [
    { y: 0.72, radius: 1.28, height: 0.92, boughs: 16, color: 0x0d402c },
    { y: 1.18, radius: 1.11, height: 0.86, boughs: 15, color: 0x104a33 },
    { y: 1.64, radius: 0.94, height: 0.8, boughs: 14, color: 0x13543a },
    { y: 2.08, radius: 0.77, height: 0.74, boughs: 12, color: 0x165e41 },
    { y: 2.5, radius: 0.6, height: 0.68, boughs: 11, color: 0x1a6848 },
    { y: 2.9, radius: 0.43, height: 0.6, boughs: 9, color: 0x1e724f },
    { y: 3.26, radius: 0.25, height: 0.54, boughs: 7, color: 0x227a56 },
  ];

  // Build organic sculpted cones for core volume + raycast surface
  tierSpecs.forEach((tier, idx) => {
    const geo = new THREE.ConeGeometry(tier.radius, tier.height, 24, 5, false);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const r = Math.hypot(vx, vz);
      if (r > 0.02) {
        const angle = Math.atan2(vz, vx);
        const normY = (vy + tier.height * 0.5) / tier.height; // 0 at bottom, 1 at tip
        const scallop =
          1 +
          Math.sin(angle * (7 + (idx % 3)) + idx * 1.3) * 0.085 * (1 - normY) +
          Math.cos(angle * 3 - idx) * 0.035;
        const droop = -Math.pow(1 - normY, 2) * 0.11 * (0.6 + 0.4 * Math.sin(angle * 6));
        pos.setXYZ(i, vx * scallop, vy + droop, vz * scallop);
      }
    }
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      color: tier.color,
      roughness: 0.84,
      metalness: 0.04,
      flatShading: true,
    });
    const tierMesh = new THREE.Mesh(geo, mat);
    tierMesh.position.y = tier.y + tier.height * 0.42;
    tierMesh.castShadow = true;
    tierMesh.receiveShadow = true;
    tierMesh.userData.isTreeFoliage = true;
    tierMesh.layers.enable(1); // Layer 1 = Foliage placement raycast layer
    foliageRaycastTargets.push(tierMesh);
    foliageGroup.add(tierMesh);
  });

  // Add InstancedMesh snow-frosted outer pine bough tufts for crisp silhouette richness
  const tuftCount = tierSpecs.reduce((sum, t) => sum + t.boughs * 2, 0);
  const tuftGeo = new THREE.ConeGeometry(0.17, 0.42, 6);
  tuftGeo.rotateX(Math.PI / 2);
  const tuftMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.76,
    metalness: 0.05,
    flatShading: true,
  });
  const tuftInst = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftCount);
  tuftInst.castShadow = false;
  tuftInst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const tintColor = new THREE.Color();
  let tIdx = 0;

  tierSpecs.forEach((tier, layerIdx) => {
    for (let ring = 0; ring < 2; ring++) {
      const ringOffsetY = ring === 0 ? 0.12 : 0.34;
      const ringRadiusScale = ring === 0 ? 0.92 : 0.7;
      for (let b = 0; b < tier.boughs; b++) {
        const angle = (b / tier.boughs) * Math.PI * 2 + layerIdx * 0.55 + ring * 0.31;
        const r = tier.radius * ringRadiusScale;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;
        const y = tier.y + ringOffsetY;

        dummy.position.set(x, y, z);
        dummy.lookAt(x * 2, y - 0.16, z * 2);
        const s = (0.78 + ((b * 17 + layerIdx * 7) % 10) * 0.045) * (1 - layerIdx * 0.075);
        dummy.scale.set(s, s * 0.72, s * 1.15);
        dummy.updateMatrix();
        tuftInst.setMatrixAt(tIdx, dummy.matrix);

        // Subtle organic spruce-to-frosted-tip tint variation
        const isFrosted = (b + layerIdx + ring) % 4 === 0;
        if (isFrosted) {
          tintColor.setHSL(0.43, 0.32, 0.42 + (layerIdx * 0.02));
        } else {
          tintColor.setHSL(0.42 + ((b % 3) - 1) * 0.015, 0.58, 0.16 + layerIdx * 0.02);
        }
        tuftInst.setColorAt(tIdx, tintColor);
        tIdx++;
      }
    }
  });
  tuftInst.instanceMatrix.needsUpdate = true;
  if (tuftInst.instanceColor) tuftInst.instanceColor.needsUpdate = true;
  tuftInst.computeBoundingSphere();
  foliageGroup.add(tuftInst);
  treeRoot.add(foliageGroup);

  // 4. Spiraling Golden Beaded Garland
  const garlandGroup = new THREE.Group();
  const garlandPoints: THREE.Vector3[] = [];
  const garlandTurns = 4.6;
  const garlandSteps = 140;
  for (let i = 0; i <= garlandSteps; i++) {
    const t = i / garlandSteps;
    const y = THREE.MathUtils.lerp(0.84, 3.44, t);
    const angle = t * Math.PI * 2 * garlandTurns;
    const drape = Math.sin(t * Math.PI * 2 * garlandTurns * 3) * 0.045 * (1 - t * 0.5);
    const r = getTreeSurfaceRadius(y) + 0.055;
    garlandPoints.push(new THREE.Vector3(Math.cos(angle) * r, y + drape, Math.sin(angle) * r));
  }
  const garlandCurve = new THREE.CatmullRomCurve3(garlandPoints);
  const garlandCord = new THREE.Mesh(
    new THREE.TubeGeometry(garlandCurve, 120, 0.011, 6, false),
    new THREE.MeshStandardMaterial({
      color: 0xe2ba5c,
      metalness: 0.82,
      roughness: 0.25,
    })
  );
  garlandGroup.add(garlandCord);

  // Instanced golden beads along the garland
  const beadCount = 130;
  const beadGeo = new THREE.SphereGeometry(0.024, 8, 8);
  const beadMat = new THREE.MeshStandardMaterial({
    color: 0xf4d37e,
    metalness: 0.9,
    roughness: 0.18,
  });
  const beadsInst = new THREE.InstancedMesh(beadGeo, beadMat, beadCount);
  const pt = new THREE.Vector3();
  for (let i = 0; i < beadCount; i++) {
    garlandCurve.getPointAt(i / (beadCount - 1), pt);
    dummy.position.copy(pt);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(i % 4 === 0 ? 1.35 : 0.88);
    dummy.updateMatrix();
    beadsInst.setMatrixAt(i, dummy.matrix);
  }
  beadsInst.instanceMatrix.needsUpdate = true;
  beadsInst.computeBoundingSphere();
  garlandGroup.add(beadsInst);
  treeRoot.add(garlandGroup);

  // 5. 96 Music-Reactive Glowing Fairy Light Bulbs (InstancedMesh)
  const bulbCount = 96;
  const bulbGeo = new THREE.SphereGeometry(0.036, 10, 10);
  const bulbMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    toneMapped: false,
  });
  const fairyBulbsMesh = new THREE.InstancedMesh(bulbGeo, bulbMat, bulbCount);
  fairyBulbsMesh.frustumCulled = false;

  const fairyPalette = [
    new THREE.Color(0xffd770), // warm gold
    new THREE.Color(0xff5e6c), // festive ruby
    new THREE.Color(0x52e09d), // emerald glow
    new THREE.Color(0x6ec5ff), // winter ice blue
    new THREE.Color(0xfff1c9), // candle ivory
  ];

  const fairyBulbs: FairyLightBulbInfo[] = [];
  const lightTurns = 5.5;
  for (let i = 0; i < bulbCount; i++) {
    const t = i / (bulbCount - 1);
    const y = THREE.MathUtils.lerp(0.76, 3.55, t);
    const angle = t * Math.PI * 2 * lightTurns + 0.9;
    const r = getTreeSurfaceRadius(y) + 0.08;
    const basePos = new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);
    const baseColor = fairyPalette[i % fairyPalette.length].clone();

    dummy.position.copy(basePos);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    fairyBulbsMesh.setMatrixAt(i, dummy.matrix);
    fairyBulbsMesh.setColorAt(i, baseColor);

    fairyBulbs.push({
      index: i,
      basePos,
      heightNorm: t,
      phase: (i / bulbCount) * Math.PI * 2,
      baseColor,
    });
  }
  fairyBulbsMesh.instanceMatrix.needsUpdate = true;
  if (fairyBulbsMesh.instanceColor) fairyBulbsMesh.instanceColor.needsUpdate = true;
  treeRoot.add(fairyBulbsMesh);

  // 3 Interior Warm PointLights that dance with the music
  const treeGlowLights: THREE.PointLight[] = [];
  const glowPositions: [number, number, number, number][] = [
    [0.0, 1.35, 0.75, 0xffc86b],
    [-0.55, 2.2, -0.45, 0xff7b7b],
    [0.0, 3.65, 0.15, 0xffe49e],
  ];
  glowPositions.forEach(([x, y, z, color]) => {
    const pl = new THREE.PointLight(color, 1.8, 5.5, 1.8);
    pl.position.set(x, y, z);
    treeRoot.add(pl);
    treeGlowLights.push(pl);
  });

  // 5b. Extra Cascading Twinkle Lights around Trunk & Outer Branches + Additive Luminous Halos
  const cascadeGroup = new THREE.Group();
  cascadeGroup.name = 'cascadeLightsGroup';

  const branchStrandCount = 12;
  const ledsPerStrand = 14;
  const trunkLedCount = 64;
  const totalCascadeLeds = branchStrandCount * ledsPerStrand + trunkLedCount;

  const cascadeBulbGeo = new THREE.SphereGeometry(0.022, 8, 8);
  const cascadeBulbMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    toneMapped: false,
  });
  const cascadeBulbsMesh = new THREE.InstancedMesh(
    cascadeBulbGeo,
    cascadeBulbMat,
    totalCascadeLeds
  );
  cascadeBulbsMesh.frustumCulled = false;

  const haloPositions = new Float32Array(totalCascadeLeds * 3);
  const haloColors = new Float32Array(totalCascadeLeds * 3);
  const cascadeNodes: CascadeLightNode[] = [];
  const initColor = new THREE.Color(0xffe6a3);
  let cIdx = 0;

  // A) 12 Sweeping Vertical Cascading Strands draped from upper crown down over the pine branches
  for (let s = 0; s < branchStrandCount; s++) {
    const baseAngle = (s / branchStrandCount) * Math.PI * 2 + 0.24;
    const strandPhase = (s / branchStrandCount) * Math.PI * 2;
    const topY = 3.48 - (s % 3) * 0.14;
    const bottomY = 0.72 + ((s + 1) % 2) * 0.12;

    for (let k = 0; k < ledsPerStrand; k++) {
      const stepNorm = k / (ledsPerStrand - 1); // 0 top -> 1 bottom
      const y = THREE.MathUtils.lerp(topY, bottomY, stepNorm);
      // Slight gentle helical sway as the strand cascades over the boughs
      const angle = baseAngle + Math.sin(stepNorm * Math.PI * 2.2) * 0.12 + stepNorm * 0.22;
      const r = getTreeSurfaceRadius(y) + 0.105 + Math.sin(stepNorm * Math.PI * 7) * 0.02;
      const pos = new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);

      dummy.position.copy(pos);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      cascadeBulbsMesh.setMatrixAt(cIdx, dummy.matrix);
      cascadeBulbsMesh.setColorAt(cIdx, initColor);

      haloPositions[cIdx * 3] = pos.x;
      haloPositions[cIdx * 3 + 1] = pos.y;
      haloPositions[cIdx * 3 + 2] = pos.z;
      haloColors[cIdx * 3] = initColor.r;
      haloColors[cIdx * 3 + 1] = initColor.g;
      haloColors[cIdx * 3 + 2] = initColor.b;

      cascadeNodes.push({
        index: cIdx,
        strandIndex: s,
        stepNorm,
        isTrunk: false,
        basePos: pos,
        phase: strandPhase + stepNorm * 1.4,
      });
      cIdx++;
    }
  }

  // B) Tight Spiral Warm Micro-LED Wrap around the Bark Trunk inside the foliage canopy
  const trunkTurns = 7.5;
  for (let i = 0; i < trunkLedCount; i++) {
    const stepNorm = i / (trunkLedCount - 1); // 0 top -> 1 base of trunk
    const y = THREE.MathUtils.lerp(3.15, 0.48, stepNorm);
    const angle = stepNorm * Math.PI * 2 * trunkTurns;
    const trunkR = THREE.MathUtils.lerp(0.14, 0.28, stepNorm) + 0.035;
    const pos = new THREE.Vector3(Math.cos(angle) * trunkR, y, Math.sin(angle) * trunkR);

    dummy.position.copy(pos);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1.05);
    dummy.updateMatrix();
    cascadeBulbsMesh.setMatrixAt(cIdx, dummy.matrix);
    cascadeBulbsMesh.setColorAt(cIdx, initColor);

    haloPositions[cIdx * 3] = pos.x;
    haloPositions[cIdx * 3 + 1] = pos.y;
    haloPositions[cIdx * 3 + 2] = pos.z;
    haloColors[cIdx * 3] = initColor.r;
    haloColors[cIdx * 3 + 1] = initColor.g;
    haloColors[cIdx * 3 + 2] = initColor.b;

    cascadeNodes.push({
      index: cIdx,
      strandIndex: branchStrandCount,
      stepNorm,
      isTrunk: true,
      basePos: pos,
      phase: stepNorm * Math.PI * 4,
    });
    cIdx++;
  }

  cascadeBulbsMesh.instanceMatrix.needsUpdate = true;
  if (cascadeBulbsMesh.instanceColor) cascadeBulbsMesh.instanceColor.needsUpdate = true;
  cascadeGroup.add(cascadeBulbsMesh);

  // Additive luminous glow halo sprites synchronized to every cascade micro-LED
  const haloGeo = new THREE.BufferGeometry();
  haloGeo.setAttribute('position', new THREE.BufferAttribute(haloPositions, 3));
  haloGeo.setAttribute('color', new THREE.BufferAttribute(haloColors, 3));
  const haloMat = new THREE.PointsMaterial({
    map: textures.glowSprite,
    size: 0.24,
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const cascadeHaloPoints = new THREE.Points(haloGeo, haloMat);
  cascadeHaloPoints.frustumCulled = false;
  cascadeGroup.add(cascadeHaloPoints);
  treeRoot.add(cascadeGroup);

  // 5c. Customizable Multicolored Contour LED Light Strips (7 Scalloped Tier Contours + Twin Contour Ribbons)
  const ledStripsGroup = new THREE.Group();
  ledStripsGroup.name = 'ledStripsGroup';

  const createLedShaderMaterial = (isGlowHalo: boolean) =>
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uLedPhase: { value: 0 },
        uPattern: { value: 0 },
        uEnergy: { value: 0 },
        uBeat: { value: 0 },
        uBreeze: { value: 1.0 },
        uBrightness: { value: 1.0 },
        uRainbowMix: { value: 1.0 },
        uColorA: { value: new THREE.Color('#ff3b6b') },
        uColorB: { value: new THREE.Color('#ffd84d') },
        uColorC: { value: new THREE.Color('#33e0ff') },
      },
      vertexShader: `
        uniform float uTime;
        uniform float uBreeze;
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float heightFactor = clamp((pos.y - 0.55) / 3.1, 0.0, 1.0);
          float gust = 0.68 + 0.32 * sin(uTime * 0.65);
          float swayX = sin(uTime * 1.45 + pos.y * 1.7 + pos.z * 1.2) * 0.028 * (0.35 + heightFactor * 0.65) * gust * uBreeze;
          float swayZ = cos(uTime * 1.2 + pos.y * 1.45 + pos.x * 1.3) * 0.022 * (0.35 + heightFactor * 0.65) * gust * uBreeze;
          float swayY = sin(uTime * 2.1 + pos.x * 2.2) * 0.008 * heightFactor * uBreeze;
          pos += vec3(swayX, swayY, swayZ);

          vNormalView = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform float uLedPhase;
        uniform float uPattern;
        uniform float uEnergy;
        uniform float uBeat;
        uniform float uBrightness;
        uniform float uRainbowMix;
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        uniform vec3 uColorC;

        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewPos;

        vec3 hsv2rgb(vec3 c) {
          vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
          vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
          return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
        }

        void main() {
          // Continuous traveling color transition controlled smoothly by uLedPhase
          float flow = fract(vUv.x * 2.0 - uLedPhase * (0.28 + uEnergy * 0.18));
          vec3 rainbowCol = hsv2rgb(vec3(flow, 0.92, 1.0));

          // Smooth 3-stop cyclic palette interpolation for themed/custom strips
          float seg = flow * 3.0;
          vec3 themedCol = seg < 1.0
            ? mix(uColorA, uColorB, smoothstep(0.0, 1.0, seg))
            : (seg < 2.0
                ? mix(uColorB, uColorC, smoothstep(0.0, 1.0, seg - 1.0))
                : mix(uColorC, uColorA, smoothstep(0.0, 1.0, seg - 2.0)));

          vec3 baseCol = mix(themedCol, rainbowCol, uRainbowMix);

          // Micro addressable LED bead structure
          float diodes = 0.84 + 0.16 * sin(vUv.x * 220.0);

          // 5 distinct selectable LED blink & transition patterns (branchless weights)
          float wWave = 1.0 - step(0.5, abs(uPattern - 0.0));
          float wPulse = 1.0 - step(0.5, abs(uPattern - 1.0));
          float wChase = 1.0 - step(0.5, abs(uPattern - 2.0));
          float wTwinkle = 1.0 - step(0.5, abs(uPattern - 3.0));
          float wStrobe = 1.0 - step(0.5, abs(uPattern - 4.0));

          // 0: Wave — smooth traveling luminous wave
          float patWave = 0.78 + 0.30 * sin(vUv.x * 24.0 - uLedPhase * 5.2);

          // 1: Pulse — graceful breathing glow across the entire contour
          float patPulse = 0.18 + 0.98 * pow(0.5 + 0.5 * sin(uLedPhase * 3.1), 1.45);

          // 2: Chase — crisp running LED segments racing around the contour
          float chaseFrac = fract(vUv.x * 14.0 - uLedPhase * 1.85);
          float chaseBlock = smoothstep(0.06, 0.18, chaseFrac) * (1.0 - smoothstep(0.54, 0.68, chaseFrac));
          float patChase = 0.10 + 1.24 * chaseBlock;

          // 3: Twinkle — addressable micro-LEDs sparkling independently
          float beadId = floor(vUv.x * 110.0);
          float hash = fract(sin(beadId * 12.9898 + 78.233) * 43758.5453);
          float spark = pow(0.5 + 0.5 * sin(uLedPhase * (4.0 + hash * 4.8) + hash * 6.28318), 3.2);
          float patTwinkle = 0.18 + 1.22 * spark;

          // 4: Strobe — crisp festive alternating flash
          float altIdx = mod(floor(vUv.x * 36.0), 2.0);
          float strobeCycle = fract(uLedPhase * 1.65 + altIdx * 0.5);
          float strobeOn = smoothstep(0.0, 0.06, strobeCycle) * (1.0 - smoothstep(0.46, 0.52, strobeCycle));
          float patStrobe = 0.08 + 1.28 * strobeOn;

          float patternAmp =
            patWave * wWave +
            patPulse * wPulse +
            patChase * wChase +
            patTwinkle * wTwinkle +
            patStrobe * wStrobe;

          float chase = patternAmp + uBeat * 0.42 + uEnergy * 0.26;

          vec3 viewDir = normalize(vViewPos);
          float facing = abs(dot(normalize(vNormalView), viewDir));

          ${
            isGlowHalo
              ? `
                float aura = pow(facing, 1.75) * 0.52 * uBrightness * chase;
                gl_FragColor = vec4(baseCol * (1.15 + uBeat * 0.35), clamp(aura, 0.0, 0.9));
              `
              : `
                // Crisp luminous diffuser strip with hot white-tinted inner core
                vec3 hotCore = mix(baseCol, vec3(1.0, 0.99, 0.97), 0.34 * pow(facing, 2.0));
                vec3 finalCol = hotCore * diodes * chase * uBrightness * 1.25;
                gl_FragColor = vec4(finalCol, 1.0);
              `
          }
        }
      `,
      transparent: isGlowHalo,
      depthWrite: !isGlowHalo,
      blending: isGlowHalo ? THREE.AdditiveBlending : THREE.NormalBlending,
      toneMapped: false,
    });

  const ledCoreMat = createLedShaderMaterial(false);
  const ledHaloMat = createLedShaderMaterial(true);
  const ledStripMaterials: THREE.ShaderMaterial[] = [ledCoreMat, ledHaloMat];

  // A) 7 Scalloped Contour LED Ribbons hugging the silhouette edge of every pine tier
  tierSpecs.forEach((tier, idx) => {
    const pts: THREE.Vector3[] = [];
    const ringSteps = 44;
    const baseY = tier.y + 0.05;
    for (let i = 0; i < ringSteps; i++) {
      const angle = (i / ringSteps) * Math.PI * 2;
      const scallop =
        1 +
        Math.sin(angle * (7 + (idx % 3)) + idx * 1.3) * 0.085 +
        Math.cos(angle * 3 - idx) * 0.035;
      const r = tier.radius * scallop + 0.048;
      const waveY = baseY + Math.sin(angle * 6) * 0.038;
      pts.push(new THREE.Vector3(Math.cos(angle) * r, waveY, Math.sin(angle) * r));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    const coreTube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 96, 0.014, 6, true),
      ledCoreMat
    );
    const haloTube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 72, 0.042, 6, true),
      ledHaloMat
    );
    ledStripsGroup.add(coreTube, haloTube);
  });

  // B) Twin Opposing Continuous Contour Ribbons sweeping from base rim to topper crown
  for (let ribbonIdx = 0; ribbonIdx < 2; ribbonIdx++) {
    const ribbonPts: THREE.Vector3[] = [];
    const steps = 110;
    const turns = 3.25;
    const angleOffset = ribbonIdx * Math.PI;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = THREE.MathUtils.lerp(0.76, 3.62, t);
      const angle = angleOffset + t * Math.PI * 2 * turns;
      const r = getTreeSurfaceRadius(y) + 0.085;
      ribbonPts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
    }
    const ribbonCurve = new THREE.CatmullRomCurve3(ribbonPts, false);
    const coreRibbon = new THREE.Mesh(
      new THREE.TubeGeometry(ribbonCurve, 128, 0.013, 6, false),
      ledCoreMat
    );
    const haloRibbon = new THREE.Mesh(
      new THREE.TubeGeometry(ribbonCurve, 96, 0.04, 6, false),
      ledHaloMat
    );
    ledStripsGroup.add(coreRibbon, haloRibbon);
  }
  treeRoot.add(ledStripsGroup);

  // 6. Dynamic Interactive Virtual Gift Boxes Container (synced via engine.syncGifts)
  const giftsGroup = new THREE.Group();
  giftsGroup.name = 'giftsGroup';
  treeRoot.add(giftsGroup);

  // 7. Ornaments & Topper anchor groups
  const ornamentsGroup = new THREE.Group();
  ornamentsGroup.name = 'ornamentsGroup';
  treeRoot.add(ornamentsGroup);

  const topperAnchor = new THREE.Group();
  topperAnchor.position.set(0, 3.74, 0);
  treeRoot.add(topperAnchor);

  return {
    treeRoot,
    ornamentsGroup,
    giftsGroup,
    topperAnchor,
    garlandGroup,
    cascadeGroup,
    cascadeBulbsMesh,
    cascadeHaloPoints,
    cascadeNodes,
    ledStripsGroup,
    ledStripMaterials,
    foliageRaycastTargets,
    fairyBulbsMesh,
    fairyBulbs,
    treeGlowLights,
    contactShadow,
  };
}

export interface GiftSlotTransform {
  pos: [number, number, number];
  size: [number, number, number];
  rotY: number;
}

// 12 non-overlapping grounded positions ringing the crimson velvet tree skirt
export const GIFT_SLOTS: GiftSlotTransform[] = [
  { pos: [0.74, 0.02, 0.62], size: [0.42, 0.32, 0.38], rotY: 0.35 },
  { pos: [-0.76, 0.02, 0.54], size: [0.38, 0.4, 0.36], rotY: -0.46 },
  { pos: [0.16, 0.02, 0.96], size: [0.36, 0.25, 0.34], rotY: 0.14 },
  { pos: [-0.36, 0.02, 0.92], size: [0.32, 0.24, 0.4], rotY: -0.25 },
  { pos: [1.06, 0.02, 0.12], size: [0.44, 0.34, 0.38], rotY: 1.12 },
  { pos: [-1.06, 0.02, 0.05], size: [0.4, 0.3, 0.36], rotY: -1.18 },
  { pos: [0.84, 0.02, -0.52], size: [0.44, 0.34, 0.4], rotY: 2.15 },
  { pos: [-0.82, 0.02, -0.56], size: [0.4, 0.32, 0.36], rotY: -2.25 },
  { pos: [0.32, 0.02, -0.96], size: [0.38, 0.28, 0.36], rotY: 2.85 },
  { pos: [-0.32, 0.02, -0.96], size: [0.35, 0.36, 0.34], rotY: -2.85 },
  { pos: [0.64, 0.02, 1.08], size: [0.3, 0.22, 0.3], rotY: 0.68 },
  { pos: [-0.66, 0.02, 1.04], size: [0.32, 0.24, 0.3], rotY: -0.72 },
];

export function buildInteractiveGiftMesh(
  gift: GiftBoxData,
  textures: ProceduralTexturePack
): THREE.Group {
  const slot = GIFT_SLOTS[Math.abs(gift.slotIndex) % GIFT_SLOTS.length];
  const [w, h, d] = slot.size;

  const root = new THREE.Group();
  root.userData.giftId = gift.id;
  root.userData.isGiftRoot = true;

  let map: THREE.Texture | null = null;
  let baseColor = 0xffffff;
  let roughness = 0.52;
  let metalness = 0.06;

  switch (gift.wrapStyle) {
    case 'plaid':
      map = textures.giftPlaidMap;
      break;
    case 'stars':
      map = textures.giftStarMap;
      break;
    case 'emerald':
      baseColor = 0x1a6e4a;
      roughness = 0.56;
      break;
    case 'cream':
      baseColor = 0xd9c7a6;
      roughness = 0.64;
      break;
    case 'ruby':
      baseColor = 0xa8202f;
      roughness = 0.48;
      break;
    case 'gold':
      baseColor = 0xd4a94d;
      roughness = 0.28;
      metalness = 0.65;
      break;
  }

  const boxMat = new THREE.MeshStandardMaterial({
    color: baseColor,
    map,
    roughness,
    metalness,
  });

  const ribbonStyle = gift.ribbonStyle ?? 'satin';
  const bowStyle = gift.bowStyle ?? 'classic';
  const ribbonCol = new THREE.Color(gift.ribbonColor);

  let ribbonMap: THREE.Texture | null = null;
  let ribMetalness = 0.52;
  let ribRoughness = 0.24;
  let ribClearcoat = 0.55;
  let ribEmissiveIntensity = 0.08;

  switch (ribbonStyle) {
    case 'glitter':
      ribbonMap = textures.ribbonGlitterMap;
      ribMetalness = 0.88;
      ribRoughness = 0.14;
      ribClearcoat = 1.0;
      ribEmissiveIntensity = 0.28;
      break;
    case 'striped':
      ribbonMap = textures.ribbonStripeMap;
      ribMetalness = 0.42;
      ribRoughness = 0.26;
      ribClearcoat = 0.65;
      ribEmissiveIntensity = 0.1;
      break;
    case 'gold-trim':
      ribbonMap = textures.ribbonGoldTrimMap;
      ribMetalness = 0.72;
      ribRoughness = 0.2;
      ribClearcoat = 0.8;
      ribEmissiveIntensity = 0.14;
      break;
    case 'polka':
      ribbonMap = textures.ribbonPolkaMap;
      ribMetalness = 0.58;
      ribRoughness = 0.22;
      ribClearcoat = 0.75;
      ribEmissiveIntensity = 0.15;
      break;
    default:
      ribMetalness = 0.48;
      ribRoughness = 0.22;
      ribClearcoat = 0.68;
      ribEmissiveIntensity = 0.09;
      break;
  }

  const ribMat = new THREE.MeshPhysicalMaterial({
    color: ribbonCol,
    map: ribbonMap,
    metalness: ribMetalness,
    roughness: ribRoughness,
    clearcoat: ribClearcoat,
    clearcoatRoughness: 0.14,
    sheen: 0.75,
    sheenRoughness: 0.35,
    sheenColor: new THREE.Color(0xfff6dc),
    emissive: ribbonCol,
    emissiveIntensity: ribEmissiveIntensity,
  });

  // Sparkling metallic-crystal accent material for shimmering bow centers & gems
  const jewelMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff4cf,
    metalness: 0.94,
    roughness: 0.08,
    clearcoat: 1.0,
    emissive: ribbonCol.clone().lerp(new THREE.Color(0xffe69c), 0.55),
    emissiveIntensity: 0.52,
  });

  // Main Box Base
  const bodyH = h * 0.86;
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, bodyH, d), boxMat);
  body.position.y = bodyH / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  root.add(body);

  // Vertical ribbons around box body (wider decorative bands + metallic side trim when gold-trim)
  const bandW = ribbonStyle === 'gold-trim' ? 0.064 : 0.056;
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.014, bodyH + 0.004, bandW), ribMat);
  r1.position.y = bodyH / 2;
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(bandW, bodyH + 0.004, d + 0.014), ribMat);
  r2.position.y = bodyH / 2;
  root.add(r1, r2);

  // Warm glowing surprise card tucked inside the box (rises when opened!)
  const cardMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e7,
    emissive: 0xffd275,
    emissiveIntensity: 0.45,
    roughness: 0.35,
  });
  const surpriseCard = new THREE.Mesh(new THREE.BoxGeometry(w * 0.62, h * 0.42, 0.014), cardMat);
  surpriseCard.name = 'surpriseCard';
  surpriseCard.position.set(0, bodyH * 0.55, 0);
  surpriseCard.visible = false;
  root.add(surpriseCard);

  // Hinged Lid Pivot (anchored at back-top edge so lid swings open naturally!)
  const lidH = h * 0.22;
  const lidPivot = new THREE.Group();
  lidPivot.name = 'lidPivot';
  lidPivot.position.set(0, bodyH, -d / 2);

  const lidOffsetZ = d / 2;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.032, lidH, d + 0.032), boxMat);
  lid.position.set(0, lidH / 2, lidOffsetZ);
  lid.castShadow = true;
  lidPivot.add(lid);

  const lidRib1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, lidH + 0.008, bandW + 0.004), ribMat);
  lidRib1.position.set(0, lidH / 2, lidOffsetZ);
  const lidRib2 = new THREE.Mesh(new THREE.BoxGeometry(bandW + 0.004, lidH + 0.008, d + 0.04), ribMat);
  lidRib2.position.set(0, lidH / 2, lidOffsetZ);
  lidPivot.add(lidRib1, lidRib2);

  // Sculpted Shimmering 3D Bow Group mounted atop the lid
  const bowGroup = new THREE.Group();
  bowGroup.name = 'giftBow';
  bowGroup.position.set(0, lidH, lidOffsetZ);
  bowGroup.userData.shimmerBase = ribEmissiveIntensity;
  bowGroup.userData.ribMat = ribMat;
  bowGroup.userData.jewelMat = jewelMat;

  const loopGeo = new THREE.TorusGeometry(0.056, 0.015, 10, 20);
  const tailGeo = new THREE.BoxGeometry(0.032, 0.006, 0.115);

  if (bowStyle === 'pompom') {
    // Lush 10-loop shimmering rosette pompom bow + glowing faceted crystal core
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(loopGeo, ribMat);
      petal.scale.set(0.95, 0.85, 0.72);
      petal.position.set(Math.cos(a) * 0.048, 0.032, Math.sin(a) * 0.048);
      petal.rotation.set(0.32, -a + Math.PI / 2, 0.42);
      bowGroup.add(petal);
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const inner = new THREE.Mesh(loopGeo, ribMat);
      inner.scale.set(0.68, 0.72, 0.62);
      inner.position.set(Math.cos(a) * 0.028, 0.058, Math.sin(a) * 0.028);
      inner.rotation.set(0.18, -a + Math.PI / 2, 0.25);
      bowGroup.add(inner);
    }
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), jewelMat);
    gem.position.set(0, 0.056, 0);
    bowGroup.add(gem);
  } else if (bowStyle === 'butterfly') {
    // Tall 4-wing royal butterfly bow with curled ribbon tails & sparkling clasp
    const upperL = new THREE.Mesh(loopGeo, ribMat);
    upperL.scale.set(1.22, 1.05, 0.65);
    upperL.position.set(-0.058, 0.058, 0);
    upperL.rotation.set(0.12, 0.18, 0.48);

    const upperR = upperL.clone();
    upperR.position.x = 0.058;
    upperR.rotation.set(0.12, -0.18, -0.48);

    const lowerL = new THREE.Mesh(loopGeo, ribMat);
    lowerL.scale.set(0.92, 0.78, 0.6);
    lowerL.position.set(-0.046, 0.026, 0.018);
    lowerL.rotation.set(-0.22, 0.26, 0.82);

    const lowerR = lowerL.clone();
    lowerR.position.x = 0.046;
    lowerR.rotation.set(-0.22, -0.26, -0.82);

    const tailL = new THREE.Mesh(tailGeo, ribMat);
    tailL.position.set(-0.05, 0.008, 0.068);
    tailL.rotation.set(0.08, -0.46, 0.04);

    const tailR = new THREE.Mesh(tailGeo, ribMat);
    tailR.position.set(0.05, 0.008, 0.068);
    tailR.rotation.set(0.08, 0.46, -0.04);

    const clasp = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.044, 12), jewelMat);
    clasp.rotation.x = Math.PI / 2;
    clasp.position.set(0, 0.036, 0);

    bowGroup.add(upperL, upperR, lowerL, lowerR, tailL, tailR, clasp);
  } else if (bowStyle === 'star-crown') {
    // Radiant 5-point metallic star crown bow with glowing center diamond
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const ray = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.092, 4), ribMat);
      ray.position.set(Math.cos(a) * 0.046, 0.032, Math.sin(a) * 0.046);
      ray.rotation.z = -Math.PI / 2 + 0.28;
      ray.rotation.y = -a;
      bowGroup.add(ray);
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + Math.PI / 5;
      const subLoop = new THREE.Mesh(loopGeo, ribMat);
      subLoop.scale.set(0.62, 0.62, 0.55);
      subLoop.position.set(Math.cos(a) * 0.034, 0.048, Math.sin(a) * 0.034);
      subLoop.rotation.set(0.25, -a + Math.PI / 2, 0.35);
      bowGroup.add(subLoop);
    }
    const starJewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), jewelMat);
    starJewel.scale.set(1, 1.35, 1);
    starJewel.position.set(0, 0.062, 0);
    bowGroup.add(starJewel);
  } else {
    // Classic sculpted double-loop bow with elegant draping tails + glossy center knot
    const bowL = new THREE.Mesh(loopGeo, ribMat);
    bowL.position.set(-0.046, 0.036, 0);
    bowL.rotation.z = 0.42;
    const bowR = bowL.clone();
    bowR.position.x = 0.046;
    bowR.rotation.z = -0.42;

    const tailL = new THREE.Mesh(tailGeo, ribMat);
    tailL.position.set(-0.042, 0.008, 0.056);
    tailL.rotation.set(0.06, -0.42, 0);
    const tailR = new THREE.Mesh(tailGeo, ribMat);
    tailR.position.set(0.042, 0.008, 0.056);
    tailR.rotation.set(0.06, 0.42, 0);

    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 12), jewelMat);
    knot.position.set(0, 0.028, 0);
    bowGroup.add(bowL, bowR, tailL, tailR, knot);
  }

  lidPivot.add(bowGroup);

  // Cream parchment gift card tag dangling from the bow
  const tagMat = new THREE.MeshStandardMaterial({
    color: 0xf7efe0,
    roughness: 0.72,
    metalness: 0.02,
  });
  const tag = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.058, 0.007), tagMat);
  tag.position.set(0.075, lidH + 0.018, lidOffsetZ + 0.055);
  tag.rotation.set(-0.35, 0.4, -0.18);
  lidPivot.add(tag);

  root.add(lidPivot);

  root.position.set(slot.pos[0], slot.pos[1], slot.pos[2]);
  root.rotation.y = slot.rotY;

  // Tag all child meshes on Layer 3 (interactive gifts raycast layer)
  root.traverse((obj) => {
    obj.userData.giftId = gift.id;
    if ((obj as THREE.Mesh).isMesh) {
      obj.layers.enable(3);
    }
  });

  return root;
}

export function buildWinterEnvironment(): BuiltWinterEnvironment {
  const envGroup = new THREE.Group();
  envGroup.name = 'winterEnvironment';

  // 1. Gently sculpted snowy winter clearing ground extending smoothly into horizon fog
  const groundGeo = new THREE.CircleGeometry(38, 64);
  groundGeo.rotateX(-Math.PI / 2);
  const gPos = groundGeo.attributes.position;
  for (let i = 0; i < gPos.count; i++) {
    const x = gPos.getX(i);
    const z = gPos.getZ(i);
    const dist = Math.hypot(x, z);
    // Keep inner 2.6m flat so tree & gifts sit perfectly flush
    const hillFactor = THREE.MathUtils.smoothstep(dist, 2.8, 16);
    const mound = (Math.sin(x * 0.25) * Math.cos(z * 0.22) * 0.65 + 0.45) * hillFactor;
    gPos.setY(i, mound);
  }
  groundGeo.computeVertexNormals();

  const snowGroundMat = new THREE.MeshStandardMaterial({
    color: 0xd4e2f0,
    roughness: 0.72,
    metalness: 0.05,
  });
  const groundMesh = new THREE.Mesh(groundGeo, snowGroundMat);
  groundMesh.receiveShadow = true;
  envGroup.add(groundMesh);

  // 2. Surrounding distant snow-dusted winter forest grove (natural outdoor perimeter)
  const bgTreeCount = 34;
  const bgConeGeo = new THREE.ConeGeometry(0.95, 3.4, 7);
  bgConeGeo.translate(0, 1.7, 0);
  const bgConeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.88,
    metalness: 0.02,
    flatShading: true,
  });
  const bgTrees = new THREE.InstancedMesh(bgConeGeo, bgConeMat, bgTreeCount);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();

  for (let i = 0; i < bgTreeCount; i++) {
    const angle = (i / bgTreeCount) * Math.PI * 2 + (i % 3) * 0.14;
    const dist = 7.5 + (i % 5) * 2.8 + Math.sin(i * 2.1) * 1.4;
    const x = Math.cos(angle) * dist;
    const z = Math.sin(angle) * dist;
    const scale = 0.85 + ((i * 13) % 10) * 0.07;

    dummy.position.set(x, -0.05, z);
    dummy.rotation.set(0, angle, 0);
    dummy.scale.set(scale, scale * (0.95 + (i % 4) * 0.12), scale);
    dummy.updateMatrix();
    bgTrees.setMatrixAt(i, dummy.matrix);

    col.setHSL(0.55, 0.34, 0.13 + (i % 3) * 0.03);
    bgTrees.setColorAt(i, col);
  }
  bgTrees.instanceMatrix.needsUpdate = true;
  if (bgTrees.instanceColor) bgTrees.instanceColor.needsUpdate = true;
  bgTrees.computeBoundingSphere();
  envGroup.add(bgTrees);

  // 3. Distant starfield dome
  const starCount = 320;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.42; // Upper hemisphere
    const r = 28 + Math.random() * 6;
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.cos(phi) + 1.5;
    starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xeef5ff,
    size: 0.16,
    transparent: true,
    opacity: 0.85,
    sizeAttenuation: true,
    depthWrite: false,
  });
  envGroup.add(new THREE.Points(starGeo, starMat));

  // 4. Shimmering Polar Aurora Borealis Shader Ribbon
  const auroraGeo = new THREE.CylinderGeometry(18, 21, 7.5, 48, 8, true, Math.PI * 0.65, Math.PI * 1.15);
  const auroraMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uEnergy: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;
      uniform float uTime;
      void main() {
        vUv = uv;
        vec3 pos = position;
        pos.x += sin(uv.x * 9.0 + uTime * 0.55) * 1.2;
        pos.z += cos(uv.x * 7.0 + uTime * 0.45) * 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uEnergy;
      void main() {
        float wave1 = sin(vUv.x * 16.0 + uTime * 0.8) * 0.5 + 0.5;
        float wave2 = cos(vUv.x * 26.0 - uTime * 1.1) * 0.5 + 0.5;
        float curtains = pow(wave1 * 0.6 + wave2 * 0.4, 2.0);
        float verticalFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
        float edgeFade = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);

        vec3 emerald = vec3(0.14, 0.78, 0.58);
        vec3 gold = vec3(0.88, 0.72, 0.36);
        vec3 iceBlue = vec3(0.24, 0.54, 0.88);
        vec3 col = mix(emerald, iceBlue, vUv.y);
        col = mix(col, gold, wave2 * 0.35 + uEnergy * 0.28);

        float alpha = curtains * verticalFade * edgeFade * (0.28 + uEnergy * 0.25);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const auroraMesh = new THREE.Mesh(auroraGeo, auroraMaterial);
  auroraMesh.position.set(0, 7.6, -2);
  envGroup.add(auroraMesh);

  return { envGroup, auroraMaterial, auroraMesh };
}

export function generateAutoOrnaments(count = 20): OrnamentData[] {
  const types: OrnamentType[] = ['bauble', 'star', 'bell', 'candycane', 'snowflake', 'gift'];
  const finishes: OrnamentFinish[] = ['glossy', 'metallic', 'matte'];
  const list: OrnamentData[] = [];

  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const y = THREE.MathUtils.lerp(0.95, 3.28, t);
    // Golden angle spiral distribution for balanced 360-degree look
    const angle = i * 2.39996 + 0.35;
    const r = getTreeSurfaceRadius(y) + 0.055;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;

    list.push({
      id: `auto-${Date.now()}-${i}`,
      type: types[i % types.length],
      color: ORNAMENT_COLORS[i % ORNAMENT_COLORS.length].hex,
      finish: finishes[i % finishes.length],
      position: [Number(x.toFixed(3)), Number(y.toFixed(3)), Number(z.toFixed(3))],
      scale: Number((0.92 + (i % 3) * 0.09).toFixed(2)),
      rotationY: Number((Math.atan2(x, z)).toFixed(3)),
    });
  }
  return list;
}
