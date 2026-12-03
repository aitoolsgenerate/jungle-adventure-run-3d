import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { JungleAudioEngine } from './audio';
import {
  animateExplorer,
  animateMonster,
  createExplorerRig,
  createMonsterRig,
  ExplorerRig,
  MonsterRig,
} from './characters';
import { createGameMaterials, GameMaterials } from './materials';
import { createProceduralTextures, ProceduralTextures } from './textures';
import {
  BiomeType,
  GAME_CONSTANTS,
  GameOverSummary,
  GamePhase,
  GameSettings,
  HudSnapshot,
  PowerUpTimers,
  PowerUpType,
} from './types';
import {
  createSharedGeometries,
  createWorldChunk,
  SharedGeometries,
  WorldChunk,
} from './worldBuilder';

interface ParticleItem {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  active: boolean;
}

export interface EngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onPhaseChange: (phase: GamePhase) => void;
  onGameOver: (summary: GameOverSummary) => void;
}

// Pre-allocated scratch math helpers (zero GC in render loop)
const _vec3 = new THREE.Vector3();
const _targetColor = new THREE.Color();
const _templeFogColor = new THREE.Color(0x284d3b);
const _bridgeFogColor = new THREE.Color(0x325e5c);
const _caveFogColor = new THREE.Color(0x111a1f);

export class JungleRunnerEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private audio: JungleAudioEngine;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private isSoftwareGl = false;

  private textures!: ProceduralTextures;
  private mats!: GameMaterials;
  private geos!: SharedGeometries;
  private envRT: THREE.WebGLRenderTarget | null = null;

  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private rimLight!: THREE.DirectionalLight;
  private fog!: THREE.FogExp2;

  private explorer!: ExplorerRig;
  private monster!: MonsterRig;

  private chunks: WorldChunk[] = [];
  private nextChunkIndex = 0;

  private particles: ParticleItem[] = [];
  private particleGeo!: THREE.SphereGeometry;
  private particleMats: Record<'gold' | 'dust' | 'cyan' | 'fire', THREE.MeshBasicMaterial> = {} as Record<
    'gold' | 'dust' | 'cyan' | 'fire',
    THREE.MeshBasicMaterial
  >;

  // Loop & timing
  private frameId = 0;
  private lastTimestamp = 0;
  private totalTime = 0;
  private hitstopTimer = 0;
  private hudEmitAccum = 0;
  private disposed = false;

  // Game state
  private phase: GamePhase = 'menu';
  private settings: GameSettings;
  private bestScore = 0;

  // Player kinematics
  private targetLane = 0; // -1, 0, 1
  private playerX = 0;
  private playerY = 0;
  private vy = 0;
  private isGrounded = true;
  private isSliding = false;
  private slideTimer = 0;
  private jumpBufferTimer = 0;
  private slideBufferTimer = 0;
  private coyoteTimer = 0;
  private landSquash = 0;
  private invulnTimer = 0;
  private fallOutTimer = 0;
  private fallDeath = false;

  // Run progression
  private speed: number = GAME_CONSTANTS.BASE_SPEED;
  private distance = 0;
  private score = 0;
  private coins = 0;
  private monsterProximity = 0.25; // 0 (far) .. 1 (touching heels)
  private cameraShake = 0;
  private powerUps: PowerUpTimers = { magnet: 0, shield: 0, boost: 0 };

  constructor(
    container: HTMLElement,
    initialSettings: GameSettings,
    initialBestScore: number,
    callbacks: EngineCallbacks,
    audio: JungleAudioEngine,
  ) {
    this.container = container;
    this.settings = { ...initialSettings };
    this.bestScore = initialBestScore;
    this.callbacks = callbacks;
    this.audio = audio;

    this.initScene();
    this.resetWorld(true);
    this.bindEvents();
    this.startLoop();
  }

  private detectSoftwareGl(): boolean {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  }

  private initScene() {
    this.isSoftwareGl = this.detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.applyQualitySettings();

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height);
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = _templeFogColor.clone();
    this.fog = new THREE.FogExp2(_templeFogColor.getHex(), 0.0115);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(62, width / height, 0.2, 220);
    this.camera.position.set(0, 4.4, 7.6);

    // Mandatory studio environment map via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    pmremGenerator.dispose();

    // Warm/cool 3-point tropical lighting rig
    this.hemiLight = new THREE.HemisphereLight(0xa7e3c6, 0x2d2417, 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffe4b0, 1.9);
    this.sunLight.position.set(14, 24, 12);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 75;
    this.sunLight.shadow.camera.left = -16;
    this.sunLight.shadow.camera.right = 16;
    this.sunLight.shadow.camera.top = 18;
    this.sunLight.shadow.camera.bottom = -28;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.rimLight = new THREE.DirectionalLight(0x5ec9b8, 0.65);
    this.rimLight.position.set(-10, 8, -16);
    this.scene.add(this.rimLight);

    // Assets
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);
    this.mats = createGameMaterials(this.textures);
    this.geos = createSharedGeometries();

    // Hero & Monster
    this.explorer = createExplorerRig(this.mats);
    this.scene.add(this.explorer.root);

    this.monster = createMonsterRig(this.mats);
    this.scene.add(this.monster.root);

    // Pooled 3D particle system
    this.particleGeo = new THREE.SphereGeometry(0.11, 6, 6);
    this.particleMats = {
      gold: new THREE.MeshBasicMaterial({ color: 0xffe055 }),
      dust: new THREE.MeshBasicMaterial({ color: 0xc2b28a }),
      cyan: new THREE.MeshBasicMaterial({ color: 0x3ef7dc }),
      fire: new THREE.MeshBasicMaterial({ color: 0xff6e24 }),
    };

    for (let i = 0; i < 48; i++) {
      const mesh = new THREE.Mesh(this.particleGeo, this.particleMats.gold);
      mesh.visible = false;
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 0.5,
        active: false,
      });
    }

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  private applyQualitySettings() {
    if (!this.renderer) return;
    if (this.isSoftwareGl) {
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = false;
    } else {
      const cap = this.settings.quality === 'high' ? 2 : 1.25;
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, cap));
      this.renderer.shadowMap.enabled = this.settings.quality === 'high';
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
  }

  public updateSettings(next: GameSettings, bestScore?: number) {
    this.settings = { ...next };
    if (typeof bestScore === 'number') {
      this.bestScore = bestScore;
    }
    this.applyQualitySettings();
    this.audio.applySettings(this.settings);
  }

  private clearChunks() {
    for (const chunk of this.chunks) {
      this.scene.remove(chunk.group);
    }
    this.chunks = [];
  }

  private resetWorld(isMenu: boolean) {
    this.clearChunks();
    this.nextChunkIndex = 0;

    // Reset player kinematics
    this.targetLane = 0;
    this.playerX = 0;
    this.playerY = 0;
    this.vy = 0;
    this.isGrounded = true;
    this.isSliding = false;
    this.slideTimer = 0;
    this.jumpBufferTimer = 0;
    this.slideBufferTimer = 0;
    this.coyoteTimer = 0;
    this.landSquash = 0;
    this.invulnTimer = 0;
    this.fallOutTimer = 0;
    this.fallDeath = false;

    this.speed = GAME_CONSTANTS.BASE_SPEED;
    this.distance = 0;
    this.score = 0;
    this.coins = 0;
    this.monsterProximity = isMenu ? 0.5 : 0.38;
    this.cameraShake = 0;
    this.hitstopTimer = 0;
    this.powerUps = { magnet: 0, shield: 0, boost: 0 };

    // Spawn 1 trailing chunk behind player + VISIBLE_CHUNKS_AHEAD ahead
    const L = GAME_CONSTANTS.CHUNK_LENGTH;
    for (let i = -1; i < GAME_CONSTANTS.VISIBLE_CHUNKS_AHEAD; i++) {
      const safe = i <= 1;
      const chunk = createWorldChunk(this.nextChunkIndex++, this.geos, this.mats, safe);
      chunk.zOffset = -i * L;
      chunk.group.position.z = chunk.zOffset;
      this.scene.add(chunk.group);
      this.chunks.push(chunk);
    }

    this.explorer.root.position.set(0, 0, 0);
    this.explorer.bodyGroup.position.set(0, 0, 0);
    this.explorer.bodyGroup.rotation.set(0, 0, 0);

    this.monster.root.position.set(0, 0, isMenu ? 4.8 : 6.2);
    this.emitHud();
  }

  public startRun() {
    this.audio.unlock();
    this.audio.startMusic();
    this.resetWorld(false);
    this.phase = 'playing';
    this.callbacks.onPhaseChange('playing');
    this.audio.playMonsterRoar();
    this.cameraShake = 0.25;
  }

  public pauseRun() {
    if (this.phase !== 'playing') return;
    this.phase = 'paused';
    this.callbacks.onPhaseChange('paused');
  }

  public resumeRun() {
    if (this.phase !== 'paused') return;
    this.audio.unlock();
    this.phase = 'playing';
    this.callbacks.onPhaseChange('playing');
  }

  public returnToMenu() {
    this.audio.stopMusic();
    this.resetWorld(true);
    this.phase = 'menu';
    this.callbacks.onPhaseChange('menu');
  }

  // Input Actions
  public moveLeft() {
    if (this.phase !== 'playing' || this.fallDeath) return;
    if (this.targetLane > -1) {
      this.targetLane--;
      this.audio.playLaneSwitch();
    }
  }

  public moveRight() {
    if (this.phase !== 'playing' || this.fallDeath) return;
    if (this.targetLane < 1) {
      this.targetLane++;
      this.audio.playLaneSwitch();
    }
  }

  public jump() {
    if (this.phase !== 'playing' || this.fallDeath) return;
    this.jumpBufferTimer = 0.15;
  }

  public slide() {
    if (this.phase !== 'playing' || this.fallDeath) return;
    if (!this.isGrounded) {
      // Fast-fall slam into slide!
      this.vy = Math.min(this.vy, -19);
      this.slideBufferTimer = 0.28;
    } else {
      this.slideBufferTimer = 0.15;
    }
  }

  private triggerParticles(
    x: number,
    y: number,
    z: number,
    type: 'gold' | 'dust' | 'cyan' | 'fire',
    count: number,
    speedScale = 1,
  ) {
    let spawned = 0;
    for (let i = 0; i < this.particles.length && spawned < count; i++) {
      const p = this.particles[i];
      if (p.active) continue;
      p.active = true;
      p.life = 0;
      p.maxLife = 0.32 + Math.random() * 0.28;
      p.mesh.material = this.particleMats[type];
      p.mesh.position.set(x, y, z);
      p.mesh.scale.setScalar(1);
      p.mesh.visible = true;
      p.vel.set(
        (Math.random() - 0.5) * 4.5 * speedScale,
        (1.6 + Math.random() * 3.8) * speedScale,
        (Math.random() - 0.5) * 4.5 * speedScale,
      );
      spawned++;
    }
  }

  private updateParticles(dt: number) {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      p.vel.y -= 11 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      const t = 1 - p.life / p.maxLife;
      p.mesh.scale.setScalar(t);
    }
  }

  private emitHud() {
    const activeChunk = this.chunks.find(
      (c) => c.zOffset >= 0 && c.zOffset - GAME_CONSTANTS.CHUNK_LENGTH < 0,
    );
    this.callbacks.onHudUpdate({
      score: Math.floor(this.score),
      distance: Math.floor(this.distance),
      coins: this.coins,
      speedMultiplier: Number((this.speed / GAME_CONSTANTS.BASE_SPEED).toFixed(1)),
      monsterProximity: this.monsterProximity,
      powerUps: { ...this.powerUps },
      biome: activeChunk?.biome ?? 'temple',
    });
  }

  private triggerGameOver(reason: GameOverSummary['reason']) {
    if (this.phase === 'gameover') return;
    this.phase = 'gameover';
    this.audio.playCollision();
    this.audio.playMonsterRoar();
    this.cameraShake = 0.65;

    const finalScore = Math.floor(this.score);
    const isNewBest = finalScore > this.bestScore;
    if (isNewBest) this.bestScore = finalScore;

    this.emitHud();
    this.callbacks.onPhaseChange('gameover');
    this.callbacks.onGameOver({
      score: finalScore,
      distance: Math.floor(this.distance),
      coins: this.coins,
      bestScore: this.bestScore,
      isNewBest,
      reason,
    });
  }

  private updateSimulation(dt: number) {
    this.totalTime += dt;

    if (this.phase === 'menu') {
      // Atmospheric live world orbit around explorer & looming monster
      animateExplorer(this.explorer, dt, {
        phase: 'menu',
        time: this.totalTime,
        speed: 0,
        vy: 0,
        laneTilt: 0,
        landSquash: 0,
        hasShield: false,
        hasBoost: false,
      });
      animateMonster(this.monster, this.totalTime, 0, 0.3, true);

      const angle = Math.sin(this.totalTime * 0.32) * 0.55;
      this.camera.position.set(Math.sin(angle) * 5.2, 3.2, Math.cos(angle) * 6.5);
      _vec3.set(0, 1.4, 0.8);
      this.camera.lookAt(_vec3);
      return;
    }

    if (this.phase === 'paused') {
      return;
    }

    if (this.phase === 'gameover') {
      animateExplorer(this.explorer, dt, {
        phase: 'crashed',
        time: this.totalTime,
        speed: 0,
        vy: 0,
        laneTilt: 0,
        landSquash: 0,
        hasShield: false,
        hasBoost: false,
      });
      animateMonster(this.monster, this.totalTime, 0, 1, true);
      if (this.fallDeath) {
        this.explorer.bodyGroup.position.y = Math.max(-5.5, this.explorer.bodyGroup.position.y - 11 * dt);
      }
      this.monster.root.position.z = THREE.MathUtils.damp(this.monster.root.position.z, 2.3, 4, dt);
      this.cameraShake = THREE.MathUtils.damp(this.cameraShake, 0, 6, dt);
      const sx = (Math.random() - 0.5) * this.cameraShake;
      const sy = (Math.random() - 0.5) * this.cameraShake;
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.playerX * 0.5, 4, dt) + sx;
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, 4.6, 4, dt) + sy;
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, 8.8, 4, dt);
      _vec3.set(this.playerX, 1.2, 0);
      this.camera.lookAt(_vec3);
      this.updateParticles(dt);
      return;
    }

    // Active Playing Loop
    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.updateParticles(dt);
      return;
    }

    // Speed ramp & Power-up timers
    this.speed = Math.min(
      GAME_CONSTANTS.MAX_SPEED,
      this.speed + GAME_CONSTANTS.SPEED_RAMP_PER_SEC * dt,
    );
    if (this.powerUps.magnet > 0) this.powerUps.magnet = Math.max(0, this.powerUps.magnet - dt);
    if (this.powerUps.shield > 0) this.powerUps.shield = Math.max(0, this.powerUps.shield - dt);
    if (this.powerUps.boost > 0) this.powerUps.boost = Math.max(0, this.powerUps.boost - dt);
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);

    const hasBoost = this.powerUps.boost > 0;
    const hasShield = this.powerUps.shield > 0;
    const hasMagnet = this.powerUps.magnet > 0;

    const effectiveSpeed = this.speed + (hasBoost ? GAME_CONSTANTS.BOOST_SPEED_BONUS : 0);

    // Distance & score accumulation
    this.distance += effectiveSpeed * dt;
    this.score += effectiveSpeed * dt * (hasBoost ? 2.5 : 1.2);

    // Monster gradually drops back as you run cleanly, unless boosted (drops faster)
    const targetProx = hasBoost ? 0.08 : 0.22;
    this.monsterProximity = THREE.MathUtils.damp(
      this.monsterProximity,
      targetProx,
      hasBoost ? 1.8 : 0.22,
      dt,
    );

    // Input buffering timers
    if (this.jumpBufferTimer > 0) this.jumpBufferTimer -= dt;
    if (this.slideBufferTimer > 0) this.slideBufferTimer -= dt;
    if (this.coyoteTimer > 0) this.coyoteTimer -= dt;
    if (this.landSquash > 0) this.landSquash = THREE.MathUtils.damp(this.landSquash, 0, 14, dt);

    // Execute buffered jump
    if (this.jumpBufferTimer > 0 && (this.isGrounded || this.coyoteTimer > 0)) {
      this.vy = GAME_CONSTANTS.JUMP_VELOCITY;
      this.isGrounded = false;
      this.isSliding = false;
      this.slideTimer = 0;
      this.jumpBufferTimer = 0;
      this.coyoteTimer = 0;
      this.audio.playJump();
      this.triggerParticles(this.playerX, 0.15, 0, 'dust', 6, 0.7);
    }

    // Execute buffered slide
    if (this.slideBufferTimer > 0 && this.isGrounded) {
      this.isSliding = true;
      this.slideTimer = GAME_CONSTANTS.SLIDE_DURATION;
      this.slideBufferTimer = 0;
      this.audio.playSlide();
      this.triggerParticles(this.playerX, 0.12, 0.2, 'dust', 7, 0.8);
    }

    if (this.isSliding) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) {
        this.isSliding = false;
      } else if (Math.random() < 0.35) {
        this.triggerParticles(this.playerX, 0.1, 0.35, 'dust', 1, 0.45);
      }
    }

    // Vertical physics (Jump / Gravity / Chasm Fall)
    if (this.fallDeath) {
      this.fallOutTimer += dt;
      this.vy -= GAME_CONSTANTS.GRAVITY * dt;
      this.playerY += this.vy * dt;
      if (this.fallOutTimer > 0.28) {
        this.triggerGameOver('chasm');
        return;
      }
    } else if (!this.isGrounded) {
      this.vy -= GAME_CONSTANTS.GRAVITY * dt;
      this.playerY += this.vy * dt;
      if (this.playerY <= 0) {
        this.playerY = 0;
        this.vy = 0;
        this.isGrounded = true;
        this.landSquash = 1.0;
        this.triggerParticles(this.playerX, 0.12, 0, 'dust', 5, 0.65);
      }
    }

    // Smooth Lane Switching
    const desiredX = this.targetLane * GAME_CONSTANTS.LANE_WIDTH;
    const prevX = this.playerX;
    this.playerX = THREE.MathUtils.damp(this.playerX, desiredX, 16, dt);
    const laneTilt = THREE.MathUtils.clamp((desiredX - prevX) * 0.55, -1, 1);

    this.explorer.root.position.set(this.playerX, 0, 0);
    this.explorer.bodyGroup.position.y = this.playerY;

    // Boost trail particles
    if (hasBoost && Math.random() < 0.5) {
      this.triggerParticles(this.playerX, this.playerY + 0.6, 0.4, 'gold', 1, 0.6);
    }

    // Scroll world chunks & recycle
    const L = GAME_CONSTANTS.CHUNK_LENGTH;
    let currentBiome: BiomeType = 'temple';

    for (let i = 0; i < this.chunks.length; i++) {
      const chunk = this.chunks[i];
      chunk.zOffset += effectiveSpeed * dt;
      chunk.group.position.z = chunk.zOffset;

      if (chunk.zOffset >= 0 && chunk.zOffset - L < 0) {
        currentBiome = chunk.biome;
      }

      // Animate waterfalls & torches & flames
      if (chunk.waterfalls.length > 0) {
        this.textures.riverWater.offset.y -= dt * 0.85;
      }
      for (const flame of chunk.torches) {
        flame.scale.y = 0.7 + Math.sin(this.totalTime * 18 + flame.position.z) * 0.25;
      }

      // Update coins (spin + magnet pull + pickup)
      for (let c = 0; c < chunk.coins.length; c++) {
        const coin = chunk.coins[c];
        if (coin.collected) continue;
        coin.mesh.rotation.y += dt * 3.8;

        const worldZ = chunk.zOffset + coin.localZ;
        const dx = this.playerX - coin.mesh.position.x;
        const dy = this.playerY + 0.9 - coin.mesh.position.y;
        const dz = -worldZ;
        const distSq = dx * dx + dy * dy + dz * dz;

        if (hasMagnet && distSq < 110) {
          coin.magnetized = true;
        }

        if (coin.magnetized) {
          coin.mesh.position.x = THREE.MathUtils.damp(coin.mesh.position.x, this.playerX, 14, dt);
          coin.mesh.position.y = THREE.MathUtils.damp(coin.mesh.position.y, this.playerY + 0.9, 14, dt);
          coin.localZ = THREE.MathUtils.damp(coin.localZ, -chunk.zOffset, 14, dt);
          coin.mesh.position.z = coin.localZ;
        }

        // Check pickup
        const curWorldZ = chunk.zOffset + coin.localZ;
        const pdx = this.playerX - coin.mesh.position.x;
        const pdy = this.playerY + 0.95 - coin.mesh.position.y;
        if (Math.abs(curWorldZ) < 1.1 && pdx * pdx + pdy * pdy < 1.45) {
          coin.collected = true;
          coin.mesh.visible = false;
          this.coins += 1;
          this.score += hasBoost ? 50 : 25;
          this.audio.playCoin();
          this.triggerParticles(this.playerX, coin.mesh.position.y, 0, 'gold', 6, 0.75);
          this.emitHud();
        }
      }

      // Update power-ups
      for (let p = 0; p < chunk.powerUps.length; p++) {
        const pu = chunk.powerUps[p];
        if (pu.collected) continue;
        pu.ring.rotation.y += dt * 3.2;
        pu.ring.rotation.x += dt * 1.4;
        pu.group.position.y = 1.25 + Math.sin(this.totalTime * 4 + p) * 0.16;

        const worldZ = chunk.zOffset + pu.localZ;
        if (
          Math.abs(worldZ) < 1.15 &&
          Math.abs(this.playerX - pu.lane * GAME_CONSTANTS.LANE_WIDTH) < 1.15 &&
          Math.abs(this.playerY + 0.9 - pu.group.position.y) < 1.5
        ) {
          pu.collected = true;
          pu.group.visible = false;
          this.activatePowerUp(pu.type);
        }
      }

      // Check Bridge Gap Chasm
      if (!this.fallDeath && chunk.gapLocalZ !== null && !hasBoost) {
        const gapWorldZ = chunk.zOffset + chunk.gapLocalZ;
        if (Math.abs(gapWorldZ) < 1.65) {
          const currentLane = Math.round(this.playerX / GAME_CONSTANTS.LANE_WIDTH);
          if (chunk.gapLanes.has(currentLane) && this.playerY <= 0.14 && this.coyoteTimer <= 0) {
            if (hasShield) {
              // Shield saves you with a mystical air-boost hop!
              this.powerUps.shield = 0;
              this.vy = GAME_CONSTANTS.JUMP_VELOCITY * 0.92;
              this.isGrounded = false;
              this.invulnTimer = 1.0;
              this.audio.playShieldBreak();
              this.triggerParticles(this.playerX, 0.5, 0, 'cyan', 14, 1.1);
            } else {
              this.fallDeath = true;
              this.isGrounded = false;
              this.vy = -4.5;
              this.audio.playSlide();
            }
          }
        }
      }

      // Check Obstacle Collisions
      for (let o = 0; o < chunk.obstacles.length; o++) {
        const obs = chunk.obstacles[o];
        if (obs.flames) {
          for (let f = 0; f < obs.flames.length; f++) {
            obs.flames[f].scale.y = 0.85 + Math.sin(this.totalTime * 22 + f * 2) * 0.28;
          }
        }
        if (obs.hitHandled || this.fallDeath) continue;

        const obsWorldZ = chunk.zOffset + obs.localZ;
        if (Math.abs(obsWorldZ) < 0.72) {
          const obsX = obs.lane * GAME_CONSTANTS.LANE_WIDTH;
          if (Math.abs(this.playerX - obsX) < 0.86) {
            let cleared = false;
            if (obs.action === 'jump') {
              cleared = this.playerY >= 0.85;
            } else if (obs.action === 'slide') {
              cleared = this.isSliding || this.playerY >= 2.2;
            } else if (obs.kind === 'fire') {
              cleared = this.playerY >= 1.35;
            }

            if (!cleared) {
              obs.hitHandled = true;
              this.handleObstacleImpact(obs.action, obsX);
              if (this.phase !== 'playing') return;
            }
          }
        }
      }
    }

    // Recycle chunks that passed behind camera
    while (this.chunks.length > 0 && this.chunks[0].zOffset > L * 1.4) {
      const old = this.chunks.shift()!;
      this.scene.remove(old.group);

      const tail = this.chunks[this.chunks.length - 1];
      const next = createWorldChunk(this.nextChunkIndex++, this.geos, this.mats, false);
      next.zOffset = tail.zOffset - L;
      next.group.position.z = next.zOffset;
      this.scene.add(next.group);
      this.chunks.push(next);
    }

    // Smoothly transition atmosphere fog & lighting by biome
    if (currentBiome === 'cave') {
      _targetColor.copy(_caveFogColor);
      this.fog.density = THREE.MathUtils.damp(this.fog.density, 0.0155, 2.5, dt);
      this.sunLight.intensity = THREE.MathUtils.damp(this.sunLight.intensity, 0.9, 2.5, dt);
    } else if (currentBiome === 'bridge') {
      _targetColor.copy(_bridgeFogColor);
      this.fog.density = THREE.MathUtils.damp(this.fog.density, 0.0105, 2.5, dt);
      this.sunLight.intensity = THREE.MathUtils.damp(this.sunLight.intensity, 2.0, 2.5, dt);
    } else {
      _targetColor.copy(_templeFogColor);
      this.fog.density = THREE.MathUtils.damp(this.fog.density, 0.0115, 2.5, dt);
      this.sunLight.intensity = THREE.MathUtils.damp(this.sunLight.intensity, 1.9, 2.5, dt);
    }
    this.fog.color.lerp(_targetColor, Math.min(1, dt * 2.5));
    (this.scene.background as THREE.Color).copy(this.fog.color);

    // Animate Explorer & Monster
    const animPhase = !this.isGrounded ? 'jumping' : this.isSliding ? 'sliding' : 'running';
    animateExplorer(this.explorer, dt, {
      phase: animPhase,
      time: this.totalTime,
      speed: effectiveSpeed,
      vy: this.vy,
      laneTilt,
      landSquash: this.landSquash,
      hasShield,
      hasBoost,
    });

    // Position Monster behind explorer based on proximity (0 = 11m back, 1 = 2.1m back)
    const monsterZ = THREE.MathUtils.lerp(11.5, 2.1, this.monsterProximity);
    this.monster.root.position.x = THREE.MathUtils.damp(
      this.monster.root.position.x,
      this.playerX * 0.72,
      5,
      dt,
    );
    this.monster.root.position.z = THREE.MathUtils.damp(
      this.monster.root.position.z,
      monsterZ,
      6,
      dt,
    );
    animateMonster(this.monster, this.totalTime, effectiveSpeed, this.monsterProximity, false);

    // Dynamic Camera Follow + FOV Boost + Decaying Shake
    const targetFov = hasBoost ? 72 : 62 + (this.speed - GAME_CONSTANTS.BASE_SPEED) * 0.28;
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 6, dt);
    this.camera.updateProjectionMatrix();

    this.cameraShake = THREE.MathUtils.damp(this.cameraShake, 0, 8, dt);
    const shakeX = (Math.random() - 0.5) * this.cameraShake;
    const shakeY = (Math.random() - 0.5) * this.cameraShake;

    const camTargetX = this.playerX * 0.74;
    const camTargetY = 4.2 + this.playerY * 0.52;
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, camTargetX, 10, dt) + shakeX;
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, camTargetY, 9, dt) + shakeY;
    this.camera.position.z = 7.4;

    _vec3.set(this.playerX * 0.85, 1.55 + this.playerY * 0.45, -7.5);
    this.camera.lookAt(_vec3);

    this.updateParticles(dt);

    // Throttled HUD broadcast (~20 Hz)
    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.05) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  }

  private activatePowerUp(type: PowerUpType) {
    this.audio.playPowerUp();
    this.score += 100;
    if (type === 'magnet') {
      this.powerUps.magnet = GAME_CONSTANTS.MAGNET_DURATION;
      this.triggerParticles(this.playerX, this.playerY + 1.1, 0, 'fire', 14, 1.1);
    } else if (type === 'shield') {
      this.powerUps.shield = GAME_CONSTANTS.SHIELD_DURATION;
      this.triggerParticles(this.playerX, this.playerY + 1.1, 0, 'cyan', 14, 1.1);
    } else {
      this.powerUps.boost = GAME_CONSTANTS.BOOST_DURATION;
      this.cameraShake = 0.25;
      this.triggerParticles(this.playerX, this.playerY + 1.1, 0, 'gold', 16, 1.25);
    }
    this.emitHud();
  }

  private handleObstacleImpact(action: string, obsX: number) {
    if (this.invulnTimer > 0) return;

    if (this.powerUps.boost > 0) {
      // Sun Dash smashes right through obstacles!
      this.score += 120;
      this.hitstopTimer = 0.03;
      this.cameraShake = 0.35;
      this.audio.playCollision();
      this.triggerParticles(obsX, 1.0, 0, 'gold', 14, 1.3);
      return;
    }

    if (this.powerUps.shield > 0) {
      this.powerUps.shield = 0;
      this.invulnTimer = 1.25;
      this.hitstopTimer = 0.055;
      this.cameraShake = 0.42;
      this.audio.playShieldBreak();
      this.triggerParticles(this.playerX, 1.0, 0, 'cyan', 18, 1.2);
      this.emitHud();
      return;
    }

    // Stumble vs Fatal: tripping over low boulder/log when monster is still far triggers a tense stumble!
    if (action === 'jump' && this.monsterProximity < 0.52) {
      this.monsterProximity = 0.86;
      this.invulnTimer = 1.1;
      this.hitstopTimer = 0.06;
      this.cameraShake = 0.45;
      this.speed = Math.max(GAME_CONSTANTS.BASE_SPEED, this.speed - 3.5);
      this.audio.playCollision();
      this.audio.playMonsterRoar();
      this.triggerParticles(this.playerX, 0.7, 0, 'dust', 12, 1.0);
      this.emitHud();
      return;
    }

    this.hitstopTimer = 0.07;
    this.triggerGameOver(this.monsterProximity > 0.65 ? 'caught' : 'obstacle');
  }

  // Software-WebGL-safe render loop
  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startLoop() {
    this.lastTimestamp = performance.now();
    const tick = () => {
      if (this.disposed) return;
      const now = performance.now();
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      this.updateSimulation(dt);
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };
    tick();
  }

  private onResize = () => {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.applyQualitySettings();
  };

  private bindEvents() {
    window.addEventListener('resize', this.onResize);
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.onResize);

    this.clearChunks();
    this.particleGeo.dispose();
    Object.values(this.particleMats).forEach((m) => m.dispose());
    this.geos.dispose();
    this.mats.dispose();
    this.textures.dispose();
    this.envRT?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
