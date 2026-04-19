// src/pages/GamePage.jsx
// Single-player challenge page.
// Flow: select challenge → load editor → submit → show results → award XP.

import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth.js';
import { fetchChallengesApi, fetchChallengeByIdApi, submitChallengeApi } from '@/api/challengeApi.js';
import { CodeEditor }       from '@/components/CodeEditor.jsx';
import { TestResultPanel }  from '@/components/TestResultPanel.jsx';
import { DifficultyBadge }  from '@/components/DifficultyBadge.jsx';
import { Button }           from '@/components/ui/Button.jsx';
import { Loader }           from '@/components/ui/Loader.jsx';
import { Alert }            from '@/components/ui/Alert.jsx';
import { XPBar }            from '@/components/XPBar.jsx';
import { useNavigate }      from 'react-router-dom';

// ── Timer hook ────────────────────────────────────────────────
const useTimer = (active) => {
  const [elapsed, setElapsed] = useState(0);
  const intervalRef           = useRef(null);

  useEffect(() => {
    if (active) {
      intervalRef.current = setInterval(() => setElapsed(s => s + 1), 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [active]);

  const reset = () => setElapsed(0);

  const format = (s) => {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  };

  return { elapsed, format: format(elapsed), reset };
};

// ── Challenge selector sidebar ─────────────────────────────────
const ChallengeSidebar = ({ challenges, selected, onSelect, loading }) => {
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all'
    ? challenges
    : challenges.filter(c => c.difficulty === filter);

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-slate-800">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Challenges
        </p>
        <div className="flex gap-1.5">
          {['all', 'easy', 'medium', 'hard'].map(d => (
            <button
              key={d}
              onClick={() => setFilter(d)}
              className={`
                px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-smooth
                ${filter === d
                  ? 'bg-brand-500/20 text-brand-400'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'}
              `}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-6 h-6 border-2 border-slate-700 border-t-brand-500 rounded-full animate-spin" />
          </div>
        ) : filtered.map((c, idx) => (
          <button
            key={c.id}
            onClick={() => onSelect(c.id)}
            className={`
              w-full text-left px-4 py-3 border-b border-slate-800/50
              transition-smooth hover:bg-slate-800/50 hover-lift
              ${selected?.id === c.id ? 'bg-brand-500/10 border-l-2 border-l-brand-500' : ''}
            `}
            style={{
              animation: 'fadeIn 0.3s ease-out forwards',
              animationDelay: `${idx * 0.05}s`,
              opacity: 0,
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-medium text-slate-200 leading-snug">{c.title}</p>
              <DifficultyBadge difficulty={c.difficulty} />
            </div>
            <div className="flex gap-3 mt-1">
              <span className="text-xs text-slate-500">
                ⭐ {c.xpReward} XP
              </span>
              <span className="text-xs text-slate-500">
                ✓ {c.solvedCount}
              </span>
            </div>
          </button>
        ))}

        {!loading && filtered.length === 0 && (
          <p className="text-sm text-slate-500 text-center py-8 animate-fade-in">No challenges found</p>
        )}
      </div>
    </div>
  );
};

// ── Main GamePage ─────────────────────────────────────────────
export const GamePage = () => {
  const { user }   = useAuth();
  const navigate   = useNavigate();

  // Challenge list state
  const [challenges,      setChallenges]      = useState([]);
  const [listLoading,     setListLoading]     = useState(true);

  // Active challenge state
  const [challenge,       setChallenge]       = useState(null);
  const [challengeLoading, setChallengeLoading] = useState(false);

  // Editor state
  const [language,        setLanguage]        = useState('javascript');
  const [code,            setCode]            = useState('');
  const [submitting,      setSubmitting]       = useState(false);
  const [result,          setResult]           = useState(null);
  const [apiError,        setApiError]         = useState('');
  const [gameActive,      setGameActive]       = useState(false);

  const timer = useTimer(gameActive);

  // ── Load challenge list ──────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        const { challenges } = await fetchChallengesApi();
        setChallenges(challenges);
      } catch {
        setApiError('Failed to load challenges. Please refresh.');
      } finally {
        setListLoading(false);
      }
    };
    load();
  }, []);

  // ── Select a challenge ───────────────────────────────────────
  const handleSelectChallenge = useCallback(async (id) => {
    setChallengeLoading(true);
    setResult(null);
    setApiError('');
    setGameActive(false);
    setLanguage('javascript');
    timer.reset();

    try {
      const { challenge } = await fetchChallengeByIdApi(id, 'javascript');
      setChallenge(challenge);
      setCode(challenge.starterCode || '');
      setGameActive(true);
    } catch {
      setApiError('Failed to load challenge.');
    } finally {
      setChallengeLoading(false);
    }
  }, [timer]);

  // ── Change language ─────────────────────────────────────────
  const handleChangeLanguage = useCallback(async (newLanguage) => {
    setLanguage(newLanguage);
    setResult(null);
    setApiError('');

    if (!challenge) return;

    try {
      const { challenge: updatedChallenge } = await fetchChallengeByIdApi(challenge.id, newLanguage);
      setCode(updatedChallenge.starterCode || '');
    } catch {
      setApiError('Failed to load starter code for this language.');
    }
  }, [challenge]);

  // ── Submit ───────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!challenge || !code.trim()) return;

    setSubmitting(true);
    setApiError('');
    setGameActive(false); // pause timer

    try {
      const data = await submitChallengeApi(challenge.id, {
        code,
        timeTaken: timer.elapsed,
        language,
      });
      setResult(data);
    } catch (err) {
      setApiError(err.response?.data?.error || 'Submission failed. Try again.');
      setGameActive(true); // resume timer on error
    } finally {
      setSubmitting(false);
    }
  };

  // ── Reset to try again ───────────────────────────────────────
  const handleTryAgain = () => {
    setResult(null);
    setApiError('');
    setCode(challenge?.starterCode || '');
    timer.reset();
    setGameActive(true);
  };

  return (
    <div className="h-[calc(100vh-56px)] flex overflow-hidden">

      {/* ── Left: challenge selector ── */}
      <aside className="w-64 flex-shrink-0 border-r border-slate-800 bg-dark-900 overflow-hidden flex flex-col">
        <ChallengeSidebar
          challenges={challenges}
          selected={challenge}
          onSelect={handleSelectChallenge}
          loading={listLoading}
        />
      </aside>

      {/* ── Main area ── */}
      {!challenge && !challengeLoading ? (

        /* Empty state */
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center px-8 animate-fade-in">
          <span className="text-6xl animate-bounce-soft">📝</span>
          <h2 className="text-xl font-bold text-white">Select a challenge</h2>
          <p className="text-slate-400 text-sm max-w-sm">
            Pick a challenge from the left panel to start coding.
            Complete it to earn XP and climb the leaderboard.
          </p>
        </div>

      ) : challengeLoading ? (

        <div className="flex-1 flex items-center justify-center animate-fade-in">
          <Loader message="Loading challenge..." />
        </div>

      ) : (

        /* Two-column: problem description + editor */
        <div className="flex-1 flex overflow-hidden animate-fade-in">

          {/* ── Problem description panel ── */}
          <div className="w-2/5 flex-shrink-0 flex flex-col border-r border-slate-800 overflow-hidden">

            {/* Header */}
            <div className="p-5 border-b border-slate-800 flex items-start justify-between gap-3 hover-lift transition-shadow">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <DifficultyBadge difficulty={challenge.difficulty} />
                  <span className="text-xs text-slate-500">⭐ {challenge.xpReward} XP</span>
                  <span className="text-xs text-slate-500">⏱ {challenge.estimatedMinutes}m</span>
                </div>
                <h2 className="text-lg font-bold text-white">{challenge.title}</h2>
              </div>

              {/* Timer */}
              <div className={`
                font-mono text-lg font-bold px-3 py-1 rounded-lg border transition-smooth
                ${gameActive
                  ? 'text-brand-400 border-brand-500/30 bg-brand-500/10 animate-pulse-soft'
                  : 'text-slate-400 border-slate-700 bg-dark-850'}
              `}>
                {timer.format}
              </div>
            </div>

            {/* Description */}
            <div className="flex-1 overflow-y-auto p-5">
              <div className="prose prose-invert prose-sm max-w-none">
                <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
                  {challenge.description}
                </div>
              </div>

              {challenge.constraints && (
                <div className="mt-4 p-3 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:bg-slate-800/80 transition-smooth">
                  <p className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">
                    Constraints
                  </p>
                  <p className="text-xs text-slate-400 whitespace-pre-wrap font-mono">
                    {challenge.constraints}
                  </p>
                </div>
              )}

              {/* Visible test cases */}
              {challenge.visibleTests?.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">
                    Example Tests ({challenge.testCaseCount} total)
                  </p>
                  {challenge.visibleTests.map((tc, i) => (
                    <div
                      key={i}
                      className="mb-2 p-3 rounded-xl bg-dark-950 border border-slate-800 font-mono text-xs hover:border-slate-700 hover-lift transition-smooth"
                      style={{
                        animation: 'fadeIn 0.3s ease-out forwards',
                        animationDelay: `${i * 0.05}s`,
                        opacity: 0,
                      }}
                    >
                      <p className="text-slate-500">{tc.description}</p>
                      {tc.input && (
                        <p className="mt-1">
                          <span className="text-slate-500">Input: </span>
                          <span className="text-slate-300">{tc.input}</span>
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* ── Editor + results panel ── */}
          <div className="flex-1 flex flex-col overflow-hidden">

            {/* Editor toolbar */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800 bg-dark-850/50 hover:bg-dark-850 transition-smooth">
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500 font-mono">{challenge.category}</span>
                
                {/* Language selector */}
                {challenge.supportedLanguages && challenge.supportedLanguages.length > 0 && (
                  <select
                    value={language}
                    onChange={(e) => handleChangeLanguage(e.target.value)}
                    disabled={submitting || result?.passed}
                    className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 hover:border-slate-600 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 disabled:opacity-50 disabled:cursor-not-allowed transition-smooth"
                  >
                    {challenge.supportedLanguages.map(lang => (
                      <option key={lang} value={lang}>
                        {lang.charAt(0).toUpperCase() + lang.slice(1).replace(/([A-Z])/g, ' $1')}
                      </option>
                    ))}
                  </select>
                )}

                {result && (
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full animate-fade-in ${
                    result.passed
                      ? 'bg-brand-500/20 text-brand-400'
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {result.passedCount}/{result.totalCount} passed
                  </span>
                )}
              </div>

              <div className="flex gap-2">
                {result && !result.passed && (
                  <Button variant="ghost" size="sm" onClick={handleTryAgain}>
                    ↺ Reset
                  </Button>
                )}
                {result?.passed ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setResult(null);
                      setChallenge(null);
                      setCode('');
                    }}
                  >
                    Next challenge →
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={handleSubmit}
                    loading={submitting}
                    disabled={!code.trim() || submitting}
                  >
                    ▶ Run & Submit
                  </Button>
                )}
              </div>
            </div>

            {/* Scrollable editor + results area */}
            <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">

              <Alert type="error" message={apiError} />

              <CodeEditor
                value={code}
                onChange={setCode}
                language={language}
                readOnly={submitting || (result?.passed ?? false)}
                minHeight={280}
              />

              {/* Test results */}
              {result && (
                <div className="animate-slide-in">
                  <TestResultPanel
                    results={result.testResults}
                    passed={result.passed}
                    passedCount={result.passedCount}
                    totalCount={result.totalCount}
                    xpAwarded={result.xpAwarded}
                  />
                </div>
              )}

              {/* Updated XP bar after success */}
              {result?.passed && user && (
                <div className="glass-card p-4 hover-lift animate-bounce-soft">
                  <p className="text-xs text-slate-400 mb-2 uppercase tracking-wider font-semibold">
                    Your Progress
                  </p>
                  <XPBar
                    xp={user.xp + result.xpAwarded}
                    level={user.level}
                  />
                </div>
              )}

            </div>
          </div>

        </div>
      )}
    </div>
  );
};