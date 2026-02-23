import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    HiChartBar, HiTrendingUp, HiLightningBolt, HiPlus,
} from 'react-icons/hi';
import Sidebar from '../components/Sidebar';
import Card from '../components/Card';
import ScoreRing from '../components/ScoreRing';
import Button from '../components/Button';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
    Chart as ChartJS, CategoryScale, LinearScale, BarElement,
    ArcElement, Tooltip, Legend,
} from 'chart.js';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function Analytics() {
    const navigate = useNavigate();
    const [collapsed, setCollapsed] = useState(false);
    const [dashData, setDashData] = useState(null);
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            api.get('/interview/dashboard'),
            api.get('/interview/sessions'),
        ])
            .then(([dashRes, sessRes]) => {
                setDashData(dashRes.data);
                setSessions(sessRes.data.sessions ?? []);
            })
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    const evaluatedSessions = sessions.filter((s) => s.status === 'evaluated');
    const totalSessions = dashData?.totalSessions ?? 0;
    const avgScore = dashData?.avgScore ?? 0;

    // Derive question type distribution from evaluated sessions
    const typeCount = { Technical: 0, Behavioral: 0, HR: 0 };
    // We don't have per-answer data in session list, so show sessions count as proxy
    const hasData = evaluatedSessions.length > 0;

    const barOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
            x: { ticks: { color: '#64748b', font: { size: 11 } }, grid: { display: false } },
            y: { min: 0, max: 100, ticks: { color: '#64748b', font: { size: 11 } }, grid: { color: 'rgba(255,255,255,0.04)' } },
        },
    };

    const doughnutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: { color: '#94a3b8', font: { size: 12 }, padding: 16 },
            },
        },
    };

    // Score buckets chart: group sessions by score range
    const scoreGroups = { '0–49': 0, '50–69': 0, '70–84': 0, '85–100': 0 };
    evaluatedSessions.forEach((s) => {
        if (s.score < 50) scoreGroups['0–49']++;
        else if (s.score < 70) scoreGroups['50–69']++;
        else if (s.score < 85) scoreGroups['70–84']++;
        else scoreGroups['85–100']++;
    });

    const scoreDistChart = {
        labels: Object.keys(scoreGroups),
        datasets: [{
            label: 'Sessions',
            data: Object.values(scoreGroups),
            backgroundColor: [
                'rgba(239,68,68,0.7)', 'rgba(245,158,11,0.7)',
                'rgba(99,102,241,0.7)', 'rgba(34,197,94,0.7)',
            ],
            borderRadius: 8,
        }],
    };

    // Sessions per role (top 6)
    const roleCount = {};
    evaluatedSessions.forEach((s) => {
        roleCount[s.role] = (roleCount[s.role] || 0) + 1;
    });
    const topRoles = Object.entries(roleCount).sort((a, b) => b[1] - a[1]).slice(0, 6);

    const roleChart = {
        labels: topRoles.map(([r]) => r),
        datasets: [{
            label: 'Sessions',
            data: topRoles.map(([, c]) => c),
            backgroundColor: [
                'rgba(99,102,241,0.7)', 'rgba(34,211,238,0.7)', 'rgba(245,158,11,0.7)',
                'rgba(239,68,68,0.7)', 'rgba(34,197,94,0.7)', 'rgba(168,85,247,0.7)',
            ],
            borderWidth: 0,
        }],
    };

    const statCards = [
        { label: 'Sessions Completed', value: totalSessions || '—', icon: HiChartBar, color: '#818cf8' },
        { label: 'Lifetime Avg Score', value: totalSessions ? `${avgScore}%` : '—', icon: HiTrendingUp, color: '#4ade80' },
        { label: 'Best Score', value: totalSessions ? `${dashData?.bestScore}%` : '—', icon: HiLightningBolt, color: '#22d3ee' },
    ];

    return (
        <div className="min-h-screen flex">
            <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

            <main className={`flex-1 transition-all duration-300 ${collapsed ? 'ml-20' : 'ml-64'}`}>
                <div className="max-w-7xl mx-auto px-6 py-8 lg:py-10">

                    {/* ── Header ──────────────────────────────── */}
                    <div className="flex flex-col gap-1 mb-10">
                        <h1 className="text-2xl font-bold text-white">Analytics</h1>
                        <p className="text-sm text-slate-400">Deep dive into your interview preparation data.</p>
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center py-32">
                            <p className="text-slate-400 text-sm">Loading analytics…</p>
                        </div>
                    ) : !hasData ? (
                        /* ── Empty state ────────────────────────── */
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex flex-col items-center justify-center py-32 gap-5"
                        >
                            <div className="w-20 h-20 rounded-2xl flex items-center justify-center"
                                style={{ background: 'rgba(99,102,241,0.12)' }}>
                                <HiChartBar size={40} className="text-indigo-400" />
                            </div>
                            <div className="text-center">
                                <h2 className="text-lg font-semibold text-white mb-1">No analytics yet</h2>
                                <p className="text-sm text-slate-400 mb-6">
                                    Complete at least one interview to see your analytics here.
                                </p>
                                <Button onClick={() => navigate('/interview')}>
                                    <HiPlus size={18} />
                                    <span>Start Interview</span>
                                </Button>
                            </div>
                        </motion.div>
                    ) : (
                        <>
                            {/* ── Top stats ───────────────────────────── */}
                            <div className="grid sm:grid-cols-3 gap-5 mb-8">
                                {statCards.map((stat) => (
                                    <Card key={stat.label}>
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex flex-col gap-1">
                                                <p className="text-xs text-slate-400 uppercase tracking-wider">{stat.label}</p>
                                                <p className="text-2xl font-bold" style={{ color: stat.color }}>{stat.value}</p>
                                            </div>
                                            <stat.icon size={24} style={{ color: stat.color }} className="shrink-0" />
                                        </div>
                                    </Card>
                                ))}
                            </div>

                            {/* ── Charts ──────────────────────────────── */}
                            <div className="grid lg:grid-cols-3 gap-6 mb-8">
                                <Card className="lg:col-span-2">
                                    <h3 className="text-sm font-semibold text-slate-300 mb-4">Score Distribution</h3>
                                    <div className="h-72">
                                        <Bar data={scoreDistChart} options={barOptions} />
                                    </div>
                                </Card>

                                {topRoles.length > 0 && (
                                    <Card>
                                        <h3 className="text-sm font-semibold text-slate-300 mb-4">Sessions by Role</h3>
                                        <div className="h-72">
                                            <Doughnut data={roleChart} options={doughnutOptions} />
                                        </div>
                                    </Card>
                                )}
                            </div>

                            {/* ── Overall score ───────────────────────── */}
                            <Card className="flex flex-col items-center gap-6 py-10">
                                <h3 className="text-sm text-slate-400">Lifetime Average Score</h3>
                                <ScoreRing score={avgScore} size={160} label="Overall" />
                            </Card>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
