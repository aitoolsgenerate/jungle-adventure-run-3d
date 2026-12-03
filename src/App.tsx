/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { GameOverModal, PauseModal, SettingsModal } from './components/GameModals';
import { TitleScreen } from './components/TitleScreen';
import { JungleAudioEngine } from './game/audio';
import { JungleRunnerEngine } from './game/JungleRunnerEngine';
import {
  GameOverSummary,
  GamePhase,
  GameSettings,
  HudSnapshot,
} from './game/types';

const STORAGE_KEYS = {
  BEST_SCORE: 'jungle_run_3d_best_score',
  TOTAL_COINS: 'jungle_run_3d_total_coins',
  SETTINGS: 'jungle_run_3d_settings',
} as const;

const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  musicVolume: 0.45,
  sfxVolume: 0.75,
  quality: 'high',
  swipeSensitivity: 1.0,
};

function loadStoredSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadNumber(key: string): number {
  try {
    const val = Number(localStorage.getItem(key) ?? 0);
    return Number.isFinite(val) && val >= 0 ? val : 0;
  } catch {
    return 0;
  }
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<JungleRunnerEngine | null>(null);
  const audioRef = useRef<JungleAudioEngine | null>(null);

  const [phase, setPhase] = useState<GamePhase>('menu');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<GameSettings>(() => loadStoredSettings());
  const [bestScore, setBestScore] = useState<number>(() =>
    loadNumber(STORAGE_KEYS.BEST_SCORE),
  );
  const [totalCoins, setTotalCoins] = useState<number>(() =>
    loadNumber(STORAGE_KEYS.TOTAL_COINS),
  );
  const [gameOverSummary, setGameOverSummary] = useState<GameOverSummary | null>(null);

  const [hud, setHud] = useState<HudSnapshot>({
    score: 0,
    distance: 0,
    coins: 0,
    speedMultiplier: 1.0,
    monsterProximity: 0.35,
    powerUps: { magnet: 0, shield: 0, boost: 0 },
    biome: 'temple',
  });

  // Mutable refs for event listeners so WebGL canvas never remounts
  const phaseRef = useRef<GamePhase>(phase);
  phaseRef.current = phase;
  const settingsOpenRef = useRef<boolean>(settingsOpen);
  settingsOpenRef.current = settingsOpen;
  const settingsRef = useRef<GameSettings>(settings);
  settingsRef.current = settings;

  // Initialize Three.js engine & procedural audio once
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const audio = new JungleAudioEngine();
    audio.applySettings(settingsRef.current);
    audioRef.current = audio;

    const engine = new JungleRunnerEngine(
      container,
      settingsRef.current,
      loadNumber(STORAGE_KEYS.BEST_SCORE),
      {
        onHudUpdate: (snapshot) => setHud(snapshot),
        onPhaseChange: (nextPhase) => setPhase(nextPhase),
        onGameOver: (summary) => {
          setGameOverSummary(summary);
          if (summary.isNewBest) {
            setBestScore(summary.bestScore);
            try {
              localStorage.setItem(STORAGE_KEYS.BEST_SCORE, String(summary.bestScore));
            } catch {
              // ignore storage errors
            }
          }
          if (summary.coins > 0) {
            setTotalCoins((prev) => {
              const next = prev + summary.coins;
              try {
                localStorage.setItem(STORAGE_KEYS.TOTAL_COINS, String(next));
              } catch {
                // ignore storage errors
              }
              return next;
            });
          }
        },
      },
      audio,
    );

    engineRef.current = engine;

    return () => {
      engine.dispose();
      audio.dispose();
      engineRef.current = null;
      audioRef.current = null;
    };
  }, []);

  // Sync settings changes into engine, audio & localStorage
  const updateSettings = useCallback((next: GameSettings) => {
    setSettings(next);
    engineRef.current?.updateSettings(next);
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleSound = useCallback(() => {
    audioRef.current?.unlock();
    updateSettings({
      ...settingsRef.current,
      soundEnabled: !settingsRef.current.soundEnabled,
    });
  }, [updateSettings]);

  const handlePlay = useCallback(() => {
    setGameOverSummary(null);
    setSettingsOpen(false);
    engineRef.current?.startRun();
  }, []);

  const handlePause = useCallback(() => {
    engineRef.current?.pauseRun();
  }, []);

  const handleResume = useCallback(() => {
    setSettingsOpen(false);
    engineRef.current?.resumeRun();
  }, []);

  const handleMainMenu = useCallback(() => {
    setGameOverSummary(null);
    setSettingsOpen(false);
    engineRef.current?.returnToMenu();
  }, []);

  const handleResetBestScore = useCallback(() => {
    setBestScore(0);
    engineRef.current?.updateSettings(settingsRef.current, 0);
    try {
      localStorage.setItem(STORAGE_KEYS.BEST_SCORE, '0');
    } catch {
      // ignore storage errors
    }
  }, []);

  // Keyboard Controls (PC: Arrows, WASD, Spacebar Pause, Enter Start)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (settingsOpenRef.current) {
        if (e.key === 'Escape') setSettingsOpen(false);
        return;
      }

      const curPhase = phaseRef.current;

      if (curPhase === 'menu') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handlePlay();
        }
        return;
      }

      if (curPhase === 'gameover') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handlePlay();
        }
        return;
      }

      if (curPhase === 'paused') {
        if (e.key === ' ' || e.key === 'Escape' || e.key.toLowerCase() === 'p') {
          e.preventDefault();
          handleResume();
        }
        return;
      }

      // Active Playing Controls
      switch (e.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          engineRef.current?.moveLeft();
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          engineRef.current?.moveRight();
          break;
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          engineRef.current?.jump();
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          engineRef.current?.slide();
          break;
        case ' ':
        case 'Escape':
        case 'p':
        case 'P':
          e.preventDefault();
          handlePause();
          break;
      }
    };

    const onBlur = () => {
      if (phaseRef.current === 'playing') {
        engineRef.current?.pauseRun();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('blur', onBlur);
    };
  }, [handlePause, handlePlay, handleResume]);

  // Mobile Touch & Mouse Drag Swipe Controls
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    let startX = 0;
    let startY = 0;
    let active = false;
    let consumed = false;

    const triggerSwipe = (dx: number, dy: number) => {
      const threshold = 28 / settingsRef.current.swipeSensitivity;
      if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return false;

      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) engineRef.current?.moveLeft();
        else engineRef.current?.moveRight();
      } else {
        if (dy < 0) engineRef.current?.jump();
        else engineRef.current?.slide();
      }
      return true;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (phaseRef.current !== 'playing' || e.touches.length === 0) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      active = true;
      consumed = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!active || consumed || phaseRef.current !== 'playing' || e.touches.length === 0) return;
      const dx = e.touches[0].clientX - startX;
      const dy = e.touches[0].clientY - startY;
      if (triggerSwipe(dx, dy)) {
        consumed = true;
      }
    };

    const onTouchEnd = () => {
      active = false;
      consumed = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || phaseRef.current !== 'playing') return;
      startX = e.clientX;
      startY = e.clientY;
      active = true;
      consumed = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!active || consumed || e.pointerType === 'touch' || phaseRef.current !== 'playing') return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (triggerSwipe(dx, dy)) {
        consumed = true;
      }
    };

    const onPointerUp = () => {
      active = false;
      consumed = false;
    };

    mount.addEventListener('touchstart', onTouchStart, { passive: true });
    mount.addEventListener('touchmove', onTouchMove, { passive: true });
    mount.addEventListener('touchend', onTouchEnd, { passive: true });
    mount.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      mount.removeEventListener('touchstart', onTouchStart);
      mount.removeEventListener('touchmove', onTouchMove);
      mount.removeEventListener('touchend', onTouchEnd);
      mount.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0d1d17]">
      {/* Isolated WebGL Canvas Mount */}
      <div ref={canvasMountRef} className="h-full w-full" />

      {/* Main Menu */}
      {phase === 'menu' && (
        <TitleScreen
          bestScore={bestScore}
          totalCoins={totalCoins}
          soundEnabled={settings.soundEnabled}
          onPlay={handlePlay}
          onOpenSettings={() => setSettingsOpen(true)}
          onToggleSound={toggleSound}
        />
      )}

      {/* Active Gameplay HUD */}
      {(phase === 'playing' || phase === 'paused') && (
        <GameHud
          hud={hud}
          soundEnabled={settings.soundEnabled}
          onPause={handlePause}
          onToggleSound={toggleSound}
        />
      )}

      {/* Pause Overlay */}
      {phase === 'paused' && !settingsOpen && (
        <PauseModal
          onResume={handleResume}
          onRestart={handlePlay}
          onOpenSettings={() => setSettingsOpen(true)}
          onMainMenu={handleMainMenu}
        />
      )}

      {/* Game Over Overlay */}
      {phase === 'gameover' && gameOverSummary && (
        <GameOverModal
          summary={gameOverSummary}
          onRestart={handlePlay}
          onMainMenu={handleMainMenu}
        />
      )}

      {/* Settings Modal */}
      {settingsOpen && (
        <SettingsModal
          settings={settings}
          onChange={updateSettings}
          onResetBestScore={handleResetBestScore}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}
