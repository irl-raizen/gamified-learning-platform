// src/components/ui/Input.jsx

export const Input = ({
  label,
  error,
  id,
  className = '',
  ...props
}) => {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-slate-300">
          {label}
        </label>
      )}

      <input
        id={id}
        className={`
          w-full px-4 py-2.5 rounded-xl
          bg-dark-900 border
          text-white text-sm placeholder-slate-500
          transition-colors duration-200
          focus:outline-none focus:ring-2 focus:ring-brand-500
          ${error
            ? 'border-red-500 focus:ring-red-500'
            : 'border-slate-700 hover:border-slate-600 focus:border-brand-500'
          }
          ${className}
        `}
        {...props}
      />

      {error && (
        <p className="text-xs text-red-400 flex items-center gap-1">
          <span>⚠</span> {error}
        </p>
      )}
    </div>
  );
};