import { Calendar, LogOut, ShieldCheck, Ticket } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${
      isActive
        ? 'bg-[#C6F135] text-[#101010] shadow-sm shadow-[#C6F135]/20'
        : 'text-[#A3A3A3] hover:bg-[#202020] hover:text-white'
    }`;

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#262626] bg-[#101010]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-6">
          <NavLink
            to="/"
            className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C6F135] text-[#101010] shadow-lg shadow-[#C6F135]/20">
              <Ticket className="h-5 w-5 stroke-[2.4]" />
            </span>
            <span>
              Vita<span className="text-[#C6F135]">.</span>
            </span>
          </NavLink>

          <nav className="flex items-center gap-1.5">
            <NavLink to="/" end className={linkClass}>
              <Calendar className="h-4 w-4" />
              Events
            </NavLink>
            <NavLink to="/bookings" className={linkClass}>
              <Ticket className="h-4 w-4" />
              My Bookings
            </NavLink>
            {user.role === 'ADMIN' && (
              <NavLink to="/admin" className={linkClass}>
                <ShieldCheck className="h-4 w-4" />
                Admin Studio
              </NavLink>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-[#2D2D2D] bg-[#202020] px-3.5 py-1.5 text-xs sm:flex">
            <span className="font-semibold text-white">{user.name}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                user.role === 'ADMIN'
                  ? 'bg-[#C6F135]/20 text-[#C6F135]'
                  : 'bg-[#22C55E]/20 text-[#22C55E]'
              }`}
            >
              {user.role}
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2D2D2D] bg-[#202020] px-3.5 py-2 text-xs font-bold text-[#A3A3A3] transition hover:border-[#404040] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
