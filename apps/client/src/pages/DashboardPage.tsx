import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { UserRole, VerificationStatus } from "@subhive/shared-types";
import PrimaryButton from "../components/PrimaryButton";
import VerifiedBadge from "../components/VerifiedBadge";
import NotificationBell from "../components/NotificationBell";

export default function DashboardPage() {
    const { user, logout, isVerified, refreshUser } = useAuth();
    const [checking, setChecking] = useState(true);

    // On mount, refresh the user from server to get the latest verification status
    useEffect(() => {
        (async () => {
            await refreshUser();
            setChecking(false);
        })();
    }, []);

    if (checking) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-paper-0">
                <div className="text-center">
                    <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-slate-600">Loading your dashboard...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-paper-0">
                <div className="text-center">
                    <p className="text-slate-600 mb-4">
                        Please log in to access your dashboard.
                    </p>
                    <Link to="/login">
                        <PrimaryButton>Log in</PrimaryButton>
                    </Link>
                </div>
            </div>
        );
    }

    // Redirect non-verified users to pending page
    if (
        user.verificationStatus !== VerificationStatus.APPROVED &&
        user.role !== UserRole.SUPER_ADMIN
    ) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-paper-0">
                <div className="text-center">
                    <p className="text-slate-600 mb-4">
                        Your account is not yet verified. Redirecting...
                    </p>
                    <Link to="/pending-verification">
                        <PrimaryButton>
                            Go to Verification Page
                        </PrimaryButton>
                    </Link>
                </div>
            </div>
        );
    }

    const isInstitution =
        user.role === UserRole.INSTITUTION_ADMIN ||
        user.role === UserRole.SUPER_ADMIN;
    const isEducator = user.role === UserRole.EDUCATOR;
    const isAdmin = user.role === UserRole.SUPER_ADMIN;

    return (
        <div className="min-h-screen bg-paper-0">
            {/* Dashboard Nav */}
            <nav className="bg-white border-b border-ink-100 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-3">
                            <Link
                                to="/"
                                className="font-heading text-xl font-bold text-ink-900"
                            >
                                SubHive
                            </Link>
                            {isVerified && (
                                <VerifiedBadge
                                    label={
                                        isAdmin
                                            ? "ADMIN"
                                            : isInstitution
                                                ? "INSTITUTION"
                                                : "EDUCATOR"
                                    }
                                />
                            )}
                        </div>
                        <div className="flex items-center gap-4">
                            <NotificationBell />
                            <span className="text-sm text-slate-600 hidden sm:block">
                                {user.name}
                            </span>
                            <button
                                onClick={logout}
                                className="text-sm text-slate-600 hover:text-ink-900 transition-colors"
                            >
                                Log out
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Dashboard Content */}
            <main className="max-w-7xl mx-auto px-6 lg:px-8 py-10">
                {/* Welcome */}
                <div className="mb-10">
                    <h1 className="font-heading text-2xl lg:text-3xl font-bold text-ink-900">
                        Welcome, {user.name}
                    </h1>
                    <p className="text-slate-600 mt-1">
                        {isAdmin
                            ? "Super Admin Dashboard — manage verifications and platform overview"
                            : isInstitution
                                ? "Institution Dashboard — post requirements and manage applicants"
                                : "Educator Dashboard — browse postings and manage your availability"}
                    </p>
                </div>

                {/* Admin quick links */}
                {isAdmin && (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                        <DashboardCard
                            title="Pending Verifications"
                            description="Review and approve/reject new user registrations"
                            href="/admin"
                            color="amber"
                        />
                        <DashboardCard
                            title="All Users"
                            description="View and manage all platform users"
                            href="/admin"
                            color="ink"
                        />
                        <DashboardCard
                            title="Platform Analytics"
                            description="View registration and engagement metrics"
                            href="/admin"
                            color="verified"
                        />
                    </div>
                )}

                {/* Institution quick links */}
                {isInstitution && !isAdmin && (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                        <DashboardCard
                            title="Post a Requirement"
                            description="Create a new short-term teaching posting"
                            href="/post-requirement"
                            color="amber"
                        />
                        <DashboardCard
                            title="Manage Postings"
                            description="View, edit, or close your active postings"
                            href="/manage-postings"
                            color="ink"
                        />
                        <DashboardCard
                            title="Browse Postings"
                            description="See all open postings across institutions"
                            href="/postings"
                            color="verified"
                        />
                        <DashboardCard
                            title="Institution Profile"
                            description="Update your institution details and address"
                            href="/institution-profile"
                            color="amber"
                        />
                    </div>
                )}

                {/* Educator quick links */}
                {isEducator && (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                        <DashboardCard
                            title="Browse Postings"
                            description="Find short-term teaching opportunities near you"
                            href="/postings"
                            color="amber"
                        />
                        <DashboardCard
                            title="My Applications"
                            description="Track the status of your submitted applications"
                            href="/my-applications"
                            color="ink"
                        />
                        <DashboardCard
                            title="My Profile"
                            description="Manage your subjects, qualifications and experience"
                            href="/educator-profile"
                            color="verified"
                        />
                        <DashboardCard
                            title="Set Availability"
                            description="Update your free/booked schedule calendar"
                            href="/availability"
                            color="cork"
                        />
                    </div>
                )}

                {/* Institution quick links for super admin */}
                {isAdmin && (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                        <DashboardCard
                            title="Post a Requirement"
                            description="Create a new short-term teaching posting"
                            href="/post-requirement"
                            color="amber"
                        />
                        <DashboardCard
                            title="Manage Postings"
                            description="View, edit, or close your active postings"
                            href="/manage-postings"
                            color="ink"
                        />
                        <DashboardCard
                            title="Browse Postings"
                            description="See all open postings across institutions"
                            href="/postings"
                            color="verified"
                        />
                        <DashboardCard
                            title="Institution Profile"
                            description="Update your institution details and address"
                            href="/institution-profile"
                            color="amber"
                        />
                    </div>
                )}

                {/* Quick Activity / Status */}
                <div className="bg-white rounded-lg shadow-card border border-ink-100 p-8 text-center">
                    <div className="w-16 h-16 rounded-full bg-verified-100 flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-verified-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                    </div>
                    <h2 className="font-heading text-xl font-semibold text-ink-900 mb-2">
                        Market live & operating
                    </h2>
                    <p className="text-slate-600 max-w-md mx-auto">
                        All features are live — browse postings, submit applications,
                        review candidates, and manage your institution.
                        Check the notification bell for real-time updates.
                    </p>
                </div>
            </main>
        </div>
    );
}

function DashboardCard({
    title,
    description,
    href,
    color,
}: {
    title: string;
    description: string;
    href: string;
    color: "amber" | "ink" | "verified" | "cork";
}) {
    const colorClasses = {
        amber: "border-l-amber-500 hover:border-amber-500",
        ink: "border-l-ink-500 hover:border-ink-500",
        verified: "border-l-verified-600 hover:border-verified-600",
        cork: "border-l-cork-700 hover:border-cork-700",
    };

    return (
        <Link
            to={href}
            className={`block p-6 bg-white rounded-lg border border-ink-100 border-l-4 shadow-card hover:shadow-card-hover transition-all duration-200 ${colorClasses[color]}`}
        >
            <h3 className="font-heading text-lg font-semibold text-ink-900 mb-1">
                {title}
            </h3>
            <p className="text-sm text-slate-600">{description}</p>
        </Link>
    );
}