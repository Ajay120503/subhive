import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch } from "../utils/api";
import { useAuth } from "../hooks/useAuth";
import { UserRole } from "@subhive/shared-types";
import PrimaryButton from "../components/PrimaryButton";
import SecondaryButton from "../components/SecondaryButton";
import UrgentTag from "../components/UrgentTag";

interface Posting {
    _id: string;
    subject: string;
    level: string;
    institutionName: string;
    startDate: string;
    endDate: string;
    isSingleDay: boolean;
    paid: boolean;
    amount?: number;
    urgency: boolean;
    description?: string;
    location?: string;
    image?: string;
    status: string;
}

export default function PostingDetailPage() {
    const { id } = useParams<{ id: string }>();
    const { user, isVerified } = useAuth();
    const [posting, setPosting] = useState<Posting | null>(null);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);
    const [toast, setToast] = useState("");

    const fetchPosting = async () => {
        try {
            const res = await apiFetch<Posting>(`/postings/${id}`);
            if (res.success) setPosting(res.data!);
        } catch { }
        setLoading(false);
    };

    useEffect(() => { fetchPosting(); }, [id]);

    const apply = async () => {
        if (!user || !isVerified || user.role !== UserRole.EDUCATOR) return;
        setApplying(true);
        try {
            const res = await apiFetch("/applications", {
                method: "POST",
                body: JSON.stringify({ postingId: id }),
            });
            setToast(res.success ? "Application submitted!" : res.message || "Failed");
        } catch {
            setToast("Network error");
        }
        setApplying(false);
        setTimeout(() => setToast(""), 3000);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-paper-0 flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!posting) {
        return (
            <div className="min-h-screen bg-paper-0 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-slate-600 text-lg mb-4">Posting not found</p>
                    <Link to="/"><PrimaryButton>Go Home</PrimaryButton></Link>
                </div>
            </div>
        );
    }

    const isEducator = user?.role === UserRole.EDUCATOR && isVerified;

    return (
        <div className="min-h-screen bg-paper-0">
            <nav className="bg-white border-b border-ink-100 sticky top-0 z-40">
                <div className="max-w-4xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link to="/" className="font-heading text-xl font-bold text-ink-900">SubHive</Link>
                    <Link to="/" className="text-sm text-slate-600 hover:text-ink-900">← Back</Link>
                </div>
            </nav>

            <div className="max-w-4xl mx-auto px-6 py-8">
                {toast && <div className="mb-4 px-4 py-2 bg-verified-100 text-verified-600 rounded-md text-sm font-medium">{toast}</div>}

                {/* Cover Image */}
                {posting.image && (
                    <div className="aspect-[21/9] rounded-xl overflow-hidden mb-8 bg-ink-100">
                        <img src={posting.image} alt={posting.subject} className="w-full h-full object-cover" />
                    </div>
                )}

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <h1 className="font-heading text-3xl lg:text-4xl font-bold text-ink-900">{posting.subject}</h1>
                                <p className="font-mono text-lg text-slate-600 mt-1">{posting.level}</p>
                            </div>
                            {posting.urgency && (
                                <div className="flex-shrink-0"><UrgentTag /></div>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                            <span className="font-semibold text-ink-900">{posting.institutionName}</span>
                            {posting.location && <span>📍 {posting.location}</span>}
                            <span className={`font-mono font-bold px-3 py-1 rounded-full text-xs ${posting.paid ? "bg-amber-100 text-amber-600" : "bg-ink-100 text-slate-600"}`}>
                                {posting.paid ? `₹${posting.amount?.toLocaleString("en-IN")}/day` : "VOLUNTEER"}
                            </span>
                        </div>

                        <div className="flex items-center gap-3 text-sm">
                            <svg className="w-5 h-5 text-cork-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span className="font-mono text-ink-700">
                                {new Date(posting.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                                {!posting.isSingleDay && <> — {new Date(posting.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</>}
                                {posting.isSingleDay && " (Single Day)"}
                            </span>
                        </div>

                        {posting.description && (
                            <div className="bg-white rounded-lg p-6 border border-ink-100 shadow-card">
                                <h3 className="font-heading text-lg font-semibold text-ink-900 mb-3">Description</h3>
                                <p className="text-slate-600 leading-relaxed">{posting.description}</p>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-4">
                        <div className="bg-white rounded-lg p-6 border border-ink-100 shadow-card">
                            <h3 className="font-heading text-lg font-semibold text-ink-900 mb-4">Quick Info</h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-slate-600">Status</span>
                                    <span className="font-medium text-verified-600 capitalize">{posting.status}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-600">Institution</span>
                                    <span className="font-medium text-ink-900">{posting.institutionName}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-600">Level</span>
                                    <span className="font-medium text-ink-900">{posting.level}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-600">Type</span>
                                    <span className="font-medium text-ink-900">{posting.paid ? "Paid" : "Volunteer"}</span>
                                </div>
                                {posting.paid && (
                                    <div className="flex justify-between">
                                        <span className="text-slate-600">Rate</span>
                                        <span className="font-medium text-amber-600">₹{posting.amount?.toLocaleString("en-IN")}/day</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {isEducator && posting.status === "open" && (
                            <PrimaryButton onClick={apply} disabled={applying} className="w-full">
                                {applying ? "Applying..." : "Apply for this Position"}
                            </PrimaryButton>
                        )}

                        {!user && (
                            <div className="bg-amber-100 rounded-lg p-4 text-center">
                                <p className="text-sm text-amber-600 mb-3">Log in or register to apply</p>
                                <Link to={`/login?redirect=/postings/${id}`}>
                                    <SecondaryButton className="w-full text-sm py-2">Log in</SecondaryButton>
                                </Link>
                            </div>
                        )}

                        {user && !isVerified && (
                            <div className="bg-amber-100 rounded-lg p-4 text-center">
                                <p className="text-sm text-amber-600">Your account is pending verification</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}