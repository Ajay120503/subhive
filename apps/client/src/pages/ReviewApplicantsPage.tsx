import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch } from "../utils/api";
import { ApplicationStatus } from "@subhive/shared-types";
import PrimaryButton from "../components/PrimaryButton";

interface Applicant {
    _id: string;
    educatorId: { _id: string; name: string; email: string; profilePhoto?: string; rating: number; totalReviews: number };
    status: ApplicationStatus;
    message?: string;
    createdAt: string;
    educatorProfile?: { subjects: string[]; qualifications: Array<{ degree: string; institution: string; year: number }>; experienceYears: number; verifiedBadges: string[] };
}

interface PostingInfo {
    _id: string;
    subject: string;
    level: string;
    institutionName: string;
    startDate: string;
    endDate: string;
    paid: boolean;
    status: string;
}

const STATUS_COLORS: Record<string, string> = {
    pending: "bg-amber-100 text-amber-600",
    shortlisted: "bg-ink-100 text-ink-700",
    accepted: "bg-verified-100 text-verified-600",
    rejected: "bg-urgent-100 text-urgent-500",
    withdrawn: "bg-paper-100 text-slate-600",
};

export default function ReviewApplicantsPage() {
    const { postingId } = useParams<{ postingId: string }>();
    const [posting, setPosting] = useState<PostingInfo | null>(null);
    const [applicants, setApplicants] = useState<Applicant[]>([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState("");
    const [updating, setUpdating] = useState<string | null>(null);

    const fetchData = async () => {
        try {
            const [postingRes, appsRes] = await Promise.all([
                apiFetch<PostingInfo>(`/postings/${postingId}`),
                apiFetch<Applicant[]>(`/applications/posting/${postingId}`),
            ]);
            if (postingRes.success) setPosting(postingRes.data!);
            if (appsRes.success) setApplicants(appsRes.data || []);
        } catch { }
        setLoading(false);
    };

    useEffect(() => { fetchData(); }, [postingId]);

    const updateStatus = async (appId: string, status: string) => {
        setUpdating(appId);
        try {
            const res = await apiFetch(`/applications/${appId}/status`, {
                method: "PATCH",
                body: JSON.stringify({ status }),
            });
            if (res.success) {
                setToast(`Application ${status}`);
                fetchData();
            } else {
                setToast(res.message || "Failed");
            }
        } catch { setToast("Network error"); }
        setUpdating(null);
        setTimeout(() => setToast(""), 3000);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-paper-0 flex items-center justify-center">
                <p className="text-slate-600">Loading...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-paper-0">
            <nav className="bg-white border-b border-ink-100 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link to="/dashboard" className="font-heading text-xl font-bold text-ink-900">SubHive</Link>
                    <Link to="/manage-postings" className="text-sm text-slate-600 hover:text-ink-900">← Manage Postings</Link>
                </div>
            </nav>

            <div className="max-w-4xl mx-auto px-6 lg:px-8 py-8">
                {toast && <div className="mb-4 px-4 py-2 bg-verified-100 text-verified-600 rounded-md text-sm font-medium">{toast}</div>}

                {posting && (
                    <div className="mb-8">
                        <h1 className="font-heading text-3xl font-bold text-ink-900 mb-2">
                            Applicants for {posting.subject}
                        </h1>
                        <p className="text-slate-600">
                            {posting.level} • {new Date(posting.startDate).toLocaleDateString("en-IN")} —{" "}
                            {new Date(posting.endDate).toLocaleDateString("en-IN")} • {posting.paid ? "Paid" : "Volunteer"}
                        </p>
                    </div>
                )}

                {applicants.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="w-16 h-16 rounded-full bg-paper-100 flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </div>
                        <p className="text-slate-600 text-lg">No applicants yet</p>
                        <p className="text-sm text-slate-600 mt-1">When educators apply, they'll appear here</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {applicants.map((app) => (
                            <div key={app._id} className="bg-white rounded-lg p-5 border border-ink-100 shadow-card">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-4">
                                        {app.educatorId?.profilePhoto ? (
                                            <img src={app.educatorId.profilePhoto} alt="" className="w-12 h-12 rounded-full object-cover" />
                                        ) : (
                                            <div className="w-12 h-12 rounded-full bg-ink-100 flex items-center justify-center text-lg font-bold text-ink-500">
                                                {app.educatorId?.name?.charAt(0) || "?"}
                                            </div>
                                        )}
                                        <div>
                                            <h3 className="font-semibold text-ink-900">{app.educatorId?.name}</h3>
                                            <p className="text-xs text-slate-600">{app.educatorId?.email}</p>
                                            {app.educatorId?.totalReviews > 0 && (
                                                <p className="text-xs text-amber-600 mt-0.5">★ {app.educatorId.rating.toFixed(1)} ({app.educatorId.totalReviews} reviews)</p>
                                            )}
                                        </div>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-mono font-bold uppercase ${STATUS_COLORS[app.status]}`}>
                                        {app.status}
                                    </span>
                                </div>

                                {app.educatorProfile && (
                                    <div className="mb-3 ml-16">
                                        {app.educatorProfile.subjects?.length > 0 && (
                                            <div className="flex flex-wrap gap-1 mb-2">
                                                {app.educatorProfile.subjects.map((s) => (
                                                    <span key={s} className="px-2 py-0.5 bg-ink-100 text-ink-700 rounded text-xs">{s}</span>
                                                ))}
                                            </div>
                                        )}
                                        {app.educatorProfile.qualifications?.length > 0 && (
                                            <p className="text-xs text-slate-600">
                                                {app.educatorProfile.qualifications.map((q) => `${q.degree} — ${q.institution} (${q.year})`).join(" | ")}
                                            </p>
                                        )}
                                        <p className="text-xs text-slate-600 mt-0.5">Experience: {app.educatorProfile.experienceYears || 0} years</p>
                                    </div>
                                )}

                                {app.message && (
                                    <div className="ml-16 mb-3 p-3 bg-paper-0 rounded-md">
                                        <p className="text-sm text-slate-600 italic">"{app.message}"</p>
                                    </div>
                                )}

                                <div className="ml-16 flex items-center gap-3">
                                    <span className="font-mono text-xs text-slate-600">
                                        Applied {new Date(app.createdAt).toLocaleDateString("en-IN")}
                                    </span>
                                    {app.status === "pending" && (
                                        <div className="flex gap-2 ml-auto">
                                            <button
                                                onClick={() => updateStatus(app._id, "shortlisted")}
                                                disabled={updating === app._id}
                                                className="px-3 py-1.5 bg-ink-100 text-ink-700 rounded-md text-xs font-semibold hover:bg-ink-500 hover:text-white transition-colors disabled:opacity-50"
                                            >
                                                Shortlist
                                            </button>
                                            <button
                                                onClick={() => updateStatus(app._id, "accepted")}
                                                disabled={updating === app._id}
                                                className="px-3 py-1.5 bg-verified-100 text-verified-600 rounded-md text-xs font-semibold hover:bg-verified-600 hover:text-white transition-colors disabled:opacity-50"
                                            >
                                                Accept
                                            </button>
                                            <button
                                                onClick={() => updateStatus(app._id, "rejected")}
                                                disabled={updating === app._id}
                                                className="px-3 py-1.5 bg-urgent-100 text-urgent-500 rounded-md text-xs font-semibold hover:bg-urgent-500 hover:text-white transition-colors disabled:opacity-50"
                                            >
                                                Reject
                                            </button>
                                        </div>
                                    )}
                                    {app.status === "shortlisted" && (
                                        <div className="flex gap-2 ml-auto">
                                            <button
                                                onClick={() => updateStatus(app._id, "accepted")}
                                                disabled={updating === app._id}
                                                className="px-3 py-1.5 bg-verified-100 text-verified-600 rounded-md text-xs font-semibold hover:bg-verified-600 hover:text-white transition-colors disabled:opacity-50"
                                            >
                                                Accept
                                            </button>
                                            <button
                                                onClick={() => updateStatus(app._id, "rejected")}
                                                disabled={updating === app._id}
                                                className="px-3 py-1.5 bg-urgent-100 text-urgent-500 rounded-md text-xs font-semibold hover:bg-urgent-500 hover:text-white transition-colors disabled:opacity-50"
                                            >
                                                Reject
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}