import { Link } from "react-router-dom";
import PrimaryButton from "./PrimaryButton";

export default function Navbar() {
    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-paper-0/95 backdrop-blur-sm border-b border-ink-100">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link
                        to="/"
                        className="flex items-center gap-2 text-ink-900 no-underline"
                    >
                        <div className="w-8 h-8 rounded-full border-2 border-verified-600 bg-verified-100 flex items-center justify-center">
                            <svg
                                className="w-4 h-4 text-verified-600"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={3}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M5 13l4 4L19 7"
                                />
                            </svg>
                        </div>
                        <span className="font-heading text-xl font-bold tracking-tight">
                            SubHive
                        </span>
                    </Link>

                    {/* Nav Links */}
                    <div className="hidden md:flex items-center gap-8">
                        <a
                            href="#how-it-works"
                            className="text-sm text-slate-600 hover:text-ink-900 transition-colors"
                        >
                            How it Works
                        </a>
                        <a
                            href="#postings"
                            className="text-sm text-slate-600 hover:text-ink-900 transition-colors"
                        >
                            Find Cover
                        </a>
                        <Link
                            to="/login"
                            className="text-sm text-slate-600 hover:text-ink-900 transition-colors"
                        >
                            Log in
                        </Link>
                        <Link to="/register">
                            <PrimaryButton className="text-sm px-5 py-2">
                                Get Verified
                            </PrimaryButton>
                        </Link>
                    </div>

                    {/* Mobile menu button */}
                    <button
                        className="md:hidden p-2 text-ink-900"
                        aria-label="Menu"
                    >
                        <svg
                            className="w-6 h-6"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M4 6h16M4 12h16M4 18h16"
                            />
                        </svg>
                    </button>
                </div>
            </div>
        </nav>
    );
}