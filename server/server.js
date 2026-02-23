import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import interviewRoutes from './routes/interview.js';

const app = express();
const PORT = process.env.PORT || 5000;

/* ── CORS ──────────────────────────────────────────────────── */
const allowedOrigins = [
    process.env.CLIENT_URL || 'http://localhost:5173',
    'http://localhost:3000',
];

app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (e.g. Postman, mobile)
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error(`CORS: Origin ${origin} not allowed`));
        }
    },
    credentials: true,
}));

/* ── Body parsers ──────────────────────────────────────────── */
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

/* ── Routes ────────────────────────────────────────────────── */
app.use('/api/auth', authRoutes);
app.use('/api/interview', interviewRoutes);

/* ── Health check ──────────────────────────────────────────── */
app.get('/api/health', (req, res) =>
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development',
    })
);

/* ── 404 handler ───────────────────────────────────────────── */
app.use((req, res) => {
    res.status(404).json({ message: `Route ${req.method} ${req.url} not found` });
});

/* ── Global error handler ──────────────────────────────────── */
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    console.error('[Error]', err.message || err);
    res.status(err.status || 500).json({
        message: err.message || 'Internal server error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
});

/* ── Start ─────────────────────────────────────────────────── */
const start = async () => {
    await connectDB();
    app.listen(PORT, () => {
        console.log(`🚀 Server running on port ${PORT}`);
        console.log(`   Environment : ${process.env.NODE_ENV || 'development'}`);
        console.log(`   Client URL  : ${process.env.CLIENT_URL || 'http://localhost:5173'}`);
        console.log(`   Health      : http://localhost:${PORT}/api/health`);
    });
};

start();
