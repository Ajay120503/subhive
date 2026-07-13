import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../utils/api";
import { PostingStatus } from "@subhive/shared-types";
import PostingCard from "../components/PostingCard";
import PrimaryButton from "../components/PrimaryButton";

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
    location?: string;
    image?: string;
    status: PostingStatus;
}

const STATUS_COLORS: Record<string, string> = {
    open: "bg-verified-100 text-verified-600",
    closed: "bg-paper-100 text-slate-600",
    filled: "bg-amber-100 text-amber-600",
    expired: "bg-urgent-100 text-urgent-500",
};

export default function ManagePostingsPage() {
    const [postings, setPostings] = useState<Posting[]>([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState("");

    const fetchPostings = async () => {
        try {
            const res = await apiFetch<Posting[]>("/postings/my");
            if (res.success) setPostings(res.data || []);
        } catch { }
        setLoading(false);
    };

    useEffect(() => { fetchPostings(); }, []);

    const closePosting = async (id: string) => {
        try {
            const res = await apiFetch(`/postings/${id}/close`, { method: "PATCH" });
            if (res.success) { setToast("Posting closed"); fetchPostings(); }
            else setToast(res.message || "Failed");
        } catch { setToast("Network error"); }
        setTimeout(() => setToast(""), 3000);
    };

    return (
        <div className="min-h-screen bg-paper-0">
            <nav className="bg-white border-b border-ink-100 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link to="/dashboard" className="font-heading text-xl font-bold text-ink-900">SubHive</Link>
                    <div className="flex items-center gap-4">
                        <Link to="/post-requirement"><PrimaryButton className="text-sm px-4 py-2">+ New Posting</PrimaryButton></Link>
                        <Link to="/dashboard" className="text-sm text-slate-600 hover:text-ink-900">← Dashboard</Link>
                    </div>
                </div>
            </nav>
            <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
                <h1 className="font-heading text-3xl font-bold text-ink-900 mb-8">Manage Postings</h1>
                {toast && <div className="mb-4 px-4 py-2 bg-verified-100 text-verified-600 rounded-md text-sm font-medium">{toast}</div>}
                {loading ? (
                    <div className="text-center py-16 text-slate-600">Loading...</div>
                ) : postings.length === 0 ? (
                    <div className="text-center py-16">
                        <p className="text-slate-600 text-lg mb-2">No postings yet</p>
                        <Link to="/post-requirement"><PrimaryButton>Post a Requirement</PrimaryButton></Link>
                    </div>
                ) : (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {postings.map((p) => (
                            <div key={p._id} className="relative">
                                <PostingCard
                                    subject={p.subject}
                                    level={p.level}
                                    institutionName={p.institutionName}
                                    startDate={p.startDate}
                                    endDate={p.endDate}
                                    isSingleDay={p.isSingleDay}
                                    paid={p.paid}
                                    amount={p.amount}
                                    urgency={p.urgency}
                                    location={p.location}
                                    image={p.image}
                                />
                                <div className="mt-3 flex items-center justify-between px-1">
                                    <span className={`px-2 py-0.5 rounded-full text-xs font-mono font-bold ${STATUS_COLORS[p.status]}`}>
                                        {p.status}
                                    </span>
                                    <div className="flex gap-2">
                                        {p.status === "open" && (
                                            <>
                                                <Link
                                                    to={`/review-applicants/${p._id}`}
                                                    className="px-3 py-1.5 bg-amber-100 text-amber-600 rounded-md text-xs font-semibold hover:bg-amber-600 hover:text-white transition-colors"
                                                >
                                                    View Applicants
                                                </Link>
                                                <button
                                                    onClick={() => closePosting(p._id)}
                                                    className="px-3 py-1.5 border border-ink-100 text-slate-600 rounded-md text-xs font-medium hover:bg-paper-100 transition-colors"
                                                >
                                                    Close
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}