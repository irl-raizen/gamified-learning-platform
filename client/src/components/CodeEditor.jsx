// src/components/CodeEditor.jsx
// Lightweight code editor built on a styled <textarea>.
// Supports: tab insertion, line numbers, syntax-aware font.
// For production, swap the textarea for @monaco-editor/react.

import { useRef, useState, useCallback } from 'react';

const FONT_SIZE_OPTIONS = [12, 13, 14, 15, 16];

export const CodeEditor = ({
  value,
  onChange,
  language = 'javascript',
  readOnly = false,
  minHeight = 320,
}) => {
  const textareaRef          = useRef(null);
  const [fontSize, setFontSize] = useState(14);

  // ── Tab key → insert 2 spaces instead of focus-shift ─────────
  const handleKeyDown = useCallback((e) => {
    if (e.key !== 'Tab') return;
    e.preventDefault();

    const el    = e.target;
    const start = el.selectionStart;
    const end   = el.selectionEnd;
    const TAB   = '  '; // 2-space indent

    // Insert spaces at cursor
    const next = value.substring(0, start) + TAB + value.substring(end);
    onChange(next);

    // Restore cursor position after React re-render
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = start + TAB.length;
    });
  }, [value, onChange]);

  // ── Line numbers ─────────────────────────────────────────────
  const lines     = value.split('\n');
  const lineCount = lines.length;

  return (
    <div className="flex flex-col gap-2">

      {/* Toolbar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-dark-950 border-b border-slate-800 rounded-t-xl">
        <div className="flex items-center gap-2">
          {/* Traffic lights */}
          <span className="w-3 h-3 rounded-full bg-red-500/70" />
          <span className="w-3 h-3 rounded-full bg-yellow-500/70" />
          <span className="w-3 h-3 rounded-full bg-green-500/70" />
          <span className="ml-2 text-xs text-slate-500 font-mono">{language}</span>
        </div>

        {/* Font size control */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-600">Font</span>
          {FONT_SIZE_OPTIONS.map(size => (
            <button
              key={size}
              onClick={() => setFontSize(size)}
              className={`
                text-xs px-1.5 py-0.5 rounded transition-colors
                ${fontSize === size
                  ? 'bg-brand-500/20 text-brand-400'
                  : 'text-slate-500 hover:text-slate-300'}
              `}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Editor body */}
      <div
        className="relative flex bg-dark-950 rounded-b-xl border border-slate-800 overflow-hidden"
        style={{ minHeight }}
      >
        {/* Line numbers */}
        <div
          className="select-none flex flex-col items-end pr-3 pt-4 pb-4 pl-3
                     bg-dark-950 border-r border-slate-800 text-slate-600"
          style={{ fontFamily: 'JetBrains Mono, monospace', fontSize }}
          aria-hidden="true"
        >
          {Array.from({ length: lineCount }, (_, i) => (
            <span key={i} className="leading-6">{i + 1}</span>
          ))}
        </div>

        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          readOnly={readOnly}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          className={`
            flex-1 resize-none outline-none bg-transparent
            text-slate-100 caret-brand-400
            pt-4 pb-4 px-4 leading-6
            ${readOnly ? 'opacity-70 cursor-not-allowed' : ''}
          `}
          style={{ fontFamily: 'JetBrains Mono, monospace', fontSize, minHeight }}
        />
      </div>

      {/* Status bar */}
      <div className="flex justify-between text-xs text-slate-600 px-1">
        <span>Ln {lineCount} · {value.length} chars</span>
        <span>Tab = 2 spaces</span>
      </div>
    </div>
  );
};