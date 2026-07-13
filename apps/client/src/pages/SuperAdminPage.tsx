import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { apiFetch } from "../utils/api";
import { UserRole, VerificationStatus } from "@subhive/shared-types";
import PrimaryButton from "../components/PrimaryButton";
import SecondaryButton from "../components/SecondaryButton";
import VerifiedBadge from "../components/VerifiedBadge";

interface AdminUser {
    _id: string;
    name: string;
    email: string;
    role: UserRole;
    verificationStatus: VerificationStatus;
    documents: Array<{ docType: string; docUrl: string; publicId: string; uploadedAt: string }>;
    profilePhoto?: string;
    phone?: string;
    rating: number;
    totalReviews: number;
    createdAt: string;
}

interface UserProfile {
    _id: string;
    userId: string;
    institutionName?: string;
    type?: string;
    regNumber?: string;
    address?: any;
    subjects?: string[];
    qualifications?: Array<{ degree: string; institution: string; year: number }>;
    experienceYears?: number;
    verifiedBadges: string[];
}

interface PlatformStats {
    totalUsers: number;
    byRole: Record<string, number>;
    byStatus: Record<string, number>;
    totalPostings: number;
}

type Tab = "pending" | "all-users" | "stats";

export default function SuperAdminPage() {
    const { user, logout } = useAuth();
    const [activeTab, setActiveTab] = useState<Tab>("pending");
    const [stats, setStats] = useState<PlatformStats | null>(null);
    const [pendingUsers, setPendingUsers] = useState<AdminUser[]>([]);
    const [pendingTotal, setPendingTotal] = useState(0);
    const [pendingPage, setPendingPage] = useState(1);
    const [allUsers, setAllUsers] = useState<AdminUser[]>([]);
    const [allTotal, setAllTotal] = useState(0);
    const [allPage, setAllPage] = useState(1);
    const [filterRole, setFilterRole] = useState("");
    const [filterStatus, setFilterStatus] = useState("");
    const [loading, setLoading] = useState(false);
    const [detailUser, setDetailUser] = useState<AdminUser | null>(null);
    const [detailProfile, setDetailProfile] = useState<UserProfile | null>(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

    const showToast = (msg: string, type: "success" | "error") => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    // Fetch stats
    useEffect(() => {
        (async () => {
            try {
                const res = await apiFetch<PlatformStats>("/admin/stats");
                if (res.success) setStats(res.data!);
            } catch { }
        })();
    }, []);

    // Fetch pending users
    const fetchPendingUsers = async (page = 1) => {
        setLoading(true);
        try {
            const query = new URLSearchParams({ page: String(page), limit: "20" });
            if (filterRole) query.set("role", filterRole);
            const res = await apiFetch<AdminUser[]>(`/admin/pending-users?${query}`);
            if (res.success) {
                setPendingUsers(res.data || []);
                setPendingTotal(res.total || 0);
                setPendingPage(page);
            }
        } catch { }
        setLoading(false);
    };

    // Fetch all users
    const fetchAllUsers = async (page = 1) => {
        setLoading(true);
        try {
            const query = new URLSearchParams({ page: String(page), limit: "20" });
            if (filterRole) query.set("role", filterRole);
            if (filterStatus) query.set("status", filterStatus);
            const res = await apiFetch<AdminUser[]>(`/admin/users?${query}`);
            if (res.success) {
                setAllUsers(res.data || []);
                setAllTotal(res.total || 0);
                setAllPage(page);
            }
        } catch { }
        setLoading(false);
    };

    useEffect(() => {
        if (activeTab === "pending") fetchPendingUsers(pendingPage);
    }, [activeTab, filterRole]);

    useEffect(() => {
        if (activeTab === "all-users") fetchAllUsers(allPage);
    }, [activeTab, filterRole, filterStatus]);

    // View user details
    const viewUserDetail = async (userId: string) => {
        setDetailLoading(true);
        try {
            const res = await apiFetch<{ user: AdminUser; profile: UserProfile }>(`/admin/users/${userId}`);
            if (res.success) {
                setDetailUser(res.data!.user);
                setDetailProfile(res.data!.profile);
            }
        } catch { }
        setDetailLoading(false);
    };

    // Approve user
    const approveUser = async (userId: string) => {
        try {
            const res = await apiFetch(`/admin/users/${userId}/approve`, { method: "PATCH" });
            if (res.success) {
                showToast("User approved successfully", "success");
                setDetailUser(null);
                setDetailProfile(null);
                if (activeTab === "pending") fetchPendingUsers(pendingPage);
                if (activeTab === "all-users") fetchAllUsers(allPage);
            } else {
                showToast(res.message || "Approval failed", "error");
            }
        } catch {
            showToast("Network error", "error");
        }
    };

    // Reject user
    const rejectUser = async (userId: string, reason?: string) => {
        try {
            const res = await apiFetch(`/admin/users/${userId}/reject`, {
                method: "PATCH",
                body: JSON.stringify({ reason }),
            });
            if (res.success) {
                showToast("User rejected", "success");
                setDetailUser(null);
                setDetailProfile(null);
                if (activeTab === "pending") fetchPendingUsers(pendingPage);
                if (activeTab === "all-users") fetchAllUsers(allPage);
            } else {
                showToast(res.message || "Rejection failed", "error");
            }
        } catch {
            showToast("Network error", "error");
        }
    };

    const totalPages = (tab: Tab) => {
        const total = tab === "pending" ? pendingTotal : allTotal;
        return Math.ceil(total / 20);
    };

    const colorForRole = (role: string) =>
        role === "institution_admin" ? "bg-ink-100 text-ink-700" : "bg-amber-100 text-amber-600";

    const colorForStatus = (status: string) => {
        if (status === "approved") return "bg-verified-100 text-verified-600";
        if (status === "rejected") return "bg-urgent-100 text-urgent-500";
        return "bg-amber-100 text-amber-600";
    };

    return (
        <div className="min-h-screen bg-paper-0">
            {/* Admin Nav */}
            <nav className="bg-ink-900 text-white sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-4">
                            <Link to="/" className="font-heading text-xl font-bold text-white">
                                SubHive Admin
                            </Link>
                            <span className="font-mono text-xs text-amber-500 uppercase tracking-wider bg-amber-500/10 px-2 py-0.5 rounded">
                                Super Admin
                            </span>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-white/70 hidden sm:block">{user?.name}</span>
                            <Link to="/dashboard" className="text-sm text-white/60 hover:text-white transition-colors">
                                Dashboard
                            </Link>
                            <button
                                onClick={logout}
                                className="text-sm text-white/60 hover:text-white transition-colors"
                            >
                                Log out
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Toast */}
            {toast && (
                <div
                    className={`fixed top-20 right-6 z-50 px-5 py-3 rounded-md shadow-lg text-sm font-medium animate-fade-in ${toast.type === "success"
                            ? "bg-verified-100 text-verified-600 border border-verified-600"
                            : "bg-urgent-100 text-urgent-500 border border-urgent-500"
                        }`}
                >
                    {toast.msg}
                </div>
            )}

            {/* Stats Bar */}
            {stats && (
                <div className="bg-white border-b border-ink-100">
                    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4">
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 text-center">
                            <StatBadge label="Total Users" value={stats.totalUsers} />
                            <StatBadge label="Institutions" value={stats.byRole?.institution_admin || 0} />
                            <StatBadge label="Educators" value={stats.byRole?.educator || 0} />
                            <StatBadge label="Approved" value={stats.byStatus?.approved || 0} color="green" />
                            <StatBadge label="Pending" value={stats.byStatus?.pending || 0} color="amber" />
                            <StatBadge label="Postings" value={stats.totalPostings || 0} color="ink" />
                        </div>
                    </div>
                </div>
            )}

            <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
                {/* Tabs */}
                <div className="flex gap-1 p-1 bg-paper-100 rounded-lg w-fit mb-8">
                    <TabButton active={activeTab === "pending"} onClick={() => { setActiveTab("pending"); setPendingPage(1); }}>
                        Pending Verifications
                    </TabButton>
                    <TabButton active={activeTab === "all-users"} onClick={() => { setActiveTab("all-users"); setAllPage(1); }}>
                        All Users
                    </TabButton>
                    <TabButton active={activeTab === "stats"} onClick={() => setActiveTab("stats")}>
                        Platform Stats
                    </TabButton>
                </div>

                {/* Filters */}
                {(activeTab === "pending" || activeTab === "all-users") && (
                    <div className="flex flex-wrap gap-3 mb-6">
                        <select
                            value={filterRole}
                            onChange={(e) => setFilterRole(e.target.value)}
                            className="px-3 py-2 rounded-md border border-ink-100 bg-white text-sm text-ink-900"
                        >
                            <option value="">All Roles</option>
                            <option value="institution_admin">Institution Admin</option>
                            <option value="educator">Educator</option>
                        </select>
                        {activeTab === "all-users" && (
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className="px-3 py-2 rounded-md border border-ink-100 bg-white text-sm text-ink-900"
                            >
                                <option value="">All Statuses</option>
                                <option value="pending">Pending</option>
                                <option value="approved">Approved</option>
                                <option value="rejected">Rejected</option>
                            </select>
                        )}
                    </div>
                )}

                {/* Pending Users Table */}
                {activeTab === "pending" && (
                    <div className="bg-white rounded-lg shadow-card border border-ink-100 overflow-hidden">
                        {loading ? (
                            <div className="p-12 text-center text-slate-600">Loading...</div>
                        ) : pendingUsers.length === 0 ? (
                            <div className="p-12 text-center">
                                <p className="text-slate-600 font-heading text-lg">No pending verifications</p>
                                <p className="text-sm text-slate-600 mt-1">All caught up!</p>
                            </div>
                        ) : (
                            <>
                                <table className="w-full text-sm">
                                    <thead className="bg-paper-100 text-left">
                                        <tr>
                                            <th className="px-6 py-3 font-medium text-ink-900">User</th>
                                            <th className="px-6 py-3 font-medium text-ink-900">Role</th>
                                            <th className="px-6 py-3 font-medium text-ink-900">Documents</th>
                                            <th className="px-6 py-3 font-medium text-ink-900">Registered</th>
                                            <th className="px-6 py-3 font-medium text-ink-900">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-ink-100">
                                        {pendingUsers.map((u) => (
                                            <tr key={u._id} className="hover:bg-paper-0/50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        {u.profilePhoto ? (
                                                            <img src={u.profilePhoto} alt="" className="w-8 h-8 rounded-full object-cover" />
                                                        ) : (
                                                            <div className="w-8 h-8 rounded-full bg-ink-100 flex items-center justify-center text-xs font-bold text-ink-500">
                                                                {u.name.charAt(0)}
                                                            </div>
                                                        )}
                                                        <div>
                                                            <p className="font-medium text-ink-900">{u.name}</p>
                                                            <p className="text-xs text-slate-600">{u.email}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${colorForRole(u.role)}`}>
                                                        {u.role === "institution_admin" ? "Institution" : "Educator"}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <button
                                                        onClick={() => viewUserDetail(u._id)}
                                                        className="text-amber-600 hover:text-amber-500 font-medium text-xs"
                                                    >
                                                        View {u.documents.length} doc{u.documents.length !== 1 ? "s" : ""}
                                                    </button>
                                                </td>
                                                <td className="px-6 py-4 font-mono text-xs text-slate-600">
                                                    {new Date(u.createdAt).toLocaleDateString("en-IN")}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => approveUser(u._id)}
                                                            className="px-3 py-1.5 bg-verified-100 text-verified-600 rounded-md text-xs font-semibold hover:bg-verified-600 hover:text-white transition-colors"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => rejectUser(u._id)}
                                                            className="px-3 py-1.5 bg-urgent-100 text-urgent-500 rounded-md text-xs font-semibold hover:bg-urgent-500 hover:text-white transition-colors"
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {totalPages("pending") > 1 && (
                                    <div className="flex justify-center gap-2 p-4">
                                        <button
                                            disabled={pendingPage <= 1}
                                            onClick={() => fetchPendingUsers(pendingPage - 1)}
                                            className="px-3 py-1 rounded border border-ink-100 text-sm disabled:opacity-40"
                                        >
                                            Previous
                                        </button>
                                        <span className="px-3 py-1 text-sm text-slate-600">
                                            Page {pendingPage} of {totalPages("pending")}
                                        </span>
                                        <button
                                            disabled={pendingPage >= totalPages("pending")}
                                            onClick={() => fetchPendingUsers(pendingPage + 1)}
                                            className="px-3 py-1 rounded border border-ink-100 text-sm disabled:opacity-40"
                                        >
                                            Next
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}

                {/* All Users Table */}
                {activeTab === "all-users" && (
                    <div className="bg-white rounded-lg shadow-card border border-ink-100 overflow-hidden">
                        {loading ? (
                            <div className="p-12 text-center text-slate-600">Loading...</div>
                        ) : allUsers.length === 0 ? (
                            <div className="p-12 text-center text-slate-600">No users found</div>
                        ) : (
                            <>
                                <table className="w-full text-sm">
                                    <thead className="bg-paper-100 text-left">
                                        <tr>
                                            <th className="px-6 py-3 font-medium text-ink-900">User</th>
                                            <th className="px-6 py-3 font-medium text-ink-900">Role</th>
                                            <th className="px-6 py-3 font-medium text-ink-900">Status</th>
                                            <th className="px-6 py-3 font-medium text-ink-900">Rating</th>
                                            <th className="px-6 py-3 font-medium text-ink-900">Registered</th>
                                            <th className="px-6 py-3 font-medium text-ink-900">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-ink-100">
                                        {allUsers.map((u) => (
                                            <tr key={u._id} className="hover:bg-paper-0/50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        {u.profilePhoto ? (
                                                            <img src={u.profilePhoto} alt="" className="w-8 h-8 rounded-full object-cover" />
                                                        ) : (
                                                            <div className="w-8 h-8 rounded-full bg-ink-100 flex items-center justify-center text-xs font-bold text-ink-500">
                                                                {u.name.charAt(0)}
                                                            </div>
                                                        )}
                                                        <div>
                                                            <p className="font-medium text-ink-900">{u.name}</p>
                                                            <p className="text-xs text-slate-600">{u.email}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${colorForRole(u.role)}`}>
                                                        {u.role === "institution_admin" ? "Institution" : u.role === "educator" ? "Educator" : "Admin"}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium font-mono uppercase ${colorForStatus(u.verificationStatus)}`}>
                                                        {u.verificationStatus}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 font-mono text-xs">
                                                    {u.totalReviews > 0 ? (
                                                        <span className="text-amber-600">★ {u.rating.toFixed(1)}</span>
                                                    ) : (
                                                        <span className="text-slate-600">—</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 font-mono text-xs text-slate-600">
                                                    {new Date(u.createdAt).toLocaleDateString("en-IN")}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => viewUserDetail(u._id)}
                                                            className="px-3 py-1.5 border border-ink-100 text-ink-700 rounded-md text-xs font-medium hover:bg-paper-100 transition-colors"
                                                        >
                                                            View
                                                        </button>
                                                        {u.verificationStatus !== "approved" && (
                                                            <button
                                                                onClick={() => approveUser(u._id)}
                                                                className="px-3 py-1.5 bg-verified-100 text-verified-600 rounded-md text-xs font-semibold hover:bg-verified-600 hover:text-white transition-colors"
                                                            >
                                                                Approve
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {totalPages("all-users") > 1 && (
                                    <div className="flex justify-center gap-2 p-4">
                                        <button
                                            disabled={allPage <= 1}
                                            onClick={() => fetchAllUsers(allPage - 1)}
                                            className="px-3 py-1 rounded border border-ink-100 text-sm disabled:opacity-40"
                                        >
                                            Previous
                                        </button>
                                        <span className="px-3 py-1 text-sm text-slate-600">
                                            Page {allPage} of {totalPages("all-users")}
                                        </span>
                                        <button
                                            disabled={allPage >= totalPages("all-users")}
                                            onClick={() => fetchAllUsers(allPage + 1)}
                                            className="px-3 py-1 rounded border border-ink-100 text-sm disabled:opacity-40"
                                        >
                                            Next
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}

                {/* Stats Tab */}
                {activeTab === "stats" && stats && (
                    <div className="space-y-6">
                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            <StatCard title="Total Users" value={stats.totalUsers} icon="👥" />
                            <StatCard title="Pending Verification" value={stats.byStatus?.pending || 0} icon="⏳" color="amber" />
                            <StatCard title="Approved" value={stats.byStatus?.approved || 0} icon="✅" color="verified" />
                            <StatCard title="Total Postings" value={stats.totalPostings || 0} icon="📋" color="ink" />
                        </div>
                        <div className="grid sm:grid-cols-2 gap-6">
                            <div className="bg-white rounded-lg shadow-card border border-ink-100 p-6">
                                <h3 className="font-heading text-lg font-semibold text-ink-900 mb-4">By Role</h3>
                                <div className="space-y-3">
                                    {Object.entries(stats.byRole || {}).map(([role, count]) => (
                                        <div key={role} className="flex justify-between items-center">
                                            <span className="text-sm text-slate-600 capitalize">
                                                {role === "institution_admin" ? "Institution Admin" : role === "super_admin" ? "Super Admin" : role}
                                            </span>
                                            <span className="font-mono font-bold text-ink-900">{count}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="bg-white rounded-lg shadow-card border border-ink-100 p-6">
                                <h3 className="font-heading text-lg font-semibold text-ink-900 mb-4">By Verification Status</h3>
                                <div className="space-y-3">
                                    {Object.entries(stats.byStatus || {}).map(([status, count]) => (
                                        <div key={status} className="flex justify-between items-center">
                                            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium font-mono uppercase ${colorForStatus(status)}`}>
                                                {status}
                                            </span>
                                            <span className="font-mono font-bold text-ink-900">{count}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* User Detail Drawer */}
            {detailUser && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    <div className="absolute inset-0 bg-ink-900/30" onClick={() => { setDetailUser(null); setDetailProfile(null); }} />
                    <div className="relative w-full max-w-lg bg-white shadow-2xl overflow-y-auto animate-fade-in">
                        {detailLoading ? (
                            <div className="p-8 text-center text-slate-600">Loading...</div>
                        ) : (
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-6">
                                    <h2 className="font-heading text-xl font-bold text-ink-900">User Details</h2>
                                    <button
                                        onClick={() => { setDetailUser(null); setDetailProfile(null); }}
                                        className="text-slate-600 hover:text-ink-900"
                                    >
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>

                                {/* User Card */}
                                <div className="flex items-center gap-4 mb-6 p-4 bg-paper-0 rounded-lg">
                                    {detailUser.profilePhoto ? (
                                        <img src={detailUser.profilePhoto} alt="" className="w-14 h-14 rounded-full object-cover" />
                                    ) : (
                                        <div className="w-14 h-14 rounded-full bg-ink-100 flex items-center justify-center text-xl font-bold text-ink-500">
                                            {detailUser.name.charAt(0)}
                                        </div>
                                    )}
                                    <div>
                                        <p className="font-semibold text-ink-900 text-lg">{detailUser.name}</p>
                                        <p className="text-sm text-slate-600">{detailUser.email}</p>
                                        <div className="flex gap-2 mt-1">
                                            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${colorForRole(detailUser.role)}`}>
                                                {detailUser.role === "institution_admin" ? "Institution Admin" : "Educator"}
                                            </span>
                                            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium font-mono uppercase ${colorForStatus(detailUser.verificationStatus)}`}>
                                                {detailUser.verificationStatus}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Profile Details */}
                                {detailProfile && (
                                    <div className="space-y-4 mb-6">
                                        {detailProfile.institutionName && (
                                            <DetailRow label="Institution" value={detailProfile.institutionName} />
                                        )}
                                        {detailProfile.type && (
                                            <DetailRow label="Type" value={detailProfile.type === "school" ? "School" : "College"} />
                                        )}
                                        {detailProfile.regNumber && (
                                            <DetailRow label="Reg Number" value={detailProfile.regNumber} />
                                        )}
                                        {detailProfile.subjects && detailProfile.subjects.length > 0 && (
                                            <div>
                                                <p className="text-xs text-slate-600 uppercase tracking-wider mb-1">Subjects</p>
                                                <div className="flex flex-wrap gap-1">
                                                    {detailProfile.subjects.map((s) => (
                                                        <span key={s} className="px-2 py-0.5 bg-ink-100 text-ink-700 rounded text-xs">{s}</span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                        {detailProfile.qualifications && detailProfile.qualifications.length > 0 && (
                                            <div>
                                                <p className="text-xs text-slate-600 uppercase tracking-wider mb-1">Qualifications</p>
                                                {detailProfile.qualifications.map((q, i) => (
                                                    <p key={i} className="text-sm text-ink-900">
                                                        {q.degree} — {q.institution} ({q.year})
                                                    </p>
                                                ))}
                                            </div>
                                        )}
                                        {detailProfile.experienceYears !== undefined && (
                                            <DetailRow label="Experience" value={`${detailProfile.experienceYears} years`} />
                                        )}
                                        {detailProfile.verifiedBadges && detailProfile.verifiedBadges.length > 0 && (
                                            <div>
                                                <p className="text-xs text-slate-600 uppercase tracking-wider mb-1">Badges</p>
                                                <div className="flex flex-wrap gap-2">
                                                    {detailProfile.verifiedBadges.map((b) => (
                                                        <VerifiedBadge key={b} label={b} />
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Documents */}
                                {detailUser.documents.length > 0 && (
                                    <div className="mb-6">
                                        <h3 className="font-heading text-sm font-semibold text-ink-900 uppercase tracking-wider mb-3">
                                            Verification Documents
                                        </h3>
                                        <div className="space-y-3">
                                            {detailUser.documents.map((doc, i) => (
                                                <div key={i} className="flex items-center justify-between p-3 bg-paper-0 rounded-lg border border-ink-100">
                                                    <div>
                                                        <p className="text-sm font-medium text-ink-900 capitalize">
                                                            {doc.docType.replace(/_/g, " ")}
                                                        </p>
                                                        <p className="text-xs text-slate-600 font-mono">
                                                            {new Date(doc.uploadedAt).toLocaleDateString("en-IN")}
                                                        </p>
                                                    </div>
                                                    <a
                                                        href={doc.docUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-amber-600 hover:text-amber-500 text-sm font-medium"
                                                    >
                                                        View Document →
                                                    </a>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Action Buttons */}
                                {detailUser.verificationStatus === "pending" && (
                                    <div className="flex gap-3 pt-4 border-t border-ink-100">
                                        <PrimaryButton className="flex-1" onClick={() => approveUser(detailUser._id)}>
                                            ✓ Approve
                                        </PrimaryButton>
                                        <button
                                            className="flex-1 px-6 py-3 border-2 border-urgent-500 text-urgent-500 font-semibold rounded-md hover:bg-urgent-500 hover:text-white transition-colors"
                                            onClick={() => rejectUser(detailUser._id)}
                                        >
                                            ✗ Reject
                                        </button>
                                    </div>
                                )}

                                {/* Metadata */}
                                <div className="mt-6 pt-4 border-t border-ink-100">
                                    <DetailRow label="User ID" value={detailUser._id} mono />
                                    <DetailRow label="Phone" value={detailUser.phone || "—"} />
                                    <DetailRow label="Registered" value={new Date(detailUser.createdAt).toLocaleString("en-IN")} />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
    return (
        <button
            onClick={onClick}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${active ? "bg-white text-ink-900 shadow-sm" : "text-slate-600 hover:text-ink-900"
                }`}
        >
            {children}
        </button>
    );
}

function StatBadge({ label, value, color }: { label: string; value: number; color?: string }) {
    const colorClass = color === "green" ? "text-verified-600" : color === "amber" ? "text-amber-600" : color === "ink" ? "text-ink-700" : "text-ink-900";
    return (
        <div>
            <p className="text-xs text-slate-600 uppercase tracking-wider">{label}</p>
            <p className={`text-xl font-bold font-mono ${colorClass}`}>{value}</p>
        </div>
    );
}

function StatCard({ title, value, icon, color }: { title: string; value: number; icon: string; color?: string }) {
    const bg = color === "amber" ? "bg-amber-100" : color === "verified" ? "bg-verified-100" : color === "ink" ? "bg-ink-100" : "bg-paper-100";
    return (
        <div className="bg-white rounded-lg shadow-card border border-ink-100 p-6 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-lg ${bg} flex items-center justify-center text-2xl`}>{icon}</div>
            <div>
                <p className="text-xs text-slate-600 uppercase tracking-wider">{title}</p>
                <p className="text-2xl font-bold font-mono text-ink-900">{value}</p>
            </div>
        </div>
    );
}

function DetailRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
    return (
        <div className="flex justify-between py-1.5">
            <span className="text-xs text-slate-600 uppercase tracking-wider">{label}</span>
            <span className={`text-sm text-ink-900 ${mono ? "font-mono text-xs" : ""}`}>{value}</span>
        </div>
    );
}