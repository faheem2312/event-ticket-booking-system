import { Calendar, LogOut, Menu, ShieldCheck, Ticket, User, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  if (!user) return null;

  const desktopLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[15px] font-semibold transition whitespace-nowrap ${
      isActive
        ? 'bg-[#C6F135] text-[#101010] shadow-sm shadow-[#C6F135]/20'
        : 'text-[#A3A3A3] hover:text-white'
    }`;

  const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-semibold transition ${
      isActive
        ? 'bg-[#C6F135] text-[#101010]'
        : 'text-[#E5E5E5] hover:bg-[#262626] hover:text-white'
    }`;

  function handleLogout() {
    setMobileOpen(false);
    setUserMenuOpen(false);
    logout();
    navigate('/login');
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#262626] bg-[#101010]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr]">
        {/* Left: Brand */}
        <div className="flex items-center justify-self-start">
          <NavLink
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center font-heading text-xl font-extrabold tracking-tight text-white"
          >
            <span className="brand-wordmark text-[28px] leading-none text-white">
              Vita<span className="text-[#C6F135]">.</span>
            </span>
          </NavLink>
        </div>

        {/* Center: Desktop Navigation Tabs */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 rounded-full border border-[#2C2C2C] bg-[#181818] p-1 md:flex"
        >
          <NavLink to="/" end className={desktopLinkClass}>
            <Calendar className="h-4 w-4" />
            Events
          </NavLink>
          <NavLink to="/bookings" className={desktopLinkClass}>
            <Ticket className="h-4 w-4" />
            My Bookings
          </NavLink>
          {user.role === 'ADMIN' && (
            <NavLink to="/admin" className={desktopLinkClass}>
              <ShieldCheck className="h-4 w-4" />
              Admin Studio
            </NavLink>
          )}
        </nav>

        {/* Right: Single Desktop User Menu + Mobile Menu Toggle */}
        <div className="flex items-center gap-2.5 justify-self-end">
          <div ref={userMenuRef} className="relative hidden md:block">
            <button
              type="button"
              aria-label="Account menu"
              aria-expanded={userMenuOpen}
              aria-haspopup="menu"
              onClick={() => setUserMenuOpen((prev) => !prev)}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition ${
                userMenuOpen
                  ? 'border-[#C6F135] bg-[#C6F135]/15 text-[#C6F135]'
                  : 'border-[#2D2D2D] bg-[#1A1A1A] text-white hover:border-[#C6F135]/60 hover:text-[#C6F135]'
              }`}
            >
              <User className="h-[18px] w-[18px]" />
            </button>

            {userMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 z-40 mt-2 w-60 rounded-2xl border border-[#303030] bg-[#181818] p-2 shadow-2xl shadow-black/70"
              >
                <div className="rounded-xl bg-[#121212] px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-bold text-white">{user.name}</p>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                        user.role === 'ADMIN'
                          ? 'bg-[#C6F135]/20 text-[#C6F135]'
                          : 'bg-[#22C55E]/20 text-[#22C55E]'
                      }`}
                    >
                      {user.role}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#A3A3A3]">{user.email}</p>
                </div>

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  className="mt-1.5 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-[#E5E5E5] transition hover:bg-[#242424] hover:text-red-300"
                >
                  <LogOut className="h-4 w-4 text-[#A3A3A3]" />
                  Sign out
                </button>
              </div>
            )}
          </div>

          {/* Mobile quick status + hamburger */}
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider md:hidden ${
              user.role === 'ADMIN'
                ? 'bg-[#C6F135]/20 text-[#C6F135]'
                : 'bg-[#22C55E]/20 text-[#22C55E]'
            }`}
          >
            {user.role}
          </span>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#2D2D2D] bg-[#202020] text-white transition hover:border-[#C6F135]/60 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#262626] bg-[#161616] px-4 py-4 md:hidden">
          <div className="mb-3 flex items-center justify-between rounded-xl border border-[#2C2C2C] bg-[#202020] px-3.5 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">{user.name}</p>
              <p className="truncate text-xs text-[#A3A3A3]">{user.email}</p>
            </div>
            <span
              className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                user.role === 'ADMIN'
                  ? 'bg-[#C6F135]/20 text-[#C6F135]'
                  : 'bg-[#22C55E]/20 text-[#22C55E]'
              }`}
            >
              {user.role}
            </span>
          </div>

          <nav aria-label="Mobile Primary" className="space-y-1.5">
            <NavLink to="/" end onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
              <Calendar className="h-4 w-4" />
              Events
            </NavLink>
            <NavLink to="/bookings" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
              <Ticket className="h-4 w-4" />
              My Bookings
            </NavLink>
            {user.role === 'ADMIN' && (
              <NavLink to="/admin" onClick={() => setMobileOpen(false)} className={mobileLinkClass}>
                <ShieldCheck className="h-4 w-4" />
                Admin Studio
              </NavLink>
            )}
          </nav>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#323232] bg-[#202020] px-4 py-2.5 text-sm font-bold text-[#E5E5E5] transition hover:border-red-500/40 hover:text-red-300"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      )}
    </header>
  );
}
