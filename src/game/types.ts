export type GamePhase = 'menu' | 'playing' | 'paused' | 'gameover';

export type BiomeType = 'temple' | 'bridge' | 'cave';

export type PowerUpType = 'magnet' | 'shield' | 'boost';

export type ObstacleKind =
  | 'boulder'
  | 'log'
  | 'arch'
  | 'fire'
  | 'pillar'
  | 'gap';

export interface GameSettings {
  soundEnabled: boolean;
  musicVolume: number; // 0 to 1
  sfxVolume: number; // 0 to 1
  quality: 'high' | 'balanced';
  swipeSensitivity: number; // 0.7 to 1.5
}

export interface PowerUpTimers {
  magnet: number;
  shield: number;
  boost: number;
}

export interface HudSnapshot {
  score: number;
  distance: number;
  coins: number;
  speedMultiplier: number;
  monsterProximity: number; // 0 (far) to 1 (right behind!)
  powerUps: PowerUpTimers;
  biome: BiomeType;
}

export interface GameOverSummary {
  score: number;
  distance: number;
  coins: number;
  bestScore: number;
  isNewBest: boolean;
  reason: 'obstacle' | 'chasm' | 'caught';
}

export const GAME_CONSTANTS = {
  LANE_WIDTH: 2.35,
  LANES: [-1, 0, 1] as const,
  CHUNK_LENGTH: 24,
  VISIBLE_CHUNKS_AHEAD: 7,
  BASE_SPEED: 15.5,
  MAX_SPEED: 38,
  SPEED_RAMP_PER_SEC: 0.24,
  JUMP_VELOCITY: 13.6,
  GRAVITY: 36.5,
  SLIDE_DURATION: 0.68,
  MAGNET_DURATION: 8.5,
  SHIELD_DURATION: 12.0,
  BOOST_DURATION: 5.5,
  BOOST_SPEED_BONUS: 12.0,
  PATH_HALF_WIDTH: 3.9,
} as const;
