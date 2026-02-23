/**
 * Format a date string to a readable locale string.
 */
export const formatDate = (dateStr) =>
    new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric',
    });

/**
 * Clamp a score between 0 and 100.
 */
export const clampScore = (n) => Math.max(0, Math.min(100, Math.round(n)));

/**
 * Return a Tailwind text color class based on a score value.
 */
export const scoreColor = (score) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
};
