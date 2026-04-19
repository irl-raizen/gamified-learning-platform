// src/components/DifficultyBadge.jsx

const STYLES = {
  easy:   'bg-brand-500/15 text-brand-400 border-brand-500/20',
  medium: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20',
  hard:   'bg-red-500/15 text-red-400 border-red-500/20',
};

export const DifficultyBadge = ({ difficulty }) => (
  <span className={`
    inline-flex items-center px-2.5 py-0.5 rounded-full
    text-xs font-medium border capitalize
    ${STYLES[difficulty] ?? STYLES.easy}
  `}>
    {difficulty}
  </span>
);