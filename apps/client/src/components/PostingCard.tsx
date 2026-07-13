import clsx from "clsx";
import UrgentTag from "./UrgentTag";

interface PostingCardProps {
    subject: string;
    level: string;
    institutionName: string;
    startDate: string;
    endDate?: string;
    isSingleDay?: boolean;
    paid: boolean;
    amount?: number;
    urgency?: boolean;
    location?: string;
    image?: string;
    rotation?: number;
    compact?: boolean;
    className?: string;
}

export default function PostingCard({
    subject,
    level,
    institutionName,
    startDate,
    endDate,
    isSingleDay,
    paid,
    amount,
    urgency,
    location,
    image,
    rotation = 0,
    compact = false,
    className,
}: PostingCardProps) {
    return (
        <article
            className={clsx(
                "posting-card relative max-w-sm w-full",
                className
            )}
            style={
                {
                    "--card-rotation": `${rotation}deg`,
                    transform: rotation !== 0 ? `rotate(${rotation}deg)` : undefined,
                } as React.CSSProperties
            }
        >
            {/* Cover Image */}
            {image && (
                <div className={`overflow-hidden bg-ink-100 ${compact ? "aspect-[5/3] -mx-3 -mt-3 mb-2 rounded-t-lg" : "aspect-[4/3] -mx-5 -mt-5 mb-3 rounded-t-lg"}`}>
                    <img src={image} alt={subject} className="w-full h-full object-cover" />
                </div>
            )}

            {/* No image — show education icon */}
            {!image && (
                <div className={`overflow-hidden bg-gradient-to-br from-ink-100 to-amber-100 flex items-center justify-center ${compact ? "aspect-[5/3] -mx-3 -mt-3 mb-2 rounded-t-lg" : "aspect-[4/3] -mx-5 -mt-5 mb-3 rounded-t-lg"}`}>
                    <svg className={`${compact ? "w-10 h-10" : "w-16 h-16"} text-ink-200`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={0.5}>
                        <path d="M12 14l9-5-9-5-9 5 9 5z" />
                        <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                    </svg>
                </div>
            )}

            {/* Pin dot */}
            <div className={`absolute ${compact ? "-top-1 left-1/2 -translate-x-1/2 w-2 h-2" : "-top-1.5 left-1/2 -translate-x-1/2 w-3 h-3"} rounded-full bg-cork-700 shadow-sm`} />

            {/* Urgency tag */}
            {urgency && (
                <div className="absolute top-3 right-3">
                    <UrgentTag />
                </div>
            )}

            {/* Subject and level */}
            <div className="mb-3">
                <h3 className="font-heading text-lg font-semibold text-ink-900 leading-tight">
                    {subject}
                </h3>
                <p className="font-mono text-sm text-slate-600 mt-0.5">
                    {level}
                </p>
            </div>

            {/* Institution */}
            <p className="text-sm text-ink-500 font-medium mb-3">
                {institutionName}
            </p>

            {/* Date */}
            <div className="flex items-center gap-2 mb-3">
                <svg
                    className="w-4 h-4 text-cork-700 flex-shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                </svg>
                <span className="font-mono text-sm text-ink-700">
                    {new Date(startDate).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                    })}
                    {!isSingleDay && endDate && (
                        <>
                            {" — "}
                            {new Date(endDate).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                            })}
                        </>
                    )}
                </span>
            </div>

            {/* Location */}
            {location && (
                <div className="flex items-center gap-2 mb-3">
                    <svg
                        className="w-4 h-4 text-slate-600 flex-shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                    </svg>
                    <span className="text-sm text-slate-600">{location}</span>
                </div>
            )}

            {/* Paid / Free pill */}
            <div className="flex items-center justify-between">
                <span className={clsx("paid-pill", paid ? "paid" : "free")}>
                    {paid
                        ? `₹${amount?.toLocaleString("en-IN") || "—"}`
                        : "VOLUNTEER"}
                </span>
            </div>
        </article>
    );
}