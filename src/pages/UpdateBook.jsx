import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  BookOpen,
  LayoutDashboard,
  BookCopy,
  LogOut,
  Plus,
  Type,
  User,
  Hash,
  Tag,
  Layers,
  ImageIcon,
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  ArrowRight,
  Trash2,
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
    { to: "/dashboard",  icon: LayoutDashboard, label: "Dashboard", active: false },
    { to: "/books",      icon: BookCopy,        label: "All Books", active: true  },
    { to: "/books/add",  icon: Plus,            label: "Add Book",  active: false },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">

        {/* Brand */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-zinc-950" />
          </div>
          <Link to="/dashboard">
          <span className="font-bold text-lg tracking-tight text-zinc-100">
            my<span className="text-amber-400">LMS</span>
          </span>
          </Link>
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
            className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-400 hover:text-red-400 hover:bg-red-400/10 transition-all"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      )}
    </nav>
  );
};

// ─── ImageUpload Component ────────────────────────────────────────────────────
// Same as AddBookAdmin — drag/drop or click to pick cover image
const ImageUpload = ({ value, onChange, disabled }) => {
  const inputRef        = useRef(null);
  const [drag, setDrag] = useState(false);

  const processFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) { alert("Please select an image file."); return; }
    if (file.size > 2 * 1024 * 1024)    { alert("Image must be under 2MB.");      return; }
    const reader = new FileReader();
    reader.onload = (e) => onChange(e.target.result);
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    processFile(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
        Cover Image <span className="text-zinc-600 normal-case">(optional — leave to keep existing)</span>
      </label>

      {value ? (
        <div className="relative w-full h-44 rounded-xl overflow-hidden border border-zinc-700 group">
          <img src={value} alt="Cover" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-zinc-950/0 group-hover:bg-zinc-950/50 transition-all flex items-center justify-center">
            <button type="button" onClick={() => onChange("")} disabled={disabled}
              className="opacity-0 group-hover:opacity-100 flex items-center gap-1.5 px-3 py-1.5 bg-red-500 text-white text-xs font-medium rounded-lg transition-all"
            >
              <X className="w-3.5 h-3.5" /> Remove
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => !disabled && inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center gap-3 h-44 rounded-xl border-2 border-dashed transition-all ${
            disabled ? "opacity-50 cursor-not-allowed border-zinc-800 bg-zinc-950"
            : drag    ? "border-amber-500/60 bg-amber-500/5 cursor-copy"
            :           "border-zinc-700 bg-zinc-950 hover:border-zinc-600 hover:bg-zinc-900 cursor-pointer"
          }`}
        >
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${drag ? "bg-amber-500/20" : "bg-zinc-800"}`}>
            <Upload className={`w-5 h-5 transition-colors ${drag ? "text-amber-400" : "text-zinc-500"}`} />
          </div>
          <div className="text-center px-4">
            <p className="text-sm font-medium text-zinc-400">
              {drag ? "Drop image here" : "Click or drag to upload new cover"}
            </p>
            <p className="text-xs text-zinc-600 mt-0.5">PNG, JPG, WEBP — max 2MB</p>
          </div>
        </div>
      )}

      <input ref={inputRef} type="file" accept="image/*" className="hidden"
        onChange={(e) => processFile(e.target.files?.[0])} />
    </div>
  );
};

// ─── Input Field ──────────────────────────────────────────────────────────────
const InputField = ({ id, label, type = "text", placeholder, icon: Icon, value, onChange, required = true, min, disabled, hint }) => {
  const [focused, setFocused] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
        {label}
      </label>
      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border bg-zinc-950 transition-all duration-200 ${
        focused ? "border-amber-500/60 ring-2 ring-amber-500/10" : "border-zinc-800 hover:border-zinc-700"
      }`}>
        <Icon className={`w-4 h-4 shrink-0 transition-colors ${focused ? "text-amber-400" : "text-zinc-600"}`} />
        <input
          id={id} name={id} type={type} value={value} placeholder={placeholder}
          onChange={onChange} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          required={required} disabled={disabled} min={min}
          className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-600 outline-none disabled:opacity-50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />
      </div>
      {hint && <p className="text-xs text-zinc-600 pl-1">{hint}</p>}
    </div>
  );
};

// ─── Main UpdateBook Component ────────────────────────────────────────────────
const UpdateBook = () => {
  const [searchParams] = useSearchParams();
  const bookId         = searchParams.get("id") ?? "";

  // ── Form state — mirrors PUT /books payload ────────────────────────────────
  const [formData, setFormData] = useState({
    id:              "",
    title:           "",
    author:          "",
    isbn:            "",
    category:        "",
    coverImagePath:  "",
    totalCopies:     1,
    availableCopies: 0,
    addedAt:         "",
  });

  // ── UI state ──────────────────────────────────────────────────────────────
  const [fetching, setFetching] = useState(true);  // initial GET to prefill
  const [loading,  setLoading]  = useState(false);  // PUT in progress
  const [success,  setSuccess]  = useState("");
  const [error,    setError]    = useState("");
  const [fetchErr, setFetchErr] = useState("");     // error loading book data

  const user     = getUser();
  const navigate = useNavigate();

  // ── Fetch book data on mount to prefill form ───────────────────────────────
  // GET /books?id={bookId} → returns the book object to prefill all fields
  useEffect(() => {
    if (!bookId) {
      setFetchErr("No Book ID provided. Please go back and select a book.");
      setFetching(false);
      return;
    }

    const fetchBook = async () => {
      try {
        const response = await fetch(`${BASE_URL}/books?id=${bookId}`, {
          method:      "GET",
          credentials: "include",
        });
        const data = await response.json();

        if (data.success && data.data) {
          // Prefill every field from the fetched book object
          const b = data.data;
          setFormData({
            id:              b.id             ?? bookId,
            title:           b.title          ?? "",
            author:          b.author         ?? "",
            isbn:            b.isbn           ?? "",
            category:        b.category       ?? "",
            coverImagePath:  b.coverImagePath ?? "",
            totalCopies:     b.totalCopies    ?? 1,
            availableCopies: b.availableCopies ?? 0,
            addedAt:         b.addedAt        ?? "",
          });
        } else {
          setFetchErr(data.message || `Book #${bookId} not found.`);
        }
      } catch (err) {
        setFetchErr("Cannot connect to server. Please try again later.");
      } finally {
        setFetching(false);
      }
    };

    fetchBook();
  }, [bookId]);

  // ── Auto-clear banners ────────────────────────────────────────────────────
  useEffect(() => {
    if (!success && !error) return;
    const t = setTimeout(() => { setSuccess(""); setError(""); }, 5000);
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

  // ── Generic change handler ────────────────────────────────────────────────
  const handleChange = (field) => (e) => {
    const val = field === "totalCopies" ? Number(e.target.value) : e.target.value;
    setFormData((prev) => ({ ...prev, [field]: val }));
    if (error) setError("");
  };

  // ── Submit — PUT /books ────────────────────────────────────────────────────
  // Sends the full updated book object (backend expects all fields)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess("");
    setError("");

    try {
      const response = await fetch(`${BASE_URL}/books`, {
        method:      "PUT",
        headers:     { "Content-Type": "application/json" },
        credentials: "include",
        body:        JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(data.message || "Book updated successfully!");
      } else {
        setError(data.message || "Failed to update book. Please try again.");
      }
    } catch (err) {
      setError("Cannot connect to server. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  // ── Loading screen — while fetching book data ──────────────────────────────
  if (fetching) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col">
        <Navbar user={user} onLogout={handleLogout} />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
            <p className="text-sm text-zinc-500">Loading book details...</p>
          </div>
        </div>
      </div>
    );
  }

  // ── Fetch error screen ─────────────────────────────────────────────────────
  if (fetchErr) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col">
        <Navbar user={user} onLogout={handleLogout} />
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="flex flex-col items-center gap-4 text-center">
            <AlertCircle className="w-8 h-8 text-red-400" />
            <p className="text-sm text-red-400">{fetchErr}</p>
            <Link to="/books" className="text-xs text-amber-400 hover:text-amber-300 transition-colors">
              ← Back to All Books
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Text fields config — 2-col grid on sm+
  const textFields = [
    { id: "title",    label: "Book Title",  placeholder: "e.g. The Psychology of Money", icon: Type },
    { id: "author",   label: "Author",      placeholder: "e.g. Morgan Housel",           icon: User },
    { id: "isbn",     label: "ISBN",        placeholder: "e.g. 7455",                   icon: Hash },
    { id: "category", label: "Category",   placeholder: "e.g. Business",               icon: Tag  },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">

      <Navbar user={user} onLogout={handleLogout} />

      <main className="flex-1 flex items-start justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-xl">

          {/* ── Page header ───────────────────────────────────────────────── */}
          <div className="mb-8">
            <p className="text-xs font-semibold text-amber-500 uppercase tracking-widest mb-1">
              Admin — Book Management
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">
              Update Book
            </h1>
            {/* Show the book being edited */}
            <p className="text-sm text-zinc-500 mt-1">
              Editing{" "}
              <span className="text-zinc-300 font-medium">{formData.title || `Book #${bookId}`}</span>
              {" "}— update any fields below and save.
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

          {/* ── Form Card ─────────────────────────────────────────────────── */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/40">
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">

              {/* ── Book ID — read-only, shows which book is being edited ──── */}
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-zinc-950 border border-zinc-800">
                <Hash className="w-4 h-4 text-zinc-600 shrink-0" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-zinc-600">Book ID (read-only)</span>
                  <span className="text-sm font-semibold text-amber-400">#{formData.id}</span>
                </div>
                {formData.addedAt && (
                  <div className="ml-auto flex flex-col gap-0.5 text-right">
                    <span className="text-xs text-zinc-600">Added</span>
                    <span className="text-xs text-zinc-500">{formData.addedAt?.split(",")[0]}</span>
                  </div>
                )}
              </div>

              {/* ── Text fields — 2 col on sm+ ─────────────────────────────── */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {textFields.map((f) => (
                  <InputField
                    key={f.id}
                    id={f.id}
                    label={f.label}
                    placeholder={f.placeholder}
                    icon={f.icon}
                    value={formData[f.id]}
                    onChange={handleChange(f.id)}
                    disabled={loading}
                  />
                ))}
              </div>

              {/* ── Total Copies — most important update field ────────────── */}
              <InputField
                id="totalCopies"
                label="Total Copies"
                type="number"
                placeholder="e.g. 8"
                icon={Layers}
                value={formData.totalCopies}
                onChange={handleChange("totalCopies")}
                min="1"
                disabled={loading}
                hint={`Currently ${formData.availableCopies} of ${formData.totalCopies} copies available`}
              />

              {/* ── Divider ───────────────────────────────────────────────── */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-zinc-800"></div>
                <span className="text-xs text-zinc-600 flex items-center gap-1">
                  <ImageIcon className="w-3 h-3" /> Cover Image
                </span>
                <div className="flex-1 h-px bg-zinc-800"></div>
              </div>

              {/* ── ImageUpload ───────────────────────────────────────────── */}
              <ImageUpload
                value={formData.coverImagePath}
                onChange={(val) => setFormData((prev) => ({ ...prev, coverImagePath: val }))}
                disabled={loading}
              />

              {/* ── Live summary preview ──────────────────────────────────── */}
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-400/5 border border-amber-400/10">
                {/* Show cover thumbnail if available, else icon */}
                <div className="w-8 h-8 rounded-lg bg-amber-400/10 overflow-hidden flex items-center justify-center shrink-0">
                  {formData.coverImagePath
                    ? <img src={formData.coverImagePath} alt="" className="w-full h-full object-cover" />
                    : <BookOpen className="w-4 h-4 text-amber-400" />
                  }
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <p className="text-xs font-medium text-amber-400 truncate">
                    {formData.title || "Book title"}
                  </p>
                  <p className="text-xs text-zinc-600 truncate">
                    {formData.author ? `by ${formData.author}` : "Author"} ·{" "}
                    {formData.category || "Category"} ·{" "}
                    {formData.totalCopies} cop{formData.totalCopies === 1 ? "y" : "ies"} total
                  </p>
                </div>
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
                    Saving Changes...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    Save Changes
                  </>
                )}
              </button>

              {/* ── Danger zone — quick delete link ───────────────────────── */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-zinc-800"></div>
                <span className="text-xs text-zinc-700">danger zone</span>
                <div className="flex-1 h-px bg-zinc-800"></div>
              </div>

              <Link
                to={`/books/delete?id=${bookId}`}
                className="w-full flex items-center cursor-pointer justify-center gap-2 px-5 py-2.5 rounded-xl border border-red-500/20 text-sm font-medium text-red-400 bg-red-500/5 hover:bg-red-500/10 hover:border-red-500/30 transition-all"
              >
                <Trash2 className="w-4 h-4" />
                Delete This Book Instead
              </Link>

              {/* ── Bottom nav links ─────────────────────────────────────── */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-zinc-800"></div>
                <span className="text-xs text-zinc-700">or</span>
                <div className="flex-1 h-px bg-zinc-800"></div>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs">
                <Link to="/books"
                  className="flex items-center gap-1 text-zinc-500 hover:text-amber-400 transition-colors"
                >
                  <BookCopy className="w-3.5 h-3.5" /> All Books
                </Link>
                <span className="text-zinc-800 hidden sm:inline">·</span>
                <Link to="/books/add"
                  className="flex items-center gap-1 text-zinc-500 hover:text-amber-400 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Book
                </Link>
                <span className="text-zinc-800 hidden sm:inline">·</span>
                <Link to="/dashboard"
                  className="flex items-center gap-1 text-zinc-500 hover:text-amber-400 transition-colors"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
                </Link>
              </div>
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

export default UpdateBook;