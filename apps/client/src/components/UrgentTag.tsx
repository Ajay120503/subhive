interface UrgentTagProps {
    className?: string;
}

export default function UrgentTag({ className }: UrgentTagProps) {
    return (
        <span className={`urgent-tag ${className || ""}`}>
            <svg
                className="w-3 h-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
            </svg>
            URGENT
        </span>
    );
}