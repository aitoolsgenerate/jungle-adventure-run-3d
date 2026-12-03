import * as THREE from 'three';
import { GameMaterials } from './materials';
import { BiomeType, GAME_CONSTANTS, ObstacleKind, PowerUpType } from './types';

export interface ObstacleInstance {
  group: THREE.Group;
  kind: ObstacleKind;
  lane: number; // -1, 0, 1
  localZ: number; // relative to chunk start (0 .. -CHUNK_LENGTH)
  action: 'dodge' | 'jump' | 'slide' | 'gap';
  hitHandled: boolean;
  flames?: THREE.Mesh[];
}

export interface CoinInstance {
  mesh: THREE.Group;
  lane: number;
  baseX: number;
  baseY: number;
  localZ: number;
  collected: boolean;
  magnetized: boolean;
}

export interface PowerUpInstance {
  group: THREE.Group;
  ring: THREE.Mesh;
  type: PowerUpType;
  lane: number;
  localZ: number;
  collected: boolean;
}

export interface WorldChunk {
  group: THREE.Group;
  biome: BiomeType;
  zOffset: number; // chunk front edge in world Z (moves toward +Z)
  obstacles: ObstacleInstance[];
  coins: CoinInstance[];
  powerUps: PowerUpInstance[];
  waterfalls: THREE.Mesh[];
  torches: THREE.Mesh[];
  gapLanes: Set<number>;
  gapLocalZ: number | null;
}

export interface SharedGeometries {
  stoneFloor: THREE.BoxGeometry;
  stoneCurb: THREE.BoxGeometry;
  woodDeck: THREE.BoxGeometry;
  woodRail: THREE.BoxGeometry;
  woodPost: THREE.CylinderGeometry;
  waterPlane: THREE.PlaneGeometry;
  jungleBank: THREE.BoxGeometry;
  palmTrunk: THREE.CylinderGeometry;
  palmFrond: THREE.ConeGeometry;
  fernCone: THREE.ConeGeometry;
  pillarShaft: THREE.CylinderGeometry;
  pillarCap: THREE.BoxGeometry;
  caveRib: THREE.TorusGeometry;
  crystalGeo: THREE.ConeGeometry;
  coinRim: THREE.CylinderGeometry;
  coinCenter: THREE.CylinderGeometry;
  boulderA: THREE.DodecahedronGeometry;
  boulderB: THREE.DodecahedronGeometry;
  logCyl: THREE.CylinderGeometry;
  archPillar: THREE.BoxGeometry;
  archBeam: THREE.BoxGeometry;
  vineCone: THREE.ConeGeometry;
  fireBase: THREE.CylinderGeometry;
  flameCone: THREE.ConeGeometry;
  tallPillar: THREE.BoxGeometry;
  powerRing: THREE.TorusGeometry;
  dispose: () => void;
}

export function createSharedGeometries(): SharedGeometries {
  const L = GAME_CONSTANTS.CHUNK_LENGTH;
  const W = GAME_CONSTANTS.PATH_HALF_WIDTH * 2;

  const geos = {
    stoneFloor: new THREE.BoxGeometry(W, 0.8, L),
    stoneCurb: new THREE.BoxGeometry(0.65, 0.45, L),
    woodDeck: new THREE.BoxGeometry(GAME_CONSTANTS.LANE_WIDTH - 0.08, 0.35, L),
    woodRail: new THREE.BoxGeometry(0.14, 0.14, L),
    woodPost: new THREE.CylinderGeometry(0.12, 0.14, 1.35, 8),
    waterPlane: new THREE.PlaneGeometry(46, L),
    jungleBank: new THREE.BoxGeometry(26, 2.2, L),
    palmTrunk: new THREE.CylinderGeometry(0.2, 0.34, 6.2, 7),
    palmFrond: new THREE.ConeGeometry(1.3, 2.8, 5),
    fernCone: new THREE.ConeGeometry(0.9, 1.5, 6),
    pillarShaft: new THREE.CylinderGeometry(0.42, 0.5, 4.4, 8),
    pillarCap: new THREE.BoxGeometry(1.2, 0.45, 1.2),
    caveRib: new THREE.TorusGeometry(6.2, 0.85, 7, 14, Math.PI),
    crystalGeo: new THREE.ConeGeometry(0.32, 1.6, 5),
    coinRim: new THREE.CylinderGeometry(0.42, 0.42, 0.1, 16),
    coinCenter: new THREE.CylinderGeometry(0.28, 0.28, 0.13, 12),
    boulderA: new THREE.DodecahedronGeometry(0.85, 1),
    boulderB: new THREE.DodecahedronGeometry(0.55, 0),
    logCyl: new THREE.CylinderGeometry(0.46, 0.52, 2.15, 10),
    archPillar: new THREE.BoxGeometry(0.42, 3.1, 0.5),
    archBeam: new THREE.BoxGeometry(2.55, 0.72, 0.65),
    vineCone: new THREE.ConeGeometry(0.18, 0.7, 5),
    fireBase: new THREE.CylinderGeometry(0.48, 0.65, 0.9, 8),
    flameCone: new THREE.ConeGeometry(0.26, 0.85, 6),
    tallPillar: new THREE.BoxGeometry(1.45, 3.4, 1.25),
    powerRing: new THREE.TorusGeometry(0.65, 0.055, 8, 20),
  };

  return {
    ...geos,
    dispose: () => {
      Object.values(geos).forEach((g) => g.dispose());
    },
  };
}

function buildPalmTree(geos: SharedGeometries, mats: GameMaterials, scale = 1): THREE.Group {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(geos.palmTrunk, mats.trunk);
  trunk.position.y = 3.0;
  trunk.rotation.z = (Math.random() - 0.5) * 0.14;
  trunk.castShadow = true;
  tree.add(trunk);

  for (let i = 0; i < 6; i++) {
    const frond = new THREE.Mesh(
      geos.palmFrond,
      i % 2 === 0 ? mats.foliageDark : mats.foliageBright,
    );
    const angle = (i / 6) * Math.PI * 2;
    frond.position.set(Math.cos(angle) * 1.1, 5.7, Math.sin(angle) * 1.1);
    frond.rotation.z = -Math.PI / 2.4;
    frond.rotation.y = -angle;
    tree.add(frond);
  }
  tree.scale.setScalar(scale);
  return tree;
}

function buildCoin(geos: SharedGeometries, mats: GameMaterials): THREE.Group {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(geos.coinRim, mats.goldCoin);
  rim.rotation.x = Math.PI / 2;
  rim.castShadow = true;
  g.add(rim);

  const center = new THREE.Mesh(geos.coinCenter, mats.goldTrim);
  center.rotation.x = Math.PI / 2;
  g.add(center);
  return g;
}

function buildPowerUp(
  type: PowerUpType,
  geos: SharedGeometries,
  mats: GameMaterials,
): { group: THREE.Group; ring: THREE.Mesh } {
  const group = new THREE.Group();
  const mat =
    type === 'magnet'
      ? mats.powerMagnet
      : type === 'shield'
        ? mats.powerShield
        : mats.powerBoost;

  const ring = new THREE.Mesh(geos.powerRing, mat);
  group.add(ring);

  if (type === 'magnet') {
    const uShape = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.11, 8, 14, Math.PI), mat);
    uShape.rotation.z = Math.PI;
    group.add(uShape);
  } else if (type === 'shield') {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), mat);
    gem.scale.set(0.95, 1.25, 0.45);
    group.add(gem);
  } else {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.4, 0), mat);
    star.scale.set(0.75, 1.35, 0.75);
    group.add(star);
  }

  return { group, ring };
}

function buildObstacleMesh(
  kind: ObstacleKind,
  geos: SharedGeometries,
  mats: GameMaterials,
): { group: THREE.Group; action: ObstacleInstance['action']; flames?: THREE.Mesh[] } {
  const group = new THREE.Group();

  if (kind === 'boulder') {
    const main = new THREE.Mesh(geos.boulderA, mats.mossStone);
    main.position.y = 0.72;
    main.rotation.set(0.4, 0.7, 0.2);
    main.castShadow = true;
    main.receiveShadow = true;
    group.add(main);

    const side = new THREE.Mesh(geos.boulderB, mats.templeStone);
    side.position.set(0.52, 0.42, 0.25);
    side.castShadow = true;
    group.add(side);

    const side2 = new THREE.Mesh(geos.boulderB, mats.mossStone);
    side2.position.set(-0.55, 0.35, -0.2);
    group.add(side2);

    return { group, action: 'jump' };
  }

  if (kind === 'log') {
    const log = new THREE.Mesh(geos.logCyl, mats.trunk);
    log.rotation.z = Math.PI / 2;
    log.position.y = 0.5;
    log.castShadow = true;
    log.receiveShadow = true;
    group.add(log);

    const mossCap = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 0.45), mats.foliageBright);
    mossCap.position.set(-0.1, 0.94, 0);
    group.add(mossCap);

    const stub = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.6, 5), mats.trunk);
    stub.position.set(0.65, 0.85, 0.2);
    stub.rotation.z = -0.5;
    group.add(stub);

    return { group, action: 'jump' };
  }

  if (kind === 'arch') {
    // High overhead beam on two side pillars -> SLIDE UNDER!
    const leftP = new THREE.Mesh(geos.archPillar, mats.templeStone);
    leftP.position.set(-1.08, 1.55, 0);
    leftP.castShadow = true;
    group.add(leftP);

    const rightP = leftP.clone();
    rightP.position.x = 1.08;
    group.add(rightP);

    const beam = new THREE.Mesh(geos.archBeam, mats.mossStone);
    beam.position.set(0, 1.92, 0);
    beam.castShadow = true;
    group.add(beam);

    // Warning carved gold trim & hanging vines at bottom of lintel
    const trim = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.12, 0.72), mats.goldTrim);
    trim.position.set(0, 1.58, 0);
    group.add(trim);

    for (let i = -2; i <= 2; i++) {
      const vine = new THREE.Mesh(geos.vineCone, mats.foliageBright);
      vine.position.set(i * 0.4, 1.32, 0);
      vine.rotation.x = Math.PI;
      group.add(vine);
    }

    return { group, action: 'slide' };
  }

  if (kind === 'fire') {
    const base = new THREE.Mesh(geos.fireBase, mats.templeStone);
    base.position.y = 0.45;
    base.castShadow = true;
    group.add(base);

    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.45, 0.28, 8), mats.goldTrim);
    bowl.position.y = 0.92;
    group.add(bowl);

    const flames: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const flame = new THREE.Mesh(
        geos.flameCone,
        i === 1 ? mats.fireGlow : mats.fireCore,
      );
      flame.position.set((i - 1) * 0.22, 1.32 + (i === 1 ? 0.14 : 0), 0);
      group.add(flame);
      flames.push(flame);
    }

    return { group, action: 'dodge', flames };
  }

  // Tall ancient temple obelisk pillar (must switch lanes)
  const col = new THREE.Mesh(geos.tallPillar, mats.templeStone);
  col.position.y = 1.7;
  col.castShadow = true;
  col.receiveShadow = true;
  group.add(col);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.4, 1.5), mats.mossStone);
  cap.position.y = 3.45;
  group.add(cap);

  const runeBand = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.22, 1.32), mats.goldTrim);
  runeBand.position.y = 2.4;
  group.add(runeBand);

  return { group, action: 'dodge' };
}

export function createWorldChunk(
  chunkIndex: number,
  geos: SharedGeometries,
  mats: GameMaterials,
  safeChunk: boolean,
): WorldChunk {
  const L = GAME_CONSTANTS.CHUNK_LENGTH;
  const LW = GAME_CONSTANTS.LANE_WIDTH;

  // Cycle biomes nicely every few chunks
  let biome: BiomeType = 'temple';
  const mod = chunkIndex % 10;
  if (mod >= 4 && mod <= 6) biome = 'bridge';
  else if (mod >= 7 && mod <= 9) biome = 'cave';

  const group = new THREE.Group();
  const obstacles: ObstacleInstance[] = [];
  const coins: CoinInstance[] = [];
  const powerUps: PowerUpInstance[] = [];
  const waterfalls: THREE.Mesh[] = [];
  const torches: THREE.Mesh[] = [];
  const gapLanes = new Set<number>();
  let gapLocalZ: number | null = null;

  // Decide if bridge chunk has a broken bridge gap (only when not safeChunk)
  const hasBridgeGap = biome === 'bridge' && !safeChunk && Math.random() < 0.72;
  if (hasBridgeGap) {
    gapLocalZ = -L * 0.5;
    // Leave at least 1 or 2 lanes intact or full gap jumpable!
    const mode = Math.random();
    if (mode < 0.45) {
      // Single lane missing planks
      gapLanes.add(GAME_CONSTANTS.LANES[Math.floor(Math.random() * 3)]);
    } else if (mode < 0.8) {
      // Two lanes missing planks (1 safe lane or jump)
      const safe = GAME_CONSTANTS.LANES[Math.floor(Math.random() * 3)];
      for (const l of GAME_CONSTANTS.LANES) {
        if (l !== safe) gapLanes.add(l);
      }
    } else {
      // Full across-bridge gap (must jump!)
      gapLanes.add(-1);
      gapLanes.add(0);
      gapLanes.add(1);
    }
  }

  // Build Floor / Bridge Deck
  if (biome === 'bridge') {
    // Sparkling river beneath the bridge
    const river = new THREE.Mesh(geos.waterPlane, mats.riverWater);
    river.rotation.x = -Math.PI / 2;
    river.position.set(0, -3.4, -L / 2);
    river.receiveShadow = true;
    group.add(river);

    // 3 individual wooden lane decks (so gaps can omit middle segment)
    for (const lane of GAME_CONSTANTS.LANES) {
      const lx = lane * LW;
      if (gapLanes.has(lane)) {
        // Two separated deck halves with a 4.4-unit chasm gap in the middle
        const segLen = (L - 4.4) / 2;
        const frontDeck = new THREE.Mesh(
          new THREE.BoxGeometry(LW - 0.1, 0.35, segLen),
          mats.woodPlank,
        );
        frontDeck.position.set(lx, -0.175, -segLen / 2);
        frontDeck.receiveShadow = true;
        group.add(frontDeck);

        const backDeck = new THREE.Mesh(
          new THREE.BoxGeometry(LW - 0.1, 0.35, segLen),
          mats.woodPlank,
        );
        backDeck.position.set(lx, -0.175, -L + segLen / 2);
        backDeck.receiveShadow = true;
        group.add(backDeck);
      } else {
        const deck = new THREE.Mesh(geos.woodDeck, mats.woodPlank);
        deck.position.set(lx, -0.175, -L / 2);
        deck.receiveShadow = true;
        group.add(deck);
      }
    }

    // Bridge side posts & ropes
    for (const side of [-1, 1]) {
      const rx = side * (GAME_CONSTANTS.PATH_HALF_WIDTH - 0.15);
      const topRail = new THREE.Mesh(geos.woodRail, mats.rope);
      topRail.position.set(rx, 0.95, -L / 2);
      group.add(topRail);

      const midRail = new THREE.Mesh(geos.woodRail, mats.rope);
      midRail.position.set(rx, 0.5, -L / 2);
      group.add(midRail);

      for (let z = -2; z > -L; z -= 6) {
        const post = new THREE.Mesh(geos.woodPost, mats.trunk);
        post.position.set(rx, 0.55, z);
        post.castShadow = true;
        group.add(post);
      }

      // Flanking jungle gorge cliffs + cascading waterfalls!
      const cliff = new THREE.Mesh(
        new THREE.BoxGeometry(16, 14, L),
        mats.cavernRock,
      );
      cliff.position.set(side * 16.5, 2.5, -L / 2);
      group.add(cliff);

      const cliffTop = new THREE.Mesh(
        new THREE.BoxGeometry(16.4, 1.6, L),
        mats.jungleGround,
      );
      cliffTop.position.set(side * 16.5, 9.5, -L / 2);
      group.add(cliffTop);

      if (Math.random() < 0.75) {
        const wf = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 12.5), mats.waterfall);
        wf.position.set(side * 8.35, 2.6, -L * 0.5);
        wf.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        group.add(wf);
        waterfalls.push(wf);
      }
    }
  } else {
    // Stone Temple or Cavern Floor
    const floorMat = biome === 'cave' ? mats.cavernRock : mats.templeFloor;
    const floor = new THREE.Mesh(geos.stoneFloor, floorMat);
    floor.position.set(0, -0.4, -L / 2);
    floor.receiveShadow = true;
    group.add(floor);

    // Raised stone curbs
    for (const side of [-1, 1]) {
      const curb = new THREE.Mesh(geos.stoneCurb, mats.mossStone);
      curb.position.set(side * (GAME_CONSTANTS.PATH_HALF_WIDTH + 0.15), 0.22, -L / 2);
      curb.receiveShadow = true;
      curb.castShadow = true;
      group.add(curb);
    }

    if (biome === 'temple') {
      // Natural extended jungle terrain banks beyond curbs
      for (const side of [-1, 1]) {
        const bank = new THREE.Mesh(geos.jungleBank, mats.jungleGround);
        bank.position.set(side * (GAME_CONSTANTS.PATH_HALF_WIDTH + 13.3), -0.9, -L / 2);
        bank.receiveShadow = true;
        group.add(bank);

        // Ancient temple pillars + palm trees + tropical ferns
        for (let z = -4; z > -L; z -= 8) {
          if (Math.random() < 0.55) {
            const pGroup = new THREE.Group();
            const shaft = new THREE.Mesh(geos.pillarShaft, mats.templeStone);
            shaft.position.y = 2.2;
            shaft.castShadow = true;
            pGroup.add(shaft);
            const cap = new THREE.Mesh(geos.pillarCap, mats.mossStone);
            cap.position.y = 4.45;
            pGroup.add(cap);
            pGroup.position.set(side * 4.85, 0, z);
            group.add(pGroup);
          }

          const palm = buildPalmTree(geos, mats, 0.85 + Math.random() * 0.45);
          palm.position.set(side * (6.8 + Math.random() * 4.5), 0.15, z + (Math.random() - 0.5) * 3);
          group.add(palm);

          const fern = new THREE.Mesh(geos.fernCone, mats.foliageBright);
          fern.position.set(side * (5.2 + Math.random() * 2.2), 0.7, z - 2);
          fern.scale.set(1.1, 0.85, 1.1);
          group.add(fern);
        }
      }
    } else {
      // Mysterious Cave Biome: overhead basalt arches, glowing crystals, wall torches
      for (const side of [-1, 1]) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(10, 11, L), mats.cavernRock);
        wall.position.set(side * 9.5, 4.5, -L / 2);
        group.add(wall);
      }

      for (let z = -4; z > -L; z -= 8) {
        const rib = new THREE.Mesh(geos.caveRib, mats.cavernRock);
        rib.position.set(0, 0.3, z);
        group.add(rib);

        // Glowing turquoise crystals & warm wall torches
        for (const side of [-1, 1]) {
          const crystal = new THREE.Mesh(geos.crystalGeo, mats.crystalCyan);
          crystal.position.set(side * 4.25, 1.2 + Math.random() * 1.4, z - 2);
          crystal.rotation.z = side * 0.6;
          crystal.rotation.x = (Math.random() - 0.5) * 0.5;
          group.add(crystal);

          const torchStick = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.08, 0.7, 6),
            mats.trunk,
          );
          torchStick.position.set(side * 4.2, 2.3, z);
          torchStick.rotation.z = side * 0.45;
          group.add(torchStick);

          const torchFlame = new THREE.Mesh(geos.flameCone, mats.fireCore);
          torchFlame.scale.setScalar(0.75);
          torchFlame.position.set(side * 3.98, 2.75, z);
          group.add(torchFlame);
          torches.push(torchFlame);
        }
      }
    }
  }

  // Spawn Obstacles, Coins & Power-Ups if not a safe starting chunk
  if (!safeChunk) {
    const spawnSlots = hasBridgeGap ? [-4.5, -19.5] : [-7, -18];

    for (const slotZ of spawnSlots) {
      if (hasBridgeGap && Math.abs(slotZ - (-L * 0.5)) < 6) continue;

      const roll = Math.random();
      if (roll < 0.85) {
        // Choose 1 or 2 lanes to place obstacles (always leave at least 1 clear or jumpable/slideable!)
        const laneChoices = [...GAME_CONSTANTS.LANES].sort(() => Math.random() - 0.5);
        const numObstacles = Math.random() < 0.38 ? 2 : 1;

        for (let i = 0; i < numObstacles; i++) {
          const lane = laneChoices[i];
          const kinds: ObstacleKind[] =
            biome === 'bridge'
              ? ['log', 'fire', 'boulder']
              : ['boulder', 'log', 'arch', 'fire', 'pillar'];
          const kind = kinds[Math.floor(Math.random() * kinds.length)];
          const built = buildObstacleMesh(kind, geos, mats);
          built.group.position.set(lane * LW, 0, slotZ);
          group.add(built.group);

          obstacles.push({
            group: built.group,
            kind,
            lane,
            localZ: slotZ,
            action: built.action,
            hitHandled: false,
            flames: built.flames,
          });

          // Enticing coins guiding the right move (jump over boulder/log, slide under arch)
          if (built.action === 'jump') {
            for (let k = -1; k <= 1; k++) {
              const coin = buildCoin(geos, mats);
              const cy = k === 0 ? 2.15 : 1.55;
              const cz = slotZ + k * 1.6;
              coin.position.set(lane * LW, cy, cz);
              group.add(coin);
              coins.push({
                mesh: coin,
                lane,
                baseX: lane * LW,
                baseY: cy,
                localZ: cz,
                collected: false,
                magnetized: false,
              });
            }
          } else if (built.action === 'slide') {
            for (let k = -1; k <= 1; k++) {
              const coin = buildCoin(geos, mats);
              const cz = slotZ + k * 1.5;
              coin.position.set(lane * LW, 0.55, cz);
              group.add(coin);
              coins.push({
                mesh: coin,
                lane,
                baseX: lane * LW,
                baseY: 0.55,
                localZ: cz,
                collected: false,
                magnetized: false,
              });
            }
          }
        }

        // Coin line along a free lane
        const freeLane = laneChoices[laneChoices.length - 1];
        if (Math.random() < 0.72) {
          for (let c = 0; c < 4; c++) {
            const cz = slotZ + 2.4 - c * 1.6;
            const coin = buildCoin(geos, mats);
            coin.position.set(freeLane * LW, 0.95, cz);
            group.add(coin);
            coins.push({
              mesh: coin,
              lane: freeLane,
              baseX: freeLane * LW,
              baseY: 0.95,
              localZ: cz,
              collected: false,
              magnetized: false,
            });
          }
        }
      }
    }

    // Coins jumping over bridge gap
    if (hasBridgeGap && gapLocalZ !== null) {
      const gapLane = Array.from(gapLanes)[0] ?? 0;
      for (let k = -1; k <= 1; k++) {
        const coin = buildCoin(geos, mats);
        const cy = k === 0 ? 2.35 : 1.65;
        const cz = gapLocalZ + k * 1.7;
        coin.position.set(gapLane * LW, cy, cz);
        group.add(coin);
        coins.push({
          mesh: coin,
          lane: gapLane,
          baseX: gapLane * LW,
          baseY: cy,
          localZ: cz,
          collected: false,
          magnetized: false,
        });
      }
    }

    // Rare Power-Up spawn (~24% of non-safe chunks)
    if (Math.random() < 0.24) {
      const types: PowerUpType[] = ['magnet', 'shield', 'boost'];
      const pType = types[Math.floor(Math.random() * types.length)];
      const pLane = GAME_CONSTANTS.LANES[Math.floor(Math.random() * 3)];
      const pz = -12.5;
      // Only place if not colliding with a gap or obstacle in same spot
      const conflict =
        (gapLanes.has(pLane) && Math.abs(pz - (gapLocalZ ?? 0)) < 4) ||
        obstacles.some((o) => o.lane === pLane && Math.abs(o.localZ - pz) < 3.2);
      if (!conflict) {
        const builtPU = buildPowerUp(pType, geos, mats);
        builtPU.group.position.set(pLane * LW, 1.25, pz);
        group.add(builtPU.group);
        powerUps.push({
          group: builtPU.group,
          ring: builtPU.ring,
          type: pType,
          lane: pLane,
          localZ: pz,
          collected: false,
        });
      }
    }
  } else {
    // Safe starting chunk: welcome line of coins in center lane
    for (let c = 0; c < 5; c++) {
      const cz = -7 - c * 2.2;
      const coin = buildCoin(geos, mats);
      coin.position.set(0, 0.95, cz);
      group.add(coin);
      coins.push({
        mesh: coin,
        lane: 0,
        baseX: 0,
        baseY: 0.95,
        localZ: cz,
        collected: false,
        magnetized: false,
      });
    }
  }

  return {
    group,
    biome,
    zOffset: 0,
    obstacles,
    coins,
    powerUps,
    waterfalls,
    torches,
    gapLanes,
    gapLocalZ,
  };
}
