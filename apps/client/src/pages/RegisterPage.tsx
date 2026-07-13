import { useState, FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import PrimaryButton from "../components/PrimaryButton";
import { useAuth } from "../hooks/useAuth";
import { UserRole, VerificationStatus } from "@subhive/shared-types";

export default function RegisterPage() {
    const [searchParams] = useSearchParams();
    const preselectedRole = searchParams.get("role") || "";

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState(
        preselectedRole === "institution_admin"
            ? UserRole.INSTITUTION_ADMIN
            : preselectedRole === "educator"
                ? UserRole.EDUCATOR
                : ""
    );
    const [institutionName, setInstitutionName] = useState("");
    const [institutionType, setInstitutionType] = useState("");
    const [regNumber, setRegNumber] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { setAuth } = useAuth();

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        if (!role) {
            setError("Please select your role");
            setLoading(false);
            return;
        }

        const body: any = {
            name,
            email,
            password,
            role,
        };

        if (role === UserRole.INSTITUTION_ADMIN) {
            if (!institutionName || !institutionType || !regNumber) {
                setError(
                    "Institution name, type, and registration number are required"
                );
                setLoading(false);
                return;
            }
            body.institutionName = institutionName;
            body.institutionType = institutionType;
            body.regNumber = regNumber;
        }

        try {
            const res = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
                credentials: "include",
            });

            const data = await res.json();

            if (!data.success) {
                setError(data.message || "Registration failed");
                return;
            }

            const { accessToken, user } = data.data;
            setAuth(user, accessToken);
            navigate("/pending-verification");
        } catch (err) {
            setError("Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-paper-0">
            <Navbar />

            <div className="flex items-center justify-center min-h-screen px-6 py-24">
                <div className="w-full max-w-md">
                    <div className="bg-white rounded-lg shadow-card border border-ink-100 p-8">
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
                                        d="M12 4v16m8-8H4"
                                    />
                                </svg>
                            </div>
                            <h1 className="font-heading text-2xl font-bold text-ink-900">
                                Create your account
                            </h1>
                            <p className="text-sm text-slate-600 mt-1">
                                Get verified and start connecting
                            </p>
                        </div>

                        {error && (
                            <div className="mb-6 p-3 rounded-md bg-urgent-100 text-urgent-500 text-sm font-medium">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-ink-900 mb-1.5">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    className="w-full px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0 text-ink-900 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
                                    placeholder="Dr. Anjali Sharma"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-ink-900 mb-1.5">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    className="w-full px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0 text-ink-900 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
                                    placeholder="you@institution.edu.in"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-ink-900 mb-1.5">
                                    Password
                                </label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    required
                                    minLength={8}
                                    className="w-full px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0 text-ink-900 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
                                    placeholder="At least 8 characters"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-ink-900 mb-2">
                                    I am a...
                                </label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setRole(
                                                UserRole.INSTITUTION_ADMIN
                                            )
                                        }
                                        className={`p-4 rounded-lg border-2 text-left transition-colors ${role ===
                                                UserRole.INSTITUTION_ADMIN
                                                ? "border-amber-500 bg-amber-100"
                                                : "border-ink-100 hover:border-ink-500"
                                            }`}
                                    >
                                        <span className="block font-semibold text-ink-900 text-sm">
                                            Institution Admin
                                        </span>
                                        <span className="block text-xs text-slate-600 mt-0.5">
                                            Principal, HOD, Registrar
                                        </span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setRole(UserRole.EDUCATOR)
                                        }
                                        className={`p-4 rounded-lg border-2 text-left transition-colors ${role === UserRole.EDUCATOR
                                                ? "border-amber-500 bg-amber-100"
                                                : "border-ink-100 hover:border-ink-500"
                                            }`}
                                    >
                                        <span className="block font-semibold text-ink-900 text-sm">
                                            Educator
                                        </span>
                                        <span className="block text-xs text-slate-600 mt-0.5">
                                            Teacher, Substitute
                                        </span>
                                    </button>
                                </div>
                            </div>

                            {role === UserRole.INSTITUTION_ADMIN && (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-ink-900 mb-1.5">
                                            Institution Name
                                        </label>
                                        <input
                                            type="text"
                                            value={institutionName}
                                            onChange={(e) =>
                                                setInstitutionName(
                                                    e.target.value
                                                )
                                            }
                                            required
                                            className="w-full px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0 text-ink-900 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
                                            placeholder="Delhi Public School"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-ink-900 mb-1.5">
                                            Institution Type
                                        </label>
                                        <select
                                            value={institutionType}
                                            onChange={(e) =>
                                                setInstitutionType(
                                                    e.target.value
                                                )
                                            }
                                            required
                                            className="w-full px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0 text-ink-900 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
                                        >
                                            <option value="">
                                                Select type...
                                            </option>
                                            <option value="school">
                                                School
                                            </option>
                                            <option value="college">
                                                College
                                            </option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-ink-900 mb-1.5">
                                            Registration Number
                                        </label>
                                        <input
                                            type="text"
                                            value={regNumber}
                                            onChange={(e) =>
                                                setRegNumber(e.target.value)
                                            }
                                            required
                                            className="w-full px-4 py-2.5 rounded-md border border-ink-100 bg-paper-0 text-ink-900 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
                                            placeholder="UDISE / AISHE code"
                                        />
                                    </div>
                                </>
                            )}

                            <PrimaryButton
                                type="submit"
                                disabled={loading}
                                className="w-full"
                            >
                                {loading
                                    ? "Creating account..."
                                    : "Create Account"}
                            </PrimaryButton>
                        </form>

                        <p className="mt-6 text-center text-sm text-slate-600">
                            Already have an account?{" "}
                            <Link
                                to="/login"
                                className="text-amber-600 font-semibold hover:text-amber-500 transition-colors"
                            >
                                Log in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}