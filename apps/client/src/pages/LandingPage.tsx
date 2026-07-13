import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import PostingCard from "../components/PostingCard";
import VerifiedBadge from "../components/VerifiedBadge";
import PrimaryButton from "../components/PrimaryButton";
import SecondaryButton from "../components/SecondaryButton";

const SAMPLE_POSTINGS = [
    {
        subject: "Mathematics", level: "Grades 9–10", institutionName: "Delhi Public School, RK Puram",
        startDate: "2026-07-15", endDate: "2026-07-18", paid: true, amount: 2500, urgency: true, location: "New Delhi",
        image: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600&h=450&fit=crop",
    },
    {
        subject: "English Literature", level: "Grades 11–12", institutionName: "St. Xavier's Collegiate School",
        startDate: "2026-07-20", isSingleDay: true, paid: true, amount: 1800, location: "Kolkata",
        image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=600&h=450&fit=crop",
    },
    {
        subject: "Computer Science", level: "Grades 6–8", institutionName: "The Shri Ram School",
        startDate: "2026-07-22", isSingleDay: true, paid: true, amount: 3000, urgency: true, location: "Gurugram",
        image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&h=450&fit=crop",
    },
];

const FALLBACK_POSTINGS = [
    { subject: "Chemistry", level: "Grades 11–12", institutionName: "Modern School, Barakhamba Road", startDate: "2026-07-19", endDate: "2026-07-21", paid: true, amount: 2200, location: "New Delhi", image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=600&h=450&fit=crop" },
    { subject: "Biology", level: "Grades 11–12", institutionName: "Loyola College", startDate: "2026-07-16", endDate: "2026-07-20", paid: true, amount: 2400, urgency: true, location: "Chennai", image: "https://images.unsplash.com/photo-1530026186672-2cd00ffc50fe?w=600&h=450&fit=crop" },
    { subject: "Physics", level: "Undergraduate", institutionName: "Ramjas College", startDate: "2026-07-14", endDate: "2026-07-25", paid: false, location: "Delhi University", image: "https://images.unsplash.com/photo-1636466497217-26a8cbeaf0b2?w=600&h=450&fit=crop" },
    { subject: "Economics", level: "Undergraduate", institutionName: "St. Stephen's College", startDate: "2026-07-18", endDate: "2026-07-23", paid: true, amount: 3500, location: "Delhi", image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=600&h=450&fit=crop" },
    { subject: "History", level: "Grades 9–10", institutionName: "The Shri Ram School", startDate: "2026-07-20", endDate: "2026-07-22", paid: true, amount: 2000, location: "Gurugram", image: "https://images.unsplash.com/photo-1461360228754-6e81c478b882?w=600&h=450&fit=crop" },
];

export default function LandingPage() {
    const trustRef = useRef<HTMLDivElement>(null);
    const [trustVisible, setTrustVisible] = useState(false);
    const [activeHeroCard, setActiveHeroCard] = useState(0);
    const [livePostings, setLivePostings] = useState(FALLBACK_POSTINGS);

    useEffect(() => {
        fetch("/api/postings?limit=5")
            .then((r) => r.json())
            .then((d) => { if (d.success && d.data?.length) setLivePostings(d.data); })
            .catch(() => { });
    }, []);

    useEffect(() => {
        // Initial cascade: show cards one by one (all 3 visible after 1600ms)
        // After cascade, cycle the active card every 4 seconds
        const t1 = setTimeout(() => setActiveHeroCard(1), 800);
        const t2 = setTimeout(() => setActiveHeroCard(2), 1600);

        // Start cycling after all 3 have appeared
        const t3 = setTimeout(() => {
            const interval = setInterval(() => {
                setActiveHeroCard((prev) => (prev + 1) % 3);
            }, 4000);
            return () => clearInterval(interval);
        }, 2400);

        return () => {
            clearTimeout(t1);
            clearTimeout(t2);
            clearTimeout(t3);
        };
    }, []);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) { setTrustVisible(true); observer.disconnect(); }
        }, { threshold: 0.3 });
        if (trustRef.current) observer.observe(trustRef.current);
        return () => observer.disconnect();
    }, []);

    const cardZ = (idx: number) => {
        return activeHeroCard === idx ? 35 : 30 - idx * 5;
    };

    return (
        <div className="min-h-screen">
            <Navbar />

            {/* HERO */}
            <section className="relative pt-24 pb-20 lg:pt-32 lg:pb-28 overflow-hidden">
                <div className="absolute inset-0 bg-[#C4A77D] opacity-[0.06]" />
                <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
                        <div className="text-center lg:text-left">
                            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-ink-900 leading-[1.1] tracking-tight">
                                Someone called in sick.<br />
                                <span className="text-ink-500">Third period still needs a teacher.</span>
                            </h1>
                            <p className="mt-6 text-lg text-slate-600 max-w-lg mx-auto lg:mx-0 leading-relaxed">
                                SubHive connects verified schools with qualified substitute teachers — for a day, a week, or the rest of the term. Every profile is stamped, not just signed up.
                            </p>
                            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                                <Link to="/register?role=institution_admin">
                                    <PrimaryButton className="w-full sm:w-auto">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                                        Post a Requirement
                                    </PrimaryButton>
                                </Link>
                                <Link to="/register?role=educator">
                                    <SecondaryButton className="w-full sm:w-auto">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                        Browse Open Postings
                                    </SecondaryButton>
                                </Link>
                            </div>
                        </div>

                        <div className="relative flex items-center justify-center min-h-[320px] lg:min-h-[380px]">
                            {SAMPLE_POSTINGS.map((p, i) => (
                                <div
                                    key={i}
                                    className="absolute transition-all duration-500 ease-out opacity-100 translate-y-0 scale-100"
                                    style={{
                                        transform: `rotate(${i === 0 ? -4 : i === 1 ? 2 : -1}deg)`,
                                        zIndex: cardZ(i),
                                        top: i === 0 ? 0 : i === 1 ? "1.5rem" : "3rem",
                                    }}
                                >
                                    <PostingCard
                                        compact
                                        subject={p.subject}
                                        level={p.level}
                                        institutionName={p.institutionName}
                                        startDate={p.startDate}
                                        endDate={(p as any).endDate}
                                        isSingleDay={(p as any).isSingleDay}
                                        paid={p.paid}
                                        amount={p.amount}
                                        urgency={(p as any).urgency}
                                        location={p.location}
                                        image={p.image}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* TRUST STRIP */}
            <section ref={trustRef} className="py-20 bg-ink-900 text-paper-0">
                <div className="max-w-7xl mx-auto px-6 lg:px-8 text-center">
                    <p className="font-heading text-2xl lg:text-3xl font-semibold mb-12">Every profile is stamped, not just signed up.</p>
                    <div className="grid sm:grid-cols-3 gap-10 max-w-3xl mx-auto">
                        {[{ label: "ID VERIFIED", desc: "Government ID & institution credentials reviewed by our team", delay: 0 },
                        { label: "CREDENTIAL VERIFIED", desc: "Degrees, certifications & experience letters verified", delay: 150 },
                        { label: "RATED BY INSTITUTIONS", desc: "Real ratings from real schools — trust built over time", delay: 300 }].map((s, i) => (
                            <div key={i} className="flex flex-col items-center gap-4">
                                <div className={`motion-safe:animate-stamp-down ${!trustVisible ? "opacity-0 motion-reduce:animate-fade-in" : ""}`}
                                    style={trustVisible ? { animationDelay: `${s.delay}ms` } : undefined}>
                                    <VerifiedBadge label={s.label} animate />
                                </div>
                                <p className="text-sm text-paper-0/70 font-body">{s.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* HOW IT WORKS */}
            <section id="how-it-works" className="py-20 lg:py-24 bg-paper-0">
                <div className="max-w-5xl mx-auto px-6 lg:px-8">
                    <h2 className="font-heading text-3xl lg:text-4xl font-bold text-ink-900 text-center mb-16">How SubHive Works</h2>
                    <div className="relative">
                        <div className="hidden lg:block absolute top-12 left-0 right-0 h-0.5 bg-ink-100" />
                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
                            {[
                                { num: "01", title: "Register & Get Verified", desc: "Create your account, upload your credentials and institution documents. Our team reviews and stamps your profile.", bg: "bg-amber-100 border-amber-500 text-amber-600" },
                                { num: "02", title: "Post or Browse", desc: "Institutions post requirements. Educators browse by subject, location, and date.", bg: "bg-ink-100 border-ink-500 text-ink-500" },
                                { num: "03", title: "Match & Confirm", desc: "Institutions review applicants, shortlist, and accept. The educator gets notified instantly.", bg: "bg-verified-100 border-verified-600 text-verified-600" },
                                { num: "04", title: "Teach, Get Paid, Get Rated", desc: "Complete the assignment. Payment is released. Both sides rate each other — building the trust graph.", bg: "bg-paper-100 border-cork-700 text-cork-700" },
                            ].map((s, i) => (
                                <div key={i} className="relative text-center">
                                    <div className={`w-24 h-24 mx-auto mb-5 rounded-lg border-2 flex items-center justify-center relative z-10 ${s.bg}`}>
                                        <span className="font-mono text-2xl font-bold">{s.num}</span>
                                    </div>
                                    <h3 className="font-heading text-lg font-semibold text-ink-900 mb-2">{s.title}</h3>
                                    <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* LIVE POSTINGS */}
            <section id="postings" className="py-20 lg:py-24 bg-paper-100">
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="text-center mb-14">
                        <h2 className="font-heading text-3xl lg:text-4xl font-bold text-ink-900 mb-4">Live Postings</h2>
                        <p className="text-slate-600 max-w-md mx-auto">Real opportunities from verified institutions. New postings appear as schools need cover.</p>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
                        {livePostings.slice(0, 5).map((p, i) => (
                            <Link
                                key={i}
                                to={`/postings/${(p as any)._id || "unknown"}`}
                                className={`flex justify-center ${i === 0 ? "lg:translate-y-0" : i === 1 ? "lg:translate-y-4" : i === 2 ? "lg:-translate-y-2" : i === 3 ? "lg:translate-y-6" : "lg:-translate-y-4"} hover:scale-[1.02] transition-transform duration-200`}
                            >
                                <PostingCard
                                    subject={p.subject} level={p.level} institutionName={p.institutionName}
                                    startDate={p.startDate} endDate={(p as any).endDate} isSingleDay={(p as any).isSingleDay}
                                    paid={(p as any).paid || false} amount={(p as any).amount} urgency={(p as any).urgency}
                                    location={p.location} image={p.image}
                                />
                            </Link>
                        ))}
                    </div>
                    <div className="text-center mt-12">
                        <Link to="/register?role=educator">
                            <SecondaryButton>
                                View All Postings
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                            </SecondaryButton>
                        </Link>
                    </div>
                </div>
            </section>

            {/* FOR INSTITUTIONS / EDUCATORS */}
            <section className="py-20 lg:py-24 bg-paper-0">
                <div className="max-w-5xl mx-auto px-6 lg:px-8">
                    <div className="grid md:grid-cols-2 gap-12 lg:gap-16">
                        <div className="text-center md:text-left p-8 lg:p-10 rounded-lg border border-ink-100 bg-white shadow-card">
                            <div className="w-14 h-14 rounded-lg bg-ink-100 flex items-center justify-center mb-6 mx-auto md:mx-0">
                                <svg className="w-7 h-7 text-ink-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                            </div>
                            <h3 className="font-heading text-2xl font-bold text-ink-900 mb-3">For Institutions</h3>
                            <p className="text-slate-600 mb-6 leading-relaxed">Last-minute cover? Short-term vacancy? Post your requirement, review verified applicants, and get a qualified teacher in your classroom — fast.</p>
                            <Link to="/register?role=institution_admin"><PrimaryButton>Register Your Institution</PrimaryButton></Link>
                        </div>
                        <div className="text-center md:text-left p-8 lg:p-10 rounded-lg border border-ink-100 bg-white shadow-card">
                            <div className="w-14 h-14 rounded-lg bg-amber-100 flex items-center justify-center mb-6 mx-auto md:mx-0">
                                <svg className="w-7 h-7 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                            </div>
                            <h3 className="font-heading text-2xl font-bold text-ink-900 mb-3">For Educators</h3>
                            <p className="text-slate-600 mb-6 leading-relaxed">Pick up short-term teaching assignments that fit your schedule. Paid or volunteer — you choose. Build your reputation with verified ratings.</p>
                            <Link to="/register?role=educator"><PrimaryButton>Get Verified as a Teacher</PrimaryButton></Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="bg-ink-900 text-paper-0 py-16">
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
                        <div className="sm:col-span-2 lg:col-span-1">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-8 h-8 rounded-full border-2 border-verified-600 bg-verified-100 flex items-center justify-center">
                                    <svg className="w-4 h-4 text-verified-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                                </div>
                                <span className="font-heading text-xl font-bold">SubHive</span>
                            </div>
                            <p className="text-sm text-paper-0/60 leading-relaxed max-w-xs">Verified teacher staffing for Indian schools and colleges. Every profile stamped, every assignment tracked.</p>
                        </div>
                        <div><h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-paper-0/50 mb-4">Platform</h4><ul className="space-y-2"><li><a href="#how-it-works" className="text-sm text-paper-0/70 hover:text-paper-0 transition-colors">How it Works</a></li><li><a href="#postings" className="text-sm text-paper-0/70 hover:text-paper-0 transition-colors">Browse Postings</a></li><li><Link to="/register" className="text-sm text-paper-0/70 hover:text-paper-0 transition-colors">Get Verified</Link></li></ul></div>
                        <div><h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-paper-0/50 mb-4">Company</h4><ul className="space-y-2"><li><a href="#" className="text-sm text-paper-0/70 hover:text-paper-0 transition-colors">About</a></li><li><a href="#" className="text-sm text-paper-0/70 hover:text-paper-0 transition-colors">Privacy Policy</a></li><li><a href="#" className="text-sm text-paper-0/70 hover:text-paper-0 transition-colors">Terms of Service</a></li></ul></div>
                        <div><h4 className="font-heading text-sm font-semibold uppercase tracking-wider text-paper-0/50 mb-4">Contact</h4><ul className="space-y-2"><li className="text-sm text-paper-0/70">support@subhive.in</li><li className="text-sm text-paper-0/70">New Delhi, India</li></ul></div>
                    </div>
                    <div className="mt-12 pt-8 border-t border-paper-0/10 text-center">
                        <p className="text-xs text-paper-0/40 font-mono">© {new Date().getFullYear()} SubHive. All rights reserved. Built for India's classrooms.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}