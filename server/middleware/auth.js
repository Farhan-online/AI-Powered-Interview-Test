import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Middleware: verify JWT from Authorization header.
 * Also confirms the user still exists in the database.
 * Attaches the full user document to req.user.
 */
export const protect = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Not authorized – no token provided' });
    }

    try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Confirm user still exists (protects against deleted accounts)
        const user = await User.findById(decoded.id).select('-password');
        if (!user) {
            return res.status(401).json({ message: 'Not authorized – user no longer exists' });
        }

        req.user = { id: user._id.toString(), email: user.email, name: user.name };
        next();
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Not authorized – token expired' });
        }
        return res.status(401).json({ message: 'Not authorized – invalid token' });
    }
};
