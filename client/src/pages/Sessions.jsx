import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiSearch, HiCalendar, HiTrendingUp, HiPlus, HiDocumentText } from 'react-icons/hi';
import Sidebar from '../components/Sidebar';
import Card from '../components/Card';
import Button from '../components/Button';
import api from '../utils/api';

export default function Sessions() {
    const navigate = useNavigate();
    const [collapsed, setCollapsed] = useState(false);
    const [search, setSearch] = useState('');
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/interview/sessions')
            .then((res) => setSessions(res.data.sessions ?? []))
            .catch(() => setSessions([]))
            .finally(() => setLoading(false));
    }, []);

    const filtered = sessions.filter((s) =>
        s.role.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="min-h-screen flex">
            <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

            <main className={`flex-1 transition-all duration-300 ${collapsed ? 'ml-20' : 'ml-64'}`}>
                <div className="max-w-7xl mx-auto px-6 py-8 lg:py-10">

                    {/* ── Header ──────────────────────────────── */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                        <div className="flex flex-col gap-1">
                            <h1 className="text-2xl font-bold text-white">My Sessions</h1>
                            <p className="text-sm text-slate-400">Review your past interview sessions.</p>
                        </div>
                        <Button onClick={() => navigate('/interview')}>
                            <HiPlus size={18} />
                            <span>New Interview</span>
                        </Button>
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center py-32">
                            <p className="text-slate-400 text-sm">Loading sessions…</p>
                        </div>
                    ) : sessions.length === 0 ? (
                        /* ── Empty state ────────────────────────── */
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex flex-col items-center justify-center py-32 gap-5"
                        >
                            <div className="w-20 h-20 rounded-2xl flex items-center justify-center"
                                style={{ background: 'rgba(99,102,241,0.12)' }}>
                                <HiDocumentText size={40} className="text-indigo-400" />
                            </div>
                            <div className="text-center">
                                <h2 className="text-lg font-semibold text-white mb-1">No sessions yet</h2>
                                <p className="text-sm text-slate-400 mb-6">
                                    Complete your first interview to see it listed here.
                                </p>
                                <Button onClick={() => navigate('/interview')}>
                                    <HiPlus size={18} />
                                    <span>Start Interview</span>
                                </Button>
                            </div>
                        </motion.div>
                    ) : (
                        <>
                            {/* ── Search ──────────────────────────────── */}
                            <div className="relative max-w-sm mb-8">
                                <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search by role..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-700 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
                                    style={{ background: 'rgba(30, 41, 59, 0.6)' }}
                                />
                            </div>

                            {/* ── Sessions list ───────────────────────── */}
                            <div className="flex flex-col gap-4">
                                {filtered.map((s, i) => (
                                    <motion.div
                                        key={s.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                    >
                                        <Card
                                            onClick={() => navigate(`/results/${s.id}`)}
                                            className="hover:border-indigo-500/30 cursor-pointer"
                                        >
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                                <div className="flex flex-col gap-1.5 min-w-0">
                                                    <h3 className="text-base font-semibold text-white">{s.role}</h3>
                                                    <div className="flex items-center gap-4">
                                                        <span className="flex items-center gap-1.5 text-xs text-slate-500">
                                                            <HiCalendar size={14} />
                                                            {new Date(s.date).toLocaleDateString()}
                                                        </span>
                                                        <span className="text-xs text-slate-500">{s.questionsCount} questions</span>
                                                        {s.status !== 'evaluated' && (
                                                            <span className="text-xs text-amber-400">In progress</span>
                                                        )}
                                                    </div>
                                                </div>
                                                {s.score != null && (
                                                    <div className="flex items-center gap-2 shrink-0">
                                                        <HiTrendingUp
                                                            size={18}
                                                            style={{ color: s.score >= 80 ? '#4ade80' : s.score >= 60 ? '#facc15' : '#f87171' }}
                                                        />
                                                        <span
                                                            className="text-lg font-bold"
                                                            style={{ color: s.score >= 80 ? '#4ade80' : s.score >= 60 ? '#facc15' : '#f87171' }}
                                                        >
                                                            {s.score}%
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </Card>
                                    </motion.div>
                                ))}

                                {filtered.length === 0 && (
                                    <div className="text-center py-16">
                                        <p className="text-slate-500 text-sm">No sessions match your search.</p>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
