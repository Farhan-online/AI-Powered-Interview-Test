import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    HiArrowLeft, HiThumbUp, HiThumbDown, HiLightBulb, HiChat,
} from 'react-icons/hi';
import Sidebar from '../components/Sidebar';
import Card from '../components/Card';
import Button from '../components/Button';
import ScoreRing from '../components/ScoreRing';

/* ── Demo feedback data (replace with API responses later) ── */
const demoFeedback = {
    overallScore: 78,
    communicationScore: 82,
    summary: 'Good overall performance with strong technical foundations. Your answers on React concepts were clear and well-structured. Consider providing more specific examples in behavioral questions.',
    questions: [
        {
            id: 1, type: 'Technical',
            text: 'Explain the virtual DOM in React and how it improves performance.',
            score: 85,
            strengths: ['Clear explanation of diffing algorithm', 'Good use of examples'],
            weaknesses: ['Could mention reconciliation process'],
            suggestion: 'Discuss how React batches updates and the role of keys in list rendering.',
        },
        {
            id: 2, type: 'Technical',
            text: 'What is the difference between useEffect and useLayoutEffect?',
            score: 72,
            strengths: ['Correctly identified timing difference'],
            weaknesses: ['Missing practical use-case examples', 'Did not mention SSR implications'],
            suggestion: 'Add a real-world scenario where useLayoutEffect prevents visual flicker.',
        },
        {
            id: 3, type: 'Technical',
            text: 'Describe how you would optimize a slow React application.',
            score: 80,
            strengths: ['Mentioned React.memo and useMemo', 'Discussed lazy loading'],
            weaknesses: ['Did not mention profiling tools'],
            suggestion: 'Reference React DevTools Profiler and Lighthouse for diagnostics.',
        },
        {
            id: 4, type: 'Behavioral',
            text: 'Tell me about a time you handled a conflict within your development team.',
            score: 65,
            strengths: ['Honest and straightforward'],
            weaknesses: ['Answer was too vague', 'No STAR structure'],
            suggestion: 'Use the STAR method (Situation, Task, Action, Result) for clearer storytelling.',
        },
        {
            id: 5, type: 'Behavioral',
            text: 'Describe a challenging project you worked on and how you overcame obstacles.',
            score: 70,
            strengths: ['Showed resilience'],
            weaknesses: ['Lacked quantifiable results'],
            suggestion: 'Include metrics like "reduced load time by 40%" to strengthen your answer.',
        },
        {
            id: 6, type: 'HR',
            text: 'Why are you interested in this position?',
            score: 88,
            strengths: ['Well-researched about the company', 'Connected personal goals'],
            weaknesses: [],
            suggestion: 'Perfect. Keep connecting your skills to the company\'s mission.',
        },
        {
            id: 7, type: 'HR',
            text: 'Where do you see yourself in five years?',
            score: 82,
            strengths: ['Ambitious but realistic'],
            weaknesses: ['Could align more with company growth'],
            suggestion: 'Mention how the role fits into your long-term career trajectory.',
        },
    ],
};

export default function Results() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [collapsed, setCollapsed] = useState(false);
    const [expandedQ, setExpandedQ] = useState(null);
    const feedback = demoFeedback;

    return (
        <div className="min-h-screen flex">
            <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

            <main className={`flex-1 transition-all duration-300 ${collapsed ? 'ml-20' : 'ml-64'} p-6 lg:p-8`}>
                {/* Back button */}
                <Button variant="ghost" onClick={() => navigate('/dashboard')} className="mb-6">
                    <HiArrowLeft size={16} /> Back to Dashboard
                </Button>

                {/* ── Overall Scores ────────────────────────── */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    <Card className="flex flex-col items-center justify-center py-8" variant="highlight">
                        <h3 className="text-sm text-slate-400 mb-2">Overall Score</h3>
                        <ScoreRing score={feedback.overallScore} size={140} />
                    </Card>
                    <Card className="flex flex-col items-center justify-center py-8">
                        <h3 className="text-sm text-slate-400 mb-2">Communication</h3>
                        <ScoreRing score={feedback.communicationScore} size={140} label="Clarity" />
                    </Card>
                    <Card className="sm:col-span-2 lg:col-span-1">
                        <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
                            <HiChat /> AI Summary
                        </h3>
                        <p className="text-sm text-slate-400 leading-relaxed">{feedback.summary}</p>
                    </Card>
                </div>

                {/* ── Question-wise Feedback ─────────────────── */}
                <h2 className="text-lg font-bold text-white mb-4">Question-wise Feedback</h2>
                <div className="space-y-4">
                    {feedback.questions.map((q) => (
                        <motion.div
                            key={q.id}
                            layout
                            className="rounded-2xl overflow-hidden"
                        >
                            <Card
                                hover={false}
                                onClick={() => setExpandedQ(expandedQ === q.id ? null : q.id)}
                                className="cursor-pointer"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${q.type === 'Technical' ? 'bg-primary/20 text-primary-light' :
                                                    q.type === 'Behavioral' ? 'bg-accent/20 text-accent' :
                                                        'bg-warning/20 text-warning'
                                                }`}>
                                                {q.type}
                                            </span>
                                            <span className="text-xs text-slate-500">Q{q.id}</span>
                                        </div>
                                        <p className="text-sm text-white font-medium">{q.text}</p>
                                    </div>
                                    <span className={`text-lg font-bold shrink-0 ${q.score >= 80 ? 'text-green-400' : q.score >= 60 ? 'text-yellow-400' : 'text-red-400'
                                        }`}>
                                        {q.score}%
                                    </span>
                                </div>

                                {/* Expanded details */}
                                {expandedQ === q.id && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="mt-4 pt-4 border-t border-surface-lighter/30 space-y-3"
                                    >
                                        {q.strengths.length > 0 && (
                                            <div>
                                                <p className="text-xs font-semibold text-green-400 flex items-center gap-1 mb-1">
                                                    <HiThumbUp size={14} /> Strengths
                                                </p>
                                                <ul className="list-disc list-inside text-xs text-slate-400 space-y-0.5">
                                                    {q.strengths.map((s, i) => <li key={i}>{s}</li>)}
                                                </ul>
                                            </div>
                                        )}
                                        {q.weaknesses.length > 0 && (
                                            <div>
                                                <p className="text-xs font-semibold text-red-400 flex items-center gap-1 mb-1">
                                                    <HiThumbDown size={14} /> Weaknesses
                                                </p>
                                                <ul className="list-disc list-inside text-xs text-slate-400 space-y-0.5">
                                                    {q.weaknesses.map((w, i) => <li key={i}>{w}</li>)}
                                                </ul>
                                            </div>
                                        )}
                                        <div>
                                            <p className="text-xs font-semibold text-accent flex items-center gap-1 mb-1">
                                                <HiLightBulb size={14} /> Suggestion
                                            </p>
                                            <p className="text-xs text-slate-400">{q.suggestion}</p>
                                        </div>
                                    </motion.div>
                                )}
                            </Card>
                        </motion.div>
                    ))}
                </div>

                {/* Actions */}
                <div className="flex justify-center gap-4 mt-10">
                    <Button variant="secondary" onClick={() => navigate('/interview')}>
                        Start New Session
                    </Button>
                    <Button onClick={() => navigate('/dashboard')}>
                        View Dashboard
                    </Button>
                </div>
            </main>
        </div>
    );
}
