import * as THREE from 'three';
import type { Medicine, ModelType } from '../data/medicines';
import {
  createContactShadowTexture,
  createCounterSignTexture,
  createMedicineLabelTexture,
  createTerrazzoFloorTexture,
} from './proceduralTextures';

export interface ExplodePart {
  mesh: THREE.Object3D;
  basePos: THREE.Vector3;
  explodeOffset: THREE.Vector3;
}

export interface MedicineModelBuild {
  group: THREE.Group;
  explodeParts: ExplodePart[];
  disposables: Array<{ dispose: () => void }>;
}

function addExplodePart(
  parts: ExplodePart[],
  mesh: THREE.Object3D,
  offsetX: number,
  offsetY: number,
  offsetZ: number
) {
  parts.push({
    mesh,
    basePos: mesh.position.clone(),
    explodeOffset: new THREE.Vector3(offsetX, offsetY, offsetZ),
  });
}

/**
 * Builds a composite 5-10 part procedural 3D medicine model grounded at y = 0.
 */
export function buildMedicineModel(
  medicine: Medicine,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): MedicineModelBuild {
  const group = new THREE.Group();
  const explodeParts: ExplodePart[] = [];
  const disposables: Array<{ dispose: () => void }> = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const labelTex = track(createMedicineLabelTexture(medicine, maxAnisotropy));

  // Shared calibrated PBR materials
  const labelMat = track(
    new THREE.MeshStandardMaterial({
      map: labelTex,
      roughness: 0.78,
      metalness: 0.0,
    })
  );

  const brushedMetalMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xdbe2e8,
      metalness: 0.92,
      roughness: 0.22,
      anisotropy: 0.75,
      clearcoat: 0.2,
    })
  );

  const whiteMattePlastic = track(
    new THREE.MeshStandardMaterial({
      color: 0xf4f6f8,
      roughness: 0.42,
      metalness: 0.04,
    })
  );

  const emeraldAccentMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x059669,
      roughness: 0.24,
      metalness: 0.08,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    })
  );

  const amberGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xb45309,
      roughness: 0.08,
      metalness: 0.0,
      ior: 1.54,
      thickness: 0.8,
      attenuationColor: new THREE.Color(0x92400e),
      attenuationDistance: 0.8,
      transmission: isSoftwareGl ? 0 : 0.72,
      transparent: true,
      opacity: isSoftwareGl ? 0.65 : 0.95,
      clearcoat: 1.0,
      depthWrite: isSoftwareGl ? true : false,
    })
  );

  const clearGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xe2f1ed,
      roughness: 0.06,
      metalness: 0.0,
      ior: 1.5,
      transmission: isSoftwareGl ? 0 : 0.85,
      transparent: true,
      opacity: isSoftwareGl ? 0.4 : 0.92,
      clearcoat: 1.0,
      depthWrite: false,
    })
  );

  const enableShadows = (obj: THREE.Object3D) => {
    obj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  };

  const id: ModelType = medicine.id;

  if (id === 'vitamin-d3') {
    // 1. Lathe amber glass bottle
    const profile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.36, 0.0),
      new THREE.Vector2(0.41, 0.05),
      new THREE.Vector2(0.42, 0.74),
      new THREE.Vector2(0.37, 0.88),
      new THREE.Vector2(0.24, 0.96),
      new THREE.Vector2(0.24, 1.12),
      new THREE.Vector2(0.27, 1.14),
      new THREE.Vector2(0.22, 1.16),
    ];
    const bottleGeo = track(new THREE.LatheGeometry(profile, 40));
    bottleGeo.computeTangents();
    const bottle = new THREE.Mesh(bottleGeo, amberGlassMat);
    bottle.renderOrder = 2;
    group.add(bottle);
    addExplodePart(explodeParts, bottle, 0, 0, 0);

    // 2. Inner golden softgel capsules (cluster of 7)
    const capGroup = new THREE.Group();
    const softgelGeo = track(new THREE.CapsuleGeometry(0.058, 0.09, 8, 16));
    const softgelMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xf59e0b,
        roughness: 0.14,
        metalness: 0.05,
        clearcoat: 1.0,
        emissive: 0x78350f,
        emissiveIntensity: 0.25,
      })
    );
    const offsets: Array<[number, number, number, number, number]> = [
      [0, 0.2, 0, 0.4, 0.2],
      [0.14, 0.26, 0.08, -0.5, 0.8],
      [-0.14, 0.24, -0.06, 0.7, -0.4],
      [0.06, 0.36, -0.14, 0.2, 1.1],
      [-0.1, 0.4, 0.12, -0.8, 0.3],
      [0.13, 0.48, -0.02, 0.9, -0.6],
      [-0.02, 0.56, 0.03, 0.3, 0.5],
    ];
    offsets.forEach(([x, y, z, rx, rz]) => {
      const m = new THREE.Mesh(softgelGeo, softgelMat);
      m.position.set(x, y, z);
      m.rotation.set(rx, 0, rz);
      capGroup.add(m);
    });
    group.add(capGroup);
    addExplodePart(explodeParts, capGroup, 0, 0.55, 0);

    // 3. Wrap label cylinder
    const labelGeo = track(
      new THREE.CylinderGeometry(0.426, 0.426, 0.56, 40, 1, true, 0, Math.PI * 1.65)
    );
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.y = 0.42;
    labelMesh.rotation.y = -Math.PI * 0.825;
    group.add(labelMesh);
    addExplodePart(explodeParts, labelMesh, 0, 0, 0.35);

    // 4. Tamper-evident neck collar
    const collarGeo = track(new THREE.CylinderGeometry(0.26, 0.26, 0.06, 32));
    const collar = new THREE.Mesh(collarGeo, emeraldAccentMat);
    collar.position.y = 1.02;
    group.add(collar);
    addExplodePart(explodeParts, collar, 0, 0.4, 0);

    // 5. Brushed aluminum screw cap + ribbed knurling ring
    const capOuterGroup = new THREE.Group();
    capOuterGroup.position.y = 1.18;
    const capBody = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.285, 0.285, 0.18, 36)),
      brushedMetalMat
    );
    capOuterGroup.add(capBody);
    const capTopRim = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.265, 0.02, 12, 36)),
      brushedMetalMat
    );
    capTopRim.rotation.x = Math.PI / 2;
    capTopRim.position.y = 0.08;
    capOuterGroup.add(capTopRim);
    group.add(capOuterGroup);
    addExplodePart(explodeParts, capOuterGroup, 0, 0.85, 0);
  } else if (id === 'cardio-forte') {
    // 1. Matte frosted cylindrical jar
    const jarProfile = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.42, 0),
      new THREE.Vector2(0.45, 0.04),
      new THREE.Vector2(0.45, 0.78),
      new THREE.Vector2(0.38, 0.88),
      new THREE.Vector2(0.36, 1.0),
    ];
    const jarGeo = track(new THREE.LatheGeometry(jarProfile, 40));
    const jar = new THREE.Mesh(jarGeo, whiteMattePlastic);
    group.add(jar);
    addExplodePart(explodeParts, jar, 0, 0, 0);

    // 2. Emerald heart-care coated tablets inside
    const tabletsGroup = new THREE.Group();
    const tabGeo = track(new THREE.CylinderGeometry(0.11, 0.11, 0.045, 24));
    const tabMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.25,
        metalness: 0.05,
      })
    );
    for (let i = 0; i < 6; i++) {
      const t = new THREE.Mesh(tabGeo, tabMat);
      const angle = (i / 6) * Math.PI * 2;
      t.position.set(
        Math.cos(angle) * 0.13,
        0.24 + i * 0.08,
        Math.sin(angle) * 0.13
      );
      t.rotation.set(0.35 * Math.sin(i), 0, 0.35 * Math.cos(i));
      tabletsGroup.add(t);
    }
    group.add(tabletsGroup);
    addExplodePart(explodeParts, tabletsGroup, 0, 0.65, 0);

    // 3. Wrap-around clinical label
    const labelGeo = track(
      new THREE.CylinderGeometry(0.454, 0.454, 0.58, 40, 1, true, 0, Math.PI * 1.7)
    );
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.y = 0.42;
    labelMesh.rotation.y = -Math.PI * 0.85;
    group.add(labelMesh);
    addExplodePart(explodeParts, labelMesh, 0, 0, 0.35);

    // 4. Foil induction seal
    const seal = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.355, 0.355, 0.015, 32)),
      brushedMetalMat
    );
    seal.position.y = 1.005;
    group.add(seal);
    addExplodePart(explodeParts, seal, 0, 0.45, 0);

    // 5. Child-resistant ribbed safety cap
    const capGroup = new THREE.Group();
    capGroup.position.y = 1.11;
    const capCore = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.41, 0.41, 0.2, 36)),
      whiteMattePlastic
    );
    capGroup.add(capCore);
    // Vertical grip ribs using InstancedMesh
    const ribGeo = track(new THREE.BoxGeometry(0.025, 0.18, 0.03));
    const ribs = new THREE.InstancedMesh(ribGeo, whiteMattePlastic, 16);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 0.41, 0, Math.sin(a) * 0.41);
      dummy.rotation.set(0, -a, 0);
      dummy.updateMatrix();
      ribs.setMatrixAt(i, dummy.matrix);
    }
    ribs.instanceMatrix.needsUpdate = true;
    ribs.computeBoundingSphere();
    capGroup.add(ribs);
    // Emerald top inlay ring
    const topRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.32, 0.018, 12, 36)),
      emeraldAccentMat
    );
    topRing.rotation.x = Math.PI / 2;
    topRing.position.y = 0.102;
    capGroup.add(topRing);
    group.add(capGroup);
    addExplodePart(explodeParts, capGroup, 0, 0.9, 0);
  } else if (id === 'imuno-c') {
    // 1. Tall effervescent anodized tube
    const tubeBody = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.24, 0.24, 1.24, 36)),
      emeraldAccentMat
    );
    tubeBody.position.y = 0.62;
    group.add(tubeBody);
    addExplodePart(explodeParts, tubeBody, 0, 0, 0);

    // 2. Chrome base collar
    const baseRing = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.246, 0.246, 0.06, 36)),
      brushedMetalMat
    );
    baseRing.position.y = 0.03;
    group.add(baseRing);
    addExplodePart(explodeParts, baseRing, 0, -0.15, 0);

    // 3. Tall clinical wrap label
    const labelMesh = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.244, 0.244, 0.94, 36, 1, true, 0, Math.PI * 1.55)),
      labelMat
    );
    labelMesh.position.y = 0.62;
    labelMesh.rotation.y = -Math.PI * 0.775;
    group.add(labelMesh);
    addExplodePart(explodeParts, labelMesh, 0, 0, 0.34);

    // 4. Stack of 6 fizzy orange-white vitamin C discs
    const tabletStack = new THREE.Group();
    const fizzyGeo = track(new THREE.CylinderGeometry(0.195, 0.195, 0.065, 32));
    const fizzyMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        roughness: 0.62,
        metalness: 0.0,
      })
    );
    for (let i = 0; i < 6; i++) {
      const disc = new THREE.Mesh(fizzyGeo, fizzyMat);
      disc.position.y = 0.32 + i * 0.095;
      tabletStack.add(disc);
    }
    group.add(tabletStack);
    addExplodePart(explodeParts, tabletStack, 0, 0.72, 0);

    // 5. Spiral desiccant cap
    const lidGroup = new THREE.Group();
    lidGroup.position.y = 1.3;
    const lidMain = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.26, 0.255, 0.14, 36)),
      emeraldAccentMat
    );
    lidGroup.add(lidMain);
    const spiral = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.14, 0.022, 10, 28)),
      whiteMattePlastic
    );
    spiral.rotation.x = Math.PI / 2;
    spiral.position.y = -0.1;
    lidGroup.add(spiral);
    group.add(lidGroup);
    addExplodePart(explodeParts, lidGroup, 0, 1.05, 0);
  } else if (id === 'bronxo-balm') {
    // 1. Apothecary dark glass syrup bottle
    const profile = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.34, 0),
      new THREE.Vector2(0.37, 0.04),
      new THREE.Vector2(0.37, 0.72),
      new THREE.Vector2(0.3, 0.88),
      new THREE.Vector2(0.17, 0.96),
      new THREE.Vector2(0.17, 1.12),
    ];
    const bottle = new THREE.Mesh(
      track(new THREE.LatheGeometry(profile, 36)),
      amberGlassMat
    );
    bottle.renderOrder = 2;
    group.add(bottle);
    addExplodePart(explodeParts, bottle, 0, 0, 0);

    // 2. Inner golden-herbal syrup liquid column
    const liquidMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xd97706,
        roughness: 0.1,
        metalness: 0.0,
        clearcoat: 1.0,
      })
    );
    const liquid = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.32, 0.32, 0.62, 32)),
      liquidMat
    );
    liquid.position.y = 0.34;
    group.add(liquid);
    addExplodePart(explodeParts, liquid, 0, 0.35, 0);

    // 3. Wrap clinical label
    const labelMesh = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.374, 0.374, 0.54, 36, 1, true, 0, Math.PI * 1.65)),
      labelMat
    );
    labelMesh.position.y = 0.39;
    labelMesh.rotation.y = -Math.PI * 0.825;
    group.add(labelMesh);
    addExplodePart(explodeParts, labelMesh, 0, 0, 0.32);

    // 4. White ribbed screw cap
    const cap = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.205, 0.21, 0.14, 32)),
      whiteMattePlastic
    );
    cap.position.y = 1.12;
    group.add(cap);
    addExplodePart(explodeParts, cap, 0, 0.55, 0);

    // 5. Translucent calibrated dosing cup on top
    const cupProfile = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.19, 0),
      new THREE.Vector2(0.25, 0.28),
      new THREE.Vector2(0.23, 0.28),
      new THREE.Vector2(0.175, 0.02),
      new THREE.Vector2(0, 0.02),
    ];
    const dosingCup = new THREE.Mesh(
      track(new THREE.LatheGeometry(cupProfile, 32)),
      clearGlassMat
    );
    dosingCup.position.y = 1.19;
    dosingCup.renderOrder = 3;
    group.add(dosingCup);
    addExplodePart(explodeParts, dosingCup, 0, 1.02, 0);
  } else if (id === 'nurofen-blister') {
    // 1. Sleek pharmaceutical carton box standing behind
    const boxShape = new THREE.Shape();
    const bw = 0.54;
    const bd = 0.22;
    boxShape.moveTo(-bw / 2, -bd / 2);
    boxShape.lineTo(bw / 2, -bd / 2);
    boxShape.lineTo(bw / 2, bd / 2);
    boxShape.lineTo(-bw / 2, bd / 2);
    boxShape.closePath();
    const boxGeo = track(
      new THREE.ExtrudeGeometry(boxShape, {
        depth: 0.96,
        bevelEnabled: true,
        bevelSize: 0.015,
        bevelThickness: 0.015,
        bevelSegments: 3,
      })
    );
    boxGeo.rotateX(-Math.PI / 2);
    const boxMesh = new THREE.Mesh(boxGeo, whiteMattePlastic);
    boxMesh.position.set(-0.22, 0.015, -0.14);
    group.add(boxMesh);
    addExplodePart(explodeParts, boxMesh, -0.25, 0, -0.22);

    // Box front graphic plate
    const boxLabel = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.48, 0.86)),
      labelMat
    );
    boxLabel.position.set(-0.22, 0.5, -0.012);
    group.add(boxLabel);
    addExplodePart(explodeParts, boxLabel, -0.25, 0, 0.08);

    // 2. Metallic foil blister card angled in foreground
    const blisterGroup = new THREE.Group();
    blisterGroup.position.set(0.24, 0.36, 0.18);
    blisterGroup.rotation.set(-0.26, -0.18, 0);

    const cardShape = new THREE.Shape();
    const cw = 0.54;
    const ch = 0.72;
    const r = 0.05;
    cardShape.moveTo(-cw / 2 + r, -ch / 2);
    cardShape.lineTo(cw / 2 - r, -ch / 2);
    cardShape.quadraticCurveTo(cw / 2, -ch / 2, cw / 2, -ch / 2 + r);
    cardShape.lineTo(cw / 2, ch / 2 - r);
    cardShape.quadraticCurveTo(cw / 2, ch / 2, cw / 2 - r, ch / 2);
    cardShape.lineTo(-cw / 2 + r, ch / 2);
    cardShape.quadraticCurveTo(-cw / 2, ch / 2, -cw / 2, ch / 2 - r);
    cardShape.lineTo(-cw / 2, -ch / 2 + r);
    cardShape.quadraticCurveTo(-cw / 2, -ch / 2, -cw / 2 + r, -ch / 2);

    const foilPlate = new THREE.Mesh(
      track(
        new THREE.ExtrudeGeometry(cardShape, {
          depth: 0.018,
          bevelEnabled: true,
          bevelSize: 0.005,
          bevelThickness: 0.005,
        })
      ),
      brushedMetalMat
    );
    blisterGroup.add(foilPlate);
    group.add(blisterGroup);
    addExplodePart(explodeParts, blisterGroup, 0.16, 0.12, 0.1);

    // 3. 8 Two-tone Emerald & White Gel Capsules sitting in blister pockets
    const capsulesGroup = new THREE.Group();
    capsulesGroup.position.copy(blisterGroup.position);
    capsulesGroup.rotation.copy(blisterGroup.rotation);

    const halfGeo = track(new THREE.CapsuleGeometry(0.042, 0.045, 8, 16));
    const domeGeo = track(new THREE.CapsuleGeometry(0.055, 0.09, 8, 16));

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 2; col++) {
        const px = (col - 0.5) * 0.22;
        const py = (row - 1.5) * 0.16;

        // Top emerald half
        const emeraldHalf = new THREE.Mesh(halfGeo, emeraldAccentMat);
        emeraldHalf.position.set(px, py + 0.025, 0.045);
        capsulesGroup.add(emeraldHalf);

        // Bottom white half
        const whiteHalf = new THREE.Mesh(halfGeo, whiteMattePlastic);
        whiteHalf.position.set(px, py - 0.025, 0.045);
        capsulesGroup.add(whiteHalf);

        // Clear protective blister dome
        const dome = new THREE.Mesh(domeGeo, clearGlassMat);
        dome.position.set(px, py, 0.045);
        dome.renderOrder = 3;
        capsulesGroup.add(dome);
      }
    }
    group.add(capsulesGroup);
    addExplodePart(explodeParts, capsulesGroup, 0.26, 0.4, 0.45);
  } else if (id === 'derma-gel') {
    // 1. Octagonal clinical cap at base
    const octCap = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.17, 0.17, 0.22, 8)),
      whiteMattePlastic
    );
    octCap.position.y = 0.11;
    group.add(octCap);
    addExplodePart(explodeParts, octCap, 0, -0.22, 0);

    // 2. Threaded nozzle neck
    const nozzle = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.05, 0.09, 0.14, 24)),
      brushedMetalMat
    );
    nozzle.position.y = 0.28;
    group.add(nozzle);
    addExplodePart(explodeParts, nozzle, 0, 0.1, 0);

    // 3. Sculpted squeeze tube body (Lathe flared cylinder + crimped flat top fin)
    const tubeProfile = [
      new THREE.Vector2(0.09, 0.34),
      new THREE.Vector2(0.24, 0.44),
      new THREE.Vector2(0.26, 0.85),
      new THREE.Vector2(0.28, 1.15),
      new THREE.Vector2(0.0, 1.15),
    ];
    const tubeBody = new THREE.Mesh(
      track(new THREE.LatheGeometry(tubeProfile, 32)),
      whiteMattePlastic
    );
    // Slightly flatten z near top for authentic squeeze-tube silhouette
    tubeBody.scale.set(1.08, 1, 0.74);
    group.add(tubeBody);
    addExplodePart(explodeParts, tubeBody, 0, 0.35, 0);

    // 4. Crimped top seam fin
    const crimp = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.62, 0.08, 0.035)),
      brushedMetalMat
    );
    crimp.position.y = 1.18;
    group.add(crimp);
    addExplodePart(explodeParts, crimp, 0, 0.72, 0);

    // 5. Front clinical label plate
    const tubeLabel = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.42, 0.56)),
      labelMat
    );
    tubeLabel.position.set(0, 0.78, 0.205);
    group.add(tubeLabel);
    addExplodePart(explodeParts, tubeLabel, 0, 0.35, 0.36);

    // 6. Soothing translucent panthenol gel sphere
    const gelDrop = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.075, 24, 24)),
      emeraldAccentMat
    );
    gelDrop.position.set(0, 0.22, 0.28);
    group.add(gelDrop);
    addExplodePart(explodeParts, gelDrop, 0, -0.05, 0.35);
  }

  enableShadows(group);
  return { group, explodeParts, disposables };
}

export interface PedestalHandle {
  medicine: Medicine;
  pedestalGroup: THREE.Group;
  modelBuild: MedicineModelBuild;
  hitProxy: THREE.Mesh;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshStandardMaterial;
  worldTarget: THREE.Vector3;
}

export interface PharmacyHallBuild {
  hallGroup: THREE.Group;
  pedestals: PedestalHandle[];
  disposables: Array<{ dispose: () => void }>;
}

/**
 * Builds the 3D Architectural Pharmacy Hall with reception counter, backlit shelves,
 * floor, contact shadows, and 6 interactive medicine pedestals.
 */
export function buildPharmacyHall(
  medicines: Medicine[],
  maxAnisotropy: number,
  isSoftwareGl: boolean
): PharmacyHallBuild {
  const hallGroup = new THREE.Group();
  const pedestals: PedestalHandle[] = [];
  const disposables: Array<{ dispose: () => void }> = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Materials
  const floorTex = track(createTerrazzoFloorTexture(maxAnisotropy));
  const floorMat = track(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.42,
      metalness: 0.04,
    })
  );

  const plasterWallMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.85,
      metalness: 0.0,
    })
  );

  const slateTrimMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.38,
      metalness: 0.18,
    })
  );

  const brushedBrassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xc5a869,
      metalness: 0.88,
      roughness: 0.24,
      anisotropy: 0.7,
    })
  );

  const emeraldGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x059669,
      roughness: 0.15,
      metalness: 0.1,
      clearcoat: 1.0,
      emissive: 0x047857,
      emissiveIntensity: 0.35,
    })
  );

  const shadowTex = track(createContactShadowTexture());
  const shadowMat = track(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.48,
    })
  );

  // 1. Ground Floor Plane (y = 0)
  const floor = new THREE.Mesh(
    track(new THREE.CircleGeometry(24, 64)),
    floorMat
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  hallGroup.add(floor);

  // Subtle architectural brass floor ring around the showroom arc (y = 0.015)
  const floorRing = new THREE.Mesh(
    track(new THREE.RingGeometry(3.55, 3.62, 72)),
    brushedBrassMat
  );
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.y = 0.015;
  hallGroup.add(floorRing);

  // 2. Curved Rear Architectural Backdrop Wall (z = -5.2)
  const backWall = new THREE.Mesh(
    track(new THREE.BoxGeometry(13.5, 5.2, 0.35)),
    plasterWallMat
  );
  backWall.position.set(0, 2.6, -5.4);
  backWall.receiveShadow = true;
  hallGroup.add(backWall);

  // Architectural header frieze with backlit pharmacy sign
  const frieze = new THREE.Mesh(
    track(new THREE.BoxGeometry(6.4, 1.05, 0.28)),
    slateTrimMat
  );
  frieze.position.set(0, 4.15, -5.12);
  frieze.castShadow = true;
  hallGroup.add(frieze);

  const signTex = track(createCounterSignTexture(maxAnisotropy));
  const signMat = track(
    new THREE.MeshBasicMaterial({
      map: signTex,
    })
  );
  const signFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(5.6, 0.85)),
    signMat
  );
  signFace.position.set(0, 4.15, -4.97);
  hallGroup.add(signFace);

  // 3. Three Backlit Apothecary Shelf Bays along Rear Wall
  const shelfFrameMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.45,
      metalness: 0.15,
    })
  );
  const backlightMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xd1fae5,
    })
  );

  const bayX = [-3.9, 0, 3.9];
  const shelfY = [1.05, 1.85, 2.65];

  bayX.forEach((bx) => {
    // Backlight strip panel
    const backPanel = new THREE.Mesh(
      track(new THREE.BoxGeometry(3.0, 2.5, 0.08)),
      backlightMat
    );
    backPanel.position.set(bx, 1.9, -5.18);
    hallGroup.add(backPanel);

    // Side pillars
    [-1.55, 1.55].forEach((ox) => {
      const pillar = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.12, 2.75, 0.52)),
        slateTrimMat
      );
      pillar.position.set(bx + ox, 1.9, -4.98);
      pillar.castShadow = true;
      hallGroup.add(pillar);
    });

    // Horizontal shelves
    shelfY.forEach((sy) => {
      const shelf = new THREE.Mesh(
        track(new THREE.BoxGeometry(3.0, 0.07, 0.5)),
        shelfFrameMat
      );
      shelf.position.set(bx, sy, -4.96);
      shelf.castShadow = true;
      shelf.receiveShadow = true;
      hallGroup.add(shelf);
    });
  });

  // InstancedMesh of 54 apothecary bottles & boxes on the rear shelves
  const stockBoxGeo = track(new THREE.BoxGeometry(0.18, 0.34, 0.16));
  const stockBoxMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.5,
      metalness: 0.05,
    })
  );
  const stockCount = 54;
  const stockInstanced = new THREE.InstancedMesh(
    stockBoxGeo,
    stockBoxMat,
    stockCount
  );
  const dummy = new THREE.Object3D();
  const palette = [
    new THREE.Color(0xf8fafc),
    new THREE.Color(0x059669),
    new THREE.Color(0x334155),
    new THREE.Color(0xb45309),
  ];
  let idx = 0;
  bayX.forEach((bx) => {
    shelfY.forEach((sy) => {
      for (let k = 0; k < 6; k++) {
        const px = bx - 1.12 + k * 0.44;
        const scaleY = 0.85 + ((idx * 37) % 30) / 100;
        dummy.position.set(px, sy + 0.035 + 0.17 * scaleY, -4.95);
        dummy.scale.set(1, scaleY, 1);
        dummy.rotation.y = ((idx % 3) - 1) * 0.05;
        dummy.updateMatrix();
        stockInstanced.setMatrixAt(idx, dummy.matrix);
        stockInstanced.setColorAt(idx, palette[idx % palette.length]);
        idx++;
      }
    });
  });
  stockInstanced.instanceMatrix.needsUpdate = true;
  if (stockInstanced.instanceColor) stockInstanced.instanceColor.needsUpdate = true;
  stockInstanced.computeBoundingSphere();
  stockInstanced.castShadow = true;
  hallGroup.add(stockInstanced);

  // 4. Monolithic Pharmacy Reception Counter (z = -2.65)
  const counterGroup = new THREE.Group();
  counterGroup.position.set(0, 0, -2.65);

  const counterBody = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.8, 1.02, 0.82)),
    plasterWallMat
  );
  counterBody.position.y = 0.51;
  counterBody.castShadow = true;
  counterBody.receiveShadow = true;
  counterGroup.add(counterBody);

  const counterTop = new THREE.Mesh(
    track(new THREE.BoxGeometry(5.05, 0.08, 0.96)),
    slateTrimMat
  );
  counterTop.position.y = 1.06;
  counterTop.castShadow = true;
  counterGroup.add(counterTop);

  // Beveled 3D Medical Cross emblem mounted on front of counter
  const crossShape = new THREE.Shape();
  const a = 0.11;
  const b = 0.32;
  crossShape.moveTo(-a, b);
  crossShape.lineTo(a, b);
  crossShape.lineTo(a, a);
  crossShape.lineTo(b, a);
  crossShape.lineTo(b, -a);
  crossShape.lineTo(a, -a);
  crossShape.lineTo(a, -b);
  crossShape.lineTo(-a, -b);
  crossShape.lineTo(-a, -a);
  crossShape.lineTo(-b, -a);
  crossShape.lineTo(-b, a);
  crossShape.lineTo(-a, a);
  crossShape.closePath();

  const crossGeo = track(
    new THREE.ExtrudeGeometry(crossShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelSize: 0.015,
      bevelThickness: 0.015,
      bevelSegments: 3,
    })
  );
  const crossEmblem = new THREE.Mesh(crossGeo, emeraldGlassMat);
  crossEmblem.position.set(0, 0.55, 0.42);
  counterGroup.add(crossEmblem);

  // Counter contact shadow
  const counterShadow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(5.8, 1.8)),
    shadowMat
  );
  counterShadow.rotation.x = -Math.PI / 2;
  counterShadow.position.y = 0.01;
  counterGroup.add(counterShadow);

  hallGroup.add(counterGroup);

  // 5. Six Interactive Exhibition Pedestals arranged in a Crescent Arc
  const plinthMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.32,
      metalness: 0.04,
    })
  );

  const arcRadius = 3.2;
  const total = medicines.length;

  medicines.forEach((med, i) => {
    // Semi-circular arc from -68° to +68° facing the camera (+Z)
    const t = total > 1 ? i / (total - 1) : 0.5;
    const angle = THREE.MathUtils.lerp(-Math.PI * 0.38, Math.PI * 0.38, t);
    const px = Math.sin(angle) * arcRadius;
    const pz = Math.cos(angle) * arcRadius - 1.35;

    const pedGroup = new THREE.Group();
    pedGroup.position.set(px, 0, pz);

    // Contact shadow flush on floor
    const pedShadow = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.5, 1.5)),
      shadowMat
    );
    pedShadow.rotation.x = -Math.PI / 2;
    pedShadow.position.y = 0.012;
    pedGroup.add(pedShadow);

    // Cylindrical architectural plinth (height 0.92)
    const plinthHeight = 0.92;
    const plinth = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.46, 0.5, plinthHeight, 36)),
      plinthMat
    );
    plinth.position.y = plinthHeight / 2;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    pedGroup.add(plinth);

    // Highlightable brass/emerald selection collar ring on top of plinth
    const ringMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xc5a869,
        metalness: 0.85,
        roughness: 0.24,
        emissive: 0x000000,
        emissiveIntensity: 0,
      })
    );
    const ringMesh = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.47, 0.47, 0.04, 36)),
      ringMat
    );
    ringMesh.position.y = plinthHeight + 0.02;
    pedGroup.add(ringMesh);

    // Build the composite 3D Medicine Model sitting flush on top of the plinth
    const modelBuild = buildMedicineModel(med, maxAnisotropy, isSoftwareGl);
    modelBuild.group.position.y = plinthHeight + 0.04;
    modelBuild.group.scale.setScalar(0.76);
    pedGroup.add(modelBuild.group);
    disposables.push(...modelBuild.disposables);

    // Simplified invisible raycast hit proxy on layer 1 for effortless clicking
    const hitProxy = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.55, 0.55, 1.95, 16)),
      track(new THREE.MeshBasicMaterial({ visible: false }))
    );
    hitProxy.position.y = 0.98;
    hitProxy.layers.set(1);
    hitProxy.userData.medicineId = med.id;
    pedGroup.add(hitProxy);

    hallGroup.add(pedGroup);

    pedestals.push({
      medicine: med,
      pedestalGroup: pedGroup,
      modelBuild,
      hitProxy,
      ringMesh,
      ringMat,
      worldTarget: new THREE.Vector3(px, plinthHeight + 0.52, pz),
    });
  });

  return { hallGroup, pedestals, disposables };
}
