import * as THREE from 'three';
import type { ProceduralTextures } from './textures';

export interface SceneMaterials {
  grass: THREE.MeshStandardMaterial;
  distantGrass: THREE.MeshStandardMaterial;
  path: THREE.MeshStandardMaterial;
  soil: THREE.MeshStandardMaterial;
  water: THREE.MeshPhysicalMaterial;
  woodDark: THREE.MeshStandardMaterial;
  woodLight: THREE.MeshStandardMaterial;
  woodRed: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  jarClay: THREE.MeshStandardMaterial;
  wallCream: THREE.MeshStandardMaterial;
  roofOrange: THREE.MeshStandardMaterial;
  roofRed: THREE.MeshStandardMaterial;
  roofGreen: THREE.MeshStandardMaterial;
  roofThatch: THREE.MeshStandardMaterial;
  greenhouseGlass: THREE.MeshPhysicalMaterial;
  metalFrame: THREE.MeshStandardMaterial;
  foliageGreen: THREE.MeshStandardMaterial;
  foliageLight: THREE.MeshStandardMaterial;
  foliageDark: THREE.MeshStandardMaterial;
  pinkFlower: THREE.MeshStandardMaterial;
  yellowFlower: THREE.MeshStandardMaterial;
  lotusPink: THREE.MeshStandardMaterial;
  pigPink: THREE.MeshStandardMaterial;
  chickenWhite: THREE.MeshStandardMaterial;
  chickenBrown: THREE.MeshStandardMaterial;
  frogGreen: THREE.MeshStandardMaterial;
  fishOrange: THREE.MeshStandardMaterial;
  bananaYellow: THREE.MeshStandardMaterial;
  mangoGold: THREE.MeshStandardMaterial;
  cabbageGreen: THREE.MeshStandardMaterial;
  carrotOrange: THREE.MeshStandardMaterial;
  bamboo: THREE.MeshStandardMaterial;
  mushroomCap: THREE.MeshStandardMaterial;
  emBarrelBlue: THREE.MeshStandardMaterial;
  windowGlow: THREE.MeshStandardMaterial;
  lampBulb: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createSceneMaterials(
  textures: ProceduralTextures,
  isSoftwareGl: boolean,
): SceneMaterials {
  const allMaterials: THREE.Material[] = [];
  const track = <T extends THREE.Material>(m: T): T => {
    allMaterials.push(m);
    return m;
  };

  const grass = track(
    new THREE.MeshStandardMaterial({
      map: textures.grassMap,
      color: 0xffffff,
      roughness: 0.92,
      metalness: 0.0,
    }),
  );

  const distantGrass = track(
    new THREE.MeshStandardMaterial({
      color: 0x7da449,
      roughness: 0.95,
      metalness: 0.0,
      flatShading: true,
    }),
  );

  const path = track(
    new THREE.MeshStandardMaterial({
      map: textures.pathMap,
      color: 0xffffff,
      roughness: 0.85,
      metalness: 0.0,
    }),
  );

  const soil = track(
    new THREE.MeshStandardMaterial({
      map: textures.soilMap,
      color: 0xffffff,
      roughness: 0.94,
      metalness: 0.0,
    }),
  );

  const water = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      roughness: 0.14,
      metalness: 0.12,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: 0.88,
      flatShading: true,
    }),
  );

  const woodDark = track(
    new THREE.MeshStandardMaterial({
      color: 0x6f4324,
      roughness: 0.84,
      metalness: 0.02,
      flatShading: true,
    }),
  );

  const woodLight = track(
    new THREE.MeshStandardMaterial({
      color: 0xb67b45,
      roughness: 0.78,
      metalness: 0.02,
      flatShading: true,
    }),
  );

  const woodRed = track(
    new THREE.MeshStandardMaterial({
      color: 0xc2410c,
      roughness: 0.72,
      metalness: 0.04,
      flatShading: true,
    }),
  );

  const stone = track(
    new THREE.MeshStandardMaterial({
      color: 0xe7dec8,
      roughness: 0.82,
      metalness: 0.04,
      flatShading: true,
    }),
  );

  const jarClay = track(
    new THREE.MeshStandardMaterial({
      color: 0x4b362b,
      roughness: 0.45,
      metalness: 0.08,
      flatShading: true,
    }),
  );

  const wallCream = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      roughness: 0.85,
      metalness: 0.0,
      flatShading: true,
    }),
  );

  const roofOrange = track(
    new THREE.MeshStandardMaterial({
      color: 0xea580c,
      roughness: 0.58,
      metalness: 0.05,
      flatShading: true,
    }),
  );

  const roofRed = track(
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.56,
      metalness: 0.05,
      flatShading: true,
    }),
  );

  const roofGreen = track(
    new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.65,
      metalness: 0.04,
      flatShading: true,
    }),
  );

  const roofThatch = track(
    new THREE.MeshStandardMaterial({
      color: 0xd9a05b,
      roughness: 0.92,
      metalness: 0.0,
      flatShading: true,
    }),
  );

  const greenhouseGlass = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf0f9ff,
      roughness: 0.16,
      metalness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.65,
      transparent: true,
      opacity: isSoftwareGl ? 0.48 : 0.78,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  const metalFrame = track(
    new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.3,
      metalness: 0.8,
      flatShading: true,
    }),
  );

  const foliageGreen = track(
    new THREE.MeshStandardMaterial({
      color: 0x4d9e36,
      roughness: 0.82,
      metalness: 0.0,
      flatShading: true,
    }),
  );

  const foliageLight = track(
    new THREE.MeshStandardMaterial({
      color: 0x74c443,
      roughness: 0.8,
      metalness: 0.0,
      flatShading: true,
    }),
  );

  const foliageDark = track(
    new THREE.MeshStandardMaterial({
      color: 0x2d6a30,
      roughness: 0.84,
      metalness: 0.0,
      flatShading: true,
    }),
  );

  const pinkFlower = track(
    new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      roughness: 0.62,
      metalness: 0.0,
      flatShading: true,
    }),
  );

  const yellowFlower = track(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.6,
      metalness: 0.0,
      flatShading: true,
    }),
  );

  const lotusPink = track(
    new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      roughness: 0.55,
      metalness: 0.0,
      flatShading: true,
    }),
  );

  const pigPink = track(
    new THREE.MeshStandardMaterial({
      color: 0xfda4af,
      roughness: 0.65,
      metalness: 0.0,
      flatShading: true,
    }),
  );

  const chickenWhite = track(
    new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      roughness: 0.72,
      metalness: 0.0,
      flatShading: true,
    }),
  );

  const chickenBrown = track(
    new THREE.MeshStandardMaterial({
      color: 0xb45309,
      roughness: 0.75,
      metalness: 0.0,
      flatShading: true,
    }),
  );

  const frogGreen = track(
    new THREE.MeshStandardMaterial({
      color: 0x65a30d,
      roughness: 0.45,
      metalness: 0.04,
      flatShading: true,
    }),
  );

  const fishOrange = track(
    new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.32,
      metalness: 0.12,
      flatShading: true,
    }),
  );

  const bananaYellow = track(
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      roughness: 0.55,
      metalness: 0.0,
      flatShading: true,
    }),
  );

  const mangoGold = track(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.46,
      metalness: 0.02,
      flatShading: true,
    }),
  );

  const cabbageGreen = track(
    new THREE.MeshStandardMaterial({
      color: 0x86efac,
      roughness: 0.68,
      metalness: 0.0,
      flatShading: true,
    }),
  );

  const carrotOrange = track(
    new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.68,
      metalness: 0.0,
      flatShading: true,
    }),
  );

  const bamboo = track(
    new THREE.MeshStandardMaterial({
      color: 0xa3c962,
      roughness: 0.6,
      metalness: 0.04,
      flatShading: true,
    }),
  );

  const mushroomCap = track(
    new THREE.MeshStandardMaterial({
      color: 0xf5ebe0,
      roughness: 0.7,
      metalness: 0.0,
      flatShading: true,
    }),
  );

  const emBarrelBlue = track(
    new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.36,
      metalness: 0.15,
      flatShading: true,
    }),
  );

  // Night-illuminated materials (emissive driven dynamically by day/night engine)
  const windowGlow = track(
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: new THREE.Color(0xffb347),
      emissiveIntensity: 0,
      roughness: 0.2,
      metalness: 0.05,
    }),
  );

  const lampBulb = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: new THREE.Color(0xffca4b),
      emissiveIntensity: 0,
      roughness: 0.15,
      metalness: 0.05,
    }),
  );

  const contactShadow = track(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadowMap,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    }),
  );

  return {
    grass,
    distantGrass,
    path,
    soil,
    water,
    woodDark,
    woodLight,
    woodRed,
    stone,
    jarClay,
    wallCream,
    roofOrange,
    roofRed,
    roofGreen,
    roofThatch,
    greenhouseGlass,
    metalFrame,
    foliageGreen,
    foliageLight,
    foliageDark,
    pinkFlower,
    yellowFlower,
    lotusPink,
    pigPink,
    chickenWhite,
    chickenBrown,
    frogGreen,
    fishOrange,
    bananaYellow,
    mangoGold,
    cabbageGreen,
    carrotOrange,
    bamboo,
    mushroomCap,
    emBarrelBlue,
    windowGlow,
    lampBulb,
    contactShadow,
    dispose: () => {
      allMaterials.forEach((m) => m.dispose());
    },
  };
}
