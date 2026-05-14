import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
} from "lucide-react";

// Base URL — Java backend context path
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// ─── Login Component ───────────────────────────────────────────────────────────
const Login = () => {

  // ── Form State ────────────────────────────────────────────────────────────
  // POST /login expects: { email, passwordHash }
  const [email,        setEmail]        = useState("");
  const [passwordHash, setPasswordHash] = useState("");

  // ── UI State ──────────────────────────────────────────────────────────────
  const [showPassword, setShowPassword] = useState(false);
  const [focused,      setFocused]      = useState("");
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState("");

  const navigate = useNavigate();

  // ── Submit — Direct API Call ───────────────────────────────────────────────
  // POST /login → { success, message, data: { role, name, email } }
  // Both roles redirect to /dashboard — Dashboard itself handles the view split
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${BASE_URL}/login`, {
        method:      "POST",
        headers:     { "Content-Type": "application/json" },
        credentials: "include", // session cookie from Java backend
        body:        JSON.stringify({ email, passwordHash }),
      });

      const data = await response.json();

      if (data.success) {
        // Store user info in sessionStorage so Dashboard can read it
        // sessionStorage clears automatically when the browser tab closes
        sessionStorage.setItem("lms_user_name", data.data?.name ?? "User");
        // Normalize role to Title Case — backend may return "admin", "Admin", or "ADMIN"
        // All role checks in the app use "Admin" / "Member"
        const rawRole = data.data?.role ?? "Member";
        const role = rawRole.charAt(0).toUpperCase() + rawRole.slice(1).toLowerCase();
        sessionStorage.setItem("lms_user_role", role);
        navigate("/dashboard");
      } else {
        setError(data.message || "Invalid credentials. Please try again.");
      }
    } catch (err) {
      setError("Cannot connect to server. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">

      {/* ── Navbar ────────────────────────────────────────────────────────── */}
      <nav className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-zinc-950" />
            </div>
            <span className="font-bold text-lg tracking-tight text-zinc-100">
              my<span className="text-amber-400">LMS</span>
            </span>
          </Link>
          <p className="text-sm text-zinc-500">
            New here?{" "}
            <Link to="/register" className="text-amber-400 hover:text-amber-300 transition-colors font-medium">
              Register
            </Link>
          </p>
        </div>
      </nav>

      {/* ── Main ──────────────────────────────────────────────────────────── */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">

          {/* ── Card ────────────────────────────────────────────────────── */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl shadow-black/40">

            {/* Header */}
            <div className="mb-8">
              <div className="w-11 h-11 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-center mb-4">
                <BookOpen className="w-5 h-5 text-amber-400" />
              </div>
              <h1 className="text-2xl font-bold text-zinc-100 tracking-tight mb-1">
                Welcome back
              </h1>
              <p className="text-sm text-zinc-500">
                Login to your myLMS account to continue.
              </p>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="flex items-center gap-3 px-4 py-3 mb-5 rounded-xl bg-red-500/10 border border-red-500/20">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">

              {/* ── Email ───────────────────────────────────────────────── */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="email" className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                  Email Address
                </label>
                <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border bg-zinc-950 transition-all duration-200 ${
                  focused === "email"
                    ? "border-amber-500/60 ring-2 ring-amber-500/10"
                    : "border-zinc-800 hover:border-zinc-700"
                }`}>
                  <Mail className={`w-4 h-4 shrink-0 transition-colors duration-200 ${
                    focused === "email" ? "text-amber-400" : "text-zinc-600"
                  }`} />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={email}
                    placeholder="kumar@example.com"
                    autoComplete="email"
                    onChange={(e) => { setEmail(e.target.value); if (error) setError(""); }}
                    onFocus={() => setFocused("email")}
                    onBlur={() => setFocused("")}
                    required
                    disabled={loading}
                    className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-600 outline-none disabled:opacity-50"
                  />
                </div>
              </div>

              {/* ── Password ─────────────────────────────────────────────── */}
              {/* Written as direct JSX — NOT via fields.map() — so the DOM node
                  stays stable when type toggles, preventing browser required
                  validation from misfiring on a "new" empty field             */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="passwordHash" className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                  Password
                </label>
                <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border bg-zinc-950 transition-all duration-200 ${
                  focused === "passwordHash"
                    ? "border-amber-500/60 ring-2 ring-amber-500/10"
                    : "border-zinc-800 hover:border-zinc-700"
                }`}>
                  <Lock className={`w-4 h-4 shrink-0 transition-colors duration-200 ${
                    focused === "passwordHash" ? "text-amber-400" : "text-zinc-600"
                  }`} />
                  <input
                    id="passwordHash"
                    name="passwordHash"
                    type={showPassword ? "text" : "password"}
                    value={passwordHash}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    onChange={(e) => { setPasswordHash(e.target.value); if (error) setError(""); }}
                    onFocus={() => setFocused("passwordHash")}
                    onBlur={() => setFocused("")}
                    required
                    disabled={loading}
                    className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-600 outline-none disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-zinc-600 hover:text-amber-400 transition-colors"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* ── Role hint ────────────────────────────────────────────── */}
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800">
                <div className="w-7 h-7 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0">
                  <BookOpen className="w-3.5 h-3.5 text-zinc-500" />
                </div>
                <p className="text-xs text-zinc-600 leading-relaxed">
                  Your dashboard loads based on your role —
                  <span className="text-zinc-500"> Admin</span> or
                  <span className="text-zinc-500"> Member</span>.
                </p>
              </div>

              {/* ── Submit ───────────────────────────────────────────────── */}
              <button
                type="submit"
                disabled={loading}
                className="mt-1 w-full flex items-center justify-center gap-2 px-6 py-3 bg-amber-400 text-zinc-950 text-sm font-semibold rounded-xl hover:bg-amber-300 active:scale-95 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 cursor-pointer border-2 border-zinc-950/30 border-t-zinc-950 rounded-full animate-spin"></span>
                    Logging in...
                  </>
                ) : (
                  <>
                    Login to myLMS
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* ── Divider ──────────────────────────────────────────────── */}
              <div className="flex items-center gap-3 my-1">
                <div className="flex-1 h-px bg-zinc-800"></div>
                <span className="text-xs text-zinc-700">or</span>
                <div className="flex-1 h-px bg-zinc-800"></div>
              </div>

              {/* ── Register redirect ─────────────────────────────────────── */}
              <p className="text-center text-sm text-zinc-500">
                Don&apos;t have an account?{" "}
                <Link to="/register" className="text-amber-400 hover:text-amber-300 font-medium transition-colors">
                  Register here
                </Link>
              </p>
            </form>
          </div>

          <p className="text-center text-xs text-zinc-700 mt-6">
            © {new Date().getFullYear()} myLMS. All rights reserved.
          </p>
        </div>
      </main>
    </div>
  );
};

export default Login;