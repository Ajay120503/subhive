import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../utils/api";
import { useAuth } from "../hooks/useAuth";
import { UserRole } from "@subhive/shared-types";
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
    status: string;
}

export default function BrowsePostingsPage() {
    const { user, isVerified } = useAuth();
    const [postings, setPostings] = useState<Posting[]>([]);
    const [loading, setLoading] = useState(true);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [filters, setFilters] = useState({ subject: "", paid: "", location: "" });
    const [applying, setApplying] = useState<string | null>(null);
    const [toast, setToast] = useState("");

    const fetchPostings = async (p = 1) => {
        setLoading(true);
        try {
            const query = new URLSearchParams({ page: String(p), limit: "12" });
            if (filters.subject) query.set("subject", filters.subject);
            if (filters.paid) query.set("paid", filters.paid);
            if (filters.location) query.set("location", filters.location);
            const res = await apiFetch<Posting[]>(`/postings?${query}`);
            if (res.success) { setPostings(res.data || []); setTotal(res.total || 0); setPage(p); }
        } catch { }
        setLoading(false);
    };

    useEffect(() => { fetchPostings(1); }, [filters]);

    const handleApply = async (postingId: string) => {
        if (!user) {
            window.location.href = `/login?redirect=/postings`;
            return;
        }
        if (!isVerified || user.role !== UserRole.EDUCATOR) {
            setToast(user.role !== UserRole.EDUCATOR ? "Only educators can apply" : "Your account is pending verification");
            setTimeout(() => setToast(""), 3000);
            return;
        }
        setApplying(postingId);
        try {
            const res = await apiFetch("/applications", { method: "POST", body: JSON.stringify({ postingId }) });
            setToast(res.success ? "Application sent" : res.message || "Failed");
        } catch {
            setToast("Network error");
        }
        setApplying(null);
        setTimeout(() => setToast(""), 3000);
    };

    const totalPages = Math.ceil(total / 12);

    return (
        <div className="min-h-screen bg-paper-0">
            <nav className="bg-white border-b border-ink-100 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link to="/dashboard" className="font-heading text-xl font-bold text-ink-900">SubHive</Link>
                    <Link to="/dashboard" className="text-sm text-slate-600 hover:text-ink-900">← Dashboard</Link>
                </div>
            </nav>
            <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
                <h1 className="font-heading text-3xl font-bold text-ink-900 mb-2">Browse Open Postings</h1>
                <p className="text-slate-600 mb-8">Find short-term teaching assignments from verified institutions</p>
                <div className="flex flex-wrap gap-3 mb-8">
                    <input type="text" placeholder="Subject..." value={filters.subject} onChange={(e) => setFilters({ ...filters, subject: e.target.value })} className="px-4 py-2 rounded-md border border-ink-100 bg-white text-sm" />
                    <select value={filters.paid} onChange={(e) => setFilters({ ...filters, paid: e.target.value })} className="px-4 py-2 rounded-md border border-ink-100 bg-white text-sm">
                        <option value="">All (Paid & Volunteer)</option>
                        <option value="true">Paid Only</option>
                        <option value="false">Volunteer Only</option>
                    </select>
                    <input type="text" placeholder="Location..." value={filters.location} onChange={(e) => setFilters({ ...filters, location: e.target.value })} className="px-4 py-2 rounded-md border border-ink-100 bg-white text-sm" />
                </div>
                {toast && <div className="mb-4 px-4 py-2 bg-verified-100 text-verified-600 rounded-md text-sm font-medium">{toast}</div>}
                {loading ? (
                    <div className="text-center py-16 text-slate-600">Loading postings...</div>
                ) : postings.length === 0 ? (
                    <div className="text-center py-16"><p className="text-slate-600 text-lg mb-2">No postings found</p><p className="text-sm text-slate-600">Try adjusting your filters</p></div>
                ) : (
                    <>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {postings.map((p) => (
                                <div key={p._id} className="relative">
                                    <PostingCard subject={p.subject} level={p.level} institutionName={p.institutionName} startDate={p.startDate} endDate={p.endDate} isSingleDay={p.isSingleDay} paid={p.paid} amount={p.amount} urgency={p.urgency} location={p.location} image={p.image} />
                                    <div className="mt-3 flex justify-center">
                                        {user && user.role === UserRole.EDUCATOR ? (
                                            <button onClick={() => handleApply(p._id)} disabled={applying === p._id} className="px-4 py-2 bg-amber-500 text-ink-900 font-semibold rounded-md text-sm hover:bg-amber-600 transition-colors disabled:opacity-50">
                                                {applying === p._id ? "Applying..." : "Apply Now"}
                                            </button>
                                        ) : !user ? (
                                            <Link to={`/login?redirect=/postings`} className="px-4 py-2 bg-amber-500 text-ink-900 font-semibold rounded-md text-sm hover:bg-amber-600 transition-colors">
                                                Log in to Apply
                                            </Link>
                                        ) : null}
                                    </div>
                                </div>
                            ))}
                        </div>
                        {totalPages > 1 && (
                            <div className="flex justify-center gap-2 mt-10">
                                <button disabled={page <= 1} onClick={() => fetchPostings(page - 1)} className="px-4 py-2 rounded border border-ink-100 text-sm disabled:opacity-40">Previous</button>
                                <span className="px-4 py-2 text-sm text-slate-600">Page {page} of {totalPages}</span>
                                <button disabled={page >= totalPages} onClick={() => fetchPostings(page + 1)} className="px-4 py-2 rounded border border-ink-100 text-sm disabled:opacity-40">Next</button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}