import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  LayoutDashboard,
  BookCopy,
  ArrowRightLeft,
  LogOut,
  Hash,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  Plus,
  RotateCcw,
  BookMarked,
  Info,
} from "lucide-react";

// ── Base URL from .env ────────────────────────────────────────────────────────
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// ── Auth helper ───────────────────────────────────────────────────────────────
const getUser = () => ({
  name: sessionStorage.getItem("lms_user_name") ?? "User",
  role: sessionStorage.getItem("lms_user_role") ?? "Member",
});

// ─── Navbar — role-aware + responsive ────────────────────────────────────────
const Navbar = ({ user, onLogout }) => {
  const isAdmin = user?.role === "Admin";
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = isAdmin
    ? [
        { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard", active: false },
        { to: "/books",     icon: BookCopy,        label: "All Books", active: false },
        { to: "/books/add", icon: Plus,            label: "Add Book",  active: false },
      ]
    : [
        { to: "/dashboard",  icon: LayoutDashboard, label: "Dashboard",     active: false },
        { to: "/books",      icon: BookCopy,        label: "Books",         active: false },
        { to: "/borrow",     icon: ArrowRightLeft,  label: "Borrow/Return", active: true  },
      ];

  return (
    <nav className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">

        {/* Brand */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-zinc-950" />
          </div>
          <span className="font-bold text-lg tracking-tight text-zinc-100">
            my<span className="text-amber-400">LMS</span>
          </span>
        </div>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(({ to, icon: Icon, label, active }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                active
                  ? "text-amber-400 bg-amber-400/10"
                  : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {label}
            </Link>
          ))}
        </div>

        {/* Desktop right */}
        <div className="hidden md:flex items-center gap-3">
          {user && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800">
              <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center">
                <span className="text-xs font-bold text-amber-400">
                  {user.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="text-xs text-zinc-300 font-medium">{user.name}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded-md font-medium ${
                isAdmin ? "text-violet-400 bg-violet-400/10" : "text-sky-400 bg-sky-400/10"
              }`}>
                {user.role}
              </span>
            </div>
          )}
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-red-400 cursor-pointer hover:bg-red-400/10 border border-zinc-800 hover:border-red-400/20 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>

        {/* Mobile right — role pill + hamburger */}
        <div className="flex md:hidden items-center gap-2">
          {user && (
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-zinc-900 border border-zinc-800">
              <div className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center">
                <span className="text-xs font-bold text-amber-400">
                  {user.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <span className={`text-xs font-medium ${isAdmin ? "text-violet-400" : "text-sky-400"}`}>
                {user.role}
              </span>
            </div>
          )}
          <button
            onClick={() => setMenuOpen((p) => !p)}
            className="flex flex-col gap-1 p-2 rounded-lg border border-zinc-800 hover:bg-zinc-800 transition-all"
            aria-label="Toggle menu"
          >
            <span className={`block w-4 h-0.5 bg-zinc-400 transition-all duration-200 ${menuOpen ? "rotate-45 translate-y-1.5" : ""}`}></span>
            <span className={`block w-4 h-0.5 bg-zinc-400 transition-all duration-200 ${menuOpen ? "opacity-0" : ""}`}></span>
            <span className={`block w-4 h-0.5 bg-zinc-400 transition-all duration-200 ${menuOpen ? "-rotate-45 -translate-y-1.5" : ""}`}></span>
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="md:hidden border-t border-zinc-800 bg-zinc-950 px-4 py-3 flex flex-col gap-1">
          {navLinks.map(({ to, icon: Icon, label, active }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                active
                  ? "text-amber-400 bg-amber-400/10"
                  : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </Link>
          ))}
          <div className="h-px bg-zinc-800 my-1"></div>
          <button
            onClick={() => { setMenuOpen(false); onLogout(); }}
            className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-400 hover:text-red-400 hover:bg-red-400/10 transition-all"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      )}
    </nav>
  );
};

// ─── Main ReturnBook Component ────────────────────────────────────────────────
const ReturnBook = () => {

  // ── Form state ────────────────────────────────────────────────────────────
  // POST /borrow?action=return expects: { borrowingId: Number }
  const [borrowingId, setBorrowingId] = useState("");

  // ── UI state ──────────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error,   setError]   = useState("");
  const [focused, setFocused] = useState(false);

  const user     = getUser();
  const navigate = useNavigate();

  // ── Auto-clear banners after 6s ───────────────────────────────────────────
  useEffect(() => {
    if (!success && !error) return;
    const t = setTimeout(() => { setSuccess(""); setError(""); }, 6000);
    return () => clearTimeout(t);
  }, [success, error]);

  // ── Logout ─────────────────────────────────────────────────────────────────
  const handleLogout = async () => {
    try {
      await fetch(`${BASE_URL}/logout`, { method: "POST", credentials: "include" });
    } catch (_) {}
    finally {
      sessionStorage.removeItem("lms_user_name");
      sessionStorage.removeItem("lms_user_role");
      navigate("/login");
    }
  };

  // ── Submit — POST /borrow?action=return ───────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess("");
    setError("");

    // Client-side validation
    if (!borrowingId || isNaN(borrowingId) || Number(borrowingId) <= 0) {
      setError("Please enter a valid Borrowing ID.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/borrow?action=return`, {
        method:      "POST",
        headers:     { "Content-Type": "application/json" },
        credentials: "include",
        body:        JSON.stringify({ borrowingId: Number(borrowingId) }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(data.message);
        setBorrowingId(""); // reset form
      } else {
        setError(data.message || "Failed to return book. Please try again.");
      }
    } catch (err) {
      setError("Cannot connect to server. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">

      {/* Navbar */}
      <Navbar user={user} onLogout={handleLogout} />

      {/* ── Main ────────────────────────────────────────────────────────── */}
      <main className="flex-1 flex items-start justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-lg">

          {/* ── Page header ───────────────────────────────────────────────── */}
          <div className="mb-8">
            <p className="text-xs font-semibold text-amber-500 uppercase tracking-widest mb-1">
              Return a Book
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">
              Return a Borrowed Book
            </h1>
            <p className="text-sm text-zinc-500 mt-1">
              Enter your Borrowing ID to return the book and settle any fines.
            </p>
          </div>

          {/* ── Success Banner ────────────────────────────────────────────── */}
          {success && (
            <div className="flex items-start gap-3 px-4 py-3 mb-6 rounded-xl bg-green-500/10 border border-green-500/20">
              <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
              <div className="flex flex-col gap-2">
                <p className="text-sm text-green-400 font-medium">{success}</p>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => navigate("/dashboard")}
                    className="text-xs text-green-400/70 hover:text-green-400 underline transition-colors"
                  >
                    Go to Dashboard
                  </button>
                  <button
                    onClick={() => navigate("/books")}
                    className="text-xs text-green-400/70 hover:text-green-400 underline transition-colors"
                  >
                    Browse Books
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── Error Banner ──────────────────────────────────────────────── */}
          {error && (
            <div className="flex items-center gap-3 px-4 py-3 mb-6 rounded-xl bg-red-500/10 border border-red-500/20">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* ── Form Card ─────────────────────────────────────────────────── */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/40">
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">

              {/* ── Borrowing ID input ────────────────────────────────────── */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="borrowingId" className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                  Borrowing ID
                </label>

                <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border bg-zinc-950 transition-all duration-200 ${
                  focused
                    ? "border-amber-500/60 ring-2 ring-amber-500/10"
                    : "border-zinc-800 hover:border-zinc-700"
                }`}>
                  <Hash className={`w-4 h-4 shrink-0 transition-colors ${focused ? "text-amber-400" : "text-zinc-600"}`} />
                  <input
                    id="borrowingId"
                    name="borrowingId"
                    type="number"
                    min="1"
                    value={borrowingId}
                    onChange={(e) => { setBorrowingId(e.target.value); if (error) setError(""); }}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    placeholder="Enter your Borrowing ID (e.g. 6)"
                    required
                    disabled={loading}
                    className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-600 outline-none disabled:opacity-50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>

                {/* Helper text */}
                <p className="text-xs text-zinc-600 pl-1">
                  Find your Borrowing ID in your{" "}
                  <Link to="/dashboard" className="text-amber-400 hover:text-amber-300 transition-colors">
                    dashboard →
                  </Link>
                </p>
              </div>

              {/* ── Info card — fine policy reminder ──────────────────────── */}
              <div className="flex items-start gap-3 px-4 py-4 rounded-xl bg-zinc-950 border border-zinc-800">
                <Info className="w-4 h-4 text-zinc-600 shrink-0 mt-0.5" />
                <div className="flex flex-col gap-1.5">
                  <p className="text-xs font-medium text-zinc-400">Fine Policy</p>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    If your book is overdue, a fine of{" "}
                    <span className="text-red-400 font-medium">₹5 per day</span> will be
                    automatically calculated and recorded on return.
                    The 7-day loan period starts from the date of borrowing.
                  </p>
                </div>
              </div>

              {/* ── Summary row — live preview ─────────────────────────────── */}
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-400/5 border border-amber-400/10">
                <div className="w-8 h-8 rounded-lg bg-amber-400/10 flex items-center justify-center shrink-0">
                  <RotateCcw className="w-4 h-4 text-amber-400" />
                </div>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Returning{" "}
                  <span className="text-zinc-300 font-medium">
                    {borrowingId ? `Borrowing #${borrowingId}` : "—"}
                  </span>
                  {" "}as{" "}
                  <span className="text-zinc-300 font-medium">{user.name}</span>
                </p>
              </div>

              {/* ── Submit button ─────────────────────────────────────────── */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-amber-400 text-zinc-950 text-sm font-semibold rounded-xl hover:bg-amber-300 active:scale-95 transition-all disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed disabled:active:scale-100"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Returning Book...
                  </>
                ) : (
                  <>
                    Return Book
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* ── Divider ───────────────────────────────────────────────── */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-zinc-800"></div>
                <span className="text-xs text-zinc-700">or</span>
                <div className="flex-1 h-px bg-zinc-800"></div>
              </div>

              {/* ── Quick nav links ───────────────────────────────────────── */}
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs">
                <Link to="/borrow" className="flex items-center gap-1 text-zinc-500 hover:text-amber-400 transition-colors">
                  <BookMarked className="w-3.5 h-3.5" /> Borrow a Book
                </Link>
                <span className="text-zinc-800 hidden sm:inline">·</span>
                <Link to="/books" className="flex items-center gap-1 text-zinc-500 hover:text-amber-400 transition-colors">
                  <BookCopy className="w-3.5 h-3.5" /> Browse Books
                </Link>
                <span className="text-zinc-800 hidden sm:inline">·</span>
                <Link to="/dashboard" className="flex items-center gap-1 text-zinc-500 hover:text-amber-400 transition-colors">
                  <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
                </Link>
              </div>
            </form>
          </div>

          {/* Footer note */}
          <p className="text-center text-xs text-zinc-700 mt-6">
            © {new Date().getFullYear()} myLMS. All rights reserved.
          </p>
        </div>
      </main>
    </div>
  );
};

export default ReturnBook;