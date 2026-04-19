// src/components/XPBar.jsx
// Animated XP progress bar — shows progress toward next level.

import { GAME } from '@/shared/constants/gameConstants.js';

export const XPBar = ({ xp, level }) => {
  const xpForNext    = GAME.xpToNextLevel(level);
  const xpIntoLevel  = xp % xpForNext;
  const percent      = Math.min((xpIntoLevel / xpForNext) * 100, 100);

  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between items-center text-xs text-slate-400">
        <span>Level {level}</span>
        <span>{xpIntoLevel} / {xpForNext} XP</span>
      </div>

      <div className="h-2 bg-dark-900 rounded-full overflow-hidden border border-slate-700/50">
        <div
          className="h-full bg-gradient-to-r from-brand-500 to-brand-400 rounded-full xp-fill"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};