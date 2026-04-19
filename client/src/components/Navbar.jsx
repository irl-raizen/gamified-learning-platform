// src/components/Navbar.jsx

import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth.js';
import { Button } from '@/components/ui/Button.jsx';
import { ThemeToggle } from '@/components/ThemeToggle.jsx';

const NAV_LINKS = [
  { to: '/dashboard',   label: 'Dashboard' },
  { to: '/play',        label: 'Play'      },
  { to: '/battle',      label: '⚔ Battle'  },
  { to: '/leaderboard', label: 'Rankings'  },
];

export const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate          = useNavigate();
  const { pathname }      = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-dark-900/80 backdrop-blur-md transition-smooth">
      <nav className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">

        {/* Brand */}
        <Link to="/dashboard" className="flex items-center gap-2 font-bold text-white hover:text-brand-400 transition-smooth">
          <span className="text-brand-500 text-xl animate-pulse-soft">⚡</span>
          <span className="hidden sm:block">CodeArena</span>
        </Link>

        {/* Nav links */}
        <ul className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(({ to, label }) => (
            <li key={to}>
              <Link
                to={to}
                className={`
                  px-3 py-1.5 rounded-lg text-sm font-medium transition-smooth
                  ${pathname === to
                    ? 'bg-brand-500/15 text-brand-400'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/80 hover-lift'
                  }
                `}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        {/* User + logout */}
        <div className="flex items-center gap-3">
          {user && (
            <div className="hidden sm:flex items-center gap-2 text-sm hover:bg-slate-800/50 px-2 py-1 rounded-lg transition-smooth">
              <span className="text-brand-400 font-semibold">Lv {user.level}</span>
              <span className="text-slate-500">·</span>
              <span className="text-slate-300 font-medium">{user.name}</span>
            </div>
          )}
          <ThemeToggle />
          <Button variant="ghost" size="sm" onClick={handleLogout} className="hover-lift">
            Sign out
          </Button>
        </div>

      </nav>
    </header>
  );
};