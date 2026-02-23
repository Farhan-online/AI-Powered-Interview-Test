import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    HiChartBar, HiLightningBolt, HiTrendingUp, HiDocumentText, HiPlus,
} from 'react-icons/hi';
import Sidebar from '../components/Sidebar';
import Card from '../components/Card';
import Button from '../components/Button';
import ScoreRing from '../components/ScoreRing';
import { useAuth } from '../context/AuthContext';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
    Title, Tooltip, Legend, Filler,
} from 'chart.js';
import api from '../utils/api';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

export default function Dashboard() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [collapsed, setCollapsed] = useState(false);

    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/interview/dashboard')
            .then((res) => setStats(res.data))
            .catch(() => setStats(null))
            .finally(() => setLoading(false));
    }, []);

    const sessions = stats?.recentSessions ?? [];
    const weakTopics = stats?.weakTopics ?? [];
    const totalSessions = stats?.totalSessions ?? 0;
    const avgScore = stats?.avgScore ?? 0;
    const bestScore = stats?.bestScore ?? 0;

    const chartData = {
        labels: sessions.map((s) => new Date(s.date).toLocaleDateString()),
        datasets: [
            {
                label: 'Score',
                data: sessions.map((s) => s.score),
                borderColor: '#818cf8',
                backgroundColor: 'rgba(129,140,248,0.15)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#818cf8',
                pointBorderColor: '#fff',
                pointRadius: 5,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
            x: { ticks: { color: '#64748b', font: { size: 11 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
            y: { min: 0, max: 100, ticks: { color: '#64748b', font: { size: 11 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
        },
    };

    const statCards = [
        { label: 'Total Sessions', value: totalSessions, icon: HiDocumentText, color: '#818cf8' },
        { label: 'Average Score', value: totalSessions ? `${avgScore}%` : '—', icon: HiChartBar, color: '#22d3ee' },
        { label: 'Best Score', value: totalSessions ? `${bestScore}%` : '—', icon: HiTrendingUp, color: '#4ade80' },
        { label: 'Weak Areas', value: weakTopics.length || '—', icon: HiLightningBolt, color: '#f59e0b' },
    ];

    return (
        <div className="min-h-screen flex">
            <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

            <main className={`flex-1 transition-all duration-300 ${collapsed ? 'ml-20' : 'ml-64'}`}>
                <div className="max-w-7xl mx-auto px-6 py-8 lg:py-10">

                    {/* ── Header ──────────────────────────────── */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
                        <div className="flex flex-col gap-1">
                            <h1 className="text-2xl font-bold text-white">
                                Welcome back,{' '}
                                <span className="gradient-text">{user?.name || 'User'}</span>
                            </h1>
                            <p className="text-sm text-slate-400">Here's your performance overview.</p>
                        </div>
                        <Button onClick={() => navigate('/interview')}>
                            <HiPlus size={18} />
                            <span>New Interview</span>
                        </Button>
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center py-32">
                            <p className="text-slate-400 text-sm">Loading your data…</p>
                        </div>
                    ) : totalSessions === 0 ? (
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
                                <h2 className="text-lg font-semibold text-white mb-1">No interviews yet</h2>
                                <p className="text-sm text-slate-400 mb-6">
                                    Start your first AI mock interview to see your stats here.
                                </p>
                                <Button onClick={() => navigate('/interview')}>
                                    <HiPlus size={18} />
                                    <span>Start Interview</span>
                                </Button>
                            </div>
                        </motion.div>
                    ) : (
                        <>
                            {/* ── Stats row ───────────────────────────── */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                                {statCards.map((stat) => (
                                    <Card key={stat.label}>
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex flex-col gap-1">
                                                <p className="text-xs text-slate-400 uppercase tracking-wider">{stat.label}</p>
                                                <p className="text-2xl font-bold" style={{ color: stat.color }}>{stat.value}</p>
                                            </div>
                                            <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                                                style={{ background: 'rgba(51,65,85,0.5)' }}>
                                                <stat.icon size={22} style={{ color: stat.color }} />
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>

                            {/* ── Chart + Score Ring ───────────────────── */}
                            <div className="grid lg:grid-cols-3 gap-6 mb-8">
                                <Card className="lg:col-span-2">
                                    <h3 className="text-sm font-semibold text-slate-300 mb-4">Score History</h3>
                                    <div className="h-64">
                                        <Line data={chartData} options={chartOptions} />
                                    </div>
                                </Card>

                                <Card className="flex flex-col items-center justify-center gap-4 py-6">
                                    <h3 className="text-sm font-semibold text-slate-300">Average Score</h3>
                                    <ScoreRing score={avgScore} />
                                </Card>
                            </div>

                            {/* ── Recent Sessions + Weak Topics ─────────── */}
                            <div className="grid lg:grid-cols-2 gap-6">
                                <Card>
                                    <h3 className="text-sm font-semibold text-slate-300 mb-4">Recent Sessions</h3>
                                    <div className="flex flex-col gap-3">
                                        {sessions.slice(-4).reverse().map((s) => (
                                            <div
                                                key={s.id}
                                                className="flex items-center justify-between gap-4 p-3 rounded-xl cursor-pointer transition-colors"
                                                style={{ background: 'rgba(51,65,85,0.3)' }}
                                                onClick={() => navigate(`/results/${s.id}`)}
                                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(51,65,85,0.5)'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'rgba(51,65,85,0.3)'}
                                            >
                                                <div className="flex flex-col gap-0.5 min-w-0">
                                                    <p className="text-sm font-medium text-white truncate">{s.role}</p>
                                                    <p className="text-xs text-slate-500">{new Date(s.date).toLocaleDateString()}</p>
                                                </div>
                                                <span
                                                    className="text-sm font-bold shrink-0"
                                                    style={{ color: s.score >= 80 ? '#4ade80' : s.score >= 60 ? '#facc15' : '#f87171' }}
                                                >
                                                    {s.score}%
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </Card>

                                <Card>
                                    <h3 className="text-sm font-semibold text-slate-300 mb-4">Weak Topics</h3>
                                    {weakTopics.length === 0 ? (
                                        <p className="text-sm text-slate-500 py-4 text-center">No weak topics identified yet.</p>
                                    ) : (
                                        <div className="flex flex-col gap-2">
                                            {weakTopics.map((t) => (
                                                <div key={t} className="flex items-center gap-3 p-3 rounded-xl"
                                                    style={{ background: 'rgba(51,65,85,0.3)' }}>
                                                    <div className="w-2 h-2 rounded-full shrink-0" style={{ background: '#f59e0b' }} />
                                                    <p className="text-sm text-slate-300">{t}</p>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </Card>
                            </div>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
