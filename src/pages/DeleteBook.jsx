import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  BookOpen,
  LayoutDashboard,
  BookCopy,
  LogOut,
  Plus,
  Trash2,
  Hash,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldAlert,
  ArrowRight,
} from "lucide-react";
                                           
// ── Base URL from .env ────────────────────────────────────────────────────────
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// ── Auth helper ───────────────────────────────────────────────────────────────
const getUser = () => ({
  name: sessionStorage.getItem("lms_user_name") ?? "User",
  role: sessionStorage.getItem("lms_user_role") ?? "Member",
});

// ─── Navbar — Admin only, responsive ─────────────────────────────────────────
const Navbar = ({ user, onLogout }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard", active: false },
    { to: "/books",     icon: BookCopy,        label: "All Books", active: false },
    { to: "/books/add", icon: Plus,            label: "Add Book",  active: false },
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

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(({ to, icon: Icon, label, active }) => (
            <Link key={to} to={to}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                active ? "text-amber-400 bg-amber-400/10" : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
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
                <span className="text-xs font-bold text-amber-400">{user.name?.charAt(0).toUpperCase()}</span>
              </div>
              <span className="text-xs text-zinc-300 font-medium">{user.name}</span>
              <span className="text-xs px-1.5 py-0.5 rounded-md font-medium text-violet-400 bg-violet-400/10">
                {user.role}
              </span>
            </div>
          )}
          <button onClick={onLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-red-400 cursor-pointer hover:bg-red-400/10 border border-zinc-800 hover:border-red-400/20 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>

        {/* Mobile right */}
        <div className="flex md:hidden items-center gap-2">
          {user && (
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-zinc-900 border border-zinc-800">
              <div className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center">
                <span className="text-xs font-bold text-amber-400">{user.name?.charAt(0).toUpperCase()}</span>
              </div>
              <span className="text-xs font-medium text-violet-400">{user.role}</span>
            </div>
          )}
          <button onClick={() => setMenuOpen((p) => !p)}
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
            <Link key={to} to={to} onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                active ? "text-amber-400 bg-amber-400/10" : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </Link>
          ))}
          <div className="h-px bg-zinc-800 my-1"></div>
          <button onClick={() => { setMenuOpen(false); onLogout(); }}
            className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-400 hover:text-red-400 cursor-pointer hover:bg-red-400/10 transition-all"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      )}
    </nav>
  );
};

// ─── Main DeleteBook Component ────────────────────────────────────────────────
const DeleteBook = () => {

  // Read ?id= from URL — prefilled when coming from BookList delete button
  const [searchParams] = useSearchParams();
  const prefillId = searchParams.get("id") ?? "";

  // ── State ─────────────────────────────────────────────────────────────────
  const [bookId,    setBookId]    = useState(prefillId);
  const [confirmed, setConfirmed] = useState(false); // two-step confirm gate
  const [loading,   setLoading]   = useState(false);
  const [success,   setSuccess]   = useState("");
  const [error,     setError]     = useState("");
  const [focused,   setFocused]   = useState(false);

  const user     = getUser();
  const navigate = useNavigate();

  // ── Reset confirm when bookId changes ─────────────────────────────────────
  // If admin changes the ID after confirming, reset the confirm state
  useEffect(() => {
    setConfirmed(false);
    setError("");
  }, [bookId]);

  // ── Auto-clear banners ────────────────────────────────────────────────────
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

  // ── Step 1 — Validate and show confirm card ────────────────────────────────
  const handleProceed = (e) => {
    e.preventDefault();
    if (!bookId || isNaN(bookId) || Number(bookId) <= 0) {
      setError("Please enter a valid Book ID.");
      return;
    }
    setError("");
    setConfirmed(true); // show the red confirmation card
  };

  // ── Step 2 — Actual DELETE API call ───────────────────────────────────────
  // DELETE /books?id={bookId}
  const handleDelete = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${BASE_URL}/books?id=${Number(bookId)}`, {
        method:      "DELETE",
        credentials: "include",
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(data.message || "Book deleted successfully!");
        setBookId("");
        setConfirmed(false);
      } else {
        setError(data.message || "Failed to delete book. Please try again.");
        setConfirmed(false);
      }
    } catch (err) {
      setError("Cannot connect to server. Please try again later.");
      setConfirmed(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">

      <Navbar user={user} onLogout={handleLogout} />

      <main className="flex-1 flex items-start justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-lg">

          {/* ── Page header ───────────────────────────────────────────────── */}
          <div className="mb-8">
            <p className="text-xs font-semibold text-red-500 uppercase tracking-widest mb-1">
              Admin — Danger Zone
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">
              Delete a Book
            </h1>
            <p className="text-sm text-zinc-500 mt-1">
              Permanently remove a book from the library catalog. This cannot be undone.
            </p>
          </div>

          {/* ── Success Banner ────────────────────────────────────────────── */}
          {success && (
            <div className="flex items-start gap-3 px-4 py-3 mb-6 rounded-xl bg-green-500/10 border border-green-500/20">
              <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
              <div className="flex flex-col gap-2">
                <p className="text-sm text-green-400 font-medium">{success}</p>
                <div className="flex flex-wrap gap-3">
                  <button onClick={() => navigate("/books")}
                    className="text-xs text-green-400/70 hover:text-green-400 underline transition-colors"
                  >
                    View All Books
                  </button>
                  <button onClick={() => navigate("/dashboard")}
                    className="text-xs text-green-400/70 hover:text-green-400 underline transition-colors"
                  >
                    Go to Dashboard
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

          {/* ── Step 1 — Book ID input card ───────────────────────────────── */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/40">
            <form onSubmit={handleProceed} className="flex flex-col gap-6">

              {/* ── Book ID input ──────────────────────────────────────────── */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="bookId" className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                  Book ID
                </label>
                <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border bg-zinc-950 transition-all duration-200 ${
                  focused
                    ? "border-red-500/60 ring-2 ring-red-500/10"
                    : "border-zinc-800 hover:border-zinc-700"
                }`}>
                  <Hash className={`w-4 h-4 shrink-0 transition-colors ${focused ? "text-red-400" : "text-zinc-600"}`} />
                  <input
                    id="bookId"
                    name="bookId"
                    type="number"
                    min="1"
                    value={bookId}
                    onChange={(e) => setBookId(e.target.value)}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    placeholder="Enter Book ID to delete (e.g. 9)"
                    required
                    disabled={loading || confirmed}
                    className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-600 outline-none disabled:opacity-50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                <p className="text-xs text-zinc-600 pl-1">
                  Find the Book ID in{" "}
                  <Link to="/books" className="text-amber-400 hover:text-amber-300 transition-colors">
                    All Books →
                  </Link>
                </p>
              </div>

              {/* ── Warning info box ──────────────────────────────────────── */}
              <div className="flex items-start gap-3 px-4 py-4 rounded-xl bg-red-500/5 border border-red-500/10">
                <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div className="flex flex-col gap-1">
                  <p className="text-xs font-medium text-red-400">Permanent Action</p>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    Deleting a book removes it permanently from the catalog.
                    All copies will be removed. Active borrowings linked to this
                    book may be affected.
                  </p>
                </div>
              </div>

              {/* ── Live preview row ──────────────────────────────────────── */}
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800">
                <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/10 flex items-center justify-center shrink-0">
                  <Trash2 className="w-4 h-4 text-red-400" />
                </div>
                <p className="text-xs text-zinc-500">
                  Preparing to delete{" "}
                  <span className="text-zinc-300 font-medium">
                    {bookId ? `Book #${bookId}` : "—"}
                  </span>
                </p>
              </div>

              {/* ── Proceed button — Step 1 ───────────────────────────────── */}
              {!confirmed && (
                <button
                  type="submit"
                  disabled={loading || !bookId}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-zinc-800 text-zinc-200 text-sm font-semibold rounded-xl hover:bg-zinc-700 border border-zinc-700 hover:border-zinc-600 cursor-pointer active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
                >
                  <ArrowRight className="w-4 h-4" />
                  Proceed to Confirm
                </button>
              )}
            </form>

            {/* ── Step 2 — Confirmation card ─────────────────────────────── */}
            {/* Only shown after admin clicks "Proceed to Confirm"           */}
            {confirmed && (
              <div className="mt-5 flex flex-col gap-4 px-5 py-5 rounded-xl bg-red-500/5 border border-red-500/20">

                {/* Warning header */}
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-4 h-4 text-red-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-red-400">Are you absolutely sure?</p>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Book <span className="text-zinc-300 font-medium">#{bookId}</span> will be permanently deleted.
                    </p>
                  </div>
                </div>

                {/* Confirm / Cancel buttons */}
                <div className="flex flex-col sm:flex-row gap-2">

                  {/* Confirm — red, fires the actual DELETE */}
                  <button
                    onClick={handleDelete}
                    disabled={loading}
                    className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 bg-red-500 text-white text-sm font-semibold rounded-xl hover:bg-red-400 active:scale-95 transition-all disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed disabled:active:scale-100"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-4 h-4" />
                        Yes, Delete Book
                      </>
                    )}
                  </button>

                  {/* Cancel — goes back to Step 1 */}
                  <button
                    type="button"
                    onClick={() => setConfirmed(false)}
                    disabled={loading}
                    className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 bg-zinc-800 text-zinc-300 text-sm cursor-pointer font-medium rounded-xl hover:bg-zinc-700 border border-zinc-700 transition-all disabled:opacity-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* ── Bottom nav links ─────────────────────────────────────────── */}
            <div className="flex items-center gap-3 mt-6">
              <div className="flex-1 h-px bg-zinc-800"></div>
              <span className="text-xs text-zinc-700">or</span>
              <div className="flex-1 h-px bg-zinc-800"></div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs mt-4">
              <Link to="/books/add" className="flex items-center gap-1 text-zinc-500 hover:text-amber-400 transition-colors">
                <Plus className="w-3.5 h-3.5" /> Add Book
              </Link>
              <span className="text-zinc-800 hidden sm:inline">·</span>
              <Link to="/books" className="flex items-center gap-1 text-zinc-500 hover:text-amber-400 transition-colors">
                <BookCopy className="w-3.5 h-3.5" /> All Books
              </Link>
              <span className="text-zinc-800 hidden sm:inline">·</span>
              <Link to="/dashboard" className="flex items-center gap-1 text-zinc-500 hover:text-amber-400 transition-colors">
                <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
              </Link>
            </div>
          </div>

          <p className="text-center text-xs text-zinc-700 mt-6">
            © {new Date().getFullYear()} myLMS. All rights reserved.
          </p>
        </div>
      </main>
    </div>
  );
};

export default DeleteBook;