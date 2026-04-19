// src/components/ui/Alert.jsx
// Inline error / success banners used in forms.

import { useState } from 'react';

const STYLES = {
  error:   'bg-red-500/10 border-red-500/30 text-red-400',
  success: 'bg-brand-500/10 border-brand-500/30 text-brand-400',
  info:    'bg-blue-500/10 border-blue-500/30 text-blue-400',
  warning: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400',
};

const ICONS = {
  error:   '✕',
  success: '✓',
  info:    'ℹ',
  warning: '⚠',
};

export const Alert = ({ type = 'error', message, onDismiss }) => {
  const [dismissed, setDismissed] = useState(false);

  if (!message || dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    onDismiss?.();
  };

  return (
    <div className={`
      flex items-start gap-3 p-3 rounded-xl border text-sm
      animate-fade-in
      ${STYLES[type]}
    `}>
      <span className="font-bold mt-0.5">{ICONS[type]}</span>
      <span className="flex-1">{message}</span>
      {onDismiss !== false && (
        <button
          onClick={handleDismiss}
          className="ml-2 font-bold hover:opacity-70 transition"
        >
          ✕
        </button>
      )}
    </div>
  );
};