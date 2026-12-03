import React from 'react';
import { Play, Settings, Volume2, VolumeX, Trophy, Coins } from 'lucide-react';

interface TitleScreenProps {
  bestScore: number;
  totalCoins: number;
  soundEnabled: boolean;
  onPlay: () => void;
  onOpenSettings: () => void;
  onToggleSound: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  bestScore,
  totalCoins,
  soundEnabled,
  onPlay,
  onOpenSettings,
  onToggleSound,
}) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-5 sm:p-8">
      {/* Top Bar: Best Score, Total Coins, Quick Sound & Settings */}
      <div className="flex items-start justify-between gap-3">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-[#0d1c16]/90 px-3.5 py-2 shadow-lg">
            <Trophy className="h-4 w-4 text-amber-400" />
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-200/80">
              Best
            </span>
            <span className="tabular-nums text-base font-extrabold text-amber-300">
              {bestScore.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-[#0d1c16]/90 px-3.5 py-2 shadow-lg">
            <Coins className="h-4 w-4 text-yellow-400" />
            <span className="tabular-nums text-base font-extrabold text-yellow-300">
              {totalCoins.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-emerald-400/30 bg-[#0d1c16]/90 text-emerald-100 shadow-lg transition hover:border-amber-400/60 hover:bg-[#173026]"
          >
            {soundEnabled ? <Volume2 className="h-5 w-5 text-amber-300" /> : <VolumeX className="h-5 w-5 text-stone-400" />}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-emerald-400/30 bg-[#0d1c16]/90 text-emerald-100 shadow-lg transition hover:border-amber-400/60 hover:bg-[#173026]"
          >
            <Settings className="h-5 w-5 text-emerald-200" />
          </button>
        </div>
      </div>

      {/* Bespoke Title Lockup perched cleanly above center hero view */}
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 max-w-[92vw] sm:max-w-[540px]">
          <svg
            viewBox="0 0 600 185"
            className="h-auto w-full drop-shadow-[0_10px_22px_rgba(0,0,0,0.85)]"
            role="img"
            aria-label="Jungle Adventure Run 3D"
          >
            <defs>
              <linearGradient id="goldTitleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fff4b8" />
                <stop offset="45%" stopColor="#f5be35" />
                <stop offset="100%" stopColor="#b86b0b" />
              </linearGradient>
              <linearGradient id="emeraldBannerGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#123528" />
                <stop offset="50%" stopColor="#1d543e" />
                <stop offset="100%" stopColor="#123528" />
              </linearGradient>
            </defs>

            {/* Decorative Stone Temple Plaque Backing */}
            <path
              d="M42,26 L558,26 L578,48 L568,144 L540,162 L60,162 L32,144 L22,48 Z"
              fill="url(#emeraldBannerGrad)"
              fillOpacity="0.92"
              stroke="#d99a26"
              strokeWidth="4"
            />
            <path
              d="M54,36 L546,36 L562,53 L554,136 L532,152 L68,152 L46,136 L38,53 Z"
              fill="none"
              stroke="#6ee7b7"
              strokeOpacity="0.28"
              strokeWidth="1.5"
            />

            {/* Corner Vines / Temple Accents */}
            <circle cx="52" cy="48" r="5" fill="#f5be35" />
            <circle cx="548" cy="48" r="5" fill="#f5be35" />
            <circle cx="66" cy="140" r="4" fill="#f5be35" />
            <circle cx="534" cy="140" r="4" fill="#f5be35" />

            <text
              x="300"
              y="88"
              textAnchor="middle"
              fill="url(#goldTitleGrad)"
              stroke="#2d1704"
              strokeWidth="6"
              paintOrder="stroke"
              fontFamily="Georgia, 'Times New Roman', serif"
              fontWeight="900"
              fontSize="48"
              letterSpacing="3"
            >
              JUNGLE ADVENTURE
            </text>
            <text
              x="300"
              y="134"
              textAnchor="middle"
              fill="#ecfdf5"
              stroke="#0a1f16"
              strokeWidth="5"
              paintOrder="stroke"
              fontFamily="system-ui, -apple-system, sans-serif"
              fontWeight="900"
              fontSize="30"
              letterSpacing="10"
            >
              RUN 3D
            </text>
          </svg>
        </div>
      </div>

      {/* Bottom Primary Start CTA + Single Concise Control Hint Line */}
      <div className="flex flex-col items-center gap-3 pb-2">
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPlay}
            className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-amber-300 bg-gradient-to-b from-amber-400 to-amber-600 px-10 py-4 text-xl font-black uppercase tracking-widest text-[#1c1003] shadow-[0_8px_28px_rgba(245,158,11,0.45)] transition hover:scale-[1.03] active:scale-[0.98]"
          >
            <Play className="h-6 w-6 fill-current" />
            Play Now
          </button>
        </div>

        <p className="rounded-lg bg-[#0a1712]/85 px-4 py-1.5 text-center text-xs font-medium tracking-wide text-emerald-100/90 sm:text-sm">
          Arrows / WASD or Swipe to Dodge, Jump &amp; Slide · Space Pause
        </p>
      </div>
    </div>
  );
};
