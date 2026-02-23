/**
 * aiHandler.js — OpenAI integration for interview question generation and answer evaluation.
 *
 * Features:
 *  - Retry with exponential backoff (rate-limit & transient errors)
 *  - Classified error types (ApiKeyError, QuotaExceededError, ModelError)
 *  - Input sanitisation and length guards
 *  - Structured JSON-schema system prompts
 *  - Safe JSON parsing with schema validation
 *  - Model-adaptive config (gpt-4o-mini, gpt-3.5-turbo)
 */

import OpenAI from 'openai';

/* ── Constants ──────────────────────────────────────────────────── */

const MODEL = process.env.OPENAI_MODEL || 'gpt-3.5-turbo';

// Safe input limits (characters) to stay within token budgets
const MAX_JOB_DESC_CHARS = 1500;
const MAX_RESUME_CHARS = 2000;
const MAX_ANSWER_CHARS = 1000; // per answer

// Retry configuration
const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1000; // doubles each retry (1s, 2s, 4s)

/* ── OpenAI client (lazy-initialised to catch missing key early) ── */

let _client = null;

function getClient() {
    if (!_client) {
        const apiKey = process.env.OPENAI_API_KEY;
        if (!apiKey || apiKey === 'sk-your-openai-api-key-here') {
            throw new ApiKeyError('OPENAI_API_KEY is not configured. Set it in server/.env');
        }
        _client = new OpenAI({ apiKey });
    }
    return _client;
}

/* ── Custom error classes ───────────────────────────────────────── */

export class ApiKeyError extends Error {
    constructor(msg) { super(msg); this.name = 'ApiKeyError'; this.statusCode = 500; }
}

export class QuotaExceededError extends Error {
    constructor(msg) { super(msg); this.name = 'QuotaExceededError'; this.statusCode = 429; }
}

export class RateLimitError extends Error {
    constructor(msg) { super(msg); this.name = 'RateLimitError'; this.statusCode = 429; }
}

export class ModelError extends Error {
    constructor(msg) { super(msg); this.name = 'ModelError'; this.statusCode = 502; }
}

/* ── Utility helpers ────────────────────────────────────────────── */

/**
 * Classify an OpenAI SDK error into a typed error.
 */
function classifyOpenAIError(err) {
    const status = err?.status ?? err?.response?.status;
    const msg = err?.message ?? String(err);

    if (status === 401 || msg.includes('API key')) {
        return new ApiKeyError(`OpenAI authentication failed: ${msg}`);
    }
    if (status === 429) {
        if (msg.toLowerCase().includes('quota') || msg.toLowerCase().includes('billing')) {
            return new QuotaExceededError('OpenAI quota exceeded. Check your billing plan.');
        }
        return new RateLimitError('OpenAI rate limit hit. Will retry.');
    }
    if (status === 400 && msg.includes('model')) {
        return new ModelError(`Model "${MODEL}" is unavailable: ${msg}`);
    }
    return err; // pass through unknown errors
}

/**
 * Sleep for ms milliseconds.
 */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Execute an async function with exponential-backoff retry.
 * Only retries on RateLimitError and transient 5xx errors.
 */
async function withRetry(fn, retries = MAX_RETRIES) {
    let lastErr;
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            return await fn();
        } catch (rawErr) {
            const err = classifyOpenAIError(rawErr);
            lastErr = err;

            const isRetryable =
                err instanceof RateLimitError ||
                (rawErr?.status >= 500 && rawErr?.status < 600);

            // Immediately re-throw non-retryable errors
            if (!isRetryable || attempt === retries) throw err;

            const delay = BASE_DELAY_MS * 2 ** attempt;
            console.warn(`[OpenAI] Attempt ${attempt + 1} failed: ${err.message}. Retrying in ${delay}ms…`);
            await sleep(delay);
        }
    }
    throw lastErr;
}

/**
 * Safely parse JSON from AI response.
 * Handles: bare arrays, objects with a single array key.
 */
function safeParseJSON(raw, context = 'AI response') {
    if (!raw || typeof raw !== 'string') {
        throw new ModelError(`${context}: empty response received`);
    }

    // Strip accidental markdown code fences
    const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '').trim();

    let parsed;
    try {
        parsed = JSON.parse(cleaned);
    } catch {
        // Try to extract the first JSON object or array with regex
        const jsonMatch = cleaned.match(/(\[[\s\S]*\]|\{[\s\S]*\})/);
        if (jsonMatch) {
            try {
                parsed = JSON.parse(jsonMatch[1]);
            } catch {
                throw new ModelError(`${context}: could not parse JSON — ${cleaned.slice(0, 200)}`);
            }
        } else {
            throw new ModelError(`${context}: no valid JSON found — ${cleaned.slice(0, 200)}`);
        }
    }

    return parsed;
}

/**
 * Trim a string to a max character count with a note appended.
 */
function truncate(str, max, label) {
    if (!str) return '';
    if (str.length <= max) return str;
    console.warn(`[OpenAI] ${label} truncated from ${str.length} to ${max} chars`);
    return str.slice(0, max) + '…';
}

/* ─────────────────────────────────────────────────────────────────
   PUBLIC API
   ───────────────────────────────────────────────────────────────── */

/**
 * Generate 7 interview questions tailored to a job role and description.
 *
 * @param {string} jobRole           - e.g. "React Developer"
 * @param {string} jobDescription    - raw JD text
 * @param {string} [resumeText='']   - extracted resume text (optional)
 * @returns {Promise<Array<{ text: string, type: 'Technical'|'Behavioral'|'HR' }>>}
 */
export async function generateQuestions(jobRole, jobDescription, resumeText = '') {
    // Input validation
    if (!jobRole?.trim()) throw new Error('jobRole is required');
    if (!jobDescription?.trim()) throw new Error('jobDescription is required');

    const safeRole = jobRole.trim().slice(0, 100);
    const safeJD = truncate(jobDescription.trim(), MAX_JOB_DESC_CHARS, 'jobDescription');
    const safeResume = truncate(resumeText.trim(), MAX_RESUME_CHARS, 'resumeText');

    const resumeSection = safeResume
        ? `\nCandidate Resume Highlights:\n${safeResume}`
        : '';

    const SYSTEM_PROMPT = `You are a senior technical interviewer with 10+ years of experience.
Your task is to generate EXACTLY 7 tailored interview questions.
RULES:
- Return ONLY a JSON object with a single key "questions" containing an array.
- Each element must have "text" (string) and "type" ("Technical" | "Behavioral" | "HR").
- Do NOT include any explanation, markdown, or extra text outside the JSON.
- Questions must be role-specific, not generic.
Output schema:
{"questions":[{"text":"...","type":"Technical"},...]}`;

    const USER_PROMPT = `Generate 7 interview questions for a "${safeRole}" position.

Job Description:
${safeJD}${resumeSection}

Distribution:
- 3 Technical  — test real skills and tools specific to this role
- 2 Behavioral — use STAR-method scenarios ("Tell me about a time…")
- 2 HR         — culture fit, motivation, career goals

Remember: ONLY return the JSON object.`;

    const result = await withRetry(() =>
        getClient().chat.completions.create({
            model: MODEL,
            messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                { role: 'user', content: USER_PROMPT },
            ],
            temperature: 0.7,
            max_tokens: 1200,
            response_format: { type: 'json_object' },
        })
    );

    const raw = result.choices[0]?.message?.content ?? '';
    const parsed = safeParseJSON(raw, 'generateQuestions');

    // Extract questions array from object wrapper or bare array
    let questions;
    if (Array.isArray(parsed)) {
        questions = parsed;
    } else {
        const key = Object.keys(parsed).find((k) => Array.isArray(parsed[k]));
        if (!key) throw new ModelError('generateQuestions: could not locate questions array in response');
        questions = parsed[key];
    }

    // Validate each question has the required shape
    const valid = questions
        .filter((q) => q && typeof q.text === 'string' && q.text.trim())
        .map((q) => ({
            text: q.text.trim(),
            type: ['Technical', 'Behavioral', 'HR'].includes(q.type) ? q.type : 'Technical',
        }));

    if (valid.length === 0) {
        throw new ModelError('generateQuestions: AI returned no valid questions');
    }

    console.info(`[OpenAI] Generated ${valid.length} questions for role: ${safeRole}`);
    return valid;
}

/* ─────────────────────────────────────────────────────────────────── */

/**
 * Evaluate user answers against the interview questions.
 *
 * @param {string}   jobRole      - e.g. "React Developer"
 * @param {Array<{ text: string, type: string }>} questions
 * @param {string[]} userAnswers  - parallel array matching questions
 * @returns {Promise<{
 *   overallScore: number,
 *   communicationScore: number,
 *   summary: string,
 *   answers: Array<{
 *     questionText: string,
 *     type: string,
 *     score: number,
 *     strengths: string[],
 *     weaknesses: string[],
 *     suggestion: string
 *   }>
 * }>}
 */
export async function evaluateAnswers(jobRole, questions, userAnswers) {
    // Input validation
    if (!jobRole?.trim()) throw new Error('jobRole is required');
    if (!Array.isArray(questions) || questions.length === 0) throw new Error('questions array is required');
    if (!Array.isArray(userAnswers)) throw new Error('userAnswers array is required');

    const safeRole = jobRole.trim().slice(0, 100);

    // Build Q&A pairs with length-safe answers
    const qaPairs = questions.map((q, i) => ({
        question: q.text ?? `Question ${i + 1}`,
        type: q.type ?? 'Technical',
        answer: truncate(
            (userAnswers[i] ?? '').trim() || '(no answer provided)',
            MAX_ANSWER_CHARS,
            `answer[${i}]`
        ),
    }));

    const SYSTEM_PROMPT = `You are a senior hiring manager conducting structured interview evaluations.
You score answers fairly and provide constructive, actionable feedback.
RULES:
- Return ONLY a JSON object matching the exact schema provided.
- Scores are integers from 0 to 100.
- Do NOT include markdown, explanations, or any text outside the JSON.`;

    const USER_PROMPT = `Evaluate the following interview answers for a "${safeRole}" position.

Q&A Data:
${JSON.stringify(qaPairs, null, 2)}

Return a single JSON object with this EXACT structure (no extra keys):
{
  "overallScore": <integer 0-100, weighted average across all answers>,
  "communicationScore": <integer 0-100, based on clarity and articulation>,
  "summary": "<2-3 sentence holistic assessment of the candidate>",
  "answers": [
    {
      "questionText": "<exact original question>",
      "type": "<Technical|Behavioral|HR>",
      "score": <integer 0-100>,
      "strengths": ["<specific strength>"],
      "weaknesses": ["<specific weakness or gap>"],
      "suggestion": "<one concrete improvement tip>"
    }
  ]
}`;

    const result = await withRetry(() =>
        getClient().chat.completions.create({
            model: MODEL,
            messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                { role: 'user', content: USER_PROMPT },
            ],
            temperature: 0.3,
            max_tokens: 2800,
            response_format: { type: 'json_object' },
        })
    );

    const raw = result.choices[0]?.message?.content ?? '';
    const parsed = safeParseJSON(raw, 'evaluateAnswers');

    // Schema validation
    if (typeof parsed.overallScore !== 'number') {
        throw new ModelError('evaluateAnswers: missing or invalid "overallScore"');
    }
    if (!Array.isArray(parsed.answers)) {
        throw new ModelError('evaluateAnswers: missing "answers" array');
    }
    if (typeof parsed.summary !== 'string') {
        parsed.summary = 'No summary provided.';
    }
    if (typeof parsed.communicationScore !== 'number') {
        // Estimate from overall score if missing
        parsed.communicationScore = Math.round(parsed.overallScore * 0.9);
    }

    // Clamp scores to 0–100 and normalise answer fields
    parsed.overallScore = Math.min(100, Math.max(0, Math.round(parsed.overallScore)));
    parsed.communicationScore = Math.min(100, Math.max(0, Math.round(parsed.communicationScore)));

    parsed.answers = parsed.answers.map((a, i) => ({
        questionText: a.questionText ?? questions[i]?.text ?? '',
        type: a.type ?? questions[i]?.type ?? 'Technical',
        score: Math.min(100, Math.max(0, Math.round(Number(a.score) || 0))),
        strengths: Array.isArray(a.strengths) ? a.strengths : [],
        weaknesses: Array.isArray(a.weaknesses) ? a.weaknesses : [],
        suggestion: a.suggestion ?? '',
    }));

    console.info(
        `[OpenAI] Evaluation complete for "${safeRole}" — overall: ${parsed.overallScore}, communication: ${parsed.communicationScore}`
    );

    return parsed;
}
