import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../utils/api";
import PrimaryButton from "../components/PrimaryButton";
import { UserRole } from "@subhive/shared-types";

interface EducatorProfile {
    _id: string;
    userId: string;
    subjects: string[];
    qualifications: Array<{ degree: string; institution: string; year: number; docUrl?: string }>;
    experienceYears: number;
    verifiedBadges: string[];
}

export default function EducatorProfilePage() {
    const [profile, setProfile] = useState<EducatorProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [subjects, setSubjects] = useState("");
    const [experienceYears, setExperienceYears] = useState(0);
    const [qualifications, setQualifications] = useState<Array<{ degree: string; institution: string; year: number }>>([]);
    const [toast, setToast] = useState("");
    const [newQual, setNewQual] = useState({ degree: "", institution: "", year: new Date().getFullYear() });

    const fetchProfile = async () => {
        try {
            const res = await apiFetch<EducatorProfile>("/educator/profile");
            if (res.success && res.data) {
                setProfile(res.data);
                setSubjects((res.data.subjects || []).join(", "));
                setExperienceYears(res.data.experienceYears || 0);
                setQualifications(res.data.qualifications || []);
            }
        } catch { }
        setLoading(false);
    };

    useEffect(() => { fetchProfile(); }, []);

    const save = async () => {
        try {
            const res = await apiFetch("/educator/profile", {
                method: "PATCH",
                body: JSON.stringify({
                    subjects: subjects.split(",").map((s) => s.trim()).filter(Boolean),
                    qualifications,
                    experienceYears,
                }),
            });
            if (res.success) {
                setToast("Profile updated");
                setEditing(false);
                fetchProfile();
            }
        } catch { setToast("Network error"); }
        setTimeout(() => setToast(""), 3000);
    };

    const addQualification = () => {
        if (newQual.degree && newQual.institution) {
            setQualifications([...qualifications, { ...newQual }]);
            setNewQual({ degree: "", institution: "", year: new Date().getFullYear() });
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-paper-0"><p className="text-slate-600">Loading...</p></div>;

    return (
        <div className="min-h-screen bg-paper-0">
            <nav className="bg-white border-b border-ink-100 sticky top-0 z-40">
                <div className="max-w-4xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link to="/dashboard" className="font-heading text-xl font-bold text-ink-900">SubHive</Link>
                    <Link to="/dashboard" className="text-sm text-slate-600 hover:text-ink-900">← Dashboard</Link>
                </div>
            </nav>
            <div className="max-w-2xl mx-auto px-6 py-8">
                <h1 className="font-heading text-3xl font-bold text-ink-900 mb-8">My Profile</h1>
                {toast && <div className="mb-4 px-4 py-2 bg-verified-100 text-verified-600 rounded-md text-sm font-medium">{toast}</div>}

                <div className="bg-white rounded-lg p-6 shadow-card border border-ink-100 space-y-5">
                    {/* Badges */}
                    {profile?.verifiedBadges && profile.verifiedBadges.length > 0 && (
                        <div>
                            <p className="text-xs text-slate-600 uppercase tracking-wider mb-2">Verified Badges</p>
                            <div className="flex flex-wrap gap-2">
                                {profile.verifiedBadges.map((b) => (
                                    <span key={b} className="px-3 py-1 bg-verified-100 text-verified-600 rounded-full text-xs font-mono font-bold">{b}</span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Subjects */}
                    <div>
                        <label className="block text-sm font-medium text-ink-900 mb-1">Subjects</label>
                        {editing ? (
                            <input type="text" value={subjects} onChange={(e) => setSubjects(e.target.value)}
                                className="w-full px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0"
                                placeholder="Mathematics, Physics, Chemistry" />
                        ) : (
                            <div className="flex flex-wrap gap-1">
                                {profile?.subjects?.length ? profile.subjects.map((s) => (
                                    <span key={s} className="px-2 py-1 bg-ink-100 text-ink-700 rounded text-sm">{s}</span>
                                )) : <p className="text-sm text-slate-600 italic">No subjects added</p>}
                            </div>
                        )}
                        {!editing && <p className="text-xs text-slate-600 mt-1">Comma-separated list of subjects you can teach</p>}
                    </div>

                    {/* Experience */}
                    <div>
                        <label className="block text-sm font-medium text-ink-900 mb-1">Experience (years)</label>
                        {editing ? (
                            <input type="number" min="0" value={experienceYears}
                                onChange={(e) => setExperienceYears(parseInt(e.target.value) || 0)}
                                className="w-32 px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0" />
                        ) : (
                            <p className="text-lg font-semibold text-ink-900">{profile?.experienceYears || 0} years</p>
                        )}
                    </div>

                    {/* Qualifications */}
                    <div>
                        <label className="block text-sm font-medium text-ink-900 mb-1">Qualifications</label>
                        {qualifications.length > 0 && (
                            <div className="space-y-2 mb-3">
                                {qualifications.map((q, i) => (
                                    <div key={i} className="flex items-center justify-between p-2 bg-paper-0 rounded">
                                        <span className="text-sm text-ink-900">{q.degree} — {q.institution} ({q.year})</span>
                                        {editing && (
                                            <button onClick={() => setQualifications(qualifications.filter((_, j) => j !== i))}
                                                className="text-xs text-urgent-500 hover:underline">Remove</button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                        {editing && (
                            <div className="flex gap-2 flex-wrap items-end p-3 bg-paper-100 rounded-md">
                                <input type="text" placeholder="Degree" value={newQual.degree}
                                    onChange={(e) => setNewQual({ ...newQual, degree: e.target.value })}
                                    className="px-3 py-2 rounded border border-ink-100 text-sm flex-1 min-w-[120px]" />
                                <input type="text" placeholder="Institution" value={newQual.institution}
                                    onChange={(e) => setNewQual({ ...newQual, institution: e.target.value })}
                                    className="px-3 py-2 rounded border border-ink-100 text-sm flex-1 min-w-[120px]" />
                                <input type="number" value={newQual.year}
                                    onChange={(e) => setNewQual({ ...newQual, year: parseInt(e.target.value) })}
                                    className="px-3 py-2 rounded border border-ink-100 text-sm w-24" />
                                <button onClick={addQualification}
                                    className="px-3 py-2 bg-amber-500 text-ink-900 rounded text-sm font-semibold">Add</button>
                            </div>
                        )}
                    </div>

                    {/* Actions */}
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