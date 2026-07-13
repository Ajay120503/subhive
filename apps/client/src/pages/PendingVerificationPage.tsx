import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { VerificationStatus } from "@subhive/shared-types";
import PrimaryButton from "../components/PrimaryButton";
import SecondaryButton from "../components/SecondaryButton";

export default function PendingVerificationPage() {
    const { user, logout, refreshUser } = useAuth();
    const [checking, setChecking] = useState(true);
    const navigate = useNavigate();

    // Refresh user status on mount and poll every 10 seconds
    useEffect(() => {
        let cancelled = false;
        let interval: ReturnType<typeof setInterval>;

        const check = async () => {
            const changed = await refreshUser();
            if (cancelled) return;
            setChecking(false);

            // If the user is now approved or rejected, the component re-renders
        };

        check();
        interval = setInterval(check, 10_000); // Poll every 10 seconds

        return () => {
            cancelled = true;
            clearInterval(interval);
        };
    }, []);

    // If verified, redirect to dashboard
    useEffect(() => {
        if (
            user?.verificationStatus === VerificationStatus.APPROVED
        ) {
            navigate("/dashboard", { replace: true });
        }
    }, [user?.verificationStatus]);

    if (checking || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-paper-0">
                <div className="text-center">
                    <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-slate-600">Loading...</p>
                </div>
            </div>
        );
    }

    // If already approved, show redirect
    if (user.verificationStatus === VerificationStatus.APPROVED) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-paper-0">
                <div className="text-center">
                    <p className="text-slate-600 mb-4">
                        Your account has been verified! Redirecting...
                    </p>
                    <Link to="/dashboard">
                        <PrimaryButton>Go to Dashboard</PrimaryButton>
                    </Link>
                </div>
            </div>
        );
    }

    const isRejected =
        user.verificationStatus === VerificationStatus.REJECTED;

    return (
        <div className="min-h-screen flex items-center justify-center bg-paper-0 px-6">
            <div className="max-w-md w-full text-center">
                {/* Status icon */}
                <div
                    className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 ${isRejected
                        ? "bg-urgent-100 border-2 border-urgent-500"
                        : "bg-amber-100 border-2 border-amber-500"
                        }`}
                >
                    {isRejected ? (
                        <svg
                            className="w-12 h-12 text-urgent-500"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    ) : (
                        <svg
                            className="w-12 h-12 text-amber-500 animate-pulse"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                    )}
                </div>

                <h1 className="font-heading text-2xl lg:text-3xl font-bold text-ink-900 mb-4">
                    {isRejected
                        ? "Verification Rejected"
                        : "Verification Pending"}
                </h1>

                {isRejected ? (
                    <div className="space-y-4">
                        <p className="text-slate-600 leading-relaxed">
                            Unfortunately, your verification documents were not
                            approved. This could be due to unclear images,
                            mismatched details, or insufficient credentials.
                        </p>
                        <p className="text-slate-600 leading-relaxed">
                            Please re-upload your documents with clear,
                            legible scans. If you believe this is a mistake,
                            contact our support team.
                        </p>
                        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
                            <Link to="/dashboard">
                                <PrimaryButton>
                                    Upload Documents Again
                                </PrimaryButton>
                            </Link>
                            <button onClick={logout}>
                                <SecondaryButton>Log out</SecondaryButton>
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <p className="text-slate-600 leading-relaxed">
                            Your account is under review. Our team verifies
                            every profile to ensure the SubHive community stays
                            trusted and professional.
                        </p>
                        <p className="text-slate-600 leading-relaxed">
                            This usually takes{" "}
                            <span className="font-semibold text-ink-900">
                                24–48 hours
                            </span>
                            . You'll receive an email notification once your
                            verification is complete.
                        </p>
                        <div className="bg-amber-100 rounded-lg p-4 mt-4">
                            <p className="text-sm text-amber-600 font-medium">
                                ⚠️ Make sure you have uploaded your
                                identity documents. Incomplete profiles may
                                take longer to verify.
                            </p>
                        </div>
                        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
                            <Link to="/dashboard">
                                <PrimaryButton>
                                    Go to Dashboard
                                </PrimaryButton>
                            </Link>
                            <button onClick={logout}>
                                <SecondaryButton>Log out</SecondaryButton>
                            </button>
                        </div>
                    </div>
                )}

                <div className="mt-12 p-6 bg-white rounded-lg shadow-card border border-ink-100">
                    <p className="font-heading text-sm font-semibold text-ink-700 mb-3">
                        Account Details
                    </p>
                    <div className="space-y-2 text-left">
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Name</span>
                            <span className="text-ink-900 font-medium">
                                {user.name}
                            </span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Email</span>
                            <span className="text-ink-900 font-medium">
                                {user.email}
                            </span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Role</span>
                            <span className="text-ink-900 font-medium">
                                {user.role === "institution_admin"
                                    ? "Institution Admin"
                                    : "Educator"}
                            </span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-slate-600">Status</span>
                            <span
                                className={`font-mono text-xs font-bold uppercase ${isRejected
                                    ? "text-urgent-500"
                                    : "text-amber-600"
                                    }`}
                            >
                                {user.verificationStatus}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}