// src/components/ThemeToggle.jsx
// Theme toggle button for navbar

import { useTheme } from '@/context/ThemeContext.jsx';
import { Button } from '@/components/ui/Button.jsx';

export const ThemeToggle = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <Button
      onClick={toggleTheme}
      variant="ghost"
      size="sm"
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? '☀️' : '🌙'}
    </Button>
  );
};

export default ThemeToggle;