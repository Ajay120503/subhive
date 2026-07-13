import { useState, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../utils/api";
import PrimaryButton from "../components/PrimaryButton";

export default function PostRequirementPage() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        subject: "", level: "", startDate: "", endDate: "", isSingleDay: false,
        paid: false, amount: "", urgency: false, description: "", location: "",
    });
    const [imageUrl, setImageUrl] = useState("");
    const [uploading, setUploading] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Upload image to Cloudinary via our backend
    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        setError("");

        const formData = new FormData();
        formData.append("file", file);
        formData.append("docType", "posting_image");

        try {
            const accessToken = JSON.parse(localStorage.getItem("subhive-auth") || "{}")?.state?.accessToken;
            const res = await fetch("/api/upload/document", {
                method: "POST",
                headers: {
                    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
                },
                body: formData,
                credentials: "include",
            });

            const data = await res.json();
            if (data.success && data.data?.docUrl) {
                setImageUrl(data.data.docUrl);
            } else {
                setError(data.message || "Image upload failed");
            }
        } catch {
            setError("Image upload network error");
        }
        setUploading(false);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        const body: any = {
            subject: form.subject,
            level: form.level,
            startDate: form.startDate,
            endDate: form.isSingleDay ? form.startDate : form.endDate,
            isSingleDay: form.isSingleDay,
            paid: form.paid,
            urgency: form.urgency,
            description: form.description,
            location: form.location,
        };

        if (form.paid && form.amount) {
            body.amount = parseInt(form.amount, 10);
        }

        // Include cover image URL if uploaded
        if (imageUrl) {
            body.image = imageUrl;
        }

        try {
            const res = await apiFetch("/postings", { method: "POST", body: JSON.stringify(body) });
            if (res.success) {
                navigate("/manage-postings");
            } else {
                setError(res.message || "Failed to create posting");
            }
        } catch {
            setError("Network error");
        }
        setLoading(false);
    };

    const update = (key: string, value: any) => setForm({ ...form, [key]: value });

    return (
        <div className="min-h-screen bg-paper-0">
            <nav className="bg-white border-b border-ink-100 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link to="/dashboard" className="font-heading text-xl font-bold text-ink-900">SubHive</Link>
                    <Link to="/dashboard" className="text-sm text-slate-600 hover:text-ink-900">← Dashboard</Link>
                </div>
            </nav>
            <div className="max-w-2xl mx-auto px-6 py-8">
                <h1 className="font-heading text-3xl font-bold text-ink-900 mb-8">Post a Requirement</h1>
                {error && <div className="mb-6 p-3 rounded-md bg-urgent-100 text-urgent-500 text-sm font-medium">{error}</div>}
                <form onSubmit={handleSubmit} className="space-y-5 bg-white rounded-lg p-6 shadow-card border border-ink-100">

                    {/* Cover Image Upload */}
                    <div>
                        <label className="block text-sm font-medium text-ink-900 mb-1">Cover Image (optional)</label>
                        {imageUrl ? (
                            <div className="relative rounded-lg overflow-hidden border border-ink-100 mb-3">
                                <img src={imageUrl} alt="Cover" className="w-full h-40 object-cover" />
                                <button
                                    type="button"
                                    onClick={() => setImageUrl("")}
                                    className="absolute top-2 right-2 px-3 py-1 bg-urgent-500 text-white text-xs rounded-md font-semibold hover:bg-urgent-600"
                                >
                                    Remove
                                </button>
                            </div>
                        ) : (
                            <div className="border-2 border-dashed border-ink-100 rounded-lg p-6 text-center hover:border-amber-500 transition-colors">
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleImageUpload}
                                    className="hidden"
                                    id="cover-image"
                                    disabled={uploading}
                                />
                                <label htmlFor="cover-image" className="cursor-pointer">
                                    {uploading ? (
                                        <div className="flex items-center justify-center gap-2 text-slate-600">
                                            <div className="w-5 h-5 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                                            <span className="text-sm">Uploading...</span>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-3">
                                                <svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                </svg>
                                            </div>
                                            <p className="text-sm text-slate-600 font-medium">Upload Cover Image</p>
                                            <p className="text-xs text-slate-600 mt-1">JPEG, PNG, or WebP — max 10MB</p>
                                        </>
                                    )}
                                </label>
                            </div>
                        )}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-sm font-medium text-ink-900 mb-1">Subject *</label>
                            <input type="text" required value={form.subject} onChange={(e) => update("subject", e.target.value)}
                                className="w-full px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0"
                                placeholder="Mathematics" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-ink-900 mb-1">Grade / Level *</label>
                            <input type="text" required value={form.level} onChange={(e) => update("level", e.target.value)}
                                className="w-full px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0"
                                placeholder="Grades 9–10" />
                        </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-sm font-medium text-ink-900 mb-1">Start Date *</label>
                            <input type="date" required value={form.startDate} onChange={(e) => update("startDate", e.target.value)}
                                className="w-full px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-ink-900 mb-1">End Date *</label>
                            <input type="date" required={!form.isSingleDay} disabled={form.isSingleDay}
                                value={form.isSingleDay ? form.startDate : form.endDate}
                                onChange={(e) => update("endDate", e.target.value)}
                                className="w-full px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0 disabled:opacity-50" />
                        </div>
                    </div>

                    <label className="flex items-center gap-2">
                        <input type="checkbox" checked={form.isSingleDay} onChange={(e) => update("isSingleDay", e.target.checked)} className="w-4 h-4" />
                        <span className="text-sm text-ink-900">Single day only</span>
                    </label>

                    <div>
                        <label className="block text-sm font-medium text-ink-900 mb-1">Location</label>
                        <input type="text" value={form.location} onChange={(e) => update("location", e.target.value)}
                            className="w-full px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0" placeholder="e.g., New Delhi" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-ink-900 mb-1">Description</label>
                        <textarea value={form.description} onChange={(e) => update("description", e.target.value)}
                            rows={3} className="w-full px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0"
                            placeholder="Any specific requirements or details about the role..." />
                    </div>

                    <div className="flex items-center gap-6 flex-wrap">
                        <label className="flex items-center gap-2">
                            <input type="checkbox" checked={form.paid} onChange={(e) => update("paid", e.target.checked)} className="w-4 h-4" />
                            <span className="text-sm text-ink-900">Paid posting</span>
                        </label>
                        {form.paid && (
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-slate-600">₹</span>
                                <input type="number" min="0" value={form.amount} onChange={(e) => update("amount", e.target.value)}
                                    className="w-32 px-3 py-2 rounded-md border border-ink-100 bg-paper-0 text-sm"
                                    placeholder="2500" />
                                <span className="text-xs text-slate-600">/ day</span>
                            </div>
                        )}
                    </div>

                    <label className="flex items-center gap-2">
                        <input type="checkbox" checked={form.urgency} onChange={(e) => update("urgency", e.target.checked)} className="w-4 h-4" />
                        <span className="text-sm text-urgent-500 font-medium">Mark as urgent (needed within 48 hours)</span>
                    </label>

                    <PrimaryButton type="submit" disabled={loading || uploading} className="w-full">
                        {loading ? "Publishing..." : uploading ? "Uploading image..." : "Publish Posting"}
                    </PrimaryButton>
                </form>
            </div>
        </div>
    );
}