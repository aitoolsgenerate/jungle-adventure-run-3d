import * as THREE from 'three';
import { ProceduralTextures } from './textures';

export interface GameMaterials {
  templeFloor: THREE.MeshStandardMaterial;
  templeStone: THREE.MeshStandardMaterial;
  mossStone: THREE.MeshStandardMaterial;
  woodPlank: THREE.MeshStandardMaterial;
  rope: THREE.MeshStandardMaterial;
  riverWater: THREE.MeshStandardMaterial;
  waterfall: THREE.MeshStandardMaterial;
  jungleGround: THREE.MeshStandardMaterial;
  cavernRock: THREE.MeshStandardMaterial;
  trunk: THREE.MeshStandardMaterial;
  foliageDark: THREE.MeshStandardMaterial;
  foliageBright: THREE.MeshStandardMaterial;
  crystalCyan: THREE.MeshStandardMaterial;
  goldCoin: THREE.MeshStandardMaterial;
  goldTrim: THREE.MeshStandardMaterial;
  fireCore: THREE.MeshStandardMaterial;
  fireGlow: THREE.MeshBasicMaterial;
  heroSkin: THREE.MeshStandardMaterial;
  heroTunic: THREE.MeshStandardMaterial;
  heroLeather: THREE.MeshStandardMaterial;
  heroHat: THREE.MeshStandardMaterial;
  heroScarf: THREE.MeshStandardMaterial;
  heroBoots: THREE.MeshStandardMaterial;
  monsterStone: THREE.MeshStandardMaterial;
  monsterMoss: THREE.MeshStandardMaterial;
  monsterEye: THREE.MeshStandardMaterial;
  monsterHorn: THREE.MeshStandardMaterial;
  powerMagnet: THREE.MeshStandardMaterial;
  powerShield: THREE.MeshStandardMaterial;
  powerBoost: THREE.MeshStandardMaterial;
  shieldDome: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createGameMaterials(textures: ProceduralTextures): GameMaterials {
  const templeFloor = new THREE.MeshStandardMaterial({
    map: textures.templeFloor,
    roughness: 0.85,
    metalness: 0.05,
  });

  const templeStone = new THREE.MeshStandardMaterial({
    map: textures.templeStone,
    roughness: 0.88,
    metalness: 0.04,
  });

  const mossStone = new THREE.MeshStandardMaterial({
    map: textures.templeStone,
    color: 0x93a884,
    roughness: 0.92,
    metalness: 0.02,
  });

  const woodPlank = new THREE.MeshStandardMaterial({
    map: textures.woodPlank,
    roughness: 0.86,
    metalness: 0.04,
  });

  const rope = new THREE.MeshStandardMaterial({
    color: 0xb69564,
    roughness: 0.95,
    metalness: 0.0,
  });

  const riverWater = new THREE.MeshStandardMaterial({
    map: textures.riverWater,
    roughness: 0.16,
    metalness: 0.25,
    emissive: 0x062933,
    emissiveIntensity: 0.35,
  });

  const waterfall = new THREE.MeshStandardMaterial({
    map: textures.riverWater,
    color: 0xaaf2ff,
    roughness: 0.18,
    metalness: 0.15,
    transparent: true,
    opacity: 0.86,
    emissive: 0x1b6d7c,
    emissiveIntensity: 0.4,
  });

  const jungleGround = new THREE.MeshStandardMaterial({
    map: textures.jungleGround,
    roughness: 0.95,
    metalness: 0.0,
  });

  const cavernRock = new THREE.MeshStandardMaterial({
    map: textures.cavernRock,
    roughness: 0.84,
    metalness: 0.08,
  });

  const trunk = new THREE.MeshStandardMaterial({
    color: 0x5c3e26,
    roughness: 0.92,
    metalness: 0.02,
  });

  const foliageDark = new THREE.MeshStandardMaterial({
    color: 0x1f5c2e,
    roughness: 0.78,
    metalness: 0.02,
  });

  const foliageBright = new THREE.MeshStandardMaterial({
    color: 0x38883c,
    roughness: 0.72,
    metalness: 0.03,
  });

  const crystalCyan = new THREE.MeshStandardMaterial({
    color: 0x3ef0d8,
    emissive: 0x16b8a6,
    emissiveIntensity: 1.25,
    roughness: 0.14,
    metalness: 0.3,
  });

  const goldCoin = new THREE.MeshStandardMaterial({
    color: 0xffcf3d,
    emissive: 0x6b4500,
    emissiveIntensity: 0.35,
    roughness: 0.22,
    metalness: 0.92,
  });

  const goldTrim = new THREE.MeshStandardMaterial({
    color: 0xe6a825,
    roughness: 0.28,
    metalness: 0.88,
  });

  const fireCore = new THREE.MeshStandardMaterial({
    color: 0xff6a1a,
    emissive: 0xff4500,
    emissiveIntensity: 1.8,
    roughness: 0.3,
    metalness: 0.0,
  });

  const fireGlow = new THREE.MeshBasicMaterial({
    color: 0xffcc44,
    transparent: true,
    opacity: 0.88,
  });

  // Hero explorer materials (varied roughness & metalness across adjacent parts)
  const heroSkin = new THREE.MeshStandardMaterial({
    color: 0xd99b72,
    roughness: 0.65,
    metalness: 0.02,
  });
  const heroTunic = new THREE.MeshStandardMaterial({
    color: 0xd8c39b,
    roughness: 0.82,
    metalness: 0.02,
  });
  const heroLeather = new THREE.MeshStandardMaterial({
    color: 0x5c3720,
    roughness: 0.45,
    metalness: 0.12,
  });
  const heroHat = new THREE.MeshStandardMaterial({
    color: 0x6f4828,
    roughness: 0.75,
    metalness: 0.05,
  });
  const heroScarf = new THREE.MeshStandardMaterial({
    color: 0xc93b2b,
    roughness: 0.8,
    metalness: 0.02,
  });
  const heroBoots = new THREE.MeshStandardMaterial({
    color: 0x3a2416,
    roughness: 0.4,
    metalness: 0.15,
  });

  // Giant Guardian Monster materials
  const monsterStone = new THREE.MeshStandardMaterial({
    map: textures.cavernRock,
    color: 0x454a42,
    roughness: 0.88,
    metalness: 0.08,
  });
  const monsterMoss = new THREE.MeshStandardMaterial({
    color: 0x3b6931,
    roughness: 0.92,
    metalness: 0.0,
  });
  const monsterEye = new THREE.MeshStandardMaterial({
    color: 0xff4c1a,
    emissive: 0xff3b00,
    emissiveIntensity: 2.2,
    roughness: 0.2,
    metalness: 0.1,
  });
  const monsterHorn = new THREE.MeshStandardMaterial({
    color: 0xd9ceb8,
    roughness: 0.42,
    metalness: 0.1,
  });

  // Power-ups
  const powerMagnet = new THREE.MeshStandardMaterial({
    color: 0xff3344,
    emissive: 0xaa1122,
    emissiveIntensity: 0.9,
    roughness: 0.22,
    metalness: 0.82,
  });
  const powerShield = new THREE.MeshStandardMaterial({
    color: 0x22e6c3,
    emissive: 0x0aa890,
    emissiveIntensity: 0.95,
    roughness: 0.16,
    metalness: 0.75,
  });
  const powerBoost = new THREE.MeshStandardMaterial({
    color: 0xffd02a,
    emissive: 0xff8800,
    emissiveIntensity: 1.1,
    roughness: 0.18,
    metalness: 0.9,
  });
  const shieldDome = new THREE.MeshStandardMaterial({
    color: 0x38f7dc,
    emissive: 0x10b89e,
    emissiveIntensity: 0.65,
    transparent: true,
    opacity: 0.28,
    roughness: 0.12,
    metalness: 0.2,
    depthWrite: false,
  });

  const contactShadow = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });

  const all = [
    templeFloor,
    templeStone,
    mossStone,
    woodPlank,
    rope,
    riverWater,
    waterfall,
    jungleGround,
    cavernRock,
    trunk,
    foliageDark,
    foliageBright,
    crystalCyan,
    goldCoin,
    goldTrim,
    fireCore,
    fireGlow,
    heroSkin,
    heroTunic,
    heroLeather,
    heroHat,
    heroScarf,
    heroBoots,
    monsterStone,
    monsterMoss,
    monsterEye,
    monsterHorn,
    powerMagnet,
    powerShield,
    powerBoost,
    shieldDome,
    contactShadow,
  ];

  return {
    templeFloor,
    templeStone,
    mossStone,
    woodPlank,
    rope,
    riverWater,
    waterfall,
    jungleGround,
    cavernRock,
    trunk,
    foliageDark,
    foliageBright,
    crystalCyan,
    goldCoin,
    goldTrim,
    fireCore,
    fireGlow,
    heroSkin,
    heroTunic,
    heroLeather,
    heroHat,
    heroScarf,
    heroBoots,
    monsterStone,
    monsterMoss,
    monsterEye,
    monsterHorn,
    powerMagnet,
    powerShield,
    powerBoost,
    shieldDome,
    contactShadow,
    dispose: () => {
      for (const mat of all) {
        mat.dispose();
      }
    },
  };
}
