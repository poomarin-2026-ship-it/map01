import * as THREE from 'three';
import { MAP_LOCATIONS, type MapLocation } from '../data/mapLocations';
import type { SceneMaterials } from './materials';
import type { ProceduralTextures } from './textures';

export interface AnimatedActor {
  object: THREE.Object3D;
  basePos: THREE.Vector3;
  phase: number;
  kind: 'fish' | 'bob' | 'chicken' | 'pig';
}

export interface BuiltCampusScene {
  root: THREE.Group;
  interactables: THREE.Object3D[];
  streetLampLights: THREE.PointLight[];
  animatedActors: AnimatedActor[];
  stars: THREE.Points;
  starMaterial: THREE.PointsMaterial;
  dispose: () => void;
}

export function buildBioWayCampus(
  materials: SceneMaterials,
  textures: ProceduralTextures,
  isSoftwareGl: boolean,
): BuiltCampusScene {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const streetLampLights: THREE.PointLight[] = [];
  const animatedActors: AnimatedActor[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const extraMaterials: THREE.Material[] = [];

  const geo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const mat = <T extends THREE.Material>(m: T): T => {
    extraMaterials.push(m);
    return m;
  };

  const shadowDiscGeo = geo(new THREE.CircleGeometry(1, 16));
  const addShadowDisc = (parent: THREE.Object3D, radius: number, x = 0, z = 0) => {
    const disc = new THREE.Mesh(shadowDiscGeo, materials.contactShadow);
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(x, 0.025, z);
    disc.scale.setScalar(radius);
    parent.add(disc);
  };

  const tagClickable = (group: THREE.Object3D, locationId: string) => {
    group.userData.locationId = locationId;
    group.traverse((child) => {
      child.userData.locationId = locationId;
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (mesh.material !== materials.contactShadow && mesh.material !== materials.greenhouseGlass) {
          mesh.castShadow = !isSoftwareGl;
          mesh.receiveShadow = !isSoftwareGl;
        }
      }
    });
    interactables.push(group);
  };

  // =========================================================
  // 1. TERRAIN, HORIZON MEADOW & WALKWAYS
  // =========================================================
  const outerGround = new THREE.Mesh(
    geo(new THREE.PlaneGeometry(260, 260)),
    materials.distantGrass,
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.04;
  outerGround.receiveShadow = !isSoftwareGl;
  root.add(outerGround);

  const campusLawn = new THREE.Mesh(
    geo(new THREE.BoxGeometry(74, 0.16, 60)),
    materials.grass,
  );
  campusLawn.position.set(0, -0.08, 0);
  campusLawn.receiveShadow = !isSoftwareGl;
  root.add(campusLawn);

  // Rolling distant hills around outer perimeter
  const hillGeo = geo(new THREE.ConeGeometry(16, 8, 7));
  const hillCoords: Array<[number, number, number, number]> = [
    [-70, -58, 1.5, 1.2],
    [-28, -68, 1.9, 1.1],
    [22, -66, 1.6, 1.4],
    [68, -56, 1.7, 1.3],
    [-75, 10, 1.3, 1.0],
    [76, 8, 1.4, 1.1],
  ];
  for (const [hx, hz, sx, sy] of hillCoords) {
    const hill = new THREE.Mesh(hillGeo, materials.distantGrass);
    hill.position.set(hx, sy * 3.2 - 0.5, hz);
    hill.scale.set(sx, sy, sx);
    hill.rotation.y = hx * 0.1;
    root.add(hill);
  }

  // Central cream stone walkway from south entrance through arch to nursery
  const addWalkway = (x: number, z: number, w: number, d: number, rotY = 0) => {
    const walk = new THREE.Mesh(
      geo(new THREE.BoxGeometry(w, 0.06, d)),
      materials.path,
    );
    walk.position.set(x, 0.03, z);
    walk.rotation.y = rotY;
    walk.receiveShadow = !isSoftwareGl;
    root.add(walk);
  };
  addWalkway(0, 6, 4.4, 43); // Main South-North spine
  addWalkway(-10, 20, 18, 2.6); // Front-left branch to Reception
  addWalkway(-19, 4, 2.6, 36); // Left zone avenue
  addWalkway(-12, -16, 18, 2.2); // North-left branch to Chrysanthemum
  addWalkway(12, 22, 22, 2.5); // Front-right branch to Frog pond & House
  addWalkway(8.5, -1, 2.4, 42); // Inner-right avenue past veg plot

  // =========================================================
  // 2. INSTANCED PERIMETER TREES & GRASS TUFTS
  // =========================================================
  const trunkGeo = geo(new THREE.CylinderGeometry(0.26, 0.38, 2.2, 6));
  const crownGeo = geo(new THREE.DodecahedronGeometry(1.6, 0));
  const bgTreePositions: Array<[number, number, number]> = [];
  for (let i = 0; i < 42; i++) {
    const angle = (i / 42) * Math.PI * 2;
    if (angle > Math.PI * 0.38 && angle < Math.PI * 0.62) continue; // Keep south gate open
    const rx = 41 + (i % 4) * 5;
    const rz = 34 + (i % 3) * 5;
    bgTreePositions.push([Math.cos(angle) * rx, Math.sin(angle) * rz, 0.85 + (i % 5) * 0.14]);
  }
  const bgTrunks = new THREE.InstancedMesh(trunkGeo, materials.woodDark, bgTreePositions.length);
  const bgCrowns = new THREE.InstancedMesh(crownGeo, materials.foliageGreen, bgTreePositions.length);
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  bgTreePositions.forEach(([tx, tz, sc], idx) => {
    dummy.position.set(tx, 1.1 * sc, tz);
    dummy.scale.setScalar(sc);
    dummy.rotation.y = idx * 0.7;
    dummy.updateMatrix();
    bgTrunks.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, 2.9 * sc, tz);
    dummy.scale.set(sc * 1.15, sc * 1.05, sc * 1.15);
    dummy.updateMatrix();
    bgCrowns.setMatrixAt(idx, dummy.matrix);
    tint.setHSL(0.27 + (idx % 4) * 0.02, 0.45, 0.42 + (idx % 3) * 0.05);
    bgCrowns.setColorAt(idx, tint);
  });
  bgTrunks.computeBoundingSphere();
  bgCrowns.computeBoundingSphere();
  root.add(bgTrunks, bgCrowns);

  // =========================================================
  // HELPER COMPOSITE BUILDERS
  // =========================================================
  const buildHouse = (
    locationId: string,
    x: number,
    z: number,
    width: number,
    depth: number,
    height: number,
    wallMat: THREE.Material,
    roofMat: THREE.Material,
    rotY = 0,
    isLogCabin = false,
  ) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    addShadowDisc(g, Math.max(width, depth) * 0.72);

    // Base plinth
    const base = new THREE.Mesh(
      geo(new THREE.BoxGeometry(width + 0.5, 0.35, depth + 0.5)),
      materials.stone,
    );
    base.position.y = 0.175;
    g.add(base);

    // Body
    const body = new THREE.Mesh(
      geo(new THREE.BoxGeometry(width, height, depth)),
      wallMat,
    );
    body.position.y = 0.35 + height / 2;
    g.add(body);

    if (isLogCabin) {
      for (let i = 0; i < 4; i++) {
        const log = new THREE.Mesh(
          geo(new THREE.CylinderGeometry(0.16, 0.16, width + 0.5, 6)),
          materials.woodDark,
        );
        log.rotation.z = Math.PI / 2;
        log.position.set(0, 0.65 + i * 0.55, depth / 2 + 0.05);
        g.add(log);
      }
    }

    // Gable roof (4-sided pyramid or prism)
    const roofHeight = height * 0.85;
    const roof = new THREE.Mesh(
      geo(new THREE.ConeGeometry(Math.max(width, depth) * 0.82, roofHeight, 4)),
      roofMat,
    );
    roof.position.y = 0.35 + height + roofHeight / 2 - 0.08;
    roof.rotation.y = Math.PI / 4;
    g.add(roof);

    // Chimney
    const chimney = new THREE.Mesh(
      geo(new THREE.BoxGeometry(0.45, 1.1, 0.45)),
      materials.woodRed,
    );
    chimney.position.set(width * 0.25, 0.35 + height + roofHeight * 0.5, -depth * 0.18);
    g.add(chimney);

    // Door
    const door = new THREE.Mesh(
      geo(new THREE.BoxGeometry(0.85, 1.45, 0.12)),
      materials.woodDark,
    );
    door.position.set(0, 0.35 + 0.725, depth / 2 + 0.04);
    g.add(door);

    // Glowing windows (front & sides)
    const winPositions: Array<[number, number, number, number]> = [
      [-width * 0.28, 0.35 + height * 0.55, depth / 2 + 0.05, 0],
      [width * 0.28, 0.35 + height * 0.55, depth / 2 + 0.05, 0],
      [width / 2 + 0.05, 0.35 + height * 0.55, 0, Math.PI / 2],
      [-width / 2 - 0.05, 0.35 + height * 0.55, 0, Math.PI / 2],
    ];
    for (const [wx, wy, wz, wyRot] of winPositions) {
      const frame = new THREE.Mesh(
        geo(new THREE.BoxGeometry(0.78, 0.78, 0.08)),
        materials.woodDark,
      );
      frame.position.set(wx, wy, wz);
      frame.rotation.y = wyRot;
      const pane = new THREE.Mesh(
        geo(new THREE.BoxGeometry(0.58, 0.58, 0.12)),
        materials.windowGlow,
      );
      pane.position.set(wx, wy, wz);
      pane.rotation.y = wyRot;
      g.add(frame, pane);
    }

    // Porch lantern
    const lantern = new THREE.Mesh(
      geo(new THREE.SphereGeometry(0.18, 6, 6)),
      materials.lampBulb,
    );
    lantern.position.set(0, 0.35 + 1.7, depth / 2 + 0.25);
    g.add(lantern);

    tagClickable(g, locationId);
    root.add(g);
    return g;
  };

  const buildTree = (
    x: number,
    z: number,
    scale = 1,
    crownMat: THREE.Material = materials.foliageGreen,
    fruitMat?: THREE.Material,
  ): THREE.Group => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    addShadowDisc(g, 1.8 * scale);

    const trunk = new THREE.Mesh(
      geo(new THREE.CylinderGeometry(0.28 * scale, 0.45 * scale, 2.6 * scale, 6)),
      materials.woodDark,
    );
    trunk.position.y = 1.3 * scale;
    g.add(trunk);

    const puffs: Array<[number, number, number, number]> = [
      [0, 3.3, 0, 1.6],
      [-0.95, 2.85, 0.55, 1.1],
      [0.95, 2.9, -0.45, 1.15],
      [0.15, 4.1, 0.2, 1.05],
    ];
    for (const [px, py, pz, pr] of puffs) {
      const crown = new THREE.Mesh(
        geo(new THREE.DodecahedronGeometry(pr * scale, 0)),
        crownMat,
      );
      crown.position.set(px * scale, py * scale, pz * scale);
      g.add(crown);
    }

    if (fruitMat) {
      const fruitGeo = geo(new THREE.SphereGeometry(0.22 * scale, 6, 6));
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const fruit = new THREE.Mesh(fruitGeo, fruitMat);
        fruit.position.set(
          Math.cos(a) * 1.15 * scale,
          (2.2 + (i % 2) * 0.45) * scale,
          Math.sin(a) * 1.15 * scale,
        );
        g.add(fruit);
      }
    }

    return g;
  };

  // =========================================================
  // 3. FRONT / SOUTH: ENTRANCE SIGN & LEFT/RIGHT FENCES
  // =========================================================
  {
    const g = new THREE.Group();
    g.position.set(0, 0, 26);
    addShadowDisc(g, 3.5);

    // Two tall red-wood pillars + crossbeam + braces (like reference image)
    for (const sx of [-2.8, 2.8]) {
      const post = new THREE.Mesh(
        geo(new THREE.BoxGeometry(0.6, 4.6, 0.6)),
        materials.woodRed,
      );
      post.position.set(sx, 2.3, 0);
      const stoneFoot = new THREE.Mesh(
        geo(new THREE.BoxGeometry(0.95, 0.55, 0.95)),
        materials.stone,
      );
      stoneFoot.position.set(sx, 0.275, 0);
      const brace = new THREE.Mesh(
        geo(new THREE.BoxGeometry(0.28, 1.4, 0.28)),
        materials.woodDark,
      );
      brace.position.set(sx > 0 ? sx - 0.6 : sx + 0.6, 3.6, 0);
      brace.rotation.z = sx > 0 ? -0.7 : 0.7;
      g.add(post, stoneFoot, brace);
    }

    const beam = new THREE.Mesh(
      geo(new THREE.BoxGeometry(7.2, 0.65, 0.7)),
      materials.woodRed,
    );
    beam.position.set(0, 4.4, 0);
    g.add(beam);

    // Overhead Entrance Signboard ("ศูนย์การเรียนรู้เศรษฐกิจพอเพียง")
    const signBoard = new THREE.Mesh(
      geo(new THREE.BoxGeometry(5.6, 1.55, 0.22)),
      mat(
        new THREE.MeshStandardMaterial({
          map: textures.entranceSignMap,
          color: 0xffffff,
          roughness: 0.65,
        }),
      ),
    );
    signBoard.position.set(0, 5.2, 0.15);
    g.add(signBoard);

    // Open double wooden gates
    for (const sx of [-1, 1]) {
      const gateLeaf = new THREE.Mesh(
        geo(new THREE.BoxGeometry(1.75, 1.55, 0.12)),
        materials.woodDark,
      );
      gateLeaf.position.set(sx * 2.1, 0.9, -0.8);
      gateLeaf.rotation.y = sx * 1.15;
      g.add(gateLeaf);
    }

    tagClickable(g, 'entrance-sign');
    root.add(g);
  }

  // Front wooden ranch fence (Left & Right)
  {
    const fenceGroup = new THREE.Group();
    const buildFenceSegment = (startX: number, endX: number) => {
      const count = Math.round(Math.abs(endX - startX) / 3);
      const step = (endX - startX) / count;
      for (let i = 0; i <= count; i++) {
        const px = startX + i * step;
        const post = new THREE.Mesh(
          geo(new THREE.CylinderGeometry(0.18, 0.22, 1.75, 6)),
          materials.woodLight,
        );
        post.position.set(px, 0.875, 26.5);
        fenceGroup.add(post);
      }
      const len = Math.abs(endX - startX);
      const midX = (startX + endX) / 2;
      for (const ry of [0.65, 1.25]) {
        const rail = new THREE.Mesh(
          geo(new THREE.BoxGeometry(len, 0.15, 0.12)),
          materials.woodLight,
        );
        rail.position.set(midX, ry, 26.5);
        fenceGroup.add(rail);
      }
    };
    buildFenceSegment(-34, -3.5);
    buildFenceSegment(3.5, 34);

    // Cute bushes flanking central path entrance
    const bushGeo = geo(new THREE.DodecahedronGeometry(0.85, 0));
    for (let z = 14; z <= 24.5; z += 2.1) {
      for (const bx of [-2.8, 2.8]) {
        const bush = new THREE.Mesh(bushGeo, materials.foliageLight);
        bush.position.set(bx, 0.65, z);
        bush.scale.set(1, 0.85, 1.1);
        fenceGroup.add(bush);
      }
    }

    tagClickable(fenceGroup, 'front-fence');
    root.add(fenceGroup);
  }

  // =========================================================
  // 4. CENTER ZONE: ซุ้มพวงชมพู + 6 JARS, ดอกเก็กฮวย, เล้าไก่
  // =========================================================
  {
    // ซุ้มพวงชมพู + 6 large earthen water jars
    const g = new THREE.Group();
    g.position.set(0, 0, 8);
    addShadowDisc(g, 3.8);

    // Two stone pillars + arch top
    for (const sx of [-2.4, 2.4]) {
      const col = new THREE.Mesh(
        geo(new THREE.CylinderGeometry(0.36, 0.44, 3.5, 8)),
        materials.stone,
      );
      col.position.set(sx, 1.75, 0);
      const plinth = new THREE.Mesh(
        geo(new THREE.BoxGeometry(1.1, 0.45, 1.1)),
        materials.stone,
      );
      plinth.position.set(sx, 0.225, 0);
      g.add(col, plinth);
    }

    const archMesh = new THREE.Mesh(
      geo(new THREE.TorusGeometry(2.4, 0.36, 7, 16, Math.PI)),
      materials.stone,
    );
    archMesh.position.set(0, 3.45, 0);
    g.add(archMesh);

    // Pink Antigonon (พวงชมพู) vine clusters draping over the arch
    const vineFlowerGeo = geo(new THREE.DodecahedronGeometry(0.42, 0));
    const vineLeafGeo = geo(new THREE.DodecahedronGeometry(0.46, 0));
    for (let i = 0; i <= 10; i++) {
      const t = (i / 10) * Math.PI;
      const vx = Math.cos(t) * 2.45;
      const vy = 3.45 + Math.sin(t) * 2.5;
      const leaf = new THREE.Mesh(vineLeafGeo, materials.foliageGreen);
      leaf.position.set(vx, vy + 0.12, (i % 2 === 0 ? 0.35 : -0.35));
      const flower = new THREE.Mesh(vineFlowerGeo, materials.pinkFlower);
      flower.position.set(vx * 1.03, vy + 0.28, (i % 2 === 0 ? -0.25 : 0.25));
      g.add(leaf, flower);
    }

    // 6 Large Earthen Water Jars (3 left, 3 right) using LatheGeometry
    const jarPoints = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.65, 0),
      new THREE.Vector2(1.02, 0.75),
      new THREE.Vector2(0.98, 1.4),
      new THREE.Vector2(0.58, 1.85),
      new THREE.Vector2(0.72, 2.02),
      new THREE.Vector2(0.52, 2.02),
    ];
    const jarGeo = geo(new THREE.LatheGeometry(jarPoints, 12));
    const jarWaterGeo = geo(new THREE.CircleGeometry(0.54, 12));
    for (const jz of [-3.6, 0, 3.6]) {
      for (const jx of [-4.5, 4.5]) {
        const jar = new THREE.Mesh(jarGeo, materials.jarClay);
        jar.position.set(jx, 0, jz);
        const waterTop = new THREE.Mesh(jarWaterGeo, materials.water);
        waterTop.rotation.x = -Math.PI / 2;
        waterTop.position.set(jx, 1.82, jz);
        g.add(jar, waterTop);
      }
    }

    tagClickable(g, 'pink-creeper-arch');
    root.add(g);
  }

  // ดอกเก็กฮวย (Golden Chrysanthemum Field - top-left/center)
  {
    const g = new THREE.Group();
    g.position.set(-12, 0, -18);

    const fieldSoil = new THREE.Mesh(
      geo(new THREE.BoxGeometry(11.5, 0.14, 7.6)),
      materials.soil,
    );
    fieldSoil.position.y = 0.07;
    g.add(fieldSoil);

    // Center walking lane
    const lane = new THREE.Mesh(
      geo(new THREE.BoxGeometry(1.4, 0.16, 7.7)),
      materials.path,
    );
    lane.position.y = 0.08;
    g.add(lane);

    // Rows of golden chrysanthemum blooms
    const flowerHeadGeo = geo(new THREE.DodecahedronGeometry(0.45, 0));
    const stemBushGeo = geo(new THREE.ConeGeometry(0.55, 0.85, 6));
    for (const side of [-1, 1]) {
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 5; c++) {
          const fx = side * (1.8 + r * 1.45);
          const fz = -2.8 + c * 1.4;
          const bush = new THREE.Mesh(stemBushGeo, materials.foliageGreen);
          bush.position.set(fx, 0.55, fz);
          const bloom = new THREE.Mesh(flowerHeadGeo, materials.yellowFlower);
          bloom.position.set(fx, 1.05, fz);
          g.add(bush, bloom);
        }
      }
    }

    tagClickable(g, 'chrysanthemum');
    root.add(g);
  }

  // เล้าไก่ (Chicken Coop)
  {
    const g = new THREE.Group();
    g.position.set(-23, 0, -3.5);
    addShadowDisc(g, 3.2);

    // Straw bedding pad
    const pad = new THREE.Mesh(
      geo(new THREE.BoxGeometry(6.2, 0.1, 4.6)),
      materials.roofThatch,
    );
    pad.position.y = 0.05;
    g.add(pad);

    // Wooden coop house
    const coopBody = new THREE.Mesh(
      geo(new THREE.BoxGeometry(2.4, 1.9, 2.2)),
      materials.woodLight,
    );
    coopBody.position.set(-1.3, 1.0, -0.6);
    const coopRoof = new THREE.Mesh(
      geo(new THREE.ConeGeometry(2.1, 1.3, 4)),
      materials.roofOrange,
    );
    coopRoof.position.set(-1.3, 2.55, -0.6);
    coopRoof.rotation.y = Math.PI / 4;
    g.add(coopBody, coopRoof);

    // Low wooden fence run
    for (let i = 0; i < 6; i++) {
      const post = new THREE.Mesh(
        geo(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 5)),
        materials.woodDark,
      );
      post.position.set(-2.5 + i * 1.0, 0.45, 2.0);
      g.add(post);
    }

    // 3 Cute Low-Poly Hens
    const chickenOffsets: Array<[number, number, number]> = [
      [0.6, 0.6, 0],
      [1.7, -0.3, 1.4],
      [1.1, 1.2, 2.5],
    ];
    chickenOffsets.forEach(([cx, cz, phase], i) => {
      const chick = new THREE.Group();
      chick.position.set(cx, 0.1, cz);
      chick.rotation.y = phase;

      const body = new THREE.Mesh(
        geo(new THREE.DodecahedronGeometry(0.36, 0)),
        i === 1 ? materials.chickenWhite : materials.chickenBrown,
      );
      body.position.y = 0.36;
      body.scale.set(1, 0.9, 1.25);
      const head = new THREE.Mesh(
        geo(new THREE.SphereGeometry(0.2, 6, 6)),
        i === 1 ? materials.chickenWhite : materials.chickenBrown,
      );
      head.position.set(0, 0.66, 0.28);
      const comb = new THREE.Mesh(
        geo(new THREE.BoxGeometry(0.08, 0.14, 0.18)),
        materials.roofRed,
      );
      comb.position.set(0, 0.85, 0.28);
      const beak = new THREE.Mesh(
        geo(new THREE.ConeGeometry(0.07, 0.16, 4)),
        materials.yellowFlower,
      );
      beak.rotation.x = Math.PI / 2;
      beak.position.set(0, 0.64, 0.48);

      chick.add(body, head, comb, beak);
      g.add(chick);
      animatedActors.push({
        object: chick,
        basePos: chick.position.clone(),
        phase,
        kind: 'chicken',
      });
    });

    tagClickable(g, 'chicken-coop');
    root.add(g);
  }

  // =========================================================
  // 5. LEFT ZONE
  // =========================================================
  // ซุ้มรับรอง (Orange-roofed pavilion)
  buildHouse('reception', -15, 20, 4.6, 3.6, 2.4, materials.wallCream, materials.roofOrange, Math.PI / 2);

  // ชาเสือมังกร (Red-roofed tea house + herb rows)
  {
    const teaHouse = buildHouse(
      'dragon-tea',
      -15,
      11.5,
      3.8,
      3.2,
      2.1,
      materials.wallCream,
      materials.roofRed,
      Math.PI / 2,
    );
    const shrubGeo = geo(new THREE.DodecahedronGeometry(0.45, 0));
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const shrub = new THREE.Mesh(shrubGeo, materials.foliageLight);
        shrub.position.set(-1.5 + c * 1.4, 0.45, 2.6 + r * 1.1);
        teaHouse.add(shrub);
      }
    }
  }

  // คอกหมู (Red pig barn + cute pink pigs)
  {
    const g = new THREE.Group();
    g.position.set(-25.5, 0, 15.5);
    addShadowDisc(g, 3.2);

    const mudPad = new THREE.Mesh(
      geo(new THREE.BoxGeometry(5.6, 0.12, 4.6)),
      materials.soil,
    );
    mudPad.position.y = 0.06;
    g.add(mudPad);

    const barn = new THREE.Mesh(
      geo(new THREE.BoxGeometry(2.6, 2.0, 2.6)),
      materials.roofRed,
    );
    barn.position.set(-1.1, 1.05, -0.7);
    const barnRoof = new THREE.Mesh(
      geo(new THREE.ConeGeometry(2.3, 1.4, 4)),
      materials.woodLight,
    );
    barnRoof.position.set(-1.1, 2.7, -0.7);
    barnRoof.rotation.y = Math.PI / 4;
    g.add(barn, barnRoof);

    // 2 Cute Low-Poly Pink Pigs
    const pigCoords: Array<[number, number, number]> = [
      [1.2, 0.5, 0.4],
      [0.6, -1.1, 2.1],
    ];
    pigCoords.forEach(([px, pz, phase]) => {
      const pig = new THREE.Group();
      pig.position.set(px, 0.12, pz);
      pig.rotation.y = phase;

      const body = new THREE.Mesh(
        geo(new THREE.BoxGeometry(0.85, 0.65, 1.15)),
        materials.pigPink,
      );
      body.position.y = 0.5;
      const head = new THREE.Mesh(
        geo(new THREE.BoxGeometry(0.62, 0.58, 0.55)),
        materials.pigPink,
      );
      head.position.set(0, 0.64, 0.7);
      const snout = new THREE.Mesh(
        geo(new THREE.CylinderGeometry(0.18, 0.2, 0.18, 6)),
        materials.pinkFlower,
      );
      snout.rotation.x = Math.PI / 2;
      snout.position.set(0, 0.58, 1.02);
      for (const lx of [-0.26, 0.26]) {
        for (const lz of [-0.36, 0.36]) {
          const leg = new THREE.Mesh(
            geo(new THREE.BoxGeometry(0.16, 0.24, 0.16)),
            materials.pigPink,
          );
          leg.position.set(lx, 0.12, lz);
          pig.add(leg);
        }
      }
      pig.add(body, head, snout);
      g.add(pig);
      animatedActors.push({
        object: pig,
        basePos: pig.position.clone(),
        phase,
        kind: 'pig',
      });
    });

    tagClickable(g, 'pig-pen');
    root.add(g);
  }

  // ธนาคารจุลินทรีย์ (Log cabin + fermentation barrels)
  {
    const cabin = buildHouse(
      'microorganism-bank',
      -25.5,
      5.5,
      4.2,
      3.4,
      2.2,
      materials.woodLight,
      materials.woodDark,
      Math.PI / 2,
      true,
    );
    const barrelGeo = geo(new THREE.CylinderGeometry(0.4, 0.42, 1.05, 8));
    for (let i = 0; i < 3; i++) {
      const barrel = new THREE.Mesh(barrelGeo, materials.emBarrelBlue);
      barrel.position.set(-1.3 + i * 1.1, 0.525, 2.35);
      cabin.add(barrel);
    }
  }

  // แปลงการใช้ EM
  {
    const g = new THREE.Group();
    g.position.set(-15, 0, 3);
    const bedGeo = geo(new THREE.BoxGeometry(4.4, 0.35, 1.6));
    const vegGeo = geo(new THREE.DodecahedronGeometry(0.32, 0));
    for (const bz of [-1.2, 1.2]) {
      const bed = new THREE.Mesh(bedGeo, materials.soil);
      bed.position.set(0, 0.175, bz);
      g.add(bed);
      for (let vx = -1.6; vx <= 1.6; vx += 0.8) {
        const plant = new THREE.Mesh(vegGeo, materials.cabbageGreen);
        plant.position.set(vx, 0.5, bz);
        g.add(plant);
      }
    }
    const emTank = new THREE.Mesh(
      geo(new THREE.CylinderGeometry(0.45, 0.48, 1.15, 8)),
      materials.emBarrelBlue,
    );
    emTank.position.set(2.9, 0.575, 0);
    g.add(emTank);
    tagClickable(g, 'em-plot');
    root.add(g);
  }

  // บ่อปลา (ฝั่งซ้าย)
  const buildFishPond = (locationId: string, x: number, z: number, radius: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);

    const rim = new THREE.Mesh(
      geo(new THREE.CylinderGeometry(radius + 0.5, radius + 0.75, 0.32, 14)),
      materials.stone,
    );
    rim.position.y = 0.16;
    const pool = new THREE.Mesh(
      geo(new THREE.CylinderGeometry(radius, radius, 0.35, 14)),
      materials.water,
    );
    pool.position.y = 0.18;
    g.add(rim, pool);

    // Lily pads & fish
    const padGeo = geo(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 8));
    for (let i = 0; i < 3; i++) {
      const pad = new THREE.Mesh(padGeo, materials.foliageGreen);
      pad.position.set((i - 1) * 1.1, 0.37, (i % 2 === 0 ? 0.6 : -0.7));
      g.add(pad);
    }

    for (let i = 0; i < 3; i++) {
      const fish = new THREE.Mesh(
        geo(new THREE.ConeGeometry(0.18, 0.55, 5)),
        materials.fishOrange,
      );
      fish.rotation.z = Math.PI / 2;
      fish.position.set(Math.cos(i * 2) * (radius * 0.45), 0.36, Math.sin(i * 2) * (radius * 0.45));
      g.add(fish);
      animatedActors.push({
        object: fish,
        basePos: new THREE.Vector3(0, 0.36, 0),
        phase: i * 2.1,
        kind: 'fish',
      });
    }

    tagClickable(g, locationId);
    root.add(g);
  };
  buildFishPond('fish-pond-left', -15, -6, 3.1);

  // กองปุ๋ยหมัก (3-bay wooden compost bins)
  {
    const g = new THREE.Group();
    g.position.set(-25.5, 0, -12);
    addShadowDisc(g, 2.8);

    for (let i = -1; i <= 1; i++) {
      const bin = new THREE.Mesh(
        geo(new THREE.BoxGeometry(1.5, 1.1, 1.7)),
        materials.woodLight,
      );
      bin.position.set(i * 1.65, 0.55, 0);
      const mound = new THREE.Mesh(
        geo(new THREE.ConeGeometry(0.75, 0.75, 6)),
        i === 1 ? materials.roofThatch : materials.soil,
      );
      mound.position.set(i * 1.65, 1.2, 0);
      g.add(bin, mound);
    }
    tagClickable(g, 'compost-pile');
    root.add(g);
  }

  // ต้นมะม่วง (Mango tree with golden mangoes)
  {
    const mangoTree = buildTree(-25, -20, 1.45, materials.foliageGreen, materials.mangoGold);
    tagClickable(mangoTree, 'mango-tree');
    root.add(mangoTree);
  }

  // โรงเพาะชำ (White Hoop Greenhouse - Center-North)
  {
    const g = new THREE.Group();
    g.position.set(0, 0, -15.5);
    addShadowDisc(g, 4.4);

    const floor = new THREE.Mesh(
      geo(new THREE.BoxGeometry(6.8, 0.15, 7.6)),
      materials.stone,
    );
    floor.position.y = 0.075;
    g.add(floor);

    // Seedling tables inside
    for (const tx of [-1.7, 1.7]) {
      const table = new THREE.Mesh(
        geo(new THREE.BoxGeometry(1.6, 0.8, 5.4)),
        materials.woodLight,
      );
      table.position.set(tx, 0.55, 0);
      const tray = new THREE.Mesh(
        geo(new THREE.BoxGeometry(1.4, 0.2, 5.0)),
        materials.foliageLight,
      );
      tray.position.set(tx, 1.05, 0);
      g.add(table, tray);
    }

    // Metal hoop ribs
    const ribGeo = geo(new THREE.TorusGeometry(3.2, 0.09, 6, 16, Math.PI));
    for (let rz = -3.4; rz <= 3.4; rz += 1.7) {
      const rib = new THREE.Mesh(ribGeo, materials.metalFrame);
      rib.position.set(0, 1.2, rz);
      g.add(rib);
    }
    // Side walls + arched canopy
    const sideWallGeo = geo(new THREE.BoxGeometry(0.12, 1.2, 7.0));
    for (const sx of [-3.2, 3.2]) {
      const wall = new THREE.Mesh(sideWallGeo, materials.greenhouseGlass);
      wall.position.set(sx, 0.7, 0);
      g.add(wall);
    }
    const canopy = new THREE.Mesh(
      geo(new THREE.CylinderGeometry(3.18, 3.18, 7.0, 14, 1, true, 0, Math.PI)),
      materials.greenhouseGlass,
    );
    canopy.rotation.z = Math.PI / 2;
    canopy.rotation.y = Math.PI / 2;
    canopy.position.set(0, 1.2, 0);
    g.add(canopy);

    tagClickable(g, 'nursery');
    root.add(g);
  }

  // =========================================================
  // 6. RIGHT ZONE
  // =========================================================
  // ป้ายยินดีต้อนรับ
  {
    const g = new THREE.Group();
    g.position.set(8, 0, 22);
    addShadowDisc(g, 1.6);

    for (const sx of [-0.95, 0.95]) {
      const post = new THREE.Mesh(
        geo(new THREE.CylinderGeometry(0.11, 0.13, 2.4, 6)),
        materials.woodDark,
      );
      post.position.set(sx, 1.2, 0);
      g.add(post);
    }
    const board = new THREE.Mesh(
      geo(new THREE.BoxGeometry(2.5, 1.15, 0.16)),
      mat(
        new THREE.MeshStandardMaterial({
          map: textures.welcomeSignMap,
          color: 0xffffff,
          roughness: 0.65,
        }),
      ),
    );
    board.position.set(0, 1.95, 0);
    g.add(board);

    tagClickable(g, 'welcome-sign');
    root.add(g);
  }

  // คลองไส้ไก่ (Meandering diagonal water canal on right side)
  {
    const g = new THREE.Group();
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(10, 0.08, 20),
      new THREE.Vector3(16, 0.08, 15),
      new THREE.Vector3(20, 0.08, 10),
      new THREE.Vector3(24, 0.08, 3),
      new THREE.Vector3(26, 0.08, -4),
      new THREE.Vector3(31, 0.08, -11),
    ]);

    const bankGeo = geo(new THREE.TubeGeometry(curve, 28, 1.45, 6, false));
    bankGeo.scale(1, 0.16, 1);
    const bankMesh = new THREE.Mesh(bankGeo, materials.foliageGreen);
    g.add(bankMesh);

    const waterGeo = geo(new THREE.TubeGeometry(curve, 28, 1.05, 6, false));
    waterGeo.scale(1, 0.18, 1);
    const waterMesh = new THREE.Mesh(waterGeo, materials.water);
    waterMesh.position.y = 0.05;
    g.add(waterMesh);

    // Aquatic plants along the canal
    const plantGeo = geo(new THREE.DodecahedronGeometry(0.32, 0));
    for (let t = 0.1; t <= 0.92; t += 0.14) {
      const pt = curve.getPoint(t);
      const hy = new THREE.Mesh(plantGeo, materials.foliageLight);
      hy.position.set(pt.x, 0.24, pt.z);
      hy.scale.set(1.2, 0.45, 1.2);
      g.add(hy);
    }

    // Small wooden bridge across the canal near (20, 10)
    const bridge = new THREE.Mesh(
      geo(new THREE.BoxGeometry(3.2, 0.22, 1.8)),
      materials.woodLight,
    );
    bridge.position.set(20, 0.42, 10);
    bridge.rotation.y = -0.6;
    g.add(bridge);

    tagClickable(g, 'canal-swale');
    root.add(g);
  }

  // แปลงผัก (Diagonal vegetable garden with cabbages, carrots, leeks)
  {
    const g = new THREE.Group();
    g.position.set(15.5, 0, 1);
    g.rotation.y = -0.45;

    const plot = new THREE.Mesh(
      geo(new THREE.BoxGeometry(7.2, 0.22, 5.4)),
      materials.soil,
    );
    plot.position.y = 0.11;
    g.add(plot);

    const cabGeo = geo(new THREE.DodecahedronGeometry(0.48, 0));
    const carGeo = geo(new THREE.ConeGeometry(0.18, 0.45, 5));
    const leekGeo = geo(new THREE.CylinderGeometry(0.08, 0.12, 0.85, 5));
    for (let i = 0; i < 4; i++) {
      const zPos = -1.8 + i * 1.2;
      // Row of cabbages
      const cab = new THREE.Mesh(cabGeo, materials.cabbageGreen);
      cab.position.set(-2.3, 0.45, zPos);
      g.add(cab);

      // Row of carrots
      const car = new THREE.Mesh(carGeo, materials.carrotOrange);
      car.rotation.x = Math.PI;
      car.position.set(-0.6, 0.3, zPos);
      const carTop = new THREE.Mesh(
        geo(new THREE.ConeGeometry(0.2, 0.4, 5)),
        materials.foliageLight,
      );
      carTop.position.set(-0.6, 0.58, zPos);
      g.add(car, carTop);

      // Row of leeks / greens
      const leek = new THREE.Mesh(leekGeo, materials.foliageGreen);
      leek.position.set(1.0, 0.62, zPos);
      const lettuce = new THREE.Mesh(cabGeo, materials.foliageLight);
      lettuce.scale.setScalar(0.8);
      lettuce.position.set(2.4, 0.42, zPos);
      g.add(leek, lettuce);
    }

    tagClickable(g, 'vegetable-plot');
    root.add(g);
  }

  // ต้นทุเรียนเทศ (Tiered evergreen soursop tree)
  {
    const g = new THREE.Group();
    g.position.set(10.5, 0, -7);
    addShadowDisc(g, 2.4);

    const trunk = new THREE.Mesh(
      geo(new THREE.CylinderGeometry(0.32, 0.5, 2.2, 6)),
      materials.woodDark,
    );
    trunk.position.y = 1.1;
    g.add(trunk);

    const tierRadii = [2.2, 1.75, 1.3, 0.85];
    tierRadii.forEach((r, idx) => {
      const cone = new THREE.Mesh(
        geo(new THREE.ConeGeometry(r, 2.0, 7)),
        idx % 2 === 0 ? materials.foliageDark : materials.foliageGreen,
      );
      cone.position.y = 2.4 + idx * 1.25;
      g.add(cone);
    });
    tagClickable(g, 'soursop-tree');
    root.add(g);
  }

  // ต้นกล้วย (4 clumps of banana trees with yellow banana bunches)
  {
    const g = new THREE.Group();
    g.position.set(20, 0, -13);
    const stemGeo = geo(new THREE.CylinderGeometry(0.18, 0.28, 2.8, 6));
    const leafGeo = geo(new THREE.BoxGeometry(0.65, 0.08, 2.1));
    const bunchGeo = geo(new THREE.CylinderGeometry(0.24, 0.16, 0.75, 6));

    for (let i = 0; i < 4; i++) {
      const cx = -4.2 + i * 2.8;
      const cz = (i % 2 === 0 ? -0.6 : 0.7);
      addShadowDisc(g, 1.4, cx, cz);
      const stem = new THREE.Mesh(stemGeo, materials.bamboo);
      stem.position.set(cx, 1.4, cz);
      g.add(stem);

      for (let l = 0; l < 5; l++) {
        const a = (l / 5) * Math.PI * 2;
        const leaf = new THREE.Mesh(leafGeo, materials.foliageLight);
        leaf.position.set(cx + Math.cos(a) * 0.9, 2.7, cz + Math.sin(a) * 0.9);
        leaf.rotation.y = -a + Math.PI / 2;
        leaf.rotation.x = 0.35;
        g.add(leaf);
      }

      const bunch = new THREE.Mesh(bunchGeo, materials.bananaYellow);
      bunch.position.set(cx + 0.35, 2.15, cz + 0.3);
      g.add(bunch);
    }

    tagClickable(g, 'banana-grove');
    root.add(g);
  }

  // แปลงปลูก (#18 raised wooden planter)
  {
    const g = new THREE.Group();
    g.position.set(18, 0, -22);
    const frame = new THREE.Mesh(
      geo(new THREE.BoxGeometry(5.6, 0.55, 4.4)),
      materials.woodLight,
    );
    frame.position.y = 0.275;
    const soilBed = new THREE.Mesh(
      geo(new THREE.BoxGeometry(5.1, 0.58, 3.9)),
      materials.soil,
    );
    soilBed.position.y = 0.29;
    g.add(frame, soilBed);

    const sproutGeo = geo(new THREE.DodecahedronGeometry(0.28, 0));
    for (let r = -1.4; r <= 1.4; r += 0.9) {
      for (let c = -1.9; c <= 1.9; c += 0.95) {
        const sp = new THREE.Mesh(sproutGeo, materials.foliageLight);
        sp.position.set(c, 0.65, r);
        g.add(sp);
      }
    }

    const numSign = new THREE.Mesh(
      geo(new THREE.BoxGeometry(0.9, 0.9, 0.12)),
      mat(
        new THREE.MeshStandardMaterial({
          map: textures.bedNumberMap,
          color: 0xffffff,
          roughness: 0.7,
        }),
      ),
    );
    numSign.position.set(2.3, 1.0, 2.25);
    g.add(numSign);

    tagClickable(g, 'planting-bed');
    root.add(g);
  }

  // รั้วต้นมะขาม (Living tamarind tree hedge on far right)
  {
    const g = new THREE.Group();
    g.position.set(31, 0, -2);
    for (let z = -8; z <= 8; z += 4) {
      const t = buildTree(0, z, 0.95, materials.foliageDark);
      g.add(t);
    }
    tagClickable(g, 'tamarind-fence');
    root.add(g);
  }

  // ต้นไม้ (Northeast shade grove)
  {
    const g = new THREE.Group();
    g.position.set(29, 0, -19);
    g.add(buildTree(-1.8, -1.2, 1.25, materials.foliageGreen));
    g.add(buildTree(1.8, 0.6, 1.1, materials.foliageDark));
    g.add(buildTree(-0.3, 2.2, 1.0, materials.foliageLight));
    tagClickable(g, 'trees-grove');
    root.add(g);
  }

  // บ่อปลา (ฝั่งขวา)
  buildFishPond('fish-pond-right', 10.5, 13.5, 2.6);

  // บ่อกบ (Frog pond with giant lily pad, lotus, and cute low-poly frogs)
  {
    const g = new THREE.Group();
    g.position.set(26.5, 0, 20.5);

    const rim = new THREE.Mesh(
      geo(new THREE.CylinderGeometry(3.2, 3.5, 0.34, 14)),
      materials.stone,
    );
    rim.position.y = 0.17;
    const pool = new THREE.Mesh(
      geo(new THREE.CylinderGeometry(2.8, 2.8, 0.38, 14)),
      materials.water,
    );
    pool.position.y = 0.19;
    g.add(rim, pool);

    // Giant lily pad
    const lilyPad = new THREE.Mesh(
      geo(new THREE.CylinderGeometry(1.35, 1.35, 0.08, 12)),
      materials.foliageGreen,
    );
    lilyPad.position.set(-0.2, 0.41, 0.1);
    g.add(lilyPad);

    // Pink Lotus flower
    const lotus = new THREE.Mesh(
      geo(new THREE.DodecahedronGeometry(0.45, 0)),
      materials.lotusPink,
    );
    lotus.position.set(1.2, 0.56, 0.9);
    g.add(lotus);

    // Cute Low-Poly Frog sitting on the lily pad
    const frog = new THREE.Group();
    frog.position.set(-0.25, 0.45, 0.1);
    const fBody = new THREE.Mesh(
      geo(new THREE.DodecahedronGeometry(0.42, 0)),
      materials.frogGreen,
    );
    fBody.position.y = 0.32;
    fBody.scale.set(1.1, 0.85, 1.15);
    for (const ex of [-0.22, 0.22]) {
      const eye = new THREE.Mesh(
        geo(new THREE.SphereGeometry(0.13, 6, 6)),
        materials.chickenWhite,
      );
      eye.position.set(ex, 0.68, 0.24);
      const pupil = new THREE.Mesh(
        geo(new THREE.SphereGeometry(0.06, 5, 5)),
        materials.woodDark,
      );
      pupil.position.set(ex, 0.7, 0.35);
      frog.add(eye, pupil);
    }
    frog.add(fBody);
    g.add(frog);
    animatedActors.push({
      object: frog,
      basePos: frog.position.clone(),
      phase: 0.8,
      kind: 'bob',
    });

    tagClickable(g, 'frog-pond');
    root.add(g);
  }

  // โครงไม้ไผ่ (Bamboo A-frame trellis)
  {
    const g = new THREE.Group();
    g.position.set(10, 0, -18);
    addShadowDisc(g, 2.4);

    const poleGeo = geo(new THREE.CylinderGeometry(0.09, 0.11, 3.6, 6));
    for (const pz of [-1.8, 0, 1.8]) {
      const leftPole = new THREE.Mesh(poleGeo, materials.bamboo);
      leftPole.position.set(-0.85, 1.5, pz);
      leftPole.rotation.z = -0.5;
      const rightPole = new THREE.Mesh(poleGeo, materials.bamboo);
      rightPole.position.set(0.85, 1.5, pz);
      rightPole.rotation.z = 0.5;
      g.add(leftPole, rightPole);
    }
    const ridge = new THREE.Mesh(
      geo(new THREE.CylinderGeometry(0.1, 0.1, 4.4, 6)),
      materials.bamboo,
    );
    ridge.rotation.x = Math.PI / 2;
    ridge.position.y = 3.05;
    g.add(ridge);

    const vineGeo = geo(new THREE.DodecahedronGeometry(0.45, 0));
    for (let i = -1.4; i <= 1.4; i += 0.9) {
      const vine = new THREE.Mesh(vineGeo, materials.foliageLight);
      vine.position.set(0.7, 1.8, i);
      g.add(vine);
    }

    tagClickable(g, 'bamboo-structure');
    root.add(g);
  }

  // ห้องน้ำ (Clean cream eco-restroom building)
  buildHouse('restroom', 28.5, 8, 3.6, 2.8, 2.1, materials.wallCream, materials.roofGreen, -Math.PI / 2);

  // บ้านพัก (Caretaker cozy lodge)
  buildHouse('caretaker-house', 29, 15.5, 4.6, 3.8, 2.5, materials.wallCream, materials.roofOrange, -Math.PI / 2);

  // ฟาร์มเห็ด (Thatched/shaded mushroom farm house + giant decorative mushroom)
  {
    const g = new THREE.Group();
    g.position.set(28, 0, -10.5);
    addShadowDisc(g, 3.2);

    const hut = new THREE.Mesh(
      geo(new THREE.BoxGeometry(4.4, 2.2, 3.6)),
      materials.woodDark,
    );
    hut.position.y = 1.1;
    const roof = new THREE.Mesh(
      geo(new THREE.ConeGeometry(3.4, 1.8, 4)),
      materials.roofThatch,
    );
    roof.position.y = 3.1;
    roof.rotation.y = Math.PI / 4;
    const glowWin = new THREE.Mesh(
      geo(new THREE.BoxGeometry(0.1, 0.85, 1.3)),
      materials.windowGlow,
    );
    glowWin.position.set(-2.22, 1.25, 0);
    g.add(hut, roof, glowWin);

    // Decorative giant cute mushroom outside
    const stalk = new THREE.Mesh(
      geo(new THREE.CylinderGeometry(0.28, 0.38, 1.1, 7)),
      materials.mushroomCap,
    );
    stalk.position.set(-2.9, 0.55, 1.3);
    const cap = new THREE.Mesh(
      geo(new THREE.ConeGeometry(0.95, 0.8, 8)),
      materials.roofRed,
    );
    cap.position.set(-2.9, 1.3, 1.3);
    g.add(stalk, cap);

    const sign = new THREE.Mesh(
      geo(new THREE.BoxGeometry(1.7, 0.8, 0.12)),
      mat(
        new THREE.MeshStandardMaterial({
          map: textures.mushroomSignMap,
          color: 0xffffff,
          roughness: 0.7,
        }),
      ),
    );
    sign.position.set(-2.3, 2.1, 1.6);
    sign.rotation.y = -Math.PI / 4;
    g.add(sign);

    tagClickable(g, 'mushroom-farm');
    root.add(g);
  }

  // =========================================================
  // 7. STREETLAMPS (ไฟถนน) FOR NIGHT ILLUMINATION
  // =========================================================
  const lampPostCoords: Array<[number, number]> = [
    [-3.6, 23],
    [3.6, 23],
    [-3.6, 13],
    [3.6, 13],
    [-3.6, 3],
    [3.6, 3],
    [-3.6, -7],
    [3.6, -7],
    [-19, 18],
    [-19, 6],
    [-19, -8],
    [13, 19],
    [24, 15],
    [24, 4],
  ];

  const poleMeshGeo = geo(new THREE.CylinderGeometry(0.08, 0.12, 3.2, 6));
  const lampCapGeo = geo(new THREE.ConeGeometry(0.42, 0.35, 6));
  const lampBulbGeo = geo(new THREE.SphereGeometry(0.22, 8, 8));

  // Add 6 well-distributed PointLights across the campus + emissive bulbs on all 14 lamp posts
  const lightZoneIndices = new Set([0, 4, 8, 10, 11, 13]);

  lampPostCoords.forEach(([lx, lz], idx) => {
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0, lz);

    const post = new THREE.Mesh(poleMeshGeo, materials.metalFrame);
    post.position.y = 1.6;
    const cap = new THREE.Mesh(lampCapGeo, materials.metalFrame);
    cap.position.y = 3.35;
    const bulb = new THREE.Mesh(lampBulbGeo, materials.lampBulb);
    bulb.position.y = 3.1;

    lamp.add(post, cap, bulb);

    if (lightZoneIndices.has(idx)) {
      const ptLight = new THREE.PointLight(0xffb347, 0, 28, 1.25);
      ptLight.position.set(0, 3.0, 0);
      lamp.add(ptLight);
      streetLampLights.push(ptLight);
    }

    root.add(lamp);
  });

  // =========================================================
  // 8. NIGHT SKY STARFIELD
  // =========================================================
  const starCount = 240;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = (i * 2.39996) % (Math.PI * 2);
    const phi = Math.acos(0.15 + ((i * 0.618033) % 0.85));
    const r = 115;
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.cos(phi);
    starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = geo(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMaterial = new THREE.PointsMaterial({
    color: 0xfef9c3,
    size: 1.2,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  extraMaterials.push(starMaterial);
  const stars = new THREE.Points(starGeo, starMaterial);
  root.add(stars);

  // Sanity check that every defined location in MAP_LOCATIONS got registered
  for (const loc of MAP_LOCATIONS) {
    const found = interactables.some((obj) => obj.userData.locationId === loc.id);
    if (!found) {
      // Fallback invisible anchor if ever omitted
      const fallback = new THREE.Object3D();
      fallback.position.set(loc.position[0], 0, loc.position[1]);
      tagClickable(fallback, loc.id);
      root.add(fallback);
    }
  }

  return {
    root,
    interactables,
    streetLampLights,
    animatedActors,
    stars,
    starMaterial,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      extraMaterials.forEach((m) => m.dispose());
    },
  };
}
