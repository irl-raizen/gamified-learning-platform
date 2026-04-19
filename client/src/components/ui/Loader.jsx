// src/components/ui/Loader.jsx
// Spinner loader with multiple size variants.

const SIZE_CLASSES = {
  sm: 'w-6 h-6',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
};

const SPINNER_SIZES = {
  sm: 'border-2',
  md: 'border-4',
  lg: 'border-4',
};

/**
 * Flexible loader component.
 * @param {string} size - 'sm' | 'md' | 'lg' (default: 'md')
 * @param {string} message - Optional loading message
 * @param {boolean} fullscreen - Full-screen overlay (default: false)
 */
export const Loader = ({ size = 'md', message, fullscreen = false }) => {
  const spinner = (
    <div className={`relative ${SIZE_CLASSES[size]}`}>
      <div className={`absolute inset-0 rounded-full ${SPINNER_SIZES[size]} border-slate-700`} />
      <div className={`absolute inset-0 rounded-full ${SPINNER_SIZES[size]} border-transparent border-t-brand-500 animate-spin`} />
    </div>
  );

  if (fullscreen) {
    return (
      <div className="min-h-screen bg-dark-900 flex flex-col items-center justify-center gap-4">
        {spinner}
        {message && <p className="text-slate-400 text-sm">{message}</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      {spinner}
      {message && <p className="text-slate-400 text-sm">{message}</p>}
    </div>
  );
};