import * as THREE from 'three';
import { GameMaterials } from './materials';

export interface ExplorerRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  pelvis: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  scarfTail: THREE.Mesh;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  shieldDome: THREE.Mesh;
  boostAura: THREE.Mesh;
  contactShadow: THREE.Mesh;
}

export interface MonsterRig {
  root: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  contactShadow: THREE.Mesh;
}

export function createExplorerRig(mats: GameMaterials): ExplorerRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Contact shadow grounded at y = 0.02
  const contactShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), mats.contactShadow);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.025;
  root.add(contactShadow);

  // Pelvis pivot
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.92, 0);
  bodyGroup.add(pelvis);

  const hipMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.26), mats.heroLeather);
  hipMesh.castShadow = true;
  pelvis.add(hipMesh);

  // Torso
  const torso = new THREE.Group();
  torso.position.set(0, 0.1, 0);
  pelvis.add(torso);

  const chestMesh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.58, 0.28), mats.heroTunic);
  chestMesh.position.y = 0.29;
  chestMesh.castShadow = true;
  torso.add(chestMesh);

  // Leather belt & brass buckle
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.1, 0.3), mats.heroLeather);
  belt.position.y = 0.04;
  torso.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.04), mats.goldTrim);
  buckle.position.set(0, 0.04, -0.155);
  torso.add(buckle);

  // Cross-body leather strap
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62, 0.31), mats.heroLeather);
  strap.position.set(0, 0.3, 0);
  strap.rotation.z = 0.55;
  torso.add(strap);

  // Explorer backpack + bedroll (prominent silhouette facing camera from behind)
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.22), mats.heroLeather);
  pack.position.set(0, 0.32, 0.22);
  pack.castShadow = true;
  torso.add(pack);

  const packFlap = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.12, 0.24), mats.heroHat);
  packFlap.position.set(0, 0.5, 0.22);
  torso.add(packFlap);

  const bedroll = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.44, 10), mats.heroTunic);
  bedroll.rotation.z = Math.PI / 2;
  bedroll.position.set(0, 0.58, 0.21);
  torso.add(bedroll);

  // Red adventurer scarf
  const scarfCollar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.055, 8, 16), mats.heroScarf);
  scarfCollar.rotation.x = Math.PI / 2;
  scarfCollar.position.set(0, 0.59, 0);
  torso.add(scarfCollar);

  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.55), mats.heroScarf);
  scarfTail.position.set(0.08, 0.56, 0.34);
  scarfTail.castShadow = true;
  torso.add(scarfTail);

  // Head + Explorer Hat + Brass Goggles
  const head = new THREE.Group();
  head.position.set(0, 0.66, 0);
  torso.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), mats.heroSkin);
  skull.position.y = 0.14;
  skull.castShadow = true;
  head.add(skull);

  // Explorer Fedora Hat
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.39, 0.045, 18), mats.heroHat);
  hatBrim.position.y = 0.28;
  hatBrim.castShadow = true;
  head.add(hatBrim);

  const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, 0.2, 14), mats.heroHat);
  hatCrown.position.y = 0.39;
  hatCrown.castShadow = true;
  head.add(hatCrown);

  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.225, 0.05, 14), mats.heroLeather);
  hatBand.position.y = 0.32;
  head.add(hatBand);

  // Goggles resting on hat front
  const goggleLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 10), mats.goldTrim);
  goggleLeft.rotation.x = Math.PI / 2;
  goggleLeft.position.set(-0.075, 0.31, -0.2);
  head.add(goggleLeft);

  const goggleRight = goggleLeft.clone();
  goggleRight.position.x = 0.075;
  head.add(goggleRight);

  // Arms
  const makeArm = (side: number) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.33, 0.52, 0);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.34, 8), mats.heroTunic);
    upper.position.y = -0.15;
    upper.castShadow = true;
    arm.add(upper);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.3, 8), mats.heroSkin);
    forearm.position.y = -0.42;
    forearm.castShadow = true;
    arm.add(forearm);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.09, 8), mats.heroLeather);
    cuff.position.y = -0.34;
    arm.add(cuff);

    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), mats.heroSkin);
    fist.position.y = -0.57;
    arm.add(fist);
    return arm;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  torso.add(leftArm, rightArm);

  // Legs
  const makeLeg = (side: number) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.14, -0.05, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.088, 0.42, 8), mats.heroLeather);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    leg.add(thigh);

    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.36, 8), mats.heroBoots);
    calf.position.y = -0.56;
    calf.castShadow = true;
    leg.add(calf);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.28), mats.heroBoots);
    boot.position.set(0, -0.78, -0.04);
    boot.castShadow = true;
    leg.add(boot);

    return leg;
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  pelvis.add(leftLeg, rightLeg);

  // Shield Dome (visible when shield power-up is active)
  const shieldDome = new THREE.Mesh(new THREE.SphereGeometry(1.15, 20, 16), mats.shieldDome);
  shieldDome.position.y = 0.95;
  shieldDome.visible = false;
  bodyGroup.add(shieldDome);

  // Speed Boost Aura ring
  const boostAura = new THREE.Mesh(
    new THREE.TorusGeometry(0.85, 0.06, 8, 24),
    mats.powerBoost,
  );
  boostAura.rotation.x = Math.PI / 2;
  boostAura.position.y = 0.85;
  boostAura.visible = false;
  bodyGroup.add(boostAura);

  return {
    root,
    bodyGroup,
    pelvis,
    torso,
    head,
    scarfTail,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    shieldDome,
    boostAura,
    contactShadow,
  };
}

export interface ExplorerAnimState {
  phase: 'menu' | 'running' | 'jumping' | 'sliding' | 'crashed';
  time: number;
  speed: number;
  vy: number;
  laneTilt: number; // -1..1 when switching lanes
  landSquash: number; // 0..1
  hasShield: boolean;
  hasBoost: boolean;
}

export function animateExplorer(rig: ExplorerRig, dt: number, state: ExplorerAnimState) {
  const { bodyGroup, pelvis, torso, head, scarfTail, leftArm, rightArm, leftLeg, rightLeg } = rig;

  rig.shieldDome.visible = state.hasShield;
  if (state.hasShield) {
    rig.shieldDome.rotation.y += dt * 1.8;
    const pulse = 1 + Math.sin(state.time * 6) * 0.04;
    rig.shieldDome.scale.setScalar(pulse);
  }

  rig.boostAura.visible = state.hasBoost;
  if (state.hasBoost) {
    rig.boostAura.rotation.z += dt * 5;
    rig.boostAura.position.y = 0.8 + Math.sin(state.time * 12) * 0.12;
  }

  // Contact shadow shrinks as player jumps higher
  const heightFactor = THREE.MathUtils.clamp(1 - rig.bodyGroup.position.y * 0.22, 0.35, 1);
  rig.contactShadow.scale.setScalar(heightFactor);
  rig.contactShadow.visible = rig.bodyGroup.position.y >= -0.4;

  // Squash & stretch on landing
  const squashY = 1 - state.landSquash * 0.22;
  const squashXZ = 1 + state.landSquash * 0.14;
  bodyGroup.scale.set(squashXZ, squashY, squashXZ);

  // Scarf flutter
  scarfTail.rotation.x = 0.25 + Math.sin(state.time * 16) * 0.16;
  scarfTail.rotation.y = Math.cos(state.time * 12) * 0.15 - state.laneTilt * 0.35;

  if (state.phase === 'menu') {
    pelvis.position.y = 0.92 + Math.sin(state.time * 2.2) * 0.02;
    pelvis.rotation.set(0, 0, 0);
    torso.rotation.set(0.05, Math.sin(state.time * 0.9) * 0.08, 0);
    head.rotation.set(Math.sin(state.time * 1.3) * 0.05, Math.sin(state.time * 0.8) * 0.22, 0);
    leftArm.rotation.set(0.15, 0, -0.14);
    rightArm.rotation.set(-0.1, 0, 0.14);
    leftLeg.rotation.set(-0.08, 0, 0);
    rightLeg.rotation.set(0.08, 0, 0);
    return;
  }

  if (state.phase === 'crashed') {
    pelvis.position.y = THREE.MathUtils.damp(pelvis.position.y, 0.35, 10, dt);
    pelvis.rotation.x = THREE.MathUtils.damp(pelvis.rotation.x, -1.2, 8, dt);
    torso.rotation.x = THREE.MathUtils.damp(torso.rotation.x, 0.4, 8, dt);
    leftArm.rotation.x = -1.1;
    rightArm.rotation.x = -0.8;
    leftLeg.rotation.x = 0.5;
    rightLeg.rotation.x = -0.4;
    return;
  }

  if (state.phase === 'sliding') {
    pelvis.position.y = THREE.MathUtils.damp(pelvis.position.y, 0.38, 18, dt);
    pelvis.rotation.x = THREE.MathUtils.damp(pelvis.rotation.x, 1.05, 18, dt);
    pelvis.rotation.z = THREE.MathUtils.damp(pelvis.rotation.z, state.laneTilt * 0.25, 14, dt);
    torso.rotation.set(-0.35, 0, 0);
    head.rotation.set(-0.55, 0, 0);
    leftArm.rotation.set(0.9, 0, -0.3);
    rightArm.rotation.set(0.9, 0, 0.3);
    leftLeg.rotation.set(-0.25, 0, 0);
    rightLeg.rotation.set(-0.9, 0, 0);
    return;
  }

  if (state.phase === 'jumping') {
    pelvis.position.y = THREE.MathUtils.damp(pelvis.position.y, 0.96, 12, dt);
    pelvis.rotation.x = THREE.MathUtils.damp(pelvis.rotation.x, -0.12 + state.vy * 0.015, 10, dt);
    pelvis.rotation.z = THREE.MathUtils.damp(pelvis.rotation.z, -state.laneTilt * 0.28, 12, dt);
    torso.rotation.set(0.22, 0, 0);
    head.rotation.set(-0.1, 0, 0);
    leftArm.rotation.set(2.1, 0, -0.35);
    rightArm.rotation.set(1.6, 0, 0.35);
    leftLeg.rotation.set(0.85, 0, 0);
    rightLeg.rotation.set(-0.55, 0, 0);
    return;
  }

  // Running cycle
  const cycleSpeed = 9.5 + state.speed * 0.35;
  const phase = state.time * cycleSpeed;
  const swing = Math.sin(phase);
  const strideBounce = Math.abs(Math.cos(phase)) * 0.09;

  pelvis.position.y = THREE.MathUtils.damp(pelvis.position.y, 0.92 + strideBounce, 20, dt);
  pelvis.rotation.x = THREE.MathUtils.damp(pelvis.rotation.x, 0.16, 14, dt);
  pelvis.rotation.z = THREE.MathUtils.damp(pelvis.rotation.z, -state.laneTilt * 0.34, 14, dt);
  pelvis.rotation.y = THREE.MathUtils.damp(pelvis.rotation.y, -state.laneTilt * 0.22, 14, dt);

  torso.rotation.set(0.18, swing * 0.14, 0);
  head.rotation.set(-0.18, -swing * 0.06, 0);

  leftLeg.rotation.set(swing * 1.05, 0, 0);
  rightLeg.rotation.set(-swing * 1.05, 0, 0);

  leftArm.rotation.set(-swing * 0.95 + 0.25, 0, -0.18);
  rightArm.rotation.set(swing * 0.95 + 0.25, 0, 0.18);
}

export function createMonsterRig(mats: GameMaterials): MonsterRig {
  const root = new THREE.Group();

  const contactShadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), mats.contactShadow);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.03;
  root.add(contactShadow);

  const torso = new THREE.Group();
  torso.position.set(0, 1.55, 0);
  root.add(torso);

  // Hulking stone boulder chest
  const chest = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 1), mats.monsterStone);
  chest.scale.set(1.2, 1.05, 0.95);
  chest.castShadow = true;
  torso.add(chest);

  // Mossy shoulder plates
  const leftShoulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.58, 0), mats.monsterMoss);
  leftShoulder.position.set(-1.12, 0.45, 0);
  leftShoulder.castShadow = true;
  torso.add(leftShoulder);

  const rightShoulder = leftShoulder.clone();
  rightShoulder.position.x = 1.12;
  torso.add(rightShoulder);

  // Glowing ancient core on chest
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), mats.monsterEye);
  core.position.set(0, 0.1, -0.88);
  torso.add(core);

  // Back dorsal spikes
  for (let i = 0; i < 3; i++) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.65, 5), mats.monsterHorn);
    spike.position.set((i - 1) * 0.45, 0.72, 0.65);
    spike.rotation.x = 0.65;
    torso.add(spike);
  }

  // Head
  const head = new THREE.Group();
  head.position.set(0, 1.05, -0.38);
  torso.add(head);

  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.82, 0.9), mats.monsterStone);
  skull.castShadow = true;
  head.add(skull);

  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.28, 0.72), mats.monsterStone);
  jaw.position.set(0, -0.42, -0.08);
  head.add(jaw);

  // Glowing eyes
  const eyeGeo = new THREE.SphereGeometry(0.11, 8, 8);
  const leftEye = new THREE.Mesh(eyeGeo, mats.monsterEye);
  leftEye.position.set(-0.24, 0.08, -0.44);
  head.add(leftEye);

  const rightEye = leftEye.clone();
  rightEye.position.x = 0.24;
  head.add(rightEye);

  // Curved horns
  const hornGeo = new THREE.ConeGeometry(0.14, 0.75, 6);
  const leftHorn = new THREE.Mesh(hornGeo, mats.monsterHorn);
  leftHorn.position.set(-0.48, 0.45, -0.05);
  leftHorn.rotation.set(0.3, 0, 0.55);
  head.add(leftHorn);

  const rightHorn = new THREE.Mesh(hornGeo, mats.monsterHorn);
  rightHorn.position.set(0.48, 0.45, -0.05);
  rightHorn.rotation.set(0.3, 0, -0.55);
  head.add(rightHorn);

  // Giant arms
  const makeArm = (side: number) => {
    const arm = new THREE.Group();
    arm.position.set(side * 1.25, 0.35, -0.1);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.95, 7), mats.monsterStone);
    upper.position.y = -0.45;
    upper.castShadow = true;
    arm.add(upper);

    const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), mats.monsterStone);
    fist.position.set(0, -1.05, -0.1);
    fist.castShadow = true;
    arm.add(fist);
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  torso.add(leftArm, rightArm);

  // Heavy legs
  const makeLeg = (side: number) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.56, -0.82, 0);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.95, 7), mats.monsterStone);
    pillar.position.y = -0.38;
    pillar.castShadow = true;
    leg.add(pillar);
    return leg;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  torso.add(leftLeg, rightLeg);

  return {
    root,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    contactShadow,
  };
}

export function animateMonster(
  rig: MonsterRig,
  time: number,
  speed: number,
  proximity: number,
  isMenu: boolean,
) {
  if (isMenu) {
    rig.torso.position.y = 1.55 + Math.sin(time * 1.8) * 0.06;
    rig.torso.rotation.set(0.18, 0, 0);
    rig.head.rotation.set(Math.sin(time * 1.2) * 0.08, Math.sin(time * 0.7) * 0.18, 0);
    rig.leftArm.rotation.set(0.2 + Math.sin(time * 1.8) * 0.08, 0, -0.2);
    rig.rightArm.rotation.set(0.2 - Math.sin(time * 1.8) * 0.08, 0, 0.2);
    rig.leftLeg.rotation.set(0, 0, 0);
    rig.rightLeg.rotation.set(0, 0, 0);
    return;
  }

  const stride = time * (7.2 + speed * 0.22);
  const swing = Math.sin(stride);

  rig.torso.position.y = 1.55 + Math.abs(Math.cos(stride)) * 0.22;
  rig.torso.rotation.x = 0.26 + proximity * 0.14;
  rig.torso.rotation.z = swing * 0.08;

  rig.head.rotation.x = -0.15 + Math.sin(time * 6) * 0.08;
  rig.head.rotation.y = swing * 0.1;

  rig.leftLeg.rotation.x = swing * 0.85;
  rig.rightLeg.rotation.x = -swing * 0.85;

  const reach = proximity * 0.65;
  rig.leftArm.rotation.set(-swing * 0.9 + reach, 0, -0.25);
  rig.rightArm.rotation.set(swing * 0.9 + reach, 0, 0.25);
}
