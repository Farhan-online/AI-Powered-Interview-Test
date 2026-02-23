import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    HiUpload, HiDocumentText, HiBriefcase, HiArrowRight, HiCheck,
} from 'react-icons/hi';
import Sidebar from '../components/Sidebar';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';

/* ── Demo questions (until backend AI is connected) ────── */
const demoQuestions = [
    { id: 1, type: 'Technical', text: 'Explain the virtual DOM in React and how it improves performance.' },
    { id: 2, type: 'Technical', text: 'What is the difference between useEffect and useLayoutEffect?' },
    { id: 3, type: 'Technical', text: 'Describe how you would optimize a slow React application.' },
    { id: 4, type: 'Behavioral', text: 'Tell me about a time you handled a conflict within your development team.' },
    { id: 5, type: 'Behavioral', text: 'Describe a challenging project you worked on and how you overcame obstacles.' },
    { id: 6, type: 'HR', text: 'Why are you interested in this position?' },
    { id: 7, type: 'HR', text: 'Where do you see yourself in five years?' },
];

const steps = ['Setup', 'Questions', 'Review'];

export default function Interview() {
    const navigate = useNavigate();
    const fileRef = useRef(null);
    const [collapsed, setCollapsed] = useState(false);
    const [step, setStep] = useState(0);

    // Step 0 – setup
    const [jobRole, setJobRole] = useState('');
    const [jobDesc, setJobDesc] = useState('');
    const [resumeName, setResumeName] = useState('');
    const [loadingQuestions, setLoadingQuestions] = useState(false);

    // Step 1 – questions
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({});
    const [currentQ, setCurrentQ] = useState(0);

    // Step 2 – submit
    const [submitting, setSubmitting] = useState(false);

    /* ── Handlers ───────────────────────────────────────── */
    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (file) setResumeName(file.name);
    };

    const generateQuestions = () => {
        setLoadingQuestions(true);
        // Simulate API call – replace with real API later
        setTimeout(() => {
            setQuestions(demoQuestions);
            setLoadingQuestions(false);
            setStep(1);
        }, 1500);
    };

    const handleAnswer = (e) => {
        setAnswers({ ...answers, [questions[currentQ].id]: e.target.value });
    };

    const handleSubmitAll = () => {
        setSubmitting(true);
        // Simulate submit – will connect to backend later
        setTimeout(() => {
            setSubmitting(false);
            navigate('/results/demo');
        }, 2000);
    };

    const canProceedSetup = jobRole.trim() && jobDesc.trim();

    return (
        <div className="min-h-screen flex">
            <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

            <main className={`flex-1 transition-all duration-300 ${collapsed ? 'ml-20' : 'ml-64'} p-6 lg:p-8`}>
                {/* Stepper */}
                <div className="flex items-center gap-2 mb-8">
                    {steps.map((s, i) => (
                        <div key={s} className="flex items-center gap-2">
                            <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${i <= step ? 'bg-primary text-white' : 'bg-surface-lighter text-slate-500'
                                    }`}
                            >
                                {i < step ? <HiCheck size={16} /> : i + 1}
                            </div>
                            <span className={`text-sm hidden sm:inline ${i <= step ? 'text-white' : 'text-slate-500'}`}>{s}</span>
                            {i < steps.length - 1 && <div className="w-8 sm:w-16 h-[2px] bg-surface-lighter mx-1" />}
                        </div>
                    ))}
                </div>

                <AnimatePresence mode="wait">
                    {/* ── STEP 0: Setup ────────────────────────── */}
                    {step === 0 && (
                        <motion.div
                            key="setup"
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -40 }}
                            transition={{ duration: 0.3 }}
                        >
                            <h2 className="text-xl font-bold text-white mb-6">Start a New Interview Session</h2>

                            <div className="grid lg:grid-cols-2 gap-6">
                                {/* Left – form */}
                                <Card>
                                    <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
                                        <HiBriefcase /> Job Details
                                    </h3>
                                    <div className="space-y-4">
                                        <Input
                                            label="Job Role / Title"
                                            name="jobRole"
                                            value={jobRole}
                                            onChange={(e) => setJobRole(e.target.value)}
                                            placeholder="e.g. Senior React Developer"
                                            icon={HiBriefcase}
                                            required
                                        />
                                        <div>
                                            <label className="block text-sm font-medium text-slate-300 mb-1.5">
                                                Job Description <span className="text-red-400">*</span>
                                            </label>
                                            <textarea
                                                value={jobDesc}
                                                onChange={(e) => setJobDesc(e.target.value)}
                                                rows={6}
                                                placeholder="Paste the full job description here..."
                                                className="w-full rounded-xl bg-surface-light/60 border border-surface-lighter px-4 py-3 text-sm text-slate-100 placeholder-slate-500 resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                                            />
                                        </div>
                                    </div>
                                </Card>

                                {/* Right – resume upload */}
                                <Card>
                                    <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
                                        <HiDocumentText /> Resume Upload
                                    </h3>
                                    <div
                                        onClick={() => fileRef.current?.click()}
                                        className="border-2 border-dashed border-surface-lighter rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer hover:border-primary/40 hover:bg-primary/5 transition-all"
                                    >
                                        <input ref={fileRef} type="file" accept=".pdf" className="hidden" onChange={handleFileChange} />
                                        <HiUpload size={36} className="text-slate-500 mb-3" />
                                        {resumeName ? (
                                            <p className="text-sm text-primary-light font-medium">{resumeName}</p>
                                        ) : (
                                            <>
                                                <p className="text-sm text-slate-400">Click to upload PDF resume</p>
                                                <p className="text-xs text-slate-600 mt-1">Max 5MB</p>
                                            </>
                                        )}
                                    </div>

                                    <div className="mt-6">
                                        <Button
                                            fullWidth
                                            disabled={!canProceedSetup}
                                            loading={loadingQuestions}
                                            onClick={generateQuestions}
                                        >
                                            Generate Questions <HiArrowRight size={16} />
                                        </Button>
                                    </div>
                                </Card>
                            </div>
                        </motion.div>
                    )}

                    {/* ── STEP 1: Questions ─────────────────────── */}
                    {step === 1 && (
                        <motion.div
                            key="questions"
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -40 }}
                            transition={{ duration: 0.3 }}
                        >
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-white">
                                    Question {currentQ + 1} of {questions.length}
                                </h2>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${questions[currentQ]?.type === 'Technical' ? 'bg-primary/20 text-primary-light' :
                                        questions[currentQ]?.type === 'Behavioral' ? 'bg-accent/20 text-accent' :
                                            'bg-warning/20 text-warning'
                                    }`}>
                                    {questions[currentQ]?.type}
                                </span>
                            </div>

                            {/* Progress bar */}
                            <div className="w-full h-1.5 bg-surface-lighter rounded-full mb-6">
                                <motion.div
                                    className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${((currentQ + 1) / questions.length) * 100}%` }}
                                    transition={{ duration: 0.4 }}
                                />
                            </div>

                            <Card className="mb-6">
                                <p className="text-lg text-white font-medium mb-6">{questions[currentQ]?.text}</p>
                                <textarea
                                    value={answers[questions[currentQ]?.id] || ''}
                                    onChange={handleAnswer}
                                    rows={6}
                                    placeholder="Type your answer here..."
                                    className="w-full rounded-xl bg-surface/40 border border-surface-lighter px-4 py-3 text-sm text-slate-100 placeholder-slate-500 resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                                />
                            </Card>

                            <div className="flex justify-between">
                                <Button
                                    variant="secondary"
                                    disabled={currentQ === 0}
                                    onClick={() => setCurrentQ(currentQ - 1)}
                                >
                                    Previous
                                </Button>
                                {currentQ < questions.length - 1 ? (
                                    <Button onClick={() => setCurrentQ(currentQ + 1)}>
                                        Next <HiArrowRight size={16} />
                                    </Button>
                                ) : (
                                    <Button onClick={() => setStep(2)}>
                                        Review Answers <HiArrowRight size={16} />
                                    </Button>
                                )}
                            </div>
                        </motion.div>
                    )}

                    {/* ── STEP 2: Review ────────────────────────── */}
                    {step === 2 && (
                        <motion.div
                            key="review"
                            initial={{ opacity: 0, x: 40 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -40 }}
                            transition={{ duration: 0.3 }}
                        >
                            <h2 className="text-xl font-bold text-white mb-6">Review Your Answers</h2>

                            <div className="space-y-4 mb-8">
                                {questions.map((q, i) => (
                                    <Card key={q.id} hover={false}>
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1">
                                                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${q.type === 'Technical' ? 'bg-primary/20 text-primary-light' :
                                                        q.type === 'Behavioral' ? 'bg-accent/20 text-accent' :
                                                            'bg-warning/20 text-warning'
                                                    }`}>
                                                    {q.type}
                                                </span>
                                                <p className="text-sm text-white font-medium mt-2">{q.text}</p>
                                                <p className="text-xs text-slate-400 mt-2 line-clamp-2">
                                                    {answers[q.id] || <span className="text-red-400 italic">No answer provided</span>}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => { setStep(1); setCurrentQ(i); }}
                                                className="text-xs text-primary-light hover:underline shrink-0"
                                            >
                                                Edit
                                            </button>
                                        </div>
                                    </Card>
                                ))}
                            </div>

                            <div className="flex justify-between">
                                <Button variant="secondary" onClick={() => { setStep(1); setCurrentQ(questions.length - 1); }}>
                                    Back to Questions
                                </Button>
                                <Button loading={submitting} onClick={handleSubmitAll}>
                                    Submit for AI Evaluation <HiArrowRight size={16} />
                                </Button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
}
