import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiMail, HiLockClosed } from 'react-icons/hi';
import Input from '../components/Input';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

export default function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const { data } = await api.post('/auth/login', form);
            login(data.token, data.user);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        /* Full-screen centered layout — no Navbar on auth pages */
        <div className="min-h-screen flex items-center justify-center px-4 py-12 relative">

            {/* Ambient glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full pointer-events-none"
                style={{ background: 'rgba(99,102,241,0.1)', filter: 'blur(120px)' }} />

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="relative z-10 w-full max-w-md"
            >
                {/* Card */}
                <div
                    className="rounded-2xl p-8 md:p-10 shadow-2xl border border-white/10"
                    style={{ background: 'rgba(15, 23, 42, 0.9)', backdropFilter: 'blur(12px)' }}
                >
                    {/* Brand */}
                    <div className="flex flex-col items-center gap-3 mb-8">
                        <div
                            className="w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-white text-xl shadow-lg"
                            style={{ background: 'linear-gradient(135deg, #6366f1, #22d3ee)' }}
                        >
                            AI
                        </div>
                        <div className="flex flex-col items-center gap-1">
                            <h1 className="text-2xl font-bold text-white">Welcome Back</h1>
                            <p className="text-sm text-slate-400">Sign in to your account to continue</p>
                        </div>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="mb-6 p-3 rounded-xl border text-sm text-red-400 text-center"
                            style={{ background: 'rgba(239,68,68,0.1)', borderColor: 'rgba(239,68,68,0.3)' }}>
                            {error}
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                        <Input
                            label="Email"
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="you@example.com"
                            icon={HiMail}
                            required
                        />
                        <Input
                            label="Password"
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            placeholder="••••••••"
                            icon={HiLockClosed}
                            required
                        />

                        <div className="pt-1">
                            <Button type="submit" fullWidth loading={loading}>
                                Sign In
                            </Button>
                        </div>
                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-3 my-6">
                        <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.1)' }} />
                        <span className="text-xs text-slate-500">OR</span>
                        <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.1)' }} />
                    </div>

                    {/* Footer link */}
                    <p className="text-center text-sm text-slate-400">
                        Don't have an account?{' '}
                        <Link to="/signup" className="text-indigo-400 hover:text-indigo-300 hover:underline font-medium transition-colors">
                            Create one free
                        </Link>
                    </p>
                </div>

                {/* Back to home */}
                <p className="text-center mt-6">
                    <Link to="/" className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
                        ← Back to home
                    </Link>
                </p>
            </motion.div>
        </div>
    );
}
