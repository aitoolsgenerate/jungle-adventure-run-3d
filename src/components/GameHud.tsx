import React from 'react';
import {
  Coins,
  Pause,
  Volume2,
  VolumeX,
  Magnet,
  Shield,
  Zap,
  AlertTriangle,
} from 'lucide-react';
import { GAME_CONSTANTS, HudSnapshot } from '../game/types';

interface GameHudProps {
  hud: HudSnapshot;
  soundEnabled: boolean;
  onPause: () => void;
  onToggleSound: () => void;
}

const BIOME_LABELS = {
  temple: 'Ancient Temple',
  bridge: 'River Bridges',
  cave: 'Crystal Cavern',
} as const;

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  soundEnabled,
  onPause,
  onToggleSound,
}) => {
  const { magnet, shield, boost } = hud.powerUps;
  const hasPowerUp = magnet > 0 || shield > 0 || boost > 0;
  const danger = hud.monsterProximity > 0.62;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3.5 sm:p-5">
      {/* Top Perimeter Clusters */}
      <div className="flex items-start justify-between gap-2">
        {/* Top-Left: Score, Distance & Biome/Speed */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-3 rounded-xl border border-amber-500/35 bg-[#0c1a14]/88 px-3.5 py-2 shadow-md">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-amber-300/80">
                Score
              </div>
              <div className="tabular-nums text-xl font-black leading-tight text-amber-100 sm:text-2xl">
                {hud.score.toLocaleString()}
              </div>
            </div>
            <div className="h-8 w-px bg-emerald-400/20" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-300/80">
                Distance
              </div>
              <div className="tabular-nums text-lg font-extrabold leading-tight text-emerald-100 sm:text-xl">
                {hud.distance}m
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start rounded-lg border border-emerald-400/20 bg-[#0c1a14]/80 px-2.5 py-1 text-[11px] font-semibold text-emerald-200/90">
            <span>{BIOME_LABELS[hud.biome]}</span>
            <span className="text-amber-300 tabular-nums">{hud.speedMultiplier.toFixed(1)}x</span>
          </div>
        </div>

        {/* Top-Right: Coin Counter + Sound + Pause */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-[#0c1a14]/88 px-3.5 py-2 shadow-md">
            <Coins className="h-5 w-5 text-yellow-400" />
            <span className="tabular-nums text-lg font-black text-yellow-300 sm:text-xl">
              {hud.coins}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="pointer-events-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-emerald-400/30 bg-[#0c1a14]/88 text-emerald-100 shadow-md transition hover:border-amber-400/60 hover:bg-[#173026]"
          >
            {soundEnabled ? (
              <Volume2 className="h-5 w-5 text-amber-300" />
            ) : (
              <VolumeX className="h-5 w-5 text-stone-400" />
            )}
          </button>

          <button
            type="button"
            onClick={onPause}
            aria-label="Pause game"
            className="pointer-events-auto flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-amber-400/45 bg-[#0c1a14]/88 text-amber-200 shadow-md transition hover:bg-[#173026]"
          >
            <Pause className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Bottom Perimeter: Monster Warning & Active Power-Up Bars */}
      <div className="flex flex-col items-center gap-2 pb-1">
        {danger && (
          <div className="flex items-center gap-2 rounded-xl border border-red-500/70 bg-[#3a0d0d]/90 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-red-100 shadow-lg">
            <AlertTriangle className="h-4 w-4 text-red-400" />
            Guardian Right Behind You!
          </div>
        )}

        {hasPowerUp && (
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {magnet > 0 && (
              <PowerUpBar
                icon={<Magnet className="h-4 w-4 text-rose-300" />}
                label="Magnet"
                ratio={magnet / GAME_CONSTANTS.MAGNET_DURATION}
                seconds={magnet}
                barColor="bg-rose-500"
              />
            )}
            {shield > 0 && (
              <PowerUpBar
                icon={<Shield className="h-4 w-4 text-teal-300" />}
                label="Shield"
                ratio={shield / GAME_CONSTANTS.SHIELD_DURATION}
                seconds={shield}
                barColor="bg-teal-400"
              />
            )}
            {boost > 0 && (
              <PowerUpBar
                icon={<Zap className="h-4 w-4 text-amber-300" />}
                label="Sun Dash"
                ratio={boost / GAME_CONSTANTS.BOOST_DURATION}
                seconds={boost}
                barColor="bg-amber-400"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

interface PowerUpBarProps {
  icon: React.ReactNode;
  label: string;
  ratio: number;
  seconds: number;
  barColor: string;
}

const PowerUpBar: React.FC<PowerUpBarProps> = ({
  icon,
  label,
  ratio,
  seconds,
  barColor,
}) => (
  <div className="flex items-center gap-2 rounded-xl border border-emerald-400/25 bg-[#0c1a14]/90 px-3 py-1.5 shadow-md">
    {icon}
    <div className="w-24">
      <div className="mb-0.5 flex items-center justify-between text-[11px] font-bold text-stone-100">
        <span>{label}</span>
        <span className="tabular-nums text-stone-300">{seconds.toFixed(1)}s</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-800">
        <div
          className={`h-full ${barColor}`}
          style={{ width: `${Math.max(0, Math.min(100, ratio * 100))}%` }}
        />
      </div>
    </div>
  </div>
);
