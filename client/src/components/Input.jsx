import { useState } from 'react';
import { HiEye, HiEyeOff } from 'react-icons/hi';

/**
 * Reusable Input with label, error state, and optional password toggle.
 */
export default function Input({
    label,
    type = 'text',
    name,
    value,
    onChange,
    placeholder = '',
    error = '',
    required = false,
    icon: Icon,
    className = '',
}) {
    const [showPw, setShowPw] = useState(false);
    const isPassword = type === 'password';

    return (
        <div className={`w-full flex flex-col gap-1.5 ${className}`}>
            {label && (
                <label htmlFor={name} className="block text-sm font-medium text-slate-300">
                    {label}
                    {required && <span className="text-red-400 ml-1">*</span>}
                </label>
            )}
            <div className="relative w-full">
                {Icon && (
                    <span
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 flex items-center"
                        style={{ zIndex: 1 }}
                    >
                        <Icon size={18} />
                    </span>
                )}
                <input
                    id={name}
                    name={name}
                    type={isPassword && showPw ? 'text' : type}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    required={required}
                    className={`
                        w-full rounded-xl border text-sm text-slate-100
                        placeholder-slate-500 transition-all
                        focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500
                        ${error ? 'border-red-500' : 'border-slate-700'}
                        ${Icon ? 'pl-10' : 'pl-4'}
                        ${isPassword ? 'pr-10' : 'pr-4'}
                        py-3
                    `}
                    style={{
                        background: 'rgba(30, 41, 59, 0.6)',
                    }}
                />
                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShowPw(!showPw)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors flex items-center"
                    >
                        {showPw ? <HiEyeOff size={18} /> : <HiEye size={18} />}
                    </button>
                )}
            </div>
            {error && <p className="text-xs text-red-400">{error}</p>}
        </div>
    );
}
