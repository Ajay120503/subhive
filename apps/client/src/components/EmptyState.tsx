import { ReactNode } from "react";

interface EmptyStateProps {
    title: string;
    description: string;
    cta?: ReactNode;
    className?: string;
}

export default function EmptyState({
    title,
    description,
    cta,
    className,
}: EmptyStateProps) {
    return (
        <div
            className={`flex flex-col items-center justify-center text-center py-16 px-6 ${className || ""}`}
        >
            <div className="w-16 h-16 rounded-full bg-paper-100 flex items-center justify-center mb-6">
                <svg
                    className="w-8 h-8 text-slate-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                    />
                </svg>
            </div>
            <h3 className="font-heading text-xl font-semibold text-ink-900 mb-2">
                {title}
            </h3>
            <p className="text-slate-600 max-w-sm mb-6">{description}</p>
            {cta}
        </div>
    );
}