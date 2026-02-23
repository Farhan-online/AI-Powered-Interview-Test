/**
 * Full-screen loading spinner overlay.
 */
export default function Loader({ text = 'Loading...' }) {
    return (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-surface/80 backdrop-blur-sm">
            <div className="relative w-16 h-16">
                {/* Outer ring */}
                <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
                {/* Spinning arc */}
                <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary animate-spin-slow" />
                {/* Inner glow dot */}
                <div className="absolute inset-[20%] rounded-full bg-primary/30 blur-md" />
            </div>
            <p className="mt-4 text-sm text-slate-400 animate-pulse">{text}</p>
        </div>
    );
}
