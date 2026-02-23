import pdf from 'pdf-parse/lib/pdf-parse.js';
import InterviewSession from '../models/InterviewSession.js';
import {
    generateQuestions,
    evaluateAnswers,
    ApiKeyError,
    QuotaExceededError,
    RateLimitError,
    ModelError,
} from '../utils/aiHandler.js';

/* ─────────────────────────────────────────────────────────────────── */
/*  Helper — maps AI error types to HTTP status codes + user messages  */
/* ─────────────────────────────────────────────────────────────────── */
function handleAIError(err, res, context) {
    if (err instanceof ApiKeyError) {
        console.error(`[${context}] API key error:`, err.message);
        return res.status(500).json({
            message: 'Server configuration error: OpenAI API key is missing or invalid.',
            code: 'AI_KEY_ERROR',
        });
    }
    if (err instanceof QuotaExceededError) {
        console.error(`[${context}] Quota exceeded:`, err.message);
        return res.status(429).json({
            message: 'AI service quota exceeded. Please try again later.',
            code: 'AI_QUOTA_EXCEEDED',
        });
    }
    if (err instanceof RateLimitError) {
        console.error(`[${context}] Rate limit:`, err.message);
        return res.status(429).json({
            message: 'Too many requests to AI service. Please wait a moment and retry.',
            code: 'AI_RATE_LIMIT',
        });
    }
    if (err instanceof ModelError) {
        console.error(`[${context}] Model error:`, err.message);
        return res.status(502).json({
            message: 'AI model returned an unexpected response. Please try again.',
            code: 'AI_MODEL_ERROR',
        });
    }
    // Generic fallback
    console.error(`[${context}] Unexpected error:`, err);
    return res.status(500).json({
        message: err.message || 'An unexpected error occurred.',
        code: 'INTERNAL_ERROR',
    });
}

/* ─────────────────────────────────────────────────────────────────── */
/*  POST /api/interview/start                                           */
/*  Body: { jobRole, jobDescription }  |  File: resume (PDF, optional) */
/* ─────────────────────────────────────────────────────────────────── */
export const startSession = async (req, res) => {
    const { jobRole, jobDescription } = req.body;

    if (!jobRole?.trim() || !jobDescription?.trim()) {
        return res.status(400).json({
            message: 'Both jobRole and jobDescription are required.',
            code: 'VALIDATION_ERROR',
        });
    }

    // Extract text from uploaded PDF resume (optional — never blocks the flow)
    let resumeText = '';
    if (req.file) {
        try {
            const pdfData = await pdf(req.file.buffer);
            resumeText = pdfData.text ?? '';
            console.info(`[startSession] Resume parsed: ${resumeText.length} chars`);
        } catch (pdfErr) {
            // Non-fatal: log and continue without resume data
            console.warn('[startSession] PDF parse failed:', pdfErr.message);
        }
    }

    let questions;
    try {
        questions = await generateQuestions(jobRole.trim(), jobDescription.trim(), resumeText);
    } catch (err) {
        return handleAIError(err, res, 'startSession');
    }

    try {
        const session = await InterviewSession.create({
            user: req.user.id,
            jobRole: jobRole.trim(),
            jobDescription: jobDescription.trim(),
            resumeText,
            questions,
            status: 'questions_generated',
        });

        return res.status(201).json({
            sessionId: session._id,
            questions: session.questions,
        });
    } catch (dbErr) {
        console.error('[startSession] DB save failed:', dbErr);
        return res.status(500).json({
            message: 'Failed to save session to database.',
            code: 'DB_ERROR',
        });
    }
};

/* ─────────────────────────────────────────────────────────────────── */
/*  POST /api/interview/:id/submit                                      */
/*  Body: { answers: [{ answer: string }] }                            */
/* ─────────────────────────────────────────────────────────────────── */
export const submitSession = async (req, res) => {
    let session;
    try {
        session = await InterviewSession.findOne({
            _id: req.params.id,
            user: req.user.id,
        });
    } catch (dbErr) {
        console.error('[submitSession] DB fetch failed:', dbErr);
        return res.status(500).json({ message: 'Database error.', code: 'DB_ERROR' });
    }

    if (!session) {
        return res.status(404).json({ message: 'Session not found.', code: 'NOT_FOUND' });
    }
    if (session.status === 'evaluated') {
        return res.status(400).json({ message: 'Session has already been evaluated.', code: 'ALREADY_EVALUATED' });
    }

    const { answers } = req.body;
    if (!Array.isArray(answers) || answers.length === 0) {
        return res.status(400).json({ message: 'answers array is required.', code: 'VALIDATION_ERROR' });
    }

    // Evaluate via OpenAI
    let evaluation;
    try {
        evaluation = await evaluateAnswers(
            session.jobRole,
            session.questions,
            answers.map((a) => a.answer ?? '')
        );
    } catch (err) {
        return handleAIError(err, res, 'submitSession');
    }

    // Merge AI evaluation with user's raw answers
    session.answers = evaluation.answers.map((evalA, i) => ({
        questionText: session.questions[i]?.text ?? evalA.questionText,
        type: session.questions[i]?.type ?? evalA.type,
        userAnswer: answers[i]?.answer ?? '',
        score: evalA.score,
        strengths: evalA.strengths,
        weaknesses: evalA.weaknesses,
        suggestion: evalA.suggestion,
    }));

    session.overallScore = evaluation.overallScore;
    session.communicationScore = evaluation.communicationScore;
    session.summary = evaluation.summary;
    session.status = 'evaluated';

    try {
        await session.save();
    } catch (dbErr) {
        console.error('[submitSession] DB save failed:', dbErr);
        return res.status(500).json({ message: 'Failed to save results.', code: 'DB_ERROR' });
    }

    return res.json({
        sessionId: session._id,
        overallScore: session.overallScore,
        communicationScore: session.communicationScore,
        summary: session.summary,
        answers: session.answers,
    });
};

/* ─────────────────────────────────────────────────────────────────── */
/*  GET /api/interview/sessions                                         */
/*  Returns paginated session list for the current user.               */
/* ─────────────────────────────────────────────────────────────────── */
export const getUserSessions = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, parseInt(req.query.limit) || 20);
        const skip = (page - 1) * limit;

        const [sessions, total] = await Promise.all([
            InterviewSession.find({ user: req.user.id })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .select('jobRole overallScore communicationScore status createdAt questions'),
            InterviewSession.countDocuments({ user: req.user.id }),
        ]);

        return res.json({
            sessions: sessions.map((s) => ({
                id: s._id,
                role: s.jobRole,
                score: s.overallScore,
                communicationScore: s.communicationScore,
                status: s.status,
                date: s.createdAt,
                questionsCount: s.questions?.length ?? 0,
            })),
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        });
    } catch (err) {
        console.error('[getUserSessions]', err);
        return res.status(500).json({ message: 'Failed to fetch sessions.', code: 'DB_ERROR' });
    }
};

/* ─────────────────────────────────────────────────────────────────── */
/*  GET /api/interview/dashboard                                        */
/*  Aggregated stats for the logged-in user's dashboard.              */
/* ─────────────────────────────────────────────────────────────────── */
export const getDashboardStats = async (req, res) => {
    try {
        const sessions = await InterviewSession.find({
            user: req.user.id,
            status: 'evaluated',
        })
            .sort({ createdAt: -1 })
            .select('jobRole overallScore communicationScore answers createdAt');

        const totalSessions = sessions.length;
        const scores = sessions.map((s) => s.overallScore);
        const avgScore = totalSessions
            ? Math.round(scores.reduce((a, b) => a + b, 0) / totalSessions)
            : 0;
        const bestScore = totalSessions ? Math.max(...scores) : 0;

        // Collect weak topics (types where average score < 70)
        const topicMap = {};
        sessions.forEach((s) => {
            s.answers.forEach((a) => {
                if (!topicMap[a.type]) topicMap[a.type] = { total: 0, count: 0 };
                topicMap[a.type].total += a.score;
                topicMap[a.type].count += 1;
            });
        });

        const weakTopics = Object.entries(topicMap)
            .map(([topic, { total, count }]) => ({ topic, avg: total / count }))
            .filter(({ avg }) => avg < 70)
            .sort((a, b) => a.avg - b.avg)
            .slice(0, 5)
            .map(({ topic }) => topic);

        // Last 10 evaluated sessions for score-history chart
        const recentSessions = sessions.slice(0, 10).reverse().map((s) => ({
            id: s._id,
            role: s.jobRole,
            date: s.createdAt,
            score: s.overallScore,
        }));

        return res.json({ totalSessions, avgScore, bestScore, weakTopics, recentSessions });
    } catch (err) {
        console.error('[getDashboardStats]', err);
        return res.status(500).json({ message: 'Failed to fetch dashboard data.', code: 'DB_ERROR' });
    }
};

/* ─────────────────────────────────────────────────────────────────── */
/*  GET /api/interview/:id                                              */
/*  Full session detail — questions + all answer feedback.             */
/* ─────────────────────────────────────────────────────────────────── */
export const getSession = async (req, res) => {
    try {
        const session = await InterviewSession.findOne({
            _id: req.params.id,
            user: req.user.id,
        });

        if (!session) {
            return res.status(404).json({ message: 'Session not found.', code: 'NOT_FOUND' });
        }

        return res.json(session);
    } catch (err) {
        console.error('[getSession]', err);
        return res.status(500).json({ message: 'Failed to fetch session.', code: 'DB_ERROR' });
    }
};

/* ─────────────────────────────────────────────────────────────────── */
/*  DELETE /api/interview/:id                                           */
/* ─────────────────────────────────────────────────────────────────── */
export const deleteSession = async (req, res) => {
    try {
        const session = await InterviewSession.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id,
        });

        if (!session) {
            return res.status(404).json({ message: 'Session not found.', code: 'NOT_FOUND' });
        }

        return res.json({ message: 'Session deleted successfully.' });
    } catch (err) {
        console.error('[deleteSession]', err);
        return res.status(500).json({ message: 'Failed to delete session.', code: 'DB_ERROR' });
    }
};
