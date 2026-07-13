import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../utils/api";
import { useAuth } from "../hooks/useAuth";

interface Notification {
    _id: string;
    type: string;
    title: string;
    message: string;
    link?: string;
    read: boolean;
    createdAt: string;
}

export default function NotificationBell() {
    const { isVerified } = useAuth();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unread, setUnread] = useState(0);
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const fetchNotifs = async () => {
        if (!isVerified) return;
        setLoading(true);
        try {
            const res = await apiFetch<Notification[]>("/notifications");
            if (res.success) {
                setNotifications((res as any).data || []);
                setUnread((res as any).unreadCount || 0);
            }
        } catch { }
        setLoading(false);
    };

    useEffect(() => { fetchNotifs(); const i = setInterval(fetchNotifs, 30_000); return () => clearInterval(i); }, [isVerified]);

    const markRead = async (id: string) => {
        await apiFetch(`/notifications/${id}/read`, { method: "PATCH" });
        setUnread(u => Math.max(0, u - 1));
        setNotifications(n => n.map(n => n._id === id ? { ...n, read: true } : n));
    };

    const markAllRead = async () => {
        await apiFetch("/notifications/read-all", { method: "PATCH" });
        setUnread(0);
        setNotifications(n => n.map(n => ({ ...n, read: true })));
    };

    if (!isVerified) return null;

    return (
        <div className="relative">
            <button
                onClick={() => setOpen(!open)}
                className="relative p-2 text-slate-600 hover:text-ink-900 transition-colors"
                aria-label="Notifications"
            >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unread > 0 && (
                    <span className="absolute top-0.5 right-0.5 w-2.5 h-2.5 bg-amber-500 rounded-full border-2 border-white" />
                )}
            </button>

            {open && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-ink-100 z-50 animate-fade-in">
                        <div className="flex items-center justify-between px-4 py-3 border-b border-ink-100">
                            <h3 className="font-heading text-sm font-semibold text-ink-900">Notifications</h3>
                            {unread > 0 && (
                                <button onClick={markAllRead} className="text-xs text-amber-600 hover:underline font-medium">Mark all read</button>
                            )}
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                            {loading && notifications.length === 0 ? (
                                <div className="p-6 text-center text-sm text-slate-600">Loading...</div>
                            ) : notifications.length === 0 ? (
                                <div className="p-6 text-center text-sm text-slate-600">No notifications yet</div>
                            ) : (
                                notifications.map(n => (
                                    <div
                                        key={n._id}
                                        className={`px-4 py-3 border-b border-ink-100 last:border-0 hover:bg-paper-0/50 transition-colors cursor-pointer ${!n.read ? "bg-amber-50" : ""}`}
                                        onClick={() => markRead(n._id)}
                                    >
                                        {n.link ? (
                                            <Link to={n.link} className="block" onClick={() => setOpen(false)}>
                                                <p className="text-sm font-medium text-ink-900">{n.title}</p>
                                                <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                                                <p className="text-xs text-slate-600 mt-1 font-mono">{new Date(n.createdAt).toLocaleDateString("en-IN")} {new Date(n.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</p>
                                            </Link>
                                        ) : (
                                            <>
                                                <p className="text-sm font-medium text-ink-900">{n.title}</p>
                                                <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                                                <p className="text-xs text-slate-600 mt-1 font-mono">{new Date(n.createdAt).toLocaleDateString("en-IN")} {new Date(n.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</p>
                                            </>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}