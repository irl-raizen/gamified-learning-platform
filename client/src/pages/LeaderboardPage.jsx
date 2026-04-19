import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth.js';
import {
  fetchLeaderboard,
  fetchStreakLeaderboard,
  fetchWinRateLeaderboard,
  fetchWeeklyLeaderboard,
  fetchMyRank,
  fetchPlayerStats,
  fetchPlayerComparison,
} from '@/api/leaderboardApi.js';
import { Button } from '@/components/ui/Button.jsx';
import { Loader } from '@/components/ui/Loader.jsx';
import { Alert } from '@/components/ui/Alert.jsx';

const renderMedal = (rank) => {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return null;
};

const AchievementBadge = ({ achievement }) => {
  const badges = {
    first_win: { icon: '🎉', label: 'First Victory' },
    win_10: { icon: '⭐', label: 'Rising Star' },
    win_50: { icon: '👑', label: 'Legend' },
    streak_5: { icon: '🔥', label: 'On Fire' },
    streak_10: { icon: '⚡', label: 'Unstoppable' },
    level_5: { icon: '📚', label: 'Intermediate' },
    level_10: { icon: '🏆', label: 'Master' },
    challenge_expert: { icon: '💪', label: 'Expert' },
  };
  
  const badge = badges[achievement] || { icon: '🏅', label: achievement };
  return (
    <div title={badge.label} className="achievement-badge">
      {badge.icon}
    </div>
  );
};

export const LeaderboardPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('xp'); // 'xp' | 'streak' | 'winrate' | 'weekly' | 'me'
  const [data, setData] = useState(null);
  const [playerProfile, setPlayerProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    loadLeaderboard();
  }, [activeTab, page]);

  const loadLeaderboard = async () => {
    setLoading(true);
    setError('');
    try {
      let result;
      switch (activeTab) {
        case 'streak':
          result = await fetchStreakLeaderboard(50);
          break;
        case 'winrate':
          result = await fetchWinRateLeaderboard(5, 50);
          break;
        case 'weekly':
          result = await fetchWeeklyLeaderboard(50);
          break;
        case 'me':
          if (user) {
            const rank = await fetchMyRank();
            result = { players: rank.nearby, userRank: rank.rank, boardType: 'me' };
          }
          break;
        default:
          result = await fetchLeaderboard(page, 50);
      }
      setData(result);
    } catch (err) {
      setError('Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const handleViewProfile = async (userId) => {
    try {
      const profile = await fetchPlayerStats(userId);
      setPlayerProfile(profile);
    } catch (err) {
      setError('Failed to load player profile');
    }
  };

  if (playerProfile) {
    return (
      <div className="min-h-[calc(100vh-56px)] bg-slate-900 px-4 py-8 animate-fade-in">
        <Button variant="ghost" onClick={() => setPlayerProfile(null)} className="mb-6">
          ← Back
        </Button>

        <div className="max-w-3xl mx-auto">
          <div className="bg-slate-800 rounded-lg p-6 mb-6 hover-lift">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-bold text-white">{playerProfile.name}</h1>
                <p className="text-slate-400">Rank #{playerProfile.rank}</p>
              </div>
              <div className="text-right">
                <p className="text-4xl font-bold text-brand-400">{playerProfile.xp}</p>
                <p className="text-slate-400">Total XP</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Level', value: playerProfile.level },
                { label: 'Matches', value: playerProfile.stats?.matchesPlayed || 0 },
                { label: 'Wins', value: playerProfile.stats?.matchesWon || 0, className: 'text-brand-400' },
                { label: 'Win Rate', value: `${playerProfile.winRate}%` },
              ].map((stat, idx) => (
                <div
                  key={idx}
                  className="bg-slate-700/50 p-3 rounded hover:bg-slate-700/70 transition-smooth"
                  style={{
                    animation: 'fadeIn 0.3s ease-out forwards',
                    animationDelay: `${idx * 0.1}s`,
                    opacity: 0,
                  }}
                >
                  <p className="text-slate-400 text-sm">{stat.label}</p>
                  <p className={`text-xl font-bold text-white ${stat.className || ''}`}>{stat.value}</p>
                </div>
              ))}
            </div>
          </div>

          {playerProfile.streaks && (
            <div className="bg-slate-800 rounded-lg p-6 mb-6 hover-lift">
              <h2 className="text-xl font-bold text-white mb-4">Streaks</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-700/30 p-4 rounded hover:bg-slate-700/50 transition-smooth">
                  <p className="text-slate-400 text-sm">Current Streak</p>
                  <p className="text-2xl font-bold text-yellow-400 animate-pulse-soft">{playerProfile.streaks.current} 🔥</p>
                </div>
                <div className="bg-slate-700/30 p-4 rounded hover:bg-slate-700/50 transition-smooth">
                  <p className="text-slate-400 text-sm">Longest Streak</p>
                  <p className="text-2xl font-bold text-yellow-400">{playerProfile.streaks.longest} ⚡</p>
                </div>
              </div>
            </div>
          )}

          {playerProfile.achievements && playerProfile.achievements.length > 0 && (
            <div className="bg-slate-800 rounded-lg p-6 hover-lift">
              <h2 className="text-xl font-bold text-white mb-4">Achievements ({playerProfile.achievements.length})</h2>
              <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                {playerProfile.achievements.map((ach, idx) => (
                  <div
                    key={ach.id}
                    className="transform transition-transform hover:scale-110"
                    style={{
                      animation: 'fadeIn 0.3s ease-out forwards',
                      animationDelay: `${idx * 0.05}s`,
                      opacity: 0,
                    }}
                  >
                    <AchievementBadge achievement={ach.id} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-56px)] bg-slate-900 px-4 py-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-4xl font-bold text-white mb-2">Leaderboard</h1>
          <p className="text-slate-400">Climb the ranks and earn achievements</p>
        </div>

        {error && <Alert variant="error" className="mb-6 animate-slide-in">{error}</Alert>}

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {[
            { id: 'xp', label: '🏆 By XP' },
            { id: 'streak', label: '🔥 Streaks' },
            { id: 'winrate', label: '📈 Win Rate' },
            { id: 'weekly', label: '📅 Weekly' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setPage(1); }}
              className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-smooth ${
                activeTab === tab.id
                  ? 'bg-brand-500 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover-lift'
              }`}
            >
              {tab.label}
            </button>
          ))}
          {user && (
            <button
              onClick={() => setActiveTab('me')}
              className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-smooth ${
                activeTab === 'me'
                  ? 'bg-brand-500 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover-lift'
              }`}
            >
              👤 My Rank
            </button>
          )}
        </div>

        {/* Leaderboard Table */}
        {loading ? (
          <div className="flex justify-center py-12 animate-fade-in">
            <Loader message="Loading leaderboard..." />
          </div>
        ) : data ? (
          <div className="bg-slate-800 rounded-lg overflow-hidden animate-fade-in">
            <table className="w-full">
              <thead className="bg-slate-700">
                <tr>
                  <th className="px-4 py-3 text-left text-slate-300 font-semibold">Rank</th>
                  <th className="px-4 py-3 text-left text-slate-300 font-semibold">Player</th>
                  {activeTab === 'winrate' && (
                    <>
                      <th className="px-4 py-3 text-right text-slate-300 font-semibold">Win Rate</th>
                      <th className="px-4 py-3 text-right text-slate-300 font-semibold">Matches</th>
                    </>
                  )}
                  {activeTab === 'streak' && (
                    <>
                      <th className="px-4 py-3 text-right text-slate-300 font-semibold">Current</th>
                      <th className="px-4 py-3 text-right text-slate-300 font-semibold">Best</th>
                    </>
                  )}
                  {activeTab === 'weekly' && (
                    <th className="px-4 py-3 text-right text-slate-300 font-semibold">Wins (7d)</th>
                  )}
                  {(activeTab === 'xp' || activeTab === 'me') && (
                    <>
                      <th className="px-4 py-3 text-right text-slate-300 font-semibold">XP</th>
                      <th className="px-4 py-3 text-right text-slate-300 font-semibold">Level</th>
                    </>
                  )}
                  <th className="px-4 py-3 text-right text-slate-300 font-semibold"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {(data.players || []).map((player, idx) => (
                  <tr
                    key={player._id || player.userId}
                    className={`hover:bg-slate-700/50 transition-smooth ${
                      user?.id === player._id || user?.id === player.userId ? 'bg-slate-700/30' : ''
                    }`}
                    style={{
                      animation: 'fadeIn 0.3s ease-out forwards',
                      animationDelay: `${idx * 0.05}s`,
                      opacity: 0,
                    }}
                  >
                    <td className="px-4 py-3">
                      <span className="text-lg font-bold text-white">
                        {renderMedal(player.rank || idx + 1)} {player.rank || idx + 1}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-white font-medium">{player.name}</span>
                      {user?.id === (player._id || player.userId) && (
                        <span className="ml-2 text-xs bg-brand-500 text-white px-2 py-1 rounded animate-pulse-soft">You</span>
                      )}
                    </td>
                    {activeTab === 'winrate' && (
                      <>
                        <td className="px-4 py-3 text-right">
                          <span className="text-brand-400 font-semibold">{player.winRate}%</span>
                        </td>
                        <td className="px-4 py-3 text-right text-slate-400">{player.stats?.matchesPlayed || 0}</td>
                      </>
                    )}
                    {activeTab === 'streak' && (
                      <>
                        <td className="px-4 py-3 text-right">
                          <span className="text-yellow-400 font-semibold">{player.streaks?.current || 0}</span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="text-yellow-400 font-semibold">{player.streaks?.longest || 0}</span>
                        </td>
                      </>
                    )}
                    {activeTab === 'weekly' && (
                      <td className="px-4 py-3 text-right text-brand-400 font-semibold">{player.weeklyWins || 0}</td>
                    )}
                    {(activeTab === 'xp' || activeTab === 'me') && (
                      <>
                        <td className="px-4 py-3 text-right">
                          <span className="text-brand-400 font-semibold">{(player.xp || 0).toLocaleString()}</span>
                        </td>
                        <td className="px-4 py-3 text-right text-slate-400">Lvl {player.level || 1}</td>
                      </>
                    )}
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleViewProfile(player._id || player.userId)}
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {/* Pagination */}
        {(activeTab === 'xp' || activeTab === 'me') && data?.totalPages && (
          <div className="flex justify-center gap-2 mt-6 animate-fade-in">
            <Button
              disabled={page === 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
            >
              ← Previous
            </Button>
            <span className="flex items-center text-slate-400">
              Page {page} / {data.totalPages}
            </span>
            <Button
              disabled={page >= data.totalPages}
              onClick={() => setPage(p => p + 1)}
            >
              Next →
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeaderboardPage;
