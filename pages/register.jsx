import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { HeartPlus, Eye, EyeOff } from "lucide-react";

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        role: "receptionist",
    });
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        setBusy(true);

        try {
            await register(form);
            navigate("/");
        } catch (err) {
            const isServerDown = !err.response || [502, 503, 504].includes(err.response.status);
            setError(
                err.response?.data?.message ||
                (isServerDown
                    ? "Cannot connect to backend server. Please start the backend on port 5000."
                    : "Registration failed. Please try again.")
            );
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-stone px-4 py-8">
            <div className="w-full max-w-sm bg-white border border-ink/10 rounded-2xl p-8 shadow-sm">
                <div className="flex items-center gap-2 mb-6 text-teal-600">
                    <HeartPlus size={26} />
                    <span className="font-display text-xl font-semibold text-ink">MediTrack</span>
                </div>

                <h1 className="text-xl font-medium mb-1 text-ink">Create an account</h1>
                <p className="text-sm text-ink/60 mb-6">Staff registration for Patient Management</p>

                {error && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-lg px-3 py-2.5 mb-4">
                        {error}
                    </div>
                )}

                <form onSubmit={submit} className="flex flex-col gap-4">
                    <div>
                        <label className="text-xs font-medium text-ink/60 mb-1 block">
                            Full Name
                        </label>
                        <input
                            type="text"
                            required
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            className="w-full px-3 py-2 border border-ink/15 rounded-lg text-sm text-ink placeholder-ink/30 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                            placeholder="Dr. John Doe"
                        />
                    </div>

                    <div>
                        <label className="text-xs font-medium text-ink/60 mb-1 block">
                            Email Address
                        </label>
                        <input
                            type="email"
                            required
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            className="w-full px-3 py-2 border border-ink/15 rounded-lg text-sm text-ink placeholder-ink/30 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                            placeholder="doctor@example.com"
                        />
                    </div>

                    <div>
                        <label className="text-xs font-medium text-ink/60 mb-1 block">
                            Password
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                minLength={6}
                                value={form.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                                className="w-full px-3 py-2 pr-10 border border-ink/15 rounded-lg text-sm text-ink placeholder-ink/30 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                                placeholder="At least 6 characters"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink/70 transition-colors"
                            >
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="text-xs font-medium text-ink/70 mb-1 block">
                            Role
                        </label>
                        <select
                            value={form.role}
                            onChange={(e) => setForm({ ...form, role: e.target.value })}
                            className="w-full px-3 py-2 border border-ink/15 rounded-lg text-sm text-ink bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                        >
                            <option value="receptionist">Receptionist</option>
                            <option value="doctor">Doctor</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={busy}
                        className="w-full mt-2 py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white font-medium text-sm rounded-lg transition-colors disabled:opacity-60 cursor-pointer shadow-sm"
                    >
                        {busy ? "Creating account..." : "Register"}
                    </button>
                </form>

                <p className="text-center text-xs text-ink/60 mt-5">
                    Already have an account?{" "}
                    <Link to="/login" className="text-teal-600 font-medium hover:underline">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}

