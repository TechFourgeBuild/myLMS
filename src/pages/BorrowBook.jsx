import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  BookOpen,
  LayoutDashboard,
  BookCopy,
  ArrowRightLeft,
  LogOut,
  BookMarked,
  Hash,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Loader2,
  AlertTriangle,
  ArrowRight,
  Clock,
} from "lucide-react";

// ── Constants ─────────────────────────────────────────────────────────────────
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// ── Auth helper ───────────────────────────────────────────────────────────────
const getUser = () => ({
  name: sessionStorage.getItem("lms_user_name") ?? "User",
  role: sessionStorage.getItem("lms_user_role") ?? "Member",
});

// ─── Navbar ───────────────────────────────────────────────────────────────────
const Navbar = ({ user, onLogout }) => (
  <nav className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">

      {/* Brand */}
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
          <BookOpen className="w-4 h-4 text-zinc-950" />
        </div>
        <Link to="/dashboard">
        <span className="font-bold text-lg tracking-tight text-zinc-100">
          my<span className="text-amber-400">LMS</span>
        </span>
        </Link>
      </div>

      {/* Nav links */}
      <div className="hidden sm:flex items-center gap-1">
        <Link to="/dashboard" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-all">
          <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
        </Link>
        <Link to="/books" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-all">
          <BookCopy className="w-3.5 h-3.5" /> Books
        </Link>
        <Link to="/borrow" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-400 bg-amber-400/10">
          <ArrowRightLeft className="w-3.5 h-3.5" /> Borrow / Return
        </Link>
      </div>

      {/* User + logout */}
      <div className="flex items-center gap-3">
        {user && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800">
            <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center">
              <span className="text-xs font-bold text-amber-400">
                {user.name?.charAt(0).toUpperCase()}
              </span>
            </div>
            <span className="text-xs text-zinc-300 font-medium">{user.name}</span>
            <span className={`text-xs px-1.5 py-0.5 rounded-md font-medium ${
              user.role === "Admin" ? "text-violet-400 bg-violet-400/10" : "text-sky-400 bg-sky-400/10"
            }`}>
              {user.role}
            </span>
          </div>
        )}
        <button
          onClick={onLogout}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-red-400 cursor-pointer hover:bg-red-400/10 border border-zinc-800 hover:border-red-400/20 transition-all"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden cursor-pointer sm:inline">Logout</span>
        </button>
      </div>
    </div>
  </nav>
);

// ─── Due Days Option Card ─────────────────────────────────────────────────────
// Visual selector for loan duration — 3 / 7 / 14 days
const DueDayOption = ({ days, selected, onClick }) => (
  <button
    type="button"
    onClick={() => onClick(days)}
    className={`flex flex-col cursor-pointer items-center justify-center gap-1 p-4 rounded-xl border transition-all ${
      selected
        ? "border-amber-500/60 bg-amber-500/10 ring-2 ring-amber-500/10"
        : "border-zinc-800 bg-zinc-950 hover:border-zinc-700"
    }`}
  >
    <span className={`text-2xl font-bold tracking-tight ${selected ? "text-amber-400" : "text-zinc-400"}`}>
      {days}
    </span>
    <span className={`text-xs font-medium ${selected ? "text-amber-500" : "text-zinc-600"}`}>
      {days === 1 ? "day" : "days"}
    </span>
  </button>
);

// ─── Main BorrowBook Component ────────────────────────────────────────────────
const BorrowBook = () => {

  // Read ?bookId= from URL — prefilled when coming from BookList card
  const [searchParams] = useSearchParams();
  const prefillBookId  = searchParams.get("bookId") ?? "";

  // ── Form state ────────────────────────────────────────────────────────────
  // POST /borrow?action=issue expects: { bookId: Number, dueDays: Number }
  const [bookId,  setBookId]  = useState(prefillBookId);
  const [dueDays, setDueDays] = useState(7); // default 7 — matches backend default

  // ── UI state ──────────────────────────────────────────────────────────────
  const [loading,  setLoading]  = useState(false);
  const [success,  setSuccess]  = useState(""); // success message from backend
  const [error,    setError]    = useState(""); // error message from backend
  const [focused,  setFocused]  = useState(false);

  const user     = getUser();
  const navigate = useNavigate();

  // ── Auto-clear messages after 5s ──────────────────────────────────────────
  useEffect(() => {
    if (!success && !error) return;
    const timer = setTimeout(() => { setSuccess(""); setError(""); }, 5000);
    return () => clearTimeout(timer);
  }, [success, error]);

  // ── Compute due date preview ──────────────────────────────────────────────
  // Shows the user what date their book will be due — updates as dueDays changes
  const dueDatePreview = (() => {
    const d = new Date();
    d.setDate(d.getDate() + dueDays);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  })();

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

  // ── Submit — POST /borrow?action=issue ────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess("");
    setError("");

    // Validate bookId is a positive number
    if (!bookId || isNaN(bookId) || Number(bookId) <= 0) {
      setError("Please enter a valid Book ID.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/borrow?action=issue`, {
        method:      "POST",
        headers:     { "Content-Type": "application/json" },
        credentials: "include",
        body:        JSON.stringify({
          bookId:  Number(bookId),
          dueDays: Number(dueDays),
        }),
      });

      const data = await response.json();

      if (data.success) {
        // Show success banner and reset form
        setSuccess(data.message);
        setBookId("");
        setDueDays(7);
      } else {
        setError(data.message || "Failed to borrow book. Please try again.");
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
      <main className="flex-1 flex items-start justify-center px-4 py-12">
        <div className="w-full max-w-lg">

          {/* ── Page header ───────────────────────────────────────────────── */}
          <div className="mb-8">
            <p className="text-xs font-semibold text-amber-500 uppercase tracking-widest mb-1">
              Borrow a Book
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">
              Issue a Book
            </h1>
            <p className="text-sm text-zinc-500 mt-1">
              Enter the Book ID and choose your loan duration.
            </p>
          </div>

          {/* ── Success Banner ────────────────────────────────────────────── */}
          {success && (
            <div className="flex items-start gap-3 px-4 py-3 mb-6 rounded-xl bg-green-500/10 border border-green-500/20">
              <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
              <div className="flex flex-col gap-1">
                <p className="text-sm text-green-400 font-medium">{success}</p>
                <div className="flex gap-3 mt-1">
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
                    Browse More Books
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

              {/* ── Book ID input ──────────────────────────────────────────── */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="bookId" className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                  Book ID
                </label>

                {/* Input wrapper with amber focus ring */}
                <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border bg-zinc-950 transition-all duration-200 ${
                  focused
                    ? "border-amber-500/60 ring-2 ring-amber-500/10"
                    : "border-zinc-800 hover:border-zinc-700"
                }`}>
                  <Hash className={`w-4 h-4 shrink-0 transition-colors ${focused ? "text-amber-400" : "text-zinc-600"}`} />
                  <input
                    id="bookId"
                    name="bookId"
                    type="number"
                    min="1"
                    value={bookId}
                    onChange={(e) => { setBookId(e.target.value); if (error) setError(""); }}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    placeholder="Enter Book ID (e.g. 1)"
                    required
                    disabled={loading}
                    className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-600 outline-none disabled:opacity-50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>

                {/* Helper — links to book list to find the ID */}
                <p className="text-xs text-zinc-600 pl-1">
                  Don't know the ID?{" "}
                  <Link to="/books" className="text-amber-400 hover:text-amber-300 transition-colors">
                    Browse the catalog →
                  </Link>
                </p>
              </div>

              {/* ── Due Days selector ─────────────────────────────────────── */}
              <div className="flex flex-col gap-3">
                <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                  Loan Duration
                </label>

                {/* Visual card options for common durations */}
                <div className="grid grid-cols-3 gap-2">
                  {[3, 7, 14].map((d) => (
                    <DueDayOption
                      key={d}
                      days={d}
                      selected={dueDays === d}
                      onClick={setDueDays}
                    />
                  ))}
                </div>

                {/* Custom duration input — for values other than 3/7/14 */}
                <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-zinc-800 bg-zinc-950 hover:border-zinc-700 transition-all">
                  <Clock className="w-4 h-4 text-zinc-600 shrink-0" />
                  <span className="text-xs text-zinc-500 shrink-0">Custom:</span>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={dueDays}
                    onChange={(e) => {
                      const val = Math.max(1, Math.min(30, Number(e.target.value)));
                      setDueDays(val);
                    }}
                    disabled={loading}
                    className="flex-1 bg-transparent text-sm text-zinc-100 outline-none disabled:opacity-50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <span className="text-xs text-zinc-600 shrink-0">days (max 30)</span>
                </div>
              </div>

              {/* ── Due Date Preview card ──────────────────────────────────── */}
              {/* Shows the computed due date so user knows what they're committing to */}
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-400/5 border border-amber-400/10">
                <div className="w-8 h-8 rounded-lg bg-amber-400/10 flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4 text-amber-400" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-zinc-500">Return by</span>
                  <span className="text-sm font-semibold text-amber-400">{dueDatePreview}</span>
                </div>
                <div className="ml-auto text-right">
                  <span className="text-xs text-zinc-600">Late fine</span>
                  <p className="text-xs font-medium text-red-400">₹5 / day</p>
                </div>
              </div>

              {/* ── Summary row ───────────────────────────────────────────── */}
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800">
                <BookMarked className="w-4 h-4 text-zinc-600 shrink-0" />
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Borrowing{" "}
                  <span className="text-zinc-300 font-medium">
                    {bookId ? `Book #${bookId}` : "—"}
                  </span>{" "}
                  for{" "}
                  <span className="text-zinc-300 font-medium">{dueDays} day{dueDays !== 1 ? "s" : ""}</span>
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
                    Issuing Book...
                  </>
                ) : (
                  <>
                    Issue Book
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* ── Divider + nav links ────────────────────────────────────── */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-zinc-800"></div>
                <span className="text-xs text-zinc-700">or</span>
                <div className="flex-1 h-px bg-zinc-800"></div>
              </div>

              <div className="flex items-center justify-center gap-4 text-xs">
                <Link to="/books" className="text-zinc-500 hover:text-amber-400 transition-colors">
                  Browse Books
                </Link>
                <span className="text-zinc-800">·</span>
                <Link to="/return" className="text-zinc-500 hover:text-amber-400 transition-colors">
                  Return a Book
                </Link>
                <span className="text-zinc-800">·</span>
                <Link to="/dashboard" className="text-zinc-500 hover:text-amber-400 transition-colors">
                  Dashboard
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

export default BorrowBook;