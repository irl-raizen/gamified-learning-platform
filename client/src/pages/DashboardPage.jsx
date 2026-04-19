// src/pages/DashboardPage.jsx

import { useNavigate } from 'react-router-dom';
import { useAuth }     from '@/hooks/useAuth.js';
import { Button }      from '@/components/ui/Button.jsx';
import { Card }        from '@/components/ui/Card.jsx';
import { XPBar }       from '@/components/XPBar.jsx';
import { GAME }        from '@/shared/constants/gameConstants.js';

// ── Stat card ─────────────────────────────────────────────────
const StatCard = ({ icon, label, value, sub }) => (
  <Card className="flex items-center gap-4 hover-lift hover:bg-slate-700/50">
    <div className="text-3xl animate-bounce-soft">{icon}</div>
    <div>
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-xs text-slate-400">{label}</p>
      {sub && <p className="text-xs text-brand-400 mt-0.5">{sub}</p>}
    </div>
  </Card>
);

// ── Quick action card ──────────────────────────────────────────
const ActionCard = ({ icon, title, description, onClick, badge }) => (
  <button
    onClick={onClick}
    className="
      glass-card p-6 text-left w-full
      hover:border-brand-500/40 hover:bg-brand-500/5
      transition-smooth hover-lift group
    "
  >
    <div className="flex items-start justify-between mb-3">
      <span className="text-3xl group-hover:scale-110 transition-transform">{icon}</span>
      {badge && (
        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-400 border border-brand-500/30 animate-pulse-soft">
          {badge}
        </span>
      )}
    </div>
    <h3 className="font-semibold text-white group-hover:text-brand-400 transition-smooth">{title}</h3>
    <p className="text-sm text-slate-400 mt-1">{description}</p>
  </button>
);

export const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const { name, xp, level, stats } = user;
  const winRate = stats.matchesPlayed > 0
    ? Math.round((stats.matchesWon / stats.matchesPlayed) * 100)
    : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col gap-8">

      {/* ── Hero greeting ── */}
      <section className="glass-card p-8 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">

          {/* Left: name + XP bar */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center font-bold text-white">
                {name[0].toUpperCase()}
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">
                  Hey, {name} 👋
                </h1>
                <p className="text-sm text-slate-400">Level {level} Coder</p>
              </div>
            </div>

            <div className="mt-4 max-w-sm">
              <XPBar xp={xp} level={level} />
              <p className="text-xs text-slate-500 mt-1">
                {GAME.xpToNextLevel(level) - (xp % GAME.xpToNextLevel(level))} XP to level {level + 1}
              </p>
            </div>
          </div>

          {/* Right: quick action buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button onClick={() => navigate('/play')} size="lg">
              🎮 Play Solo
            </Button>
            <Button onClick={() => navigate('/battle')} variant="secondary" size="lg">
              ⚔ Battle
            </Button>
          </div>

        </div>
      </section>

      {/* ── Stats row ── */}
      <section className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">
          Your Stats
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon="⭐" label="Total XP"       value={xp.toLocaleString()} />
          <StatCard icon="🏅" label="Challenges"     value={stats.solvedCount} sub="solved" />
          <StatCard icon="⚔" label="Matches played" value={stats.matchesPlayed} />
          <StatCard icon="🏆" label="Win rate"       value={`${winRate}%`} sub={`${stats.matchesWon} wins`} />
        </div>
      </section>

      {/* ── Quick actions ── */}
      <section className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">
          Play
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <ActionCard
            icon="📝"
            title="Solo challenge"
            description="Solve a coding challenge at your own pace and earn XP."
            onClick={() => navigate('/play')}
          />
          <ActionCard
            icon="⚔"
            title="1v1 Battle"
            description="Get matched with a random opponent and race to finish first."
            onClick={() => navigate('/battle')}
            badge="Live"
          />
          <ActionCard
            icon="🏆"
            title="Leaderboard"
            description="See where you rank globally. Top coders get special badges."
            onClick={() => navigate('/leaderboard')}
          />
        </div>
      </section>

      {/* ── Recent activity placeholder ── */}
      <section className="animate-fade-in" style={{ animationDelay: '0.3s' }}>
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">
          Recent Activity
        </h2>
        <Card className="flex flex-col items-center justify-center py-12 text-center hover-lift">
          <p className="text-3xl mb-3 animate-bounce-soft">🎯</p>
          <p className="text-slate-300 font-medium">No activity yet</p>
          <p className="text-slate-500 text-sm mt-1">
            Complete your first challenge to see it here
          </p>
          <Button onClick={() => navigate('/play')} size="sm" className="mt-5">
            Start playing
          </Button>
        </Card>
      </section>

    </div>
  );
};