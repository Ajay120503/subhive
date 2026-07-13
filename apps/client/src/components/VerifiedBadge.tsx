import clsx from "clsx";

interface VerifiedBadgeProps {
    label?: string;
    className?: string;
    animate?: boolean;
}

export default function VerifiedBadge({
    label = "VERIFIED",
    className,
    animate = false,
}: VerifiedBadgeProps) {
    return (
        <span
            className={clsx(
                "verified-stamp select-none",
                animate && "motion-safe:animate-stamp-down",
                className
            )}
            aria-label={label}
        >
            <svg
                className="w-3 h-3 mr-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={3}
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 13l4 4L19 7"
                />
            </svg>
            {label}
        </span>
    );
}