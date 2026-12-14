import * as THREE from 'three';
import { OrnamentData, OrnamentFinish, TopperType } from '../types';
import { ProceduralTexturePack } from './proceduralTextures';

const brassMaterial = new THREE.MeshStandardMaterial({
  color: 0xe4c170,
  metalness: 0.92,
  roughness: 0.22,
});

const ribbonGoldMaterial = new THREE.MeshStandardMaterial({
  color: 0xdfb458,
  metalness: 0.55,
  roughness: 0.34,
});

const velvetCrimsonMaterial = new THREE.MeshPhysicalMaterial({
  color: 0xa81d2c,
  roughness: 0.78,
  metalness: 0.05,
  sheen: 0.85,
  sheenRoughness: 0.45,
  sheenColor: new THREE.Color(0xe66573),
});

function createOrnamentSurfaceMaterial(
  hexColor: string,
  finish: OrnamentFinish,
  extraMap?: THREE.Texture
): THREE.MeshPhysicalMaterial {
  const color = new THREE.Color(hexColor);
  if (finish === 'metallic') {
    return new THREE.MeshPhysicalMaterial({
      color,
      metalness: 0.88,
      roughness: 0.18,
      clearcoat: 0.45,
      clearcoatRoughness: 0.15,
      map: extraMap ?? null,
    });
  }
  if (finish === 'matte') {
    return new THREE.MeshPhysicalMaterial({
      color,
      metalness: 0.08,
      roughness: 0.74,
      sheen: 0.4,
      sheenRoughness: 0.6,
      map: extraMap ?? null,
    });
  }
  // glossy lacquer
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.22,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    map: extraMap ?? null,
  });
}

function createStarShape(outerRadius: number, innerRadius: number, points = 5): THREE.Shape {
  const shape = new THREE.Shape();
  const step = Math.PI / points;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = i * step + Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createCapAndHook(yOffset: number): THREE.Group {
  const capGroup = new THREE.Group();
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.026, 12), brassMaterial);
  crown.position.y = yOffset;
  capGroup.add(crown);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0045, 8, 16), brassMaterial);
  ring.position.y = yOffset + 0.022;
  capGroup.add(ring);
  return capGroup;
}

export function buildOrnamentMesh(
  data: OrnamentData,
  textures: ProceduralTexturePack
): THREE.Group {
  const root = new THREE.Group();
  root.userData.ornamentId = data.id;
  root.userData.isOrnamentRoot = true;

  const mainMat = createOrnamentSurfaceMaterial(data.color, data.finish);

  switch (data.type) {
    case 'bauble': {
      // Composite 4-part ornament: glass bulb + equatorial gold filigree band + brass crown + loop
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.082, 24, 20), mainMat);
      bulb.castShadow = true;
      root.add(bulb);

      const band = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.007, 8, 28), brassMaterial);
      band.rotation.x = Math.PI / 2;
      root.add(band);

      root.add(createCapAndHook(0.082));
      break;
    }

    case 'star': {
      // Beveled 5-point extruded star + center crystal cabochon + brass loop
      const shape = createStarShape(0.098, 0.044, 5);
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.022,
        bevelEnabled: true,
        bevelThickness: 0.011,
        bevelSize: 0.008,
        bevelSegments: 2,
      });
      geo.center();
      const starMesh = new THREE.Mesh(geo, mainMat);
      starMesh.castShadow = true;
      root.add(starMesh);

      const jewelMat = new THREE.MeshStandardMaterial({
        color: 0xfff5d6,
        emissive: new THREE.Color(data.color),
        emissiveIntensity: 0.45,
        roughness: 0.15,
        metalness: 0.4,
      });
      const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.025, 0), jewelMat);
      jewel.scale.set(1, 1, 0.6);
      jewel.position.z = 0.019;
      root.add(jewel);

      root.add(createCapAndHook(0.095));
      break;
    }

    case 'bell': {
      // Lathe sculpted bell + brass clapper + satin bow + hanging loop
      const pts: THREE.Vector2[] = [
        new THREE.Vector2(0.001, 0.078),
        new THREE.Vector2(0.028, 0.072),
        new THREE.Vector2(0.042, 0.04),
        new THREE.Vector2(0.056, -0.025),
        new THREE.Vector2(0.078, -0.068),
        new THREE.Vector2(0.072, -0.076),
        new THREE.Vector2(0.062, -0.065),
      ];
      const bellGeo = new THREE.LatheGeometry(pts, 24);
      const bellMesh = new THREE.Mesh(bellGeo, mainMat);
      bellMesh.castShadow = true;
      root.add(bellMesh);

      const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 12), brassMaterial);
      clapper.position.y = -0.068;
      root.add(clapper);

      // Ribbon bow on top
      const bowLeft = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.007, 8, 14), velvetCrimsonMaterial);
      bowLeft.position.set(-0.024, 0.076, 0);
      bowLeft.rotation.z = 0.35;
      root.add(bowLeft);

      const bowRight = bowLeft.clone();
      bowRight.position.x = 0.024;
      bowRight.rotation.z = -0.35;
      root.add(bowRight);

      root.add(createCapAndHook(0.082));
      break;
    }

    case 'candycane': {
      // Curved candy cane TubeGeometry with procedural diagonal stripes + bow wrap
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.105, 0),
        new THREE.Vector3(0, 0.045, 0),
        new THREE.Vector3(0.015, 0.088, 0),
        new THREE.Vector3(0.052, 0.095, 0),
        new THREE.Vector3(0.075, 0.066, 0),
        new THREE.Vector3(0.068, 0.036, 0),
      ]);
      const caneGeo = new THREE.TubeGeometry(curve, 28, 0.019, 12, false);
      const caneMat = createOrnamentSurfaceMaterial('#ffffff', 'glossy', textures.candyCaneMap);
      const cane = new THREE.Mesh(caneGeo, caneMat);
      cane.castShadow = true;
      root.add(cane);

      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), mainMat);
      knot.position.set(0, 0.018, 0.018);
      root.add(knot);

      const loopL = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 8, 14), mainMat);
      loopL.position.set(-0.025, 0.02, 0.016);
      loopL.rotation.z = 0.4;
      root.add(loopL);

      const loopR = loopL.clone();
      loopR.position.x = 0.025;
      loopR.rotation.z = -0.4;
      root.add(loopR);
      break;
    }

    case 'snowflake': {
      // Sculpted 6-branch crystalline star ornament
      const armGeo = new THREE.BoxGeometry(0.013, 0.18, 0.012);
      const barbGeo = new THREE.BoxGeometry(0.009, 0.052, 0.01);
      for (let i = 0; i < 3; i++) {
        const arm = new THREE.Mesh(armGeo, mainMat);
        arm.rotation.z = (i * Math.PI) / 3;
        arm.castShadow = true;
        root.add(arm);
      }
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        const barbGroup = new THREE.Group();
        barbGroup.rotation.z = angle;

        const b1 = new THREE.Mesh(barbGeo, mainMat);
        b1.position.set(0.018, 0.058, 0);
        b1.rotation.z = -Math.PI / 4;
        barbGroup.add(b1);

        const b2 = new THREE.Mesh(barbGeo, mainMat);
        b2.position.set(-0.018, 0.058, 0);
        b2.rotation.z = Math.PI / 4;
        barbGroup.add(b2);

        root.add(barbGroup);
      }

      const centerGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 0), brassMaterial);
      root.add(centerGem);
      root.add(createCapAndHook(0.095));
      break;
    }

    case 'gift': {
      // Mini wrapped gift ornament with crossed satin ribbons and bow
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.115, 0.115), mainMat);
      box.castShadow = true;
      root.add(box);

      const ribbon1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.024), ribbonGoldMaterial);
      const ribbon2 = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.12, 0.12), ribbonGoldMaterial);
      root.add(ribbon1, ribbon2);

      const bowA = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 8, 14), ribbonGoldMaterial);
      bowA.position.set(-0.024, 0.072, 0);
      bowA.rotation.z = 0.4;
      const bowB = bowA.clone();
      bowB.position.x = 0.024;
      bowB.rotation.z = -0.4;
      root.add(bowA, bowB);

      root.add(createCapAndHook(0.078));
      break;
    }
  }

  // Selection highlight halo (hidden unless selected)
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xf7d88b,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
  });
  const selectionRing = new THREE.Mesh(new THREE.RingGeometry(0.115, 0.132, 24), haloMat);
  selectionRing.name = 'selectionRing';
  selectionRing.visible = false;
  root.add(selectionRing);

  root.position.set(data.position[0], data.position[1], data.position[2]);
  root.rotation.y = data.rotationY;
  root.scale.setScalar(data.scale);

  // Tag all child meshes for raycast lookup on layer 2 (ornaments)
  root.traverse((obj) => {
    obj.userData.ornamentId = data.id;
    if ((obj as THREE.Mesh).isMesh) {
      obj.layers.enable(2);
    }
  });

  return root;
}

export function buildTreeTopper(type: TopperType): THREE.Group {
  const group = new THREE.Group();
  group.name = 'treeTopper';

  const goldGlowMat = new THREE.MeshPhysicalMaterial({
    color: 0xf5d47a,
    emissive: 0xe6a832,
    emissiveIntensity: 0.72,
    metalness: 0.88,
    roughness: 0.18,
    clearcoat: 0.7,
  });

  // Coiled brass mounting spire
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.045, 0.18, 12), brassMaterial);
  spire.position.y = -0.14;
  group.add(spire);

  if (type === 'classic-star') {
    const shape = createStarShape(0.26, 0.11, 5);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.024,
      bevelSize: 0.018,
      bevelSegments: 3,
    });
    geo.center();
    const star = new THREE.Mesh(geo, goldGlowMat);
    star.position.y = 0.08;
    star.castShadow = true;
    group.add(star);

    const innerStar = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.085, 0),
      new THREE.MeshStandardMaterial({
        color: 0xfff8dc,
        emissive: 0xffd269,
        emissiveIntensity: 1.2,
        roughness: 0.1,
      })
    );
    innerStar.position.y = 0.08;
    group.add(innerStar);
  } else if (type === 'bethlehem') {
    // 8-point elongated Star of Bethlehem with sunburst rays
    const mainShape = createStarShape(0.28, 0.075, 8);
    const geo = new THREE.ExtrudeGeometry(mainShape, {
      depth: 0.035,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    geo.center();
    const star = new THREE.Mesh(geo, goldGlowMat);
    star.scale.set(0.85, 1.25, 1);
    star.position.y = 0.12;
    group.add(star);

    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.012, 10, 32), brassMaterial);
    haloRing.position.y = 0.12;
    group.add(haloRing);
  } else {
    // Royal Crimson & Gold Satin Bow Topper
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 16), velvetCrimsonMaterial);
    knot.position.y = 0.06;
    group.add(knot);

    const loopGeo = new THREE.TorusGeometry(0.125, 0.038, 12, 24);
    const leftLoop = new THREE.Mesh(loopGeo, velvetCrimsonMaterial);
    leftLoop.position.set(-0.12, 0.09, 0);
    leftLoop.scale.set(1.15, 0.85, 0.55);
    leftLoop.rotation.z = 0.25;

    const rightLoop = leftLoop.clone();
    rightLoop.position.x = 0.12;
    rightLoop.rotation.z = -0.25;

    const goldCenter = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 10, 20), goldGlowMat);
    goldCenter.position.y = 0.06;
    goldCenter.rotation.y = Math.PI / 2;

    // Flowing satin ribbon tails
    const tailGeo = new THREE.BoxGeometry(0.072, 0.34, 0.012);
    const tailL = new THREE.Mesh(tailGeo, velvetCrimsonMaterial);
    tailL.position.set(-0.085, -0.11, 0.02);
    tailL.rotation.z = -0.24;
    const tailR = new THREE.Mesh(tailGeo, velvetCrimsonMaterial);
    tailR.position.set(0.085, -0.11, 0.02);
    tailR.rotation.z = 0.24;

    group.add(leftLoop, rightLoop, goldCenter, tailL, tailR);
  }

  return group;
}
