import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import Button from './Button';
import { HiMenu, HiX } from 'react-icons/hi';
import { useState } from 'react';

/* ── Sliding theme toggle switch ─────────────────────────── */
function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();
    const isLight = theme === 'light';

    return (
        <button
            onClick={toggleTheme}
            title={isLight ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
            aria-label="Toggle theme"
            style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                width: '56px',
                height: '28px',
                borderRadius: '999px',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
                flexShrink: 0,
                transition: 'background 0.4s ease, box-shadow 0.4s ease',
                background: isLight
                    ? 'linear-gradient(135deg, #606c38, #DDA15E)'
                    : 'linear-gradient(135deg, #1e1b4b, #4f46e5)',
                boxShadow: isLight
                    ? '0 0 10px rgba(221,161,94,0.4), inset 0 1px 3px rgba(0,0,0,0.2)'
                    : '0 0 10px rgba(99,102,241,0.4), inset 0 1px 3px rgba(0,0,0,0.3)',
            }}
        >
            {/* Moon icon – visible in dark mode */}
            <span style={{
                position: 'absolute',
                left: '6px',
                fontSize: '12px',
                opacity: isLight ? 0 : 1,
                transition: 'opacity 0.3s ease',
                userSelect: 'none',
                lineHeight: 1,
            }}>🌙</span>

            {/* Sun icon – visible in light mode */}
            <span style={{
                position: 'absolute',
                right: '6px',
                fontSize: '12px',
                opacity: isLight ? 1 : 0,
                transition: 'opacity 0.3s ease',
                userSelect: 'none',
                lineHeight: 1,
            }}>☀️</span>

            {/* Sliding knob */}
            <span style={{
                position: 'absolute',
                top: '3px',
                left: isLight ? 'calc(100% - 25px)' : '3px',
                width: '22px',
                height: '22px',
                borderRadius: '50%',
                background: '#ffffff',
                boxShadow: '0 2px 6px rgba(0,0,0,0.35)',
                transition: 'left 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '11px',
                lineHeight: 1,
            }}>
                {isLight ? '☀️' : '🌙'}
            </span>
        </button>
    );
}

/**
 * Public navbar for landing / auth pages.
 */
export default function Navbar() {
    const { isAuthenticated, logout } = useAuth();
    const { theme } = useTheme();
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

                {/* Logo */}
                <Link to="/" className="flex items-center gap-3 shrink-0">
                    <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white text-lg shrink-0"
                        style={{
                            background: theme === 'light'
                                ? 'linear-gradient(135deg, #606c38, #DDA15E)'
                                : 'linear-gradient(135deg, #6366f1, #22d3ee)',
                        }}
                    >
                        AI
                    </div>
                    <span className="text-lg font-bold text-white hidden sm:inline">InterviewPrep</span>
                </Link>

                {/* Desktop links */}
                <div className="hidden md:flex items-center gap-4">
                    <Link to="/" className="text-sm text-slate-300 hover:text-white transition-colors px-2">Home</Link>
                    <Link to="/about" className="text-sm text-slate-300 hover:text-white transition-colors px-2">About</Link>
                    {isAuthenticated ? (
                        <>
                            <Button variant="ghost" onClick={() => navigate('/dashboard')}>Dashboard</Button>
                            <Button variant="secondary" onClick={logout}>Logout</Button>
                        </>
                    ) : (
                        <>
                            <Button variant="ghost" onClick={() => navigate('/login')}>Login</Button>
                            <Button onClick={() => navigate('/signup')}>Get Started</Button>
                        </>
                    )}
                    <ThemeToggle />
                </div>

                {/* Mobile: theme toggle + hamburger */}
                <div className="md:hidden flex items-center gap-3">
                    <ThemeToggle />
                    <button className="text-slate-300 p-2" onClick={() => setMobileOpen(!mobileOpen)}>
                        {mobileOpen ? <HiX size={24} /> : <HiMenu size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            {mobileOpen && (
                <div className="md:hidden glass border-t border-white/10 px-4 pb-4 pt-2 flex flex-col gap-2">
                    <Link to="/" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-slate-300 hover:text-white">Home</Link>
                    <Link to="/about" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-slate-300 hover:text-white">About</Link>
                    {isAuthenticated ? (
                        <>
                            <Button variant="ghost" fullWidth onClick={() => { setMobileOpen(false); navigate('/dashboard'); }}>Dashboard</Button>
                            <Button variant="secondary" fullWidth onClick={() => { setMobileOpen(false); logout(); }}>Logout</Button>
                        </>
                    ) : (
                        <>
                            <Button variant="ghost" fullWidth onClick={() => { setMobileOpen(false); navigate('/login'); }}>Login</Button>
                            <Button fullWidth onClick={() => { setMobileOpen(false); navigate('/signup'); }}>Get Started</Button>
                        </>
                    )}
                </div>
            )}
        </nav>
    );
}
