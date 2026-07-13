import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../utils/api";
import PrimaryButton from "../components/PrimaryButton";
import { AvailabilityState } from "@subhive/shared-types";

interface Slot {
    date: string;
    state: AvailabilityState;
}

const STATE_COLORS: Record<string, string> = {
    free: "bg-verified-100 text-verified-600 border-verified-600",
    booked: "bg-urgent-100 text-urgent-500 border-urgent-500",
    tentative: "bg-amber-100 text-amber-600 border-amber-500",
};

const STATE_LABELS: Record<string, string> = {
    free: "Free",
    booked: "Booked",
    tentative: "Tentative",
};

export default function AvailabilityCalendarPage() {
    const [slots, setSlots] = useState<Slot[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState("");
    const [selectedState, setSelectedState] = useState<AvailabilityState>(AvailabilityState.FREE);
    const [days, setDays] = useState(14);
    const [toast, setToast] = useState("");

    const fetchAvailability = async () => {
        try {
            const res = await apiFetch<Slot[]>("/educator/availability");
            if (res.success) setSlots(res.data || []);
        } catch { }
        setLoading(false);
    };

    useEffect(() => { fetchAvailability(); }, []);

    const addDate = () => {
        if (!selectedDate) return;
        // Don't add duplicates
        if (slots.some((s) => s.date === selectedDate)) {
            // Update existing
            setSlots(slots.map((s) => (s.date === selectedDate ? { ...s, state: selectedState } : s)));
        } else {
            setSlots([...slots, { date: selectedDate, state: selectedState }]);
        }
        setSelectedDate("");
    };

    const toggleState = (date: string) => {
        const cycle: AvailabilityState[] = [AvailabilityState.FREE, AvailabilityState.TENTATIVE, AvailabilityState.BOOKED];
        setSlots(
            slots.map((s) =>
                s.date === date
                    ? { ...s, state: cycle[(cycle.indexOf(s.state) + 1) % cycle.length] }
                    : s
            )
        );
    };

    const removeDate = (date: string) => {
        setSlots(slots.filter((s) => s.date !== date));
    };

    const save = async () => {
        try {
            const res = await apiFetch("/educator/availability", {
                method: "PUT",
                body: JSON.stringify({ dates: slots }),
            });
            if (res.success) {
                setToast("Availability saved");
                fetchAvailability();
            } else setToast(res.message || "Failed");
        } catch { setToast("Network error"); }
        setTimeout(() => setToast(""), 3000);
    };

    // Generate date grid
    const today = new Date();
    const dateGrid: string[] = [];
    for (let i = 0; i < days; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() + i);
        dateGrid.push(d.toISOString().split("T")[0]);
    }

    const getSlot = (date: string) => slots.find((s) => s.date === date);

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-paper-0"><p className="text-slate-600">Loading...</p></div>;

    return (
        <div className="min-h-screen bg-paper-0">
            <nav className="bg-white border-b border-ink-100 sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link to="/dashboard" className="font-heading text-xl font-bold text-ink-900">SubHive</Link>
                    <Link to="/dashboard" className="text-sm text-slate-600 hover:text-ink-900">← Dashboard</Link>
                </div>
            </nav>

            <div className="max-w-4xl mx-auto px-6 py-8">
                <h1 className="font-heading text-3xl font-bold text-ink-900 mb-2">Availability Calendar</h1>
                <p className="text-slate-600 mb-8">Let institutions know when you're free to teach. Click a date to cycle: Free → Tentative → Booked.</p>

                {toast && <div className="mb-4 px-4 py-2 bg-verified-100 text-verified-600 rounded-md text-sm font-medium">{toast}</div>}

                {/* Quick add */}
                <div className="flex gap-3 items-end flex-wrap mb-8 p-4 bg-white rounded-lg border border-ink-100 shadow-card">
                    <div>
                        <label className="block text-xs text-slate-600 mb-1">Date</label>
                        <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}
                            className="px-3 py-2 rounded border border-ink-100 text-sm bg-paper-0" />
                    </div>
                    <div>
                        <label className="block text-xs text-slate-600 mb-1">Status</label>
                        <select value={selectedState} onChange={(e) => setSelectedState(e.target.value as AvailabilityState)}
                            className="px-3 py-2 rounded border border-ink-100 text-sm bg-paper-0">
                            <option value="free">Free</option>
                            <option value="tentative">Tentative</option>
                            <option value="booked">Booked</option>
                        </select>
                    </div>
                    <button onClick={addDate} className="px-4 py-2 bg-amber-500 text-ink-900 rounded text-sm font-semibold">Add Date</button>
                    <div>
                        <label className="block text-xs text-slate-600 mb-1">Show</label>
                        <select value={days} onChange={(e) => setDays(parseInt(e.target.value))}
                            className="px-3 py-2 rounded border border-ink-100 text-sm bg-paper-0">
                            <option value="7">7 days</option>
                            <option value="14">14 days</option>
                            <option value="30">30 days</option>
                        </select>
                    </div>
                </div>

                {/* Legend */}
                <div className="flex gap-4 mb-6">
                    <span className="flex items-center gap-1 text-xs"><span className="w-3 h-3 rounded bg-verified-100 border border-verified-600" /> Free</span>
                    <span className="flex items-center gap-1 text-xs"><span className="w-3 h-3 rounded bg-amber-100 border border-amber-500" /> Tentative</span>
                    <span className="flex items-center gap-1 text-xs"><span className="w-3 h-3 rounded bg-urgent-100 border border-urgent-500" /> Booked</span>
                </div>

                {/* Timetable-style grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2 mb-8">
                    {dateGrid.map((date) => {
                        const slot = getSlot(date);
                        const d = new Date(date);
                        const dayName = d.toLocaleDateString("en-IN", { weekday: "short" });
                        const dateNum = d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
                        const isToday = date === today.toISOString().split("T")[0];

                        return (
                            <button
                                key={date}
                                onClick={() => toggleState(date)}
                                className={`p-3 rounded-lg border-2 text-center transition-all duration-150 ${isToday ? "ring-2 ring-amber-500 ring-offset-1" : ""} ${slot ? STATE_COLORS[slot.state] : "bg-white border-ink-100 text-slate-600 hover:border-ink-500"
                                    }`}
                            >
                                <p className="text-xs font-mono font-bold">{dayName}</p>
                                <p className="text-sm font-medium">{dateNum}</p>
                                <p className="text-xs mt-1 font-mono uppercase font-bold">
                                    {slot ? STATE_LABELS[slot.state] : "—"}
                                </p>
                            </button>
                        );
                    })}
                </div>

                {/* Selected dates list */}
                {slots.length > 0 && (
                    <div className="mb-8">
                        <h3 className="font-heading text-sm font-semibold text-ink-900 uppercase tracking-wider mb-3">Saved Dates ({slots.length})</h3>
                        <div className="space-y-2">
                            {slots.map((s) => (
                                <div key={s.date} className="flex items-center justify-between px-4 py-2 bg-white rounded border border-ink-100">
                                    <span className="text-sm text-ink-900">
                                        {new Date(s.date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-mono font-bold ${STATE_COLORS[s.state]}`}>
                                            {STATE_LABELS[s.state]}
                                        </span>
                                        <button onClick={() => removeDate(s.date)}
                                            className="text-xs text-urgent-500 hover:underline">Remove</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <PrimaryButton onClick={save} className="w-full sm:w-auto">Save Availability</PrimaryButton>
            </div>
        </div>
    );
}