import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../utils/api";
import PrimaryButton from "../components/PrimaryButton";
import { InstitutionType } from "@subhive/shared-types";

export default function InstitutionProfilePage() {
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState<any>({});
    const [toast, setToast] = useState("");

    const fetchProfile = async () => {
        try {
            const res = await apiFetch<Record<string, any>>("/institution/profile");
            if (res.success && res.data) {
                setProfile(res.data);
                setForm(res.data);
            }
        } catch { }
        setLoading(false);
    };

    useEffect(() => { fetchProfile(); }, []);

    const save = async () => {
        try {
            const res = await apiFetch("/institution/profile", {
                method: "PATCH",
                body: JSON.stringify(form),
            });
            if (res.success) {
                setToast("Profile updated");
                setEditing(false);
                fetchProfile();
            }
        } catch { setToast("Network error"); }
        setTimeout(() => setToast(""), 3000);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-paper-0">
                <p className="text-slate-600">Loading...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-paper-0">
            <nav className="bg-white border-b border-ink-100 sticky top-0 z-40">
                <div className="max-w-4xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link to="/dashboard" className="font-heading text-xl font-bold text-ink-900">SubHive</Link>
                    <Link to="/dashboard" className="text-sm text-slate-600 hover:text-ink-900">← Dashboard</Link>
                </div>
            </nav>

            <div className="max-w-2xl mx-auto px-6 py-8">
                <h1 className="font-heading text-3xl font-bold text-ink-900 mb-8">Institution Profile</h1>
                {toast && <div className="mb-4 px-4 py-2 bg-verified-100 text-verified-600 rounded-md text-sm font-medium">{toast}</div>}

                <div className="bg-white rounded-lg p-6 shadow-card border border-ink-100 space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-ink-900 mb-1">Institution Name</label>
                        {editing ? (
                            <input type="text" value={form.institutionName || ""}
                                onChange={(e) => setForm({ ...form, institutionName: e.target.value })}
                                className="w-full px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0" />
                        ) : (
                            <p className="text-lg font-semibold text-ink-900">{profile?.institutionName}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-ink-900 mb-1">Type</label>
                        {editing ? (
                            <select value={form.type || ""}
                                onChange={(e) => setForm({ ...form, type: e.target.value })}
                                className="px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0 text-sm">
                                <option value="school">School</option>
                                <option value="college">College</option>
                            </select>
                        ) : (
                            <p className="text-lg font-semibold text-ink-900 capitalize">{profile?.type}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-ink-900 mb-1">Registration Number</label>
                        {editing ? (
                            <input type="text" value={form.regNumber || ""}
                                onChange={(e) => setForm({ ...form, regNumber: e.target.value })}
                                className="w-full px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0" />
                        ) : (
                            <p className="text-lg font-semibold text-ink-900 font-mono">{profile?.regNumber}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-ink-900 mb-1">Address</label>
                        {editing ? (
                            <div className="space-y-2">
                                <input type="text" placeholder="Line 1" value={form.address?.line1 || ""}
                                    onChange={(e) => setForm({ ...form, address: { ...form.address, line1: e.target.value } })}
                                    className="w-full px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0 text-sm" />
                                <input type="text" placeholder="Line 2 (optional)" value={form.address?.line2 || ""}
                                    onChange={(e) => setForm({ ...form, address: { ...form.address, line2: e.target.value } })}
                                    className="w-full px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0 text-sm" />
                                <div className="grid grid-cols-3 gap-2">
                                    <input type="text" placeholder="City" value={form.address?.city || ""}
                                        onChange={(e) => setForm({ ...form, address: { ...form.address, city: e.target.value } })}
                                        className="px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0 text-sm" />
                                    <input type="text" placeholder="State" value={form.address?.state || ""}
                                        onChange={(e) => setForm({ ...form, address: { ...form.address, state: e.target.value } })}
                                        className="px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0 text-sm" />
                                    <input type="text" placeholder="Pincode" value={form.address?.pincode || ""}
                                        onChange={(e) => setForm({ ...form, address: { ...form.address, pincode: e.target.value } })}
                                        className="px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0 text-sm" />
                                </div>
                            </div>
                        ) : (
                            <p className="text-sm text-slate-600">
                                {profile?.address?.line1}{profile?.address?.line2 ? `, ${profile.address.line2}` : ""}
                                , {profile?.address?.city}, {profile?.address?.state} — {profile?.address?.pincode}
                            </p>
                        )}
                    </div>

                    {profile?.verifiedBadges?.length > 0 && (
                        <div>
                            <p className="block text-sm font-medium text-ink-900 mb-1">Verified Badges</p>
                            <div className="flex flex-wrap gap-2">
                                {profile.verifiedBadges.map((b: string) => (
                                    <span key={b} className="px-3 py-1 bg-verified-100 text-verified-600 rounded-full text-xs font-mono font-bold">{b}</span>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex gap-3 pt-4 border-t border-ink-100">
                        {editing ? (
                            <>
                                <PrimaryButton onClick={save}>Save Profile</PrimaryButton>
                                <button onClick={() => setEditing(false)}
                                    className="px-4 py-2 border border-ink-100 text-slate-600 rounded-md text-sm">Cancel</button>
                            </>
                        ) : (
                            <PrimaryButton onClick={() => setEditing(true)}>Edit Profile</PrimaryButton>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}