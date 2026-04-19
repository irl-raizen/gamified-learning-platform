// src/components/TestResultPanel.jsx
// Displays per-test-case results after a submission.

const TestCase = ({ result, index }) => {
  const { passed, description, input, expected, received, error } = result;

  return (
    <div className={`
      rounded-xl border p-4 text-sm transition-all
      ${passed
        ? 'bg-brand-500/5 border-brand-500/20'
        : 'bg-red-500/5 border-red-500/20'}
    `}>
      <div className="flex items-center gap-2 mb-2">
        <span className={`text-base ${passed ? 'text-brand-400' : 'text-red-400'}`}>
          {passed ? '✓' : '✕'}
        </span>
        <span className="font-medium text-slate-200">
          Test {index + 1}: {description}
        </span>
      </div>

      <div className="flex flex-col gap-1 font-mono text-xs text-slate-400 pl-5">
        {input && (
          <p><span className="text-slate-500">Input:    </span>{input}</p>
        )}
        <p><span className="text-slate-500">Expected: </span>
          <span className="text-brand-400">{expected}</span>
        </p>
        {!passed && received !== null && (
          <p><span className="text-slate-500">Received: </span>
            <span className="text-red-400">{received ?? 'undefined'}</span>
          </p>
        )}
        {error && (
          <p className="text-red-400 mt-1">⚠ {error}</p>
        )}
      </div>
    </div>
  );
};

export const TestResultPanel = ({ results, passed, passedCount, totalCount, xpAwarded }) => {
  if (!results?.length) return null;

  return (
    <div className="flex flex-col gap-4 animate-fade-in">

      {/* Summary banner */}
      <div className={`
        flex items-center justify-between p-4 rounded-xl border
        ${passed
          ? 'bg-brand-500/10 border-brand-500/30'
          : 'bg-red-500/10 border-red-500/30'}
      `}>
        <div>
          <p className={`font-bold text-lg ${passed ? 'text-brand-400' : 'text-red-400'}`}>
            {passed ? '🎉 All tests passed!' : `${passedCount} / ${totalCount} tests passed`}
          </p>
          {!passed && (
            <p className="text-slate-400 text-sm mt-0.5">Fix the failing tests and try again</p>
          )}
        </div>
        {xpAwarded > 0 && (
          <div className="text-center">
            <p className="text-2xl font-bold text-brand-400">+{xpAwarded}</p>
            <p className="text-xs text-slate-400">XP earned</p>
          </div>
        )}
      </div>

      {/* Per-test results */}
      <div className="flex flex-col gap-2">
        {results.map((result, i) => (
          <TestCase key={i} result={result} index={i} />
        ))}
      </div>

    </div>
  );
};