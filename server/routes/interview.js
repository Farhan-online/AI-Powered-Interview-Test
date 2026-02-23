import { Router } from 'express';
import multer from 'multer';
import { protect } from '../middleware/auth.js';
import {
    startSession,
    submitSession,
    getUserSessions,
    getSession,
    getDashboardStats,
    deleteSession,
} from '../controllers/interviewController.js';

const router = Router();

// Multer – store PDF in memory (max 5 MB)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf') cb(null, true);
        else cb(new Error('Only PDF files are allowed'), false);
    },
});

// Multer error handler
const uploadWithError = (req, res, next) => {
    upload.single('resume')(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            return res.status(400).json({ message: `Upload error: ${err.message}` });
        }
        if (err) {
            return res.status(400).json({ message: err.message });
        }
        next();
    });
};

// All routes require authentication
router.use(protect);

// ── IMPORTANT: static routes must come BEFORE parameterised /:id ──
router.get('/sessions', getUserSessions);        // GET  /api/interview/sessions
router.get('/dashboard', getDashboardStats);      // GET  /api/interview/dashboard
router.post('/start', uploadWithError, startSession); // POST /api/interview/start

router.post('/:id/submit', submitSession);        // POST /api/interview/:id/submit
router.get('/:id', getSession);                   // GET  /api/interview/:id
router.delete('/:id', deleteSession);             // DELETE /api/interview/:id

export default router;
