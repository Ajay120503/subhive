import { useState, FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import PrimaryButton from "../components/PrimaryButton";
import { useAuth } from "../hooks/useAuth";
import { VerificationStatus } from "@subhive/shared-types";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const redirect = searchParams.get("redirect") || "/dashboard";
    const { setAuth } = useAuth();

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
                credentials: "include",
            });

            const data = await res.json();

            if (!data.success) {
                setError(data.message || "Login failed");
                return;
            }

            const { accessToken, user } = data.data;
            setAuth(user, accessToken);

            // Route based on verification status, with redirect support
            if (
                user.verificationStatus === VerificationStatus.APPROVED ||
                user.role === "super_admin"
            ) {
                navigate(redirect);
            } else {
                navigate("/pending-verification");
            }
        } catch (err) {
            setError("Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-paper-0">
            <Navbar />

            <div className="flex items-center justify-center min-h-screen px-6 pt-16">
                <div className="w-full max-w-md">
                    <div className="bg-white rounded-lg shadow-card border border-ink-100 p-8">
                        {/* Header */}
                        <div className="text-center mb-8">
                            <div className="w-12 h-12 rounded-full border-2 border-verified-600 bg-verified-100 flex items-center justify-center mx-auto mb-4">
                                <svg
                                    className="w-6 h-6 text-verified-600"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2.5}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                    />
                                </svg>
                            </div>
                            <h1 className="font-heading text-2xl font-bold text-ink-900">
                                Welcome back
                            </h1>
                            <p className="text-sm text-slate-600 mt-1">
                                Log in to your SubHive account
                            </p>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="mb-6 p-3 rounded-md bg-urgent-100 text-urgent-500 text-sm font-medium">
                                {error}
                            </div>
                        )}

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label
                                    htmlFor="email"
                                    className="block text-sm font-medium text-ink-900 mb-1.5"
                                >
                                    Email
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="w-full px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0 text-ink-900 placeholder-slate-600 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
                                    placeholder="principal@school.edu.in"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="password"
                                    className="block text-sm font-medium text-ink-900 mb-1.5"
                                >
                                    Password
                                </label>
                                <input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    required
                                    className="w-full px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0 text-ink-900 placeholder-slate-600 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
                                    placeholder="••••••••"
                                />
                            </div>

                            <PrimaryButton
                                type="submit"
                                disabled={loading}
                                className="w-full"
                            >
                                {loading ? "Logging in..." : "Log in"}
                            </PrimaryButton>
                        </form>

                        {/* Register link */}
                        <p className="mt-6 text-center text-sm text-slate-600">
                            Don't have an account?{" "}
                            <Link
                                to="/register"
                                className="text-amber-600 font-semibold hover:text-amber-500 transition-colors"
                            >
                                Register here
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}