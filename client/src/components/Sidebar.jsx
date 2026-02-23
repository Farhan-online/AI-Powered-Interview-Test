import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    HiHome, HiDocumentText, HiChat, HiChartBar, HiLogout,
} from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';

const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: HiHome },
    { to: '/interview', label: 'New Interview', icon: HiChat },
    { to: '/sessions', label: 'My Sessions', icon: HiDocumentText },
    { to: '/analytics', label: 'Analytics', icon: HiChartBar },
];

/**
 * Dashboard sidebar navigation with active‑route highlighting.
 */
export default function Sidebar({ collapsed, onToggle }) {
    const { pathname } = useLocation();
    const { logout, user } = useAuth();

    return (
        <aside
            className={`fixed left-0 top-0 z-40 h-screen flex flex-col transition-all duration-300 glass border-r border-white/10 ${collapsed ? 'w-20' : 'w-64'}`}
        >
            {/* ── Logo ─────────────────────────────────────── */}
            <div className={`flex items-center h-16 border-b border-white/10 shrink-0 ${collapsed ? 'justify-center px-0' : 'gap-3 px-5'}`}>
                <button
                    onClick={onToggle}
                    className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white text-base shrink-0 hover:opacity-80 transition-opacity"
                    style={{ background: 'linear-gradient(135deg, #6366f1, #22d3ee)' }}
                    title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                    AI
                </button>
                {!collapsed && (
                    <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-sm font-semibold text-white whitespace-nowrap"
                    >
                        InterviewPrep
                    </motion.span>
                )}
            </div>

            {/* ── Nav items ────────────────────────────────── */}
            <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
                {navItems.map(({ to, label, icon: Icon }) => {
                    const active = pathname === to;
                    return (
                        <Link
                            key={to}
                            to={to}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${collapsed ? 'justify-center' : ''} ${active
                                ? 'text-indigo-300'
                                : 'text-slate-400 hover:text-white'
                                }`}
                            style={active ? { background: 'rgba(99,102,241,0.2)' } : {}}
                            title={collapsed ? label : ''}
                        >
                            <Icon size={20} className="shrink-0" />
                            {!collapsed && <span>{label}</span>}
                        </Link>
                    );
                })}
            </nav>

            {/* ── Footer ───────────────────────────────────── */}
            <div className={`px-3 pb-4 border-t border-white/10 pt-3 flex flex-col gap-1`}>
                <button
                    onClick={logout}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-red-400 transition-all w-full ${collapsed ? 'justify-center' : ''}`}
                    style={{}}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                    onMouseLeave={e => e.currentTarget.style.background = ''}
                    title={collapsed ? 'Logout' : ''}
                >
                    <HiLogout size={20} className="shrink-0" />
                    {!collapsed && <span>Logout</span>}
                </button>

                {/* User avatar */}
                {!collapsed && user && (
                    <div className="flex items-center gap-3 px-3 py-2 mt-1">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                            style={{ background: 'linear-gradient(135deg, #6366f1, #22d3ee)' }}>
                            {user.name?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-white truncate">{user.name}</p>
                            <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
                        </div>
                    </div>
                )}
            </div>
        </aside>
    );
}
