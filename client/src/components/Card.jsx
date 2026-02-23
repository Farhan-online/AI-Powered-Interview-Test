import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

/**
 * Glassmorphism card wrapper — theme-aware.
 * @param {'default'|'highlight'|'accent'} variant
 */
export default function Card({
    children,
    className = '',
    variant = 'default',
    hover = true,
    onClick,
}) {
    const { theme } = useTheme();
    const isLight = theme === 'light';

    const variantStyles = {
        default: isLight
            ? {
                background: 'rgba(254, 250, 224, 0.8)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1px solid rgba(96, 108, 56, 0.25)',
                boxShadow: '0 2px 16px rgba(96,108,56,0.08)',
            }
            : {
                background: 'rgba(30, 41, 59, 0.6)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1px solid rgba(99, 102, 241, 0.15)',
            },

        highlight: isLight
            ? {
                background: 'rgba(254, 250, 224, 0.9)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1px solid rgba(96, 108, 56, 0.35)',
                boxShadow: '0 0 20px rgba(96,108,56,0.2), 0 0 60px rgba(221,161,94,0.1)',
            }
            : {
                background: 'rgba(30, 41, 59, 0.6)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1px solid rgba(99, 102, 241, 0.15)',
                boxShadow: '0 0 20px rgba(99, 102, 241, 0.3), 0 0 60px rgba(99, 102, 241, 0.1)',
            },

        accent: isLight
            ? {
                background: 'rgba(221, 161, 94, 0.15)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                border: '1px solid rgba(221, 161, 94, 0.35)',
                boxShadow: '0 0 20px rgba(221,161,94,0.2), 0 0 60px rgba(96,108,56,0.08)',
            }
            : {
                background: 'rgba(30, 41, 59, 0.35)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: '0 0 20px rgba(34, 211, 238, 0.3), 0 0 60px rgba(34, 211, 238, 0.1)',
            },
    };

    const style = variantStyles[variant] || variantStyles.default;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            whileHover={hover ? { y: -4, transition: { duration: 0.2 } } : {}}
            onClick={onClick}
            className={`rounded-2xl p-6 ${onClick ? 'cursor-pointer' : ''} ${className}`}
            style={style}
        >
            {children}
        </motion.div>
    );
}
