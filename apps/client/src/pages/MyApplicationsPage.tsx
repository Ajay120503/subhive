import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../utils/api";
import { ApplicationStatus } from "@subhive/shared-types";
import PrimaryButton from "../components/PrimaryButton";

interface AppItem {
    _id: string;
    postingId: { _id: string; subject: string; level: string; startDate: string; endDate: string; paid: boolean; amount?: number; institutionName: string; location?: string };
    status: ApplicationStatus;
    message?: string;
    createdAt: string;
}

const STATUS_COLORS: Record<string, string> = {
    pending: "bg-amber-100 text-amber-600",
    shortlisted: "bg-ink-100 text-ink-700",
    accepted: "bg-verified-100 text-verified-600",
    rejected: "bg-urgent-100 text-urgent-500",
    withdrawn: "bg-paper-100 text-slate-600",
};

export default function MyApplicationsPage() {
    const [apps, setApps] = useState<AppItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState("");

    const fetchApps = async () => {
        try {
            const res = await apiFetch<AppItem[]>("/applications/my");
            if (res.success) setApps(res.data || []);
        } catch { }
        setLoading(false);
    };

    useEffect(() => { fetchApps(); }, []);

    const withdraw = async (id: string) => {
        try {
            const res = await apiFetch(`/applications/${id}/withdraw`, { method: "PATCH" });
            if (res.success) { setToast("Application withdrawn"); fetchApps(); }
            else setToast(res.message || "Failed");
        } catch { setToast("Network error"); }
        setTimeout(() => setToast(""), 3000);
    };

    return (
        <div className="min-h-screen bg-paper-0">
            <nav className="bg-white border-b border-ink-100 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link to="/dashboard" className="font-heading text-xl font-bold text-ink-900">SubHive</Link>
                    <Link to="/dashboard" className="text-sm text-slate-600 hover:text-ink-900">← Dashboard</Link>
                </div>
            </nav>
            <div className="max-w-4xl mx-auto px-6 lg:px-8 py-8">
                <h1 className="font-heading text-3xl font-bold text-ink-900 mb-8">My Applications</h1>
                {toast && <div className="mb-4 px-4 py-2 bg-verified-100 text-verified-600 rounded-md text-sm font-medium">{toast}</div>}
                {loading ? (
                    <div className="text-center py-16 text-slate-600">Loading...</div>
                ) : apps.length === 0 ? (
                    <div className="text-center py-16">
                        <p className="text-slate-600 text-lg mb-2">No applications yet</p>
                        <Link to="/postings"><PrimaryButton>Browse Postings</PrimaryButton></Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {apps.map((app) => (
                            <div key={app._id} className="bg-white rounded-lg p-5 border border-ink-100 shadow-card">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <h3 className="font-heading text-lg font-semibold text-ink-900">
                                            {app.postingId?.subject || "Deleted Posting"}
                                        </h3>
                                        <p className="text-sm text-slate-600">
                                            {app.postingId?.level} • {app.postingId?.institutionName} • {app.postingId?.location}
                                        </p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-mono font-bold uppercase ${STATUS_COLORS[app.status]}`}>
                                        {app.status}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center mt-3">
                                    <span className="font-mono text-xs text-slate-600">
                                        Applied {new Date(app.createdAt).toLocaleDateString("en-IN")}
                                    </span>
                                    {app.status === "pending" && (
                                        <button
                                            onClick={() => withdraw(app._id)}
                                            className="text-xs text-urgent-500 hover:underline font-medium"
                                        >
                                            Withdraw
                                        </button>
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