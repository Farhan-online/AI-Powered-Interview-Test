import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import {
    HiLightningBolt, HiDocumentText, HiChatAlt2, HiChartBar, HiShieldCheck, HiSparkles,
} from 'react-icons/hi';

const features = [
    { icon: HiDocumentText, title: 'Resume Analysis', desc: 'Upload your PDF resume and let AI extract key skills and experience.' },
    { icon: HiChatAlt2, title: 'AI Questions', desc: 'Get tailored technical, behavioral, and HR interview questions.' },
    { icon: HiLightningBolt, title: 'Instant Feedback', desc: 'Receive detailed scoring and personalized improvement tips.' },
    { icon: HiChartBar, title: 'Performance Analytics', desc: 'Track your progress with interactive charts and insights.' },
    { icon: HiShieldCheck, title: 'Secure & Private', desc: 'Your data is encrypted and never shared with third parties.' },
    { icon: HiSparkles, title: 'Powered by GPT', desc: 'Leverages state-of-the-art language models for realistic evaluation.' },
];

const fadeUp = {
    hidden: { opacity: 0, y: 40 },
    visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }),
};

export default function Landing() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />

            {/* ── Hero ──────────────────────────────────────────────── */}
            <section className="relative min-h-screen flex items-center justify-center overflow-hidden px-6 pt-16">
                {/* Ambient glow blobs */}
                <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
                    style={{ background: 'rgba(99,102,241,0.1)', filter: 'blur(120px)' }} />
                <div className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] rounded-full pointer-events-none"
                    style={{ background: 'rgba(34,211,238,0.1)', filter: 'blur(100px)' }} />

                <div className="max-w-5xl mx-auto w-full text-center relative z-10 flex flex-col items-center gap-8">
                    <motion.span
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                        className="inline-block px-5 py-2 rounded-full text-xs font-semibold tracking-wide border"
                        style={{
                            background: 'rgba(99,102,241,0.15)',
                            color: '#a5b4fc',
                            borderColor: 'rgba(99,102,241,0.3)',
                        }}
                    >
                        ✨ AI-Powered Interview Coach
                    </motion.span>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15, duration: 0.6 }}
                        className="text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.1] tracking-tight"
                    >
                        Ace Your Next Interview
                        <br />
                        <span className="gradient-text">with AI Precision</span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.6 }}
                        className="text-lg md:text-xl text-slate-400 max-w-2xl leading-relaxed"
                    >
                        Upload your resume, paste a job description, and let our AI generate custom
                        interview questions — then get real-time feedback to sharpen your answers.
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.45, duration: 0.6 }}
                        className="flex flex-col sm:flex-row gap-4 justify-center items-center"
                    >
                        <Button onClick={() => navigate('/signup')} className="text-base px-10 py-4">
                            Get Started — Free
                        </Button>
                        <Button variant="secondary" onClick={() => navigate('/login')} className="text-base px-10 py-4">
                            Log In
                        </Button>
                    </motion.div>
                </div>
            </section>

            {/* ── Features ──────────────────────────────────────────── */}
            <section className="py-28 px-6">
                <div className="max-w-6xl mx-auto flex flex-col gap-20">

                    {/* Section header */}
                    <div className="text-center flex flex-col gap-4">
                        <h2 className="text-3xl md:text-4xl font-bold">
                            Everything You Need to{' '}
                            <span className="gradient-text">Prepare</span>
                        </h2>
                        <p className="text-slate-400 max-w-xl mx-auto text-base leading-relaxed">
                            A complete toolkit for interview success, powered by state-of-the-art AI.
                        </p>
                    </div>

                    {/* Feature cards grid */}
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((f, i) => (
                            <motion.div
                                key={f.title}
                                custom={i}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true, amount: 0.2 }}
                                variants={fadeUp}
                            >
                                <div
                                    className="h-full rounded-2xl p-8 border border-white/10 flex flex-col gap-5 hover:-translate-y-1 transition-all duration-300"
                                    style={{
                                        background: 'rgba(30, 41, 59, 0.5)',
                                        backdropFilter: 'blur(8px)',
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(30, 41, 59, 0.8)'}
                                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(30, 41, 59, 0.5)'}
                                >
                                    {/* Icon */}
                                    <div
                                        className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                                        style={{ background: 'rgba(99,102,241,0.2)' }}
                                    >
                                        <f.icon size={22} style={{ color: '#818cf8' }} />
                                    </div>
                                    {/* Title + Desc */}
                                    <div className="flex flex-col gap-2">
                                        <h3 className="text-lg font-semibold text-white">{f.title}</h3>
                                        <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Divider ───────────────────────────────────────────── */}
            <div className="max-w-5xl mx-auto w-full px-6">
                <div className="border-t border-white/10" />
            </div>

            {/* ── CTA ───────────────────────────────────────────────── */}
            <section className="py-28 px-6">
                <div
                    className="max-w-3xl mx-auto text-center rounded-3xl border border-indigo-500/20 p-12 md:p-16"
                    style={{
                        background: 'rgba(99,102,241,0.05)',
                        boxShadow: '0 0 20px rgba(99,102,241,0.3), 0 0 60px rgba(99,102,241,0.1)',
                    }}
                >
                    <div className="flex flex-col gap-6 items-center">
                        <h2 className="text-3xl md:text-4xl font-bold">Ready to Level Up?</h2>
                        <p className="text-slate-400 text-base leading-relaxed max-w-xl">
                            Join thousands of developers who improved their interview performance with
                            AI-powered feedback.
                        </p>
                        <Button onClick={() => navigate('/signup')} className="text-base px-12 py-4">
                            Create Free Account
                        </Button>
                    </div>
                </div>
            </section>

            {/* ── Footer ────────────────────────────────────────────── */}
            <footer className="mt-auto border-t border-white/10 py-10 px-6">
                <div className="max-w-6xl mx-auto text-center">
                    <p className="text-sm text-slate-500">
                        © {new Date().getFullYear()} AI InterviewPrep · Built with React &amp; OpenAI
                    </p>
                </div>
            </footer>
        </div>
    );
}
