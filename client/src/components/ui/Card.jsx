// src/components/ui/Card.jsx

export const Card = ({ children, className = '', ...props }) => (
  <div
    className={`glass-card p-6 ${className}`}
    {...props}
  >
    {children}
  </div>
);