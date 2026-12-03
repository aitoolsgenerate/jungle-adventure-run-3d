import React from 'react';
import {
  Play,
  RotateCcw,
  Settings,
  Home,
  Trophy,
  Coins,
  Footprints,
  X,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GameOverSummary, GameSettings } from '../game/types';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onOpenSettings: () => void;
  onMainMenu: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onOpenSettings,
  onMainMenu,
}) => (
  <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/65 p-4">
    <div className="w-full max-w-sm rounded-2xl border-2 border-amber-500/50 bg-[#10211a] p-6 shadow-2xl">
      <h2 className="mb-1 text-center text-2xl font-black uppercase tracking-wider text-amber-300">
        Expedition Paused
      </h2>
      <p className="mb-6 text-center text-xs text-emerald-200/75">
        Press Space or Resume to keep running
      </p>

      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onResume}
          className="flex cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-gradient-to-b from-amber-400 to-amber-600 py-3.5 text-base font-black uppercase tracking-wider text-[#1f1204] shadow-lg transition hover:brightness-105"
        >
          <Play className="h-5 w-5 fill-current" />
          Resume
        </button>

        <button
          type="button"
          onClick={onRestart}
          className="flex cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-emerald-400/35 bg-[#173226] py-3 text-sm font-bold uppercase tracking-wider text-emerald-100 transition hover:bg-[#1f4434]"
        >
          <RotateCcw className="h-4 w-4" />
          Restart Run
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="flex cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-emerald-400/35 bg-[#173226] py-3 text-sm font-bold uppercase tracking-wider text-emerald-100 transition hover:bg-[#1f4434]"
        >
          <Settings className="h-4 w-4" />
          Settings
        </button>

        <button
          type="button"
          onClick={onMainMenu}
          className="flex cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-stone-600/50 bg-[#16201c] py-3 text-sm font-bold uppercase tracking-wider text-stone-300 transition hover:bg-[#22302a]"
        >
          <Home className="h-4 w-4" />
          Main Menu
        </button>
      </div>
    </div>
  </div>
);

interface GameOverModalProps {
  summary: GameOverSummary;
  onRestart: () => void;
  onMainMenu: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  summary,
  onRestart,
  onMainMenu,
}) => {
  const subtitle =
    summary.reason === 'chasm'
      ? 'You plunged into the jungle gorge!'
      : summary.reason === 'caught'
        ? 'The Mossback Guardian caught up to you!'
        : 'You crashed into an ancient temple barrier!';

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-2xl border-2 border-amber-500/55 bg-[#10211a] p-6 shadow-2xl">
        {summary.isNewBest && (
          <div className="mx-auto mb-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-400/60 bg-amber-500/20 px-3 py-1.5 text-xs font-black uppercase tracking-widest text-amber-300">
            <Trophy className="h-4 w-4" />
            New Best Score!
          </div>
        )}

        <h2 className="text-center text-3xl font-black uppercase tracking-wide text-amber-200">
          Run Over
        </h2>
        <p className="mt-1 mb-5 text-center text-sm text-emerald-200/80">{subtitle}</p>

        <div className="mb-6 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-emerald-400/25 bg-[#0b1712] p-3.5 text-center">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300/80">
              Final Score
            </div>
            <div className="tabular-nums mt-1 text-2xl font-black text-amber-100">
              {summary.score.toLocaleString()}
            </div>
          </div>

          <div className="rounded-xl border border-emerald-400/25 bg-[#0b1712] p-3.5 text-center">
            <div className="flex items-center justify-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-300/80">
              <Trophy className="h-3.5 w-3.5" />
              Best Score
            </div>
            <div className="tabular-nums mt-1 text-2xl font-black text-amber-300">
              {summary.bestScore.toLocaleString()}
            </div>
          </div>

          <div className="rounded-xl border border-emerald-400/25 bg-[#0b1712] p-3.5 text-center">
            <div className="flex items-center justify-center gap-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300/80">
              <Footprints className="h-3.5 w-3.5" />
              Distance
            </div>
            <div className="tabular-nums mt-1 text-xl font-extrabold text-emerald-100">
              {summary.distance}m
            </div>
          </div>

          <div className="rounded-xl border border-emerald-400/25 bg-[#0b1712] p-3.5 text-center">
            <div className="flex items-center justify-center gap-1 text-[11px] font-bold uppercase tracking-wider text-yellow-300/80">
              <Coins className="h-3.5 w-3.5" />
              Coins
            </div>
            <div className="tabular-nums mt-1 text-xl font-extrabold text-yellow-300">
              +{summary.coins}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onRestart}
            className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-amber-400 to-amber-600 py-3.5 text-base font-black uppercase tracking-wider text-[#1f1204] shadow-lg transition hover:brightness-105"
          >
            <RotateCcw className="h-5 w-5" />
            Play Again
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-emerald-400/35 bg-[#173226] px-5 py-3.5 text-sm font-bold uppercase tracking-wider text-emerald-100 transition hover:bg-[#1f4434]"
          >
            <Home className="h-4 w-4" />
            Menu
          </button>
        </div>
      </div>
    </div>
  );
};

interface SettingsModalProps {
  settings: GameSettings;
  onChange: (next: GameSettings) => void;
  onResetBestScore: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onChange,
  onResetBestScore,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-md rounded-2xl border-2 border-amber-500/50 bg-[#10211a] p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-black uppercase tracking-wider text-amber-300">
            Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-emerald-400/30 bg-[#173226] text-emerald-100 hover:bg-[#204535]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-col gap-5">
          {/* Master Sound Toggle */}
          <div className="flex items-center justify-between rounded-xl border border-emerald-400/20 bg-[#0b1712] px-4 py-3">
            <div className="flex items-center gap-2.5">
              {settings.soundEnabled ? (
                <Volume2 className="h-5 w-5 text-amber-300" />
              ) : (
                <VolumeX className="h-5 w-5 text-stone-400" />
              )}
              <span className="text-sm font-bold text-stone-100">Master Audio</span>
            </div>
            <button
              type="button"
              onClick={() => onChange({ ...settings, soundEnabled: !settings.soundEnabled })}
              className={`cursor-pointer rounded-lg px-4 py-1.5 text-xs font-black uppercase tracking-wider transition ${
                settings.soundEnabled
                  ? 'bg-amber-400 text-[#1c1003]'
                  : 'bg-stone-700 text-stone-300'
              }`}
            >
              {settings.soundEnabled ? 'On' : 'Off'}
            </button>
          </div>

          {/* Music Volume */}
          <div>
            <div className="mb-1.5 flex justify-between text-xs font-bold uppercase tracking-wider text-emerald-200/90">
              <span>Music Volume</span>
              <span className="tabular-nums text-amber-300">
                {Math.round(settings.musicVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.musicVolume}
              onChange={(e) =>
                onChange({ ...settings, musicVolume: parseFloat(e.target.value) })
              }
              className="h-2 w-full cursor-pointer accent-amber-400"
            />
          </div>

          {/* SFX Volume */}
          <div>
            <div className="mb-1.5 flex justify-between text-xs font-bold uppercase tracking-wider text-emerald-200/90">
              <span>SFX Volume</span>
              <span className="tabular-nums text-amber-300">
                {Math.round(settings.sfxVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.sfxVolume}
              onChange={(e) =>
                onChange({ ...settings, sfxVolume: parseFloat(e.target.value) })
              }
              className="h-2 w-full cursor-pointer accent-amber-400"
            />
          </div>

          {/* Swipe Sensitivity */}
          <div>
            <div className="mb-1.5 flex justify-between text-xs font-bold uppercase tracking-wider text-emerald-200/90">
              <span>Swipe Sensitivity</span>
              <span className="tabular-nums text-amber-300">
                {settings.swipeSensitivity.toFixed(1)}x
              </span>
            </div>
            <input
              type="range"
              min={0.7}
              max={1.5}
              step={0.1}
              value={settings.swipeSensitivity}
              onChange={(e) =>
                onChange({ ...settings, swipeSensitivity: parseFloat(e.target.value) })
              }
              className="h-2 w-full cursor-pointer accent-amber-400"
            />
          </div>

          {/* Graphics Quality */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-200/90">
              Graphics Quality
            </span>
            <div className="flex gap-2">
              {(['balanced', 'high'] as const).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onChange({ ...settings, quality: q })}
                  className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                    settings.quality === q
                      ? 'bg-amber-400 text-[#1c1003]'
                      : 'border border-emerald-400/25 bg-[#0b1712] text-emerald-200'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Reset High Score */}
          <div className="flex items-center justify-between border-t border-emerald-400/15 pt-4">
            <button
              type="button"
              onClick={onResetBestScore}
              className="cursor-pointer rounded-lg border border-red-400/35 bg-red-950/50 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-red-200 transition hover:bg-red-900/60"
            >
              Reset Best Score
            </button>

            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl bg-amber-400 px-6 py-2.5 text-sm font-black uppercase tracking-wider text-[#1c1003] transition hover:brightness-105"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
