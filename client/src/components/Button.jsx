import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

/**
 * Reusable Button component with loading state and variants.
 * Automatically adapts colors to the current theme.
 * @param {'primary'|'secondary'|'danger'|'ghost'} variant
 */
export default function Button({
    children,
    onClick,
    type = 'button',
    variant = 'primary',
    disabled = false,
    loading = false,
    className = '',
    fullWidth = false,
}) {
    const { theme } = useTheme();
    const isLight = theme === 'light';

    const base =
        'relative inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 font-semibold text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

    const variantStyles = {
        primary: isLight
            ? { background: 'linear-gradient(135deg, #606c38, #DDA15E)', color: '#FEFAE0' }
            : { background: 'linear-gradient(135deg, #6366f1, #818cf8)', color: '#fff' },

        secondary: isLight
            ? { background: '#DDA15E', color: '#283618' }
            : { background: '#334155', color: '#e2e8f0' },

        danger: isLight
            ? { background: '#c0392b', color: '#FEFAE0' }
            : { background: '#ef4444', color: '#fff' },

        ghost: isLight
            ? { background: 'transparent', color: '#283618', border: '1px solid rgba(96,108,56,0.3)' }
            : { background: 'transparent', color: '#cbd5e1' },
    };

    const style = variantStyles[variant] || variantStyles.primary;

    return (
        <motion.button
            whileHover={{ scale: disabled ? 1 : 1.02 }}
            whileTap={{ scale: disabled ? 1 : 0.97 }}
            type={type}
            onClick={onClick}
            disabled={disabled || loading}
            className={`${base} ${fullWidth ? 'w-full' : ''} ${className}`}
            style={style}
        >
            {loading && (
                <span className="absolute inset-0 flex items-center justify-center">
                    <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                </span>
            )}
            <span className={loading ? 'invisible' : 'flex items-center gap-2'}>{children}</span>
        </motion.button>
    );
}
