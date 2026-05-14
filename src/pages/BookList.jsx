import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Search,
  LayoutDashboard,
  BookCopy,
  ArrowRightLeft,
  LogOut,
  Plus,
  Trash2,
  BookMarked,
  Filter,
  Loader2,
  AlertTriangle,
  Hash,
  Tag,
  Calendar,
  Layers,
  PlusIcon,
  Edit
} from "lucide-react";

// ── Constants ─────────────────────────────────────────────────────────────────
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

// ── Auth helpers (mirrors App.jsx) ────────────────────────────────────────────
const getUser = () => ({
  name: sessionStorage.getItem("lms_user_name") ?? "User",
  role: sessionStorage.getItem("lms_user_role") ?? "Member",
});

// ─── Navbar ───────────────────────────────────────────────────────────────────
// Shared navbar — same structure as Dashboard
const Navbar = ({ user, onLogout }) => {
  const isAdmin = user?.role?.toLowerCase() === "admin";

  return (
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
          <Link
            to="/dashboard"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-all"
          >
            <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
          </Link>
          <Link
            to="/books"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-400 bg-amber-400/10"
          >
            <BookCopy className="w-3.5 h-3.5" /> Books
          </Link>
          {isAdmin ? (
            <Link
              to="/books/add"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-all"
            >
              <PlusIcon className="w-3.5 h-3.5" /> Add Book
            </Link>
          ) : (
            <Link
              to="/borrow"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-all"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" /> Borrow
            </Link>
          )}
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
              <span className="text-xs text-zinc-300 font-medium">
                {user.name}
              </span>
              <span
                className={`text-xs px-1.5 py-0.5 rounded-md font-medium ${
                  user.role === "Admin"
                    ? "text-violet-400 bg-violet-400/10"
                    : "text-sky-400 bg-sky-400/10"
                }`}
              >
                {user.role}
              </span>
            </div>
          )}
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-red-400 hover:bg-red-400/10 border border-zinc-800 hover:border-red-400/20 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

// ─── Book Card ────────────────────────────────────────────────────────────────
// Displays a single book — availability badge, meta info, role-based actions
const BookCard = ({ book, userRole }) => {
  const isAvailable = book.availableCopies > 0;

  // 🔥 Get image URL from book.coverImagePath (Cloudinary URL)
  const imageUrl = book.coverImagePath || null;
  const [imgError, setImgError] = useState(false);

  return (
    <div className="group flex flex-col bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden hover:border-zinc-700 transition-all duration-300">
      {/* ── Cover image area ─────────────────────────────────────────────── */}
      <div className="relative h-48 bg-zinc-800 flex items-center justify-center overflow-hidden">
        {imageUrl && !imgError ? (
          <img
            src={imageUrl}
            alt={book.title}
            className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
            onError={() => setImgError(true)}
          />
        ) : (
          // Fallback placeholder when no image or image fails to load
          <div className="flex flex-col items-center gap-2 opacity-40">
            <BookOpen className="w-12 h-12 text-zinc-500" />
            <span className="text-xs text-zinc-500">No Cover</span>
          </div>
        )}

        {/* Category pill — top left */}
        <div className="absolute top-3 left-3">
          <span className="text-xs font-medium text-amber-400 bg-amber-400/10 border border-amber-400/20 px-2 py-0.5 rounded-full backdrop-blur-sm">
            {book.category || "Uncategorized"}
          </span>
        </div>

        {/* Availability badge — top right */}
        <div className="absolute top-3 right-3">
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full border backdrop-blur-sm ${
              isAvailable
                ? "text-green-400 bg-green-400/10 border-green-400/20"
                : "text-red-400 bg-red-400/10 border-red-400/20"
            }`}
          >
            {isAvailable ? "Available" : "Unavailable"}
          </span>
        </div>
      </div>

      {/* ── Card body ────────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 p-5 flex-1">
        {/* Title + Author */}
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-semibold text-zinc-100 leading-snug line-clamp-2">
            {book.title}
          </h3>
          <p className="text-xs text-zinc-500">{book.author}</p>
        </div>

        {/* Meta info grid */}
        <div className="grid grid-cols-2 gap-2">
          {/* ISBN */}
          <div className="flex items-center gap-1.5">
            <Hash className="w-3 h-3 text-zinc-600 shrink-0" />
            <span className="text-xs text-zinc-600 truncate">
              ISBN: {book.isbn || "N/A"}
            </span>
          </div>

          {/* Added date */}
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3 h-3 text-zinc-600 shrink-0" />
            <span className="text-xs text-zinc-600 truncate">
              {book.addedAt?.split(",")[0] || "Unknown"}
            </span>
          </div>

          {/* Total copies */}
          <div className="flex items-center gap-1.5">
            <Layers className="w-3 h-3 text-zinc-600 shrink-0" />
            <span className="text-xs text-zinc-600">
              Total: {book.totalCopies}
            </span>
          </div>

          {/* Available copies — colored */}
          <div className="flex items-center gap-1.5">
            <BookMarked className="w-3 h-3 text-zinc-600 shrink-0" />
            <span
              className={`text-xs font-medium ${
                isAvailable ? "text-green-400" : "text-red-400"
              }`}
            >
              Avail: {book.availableCopies}
            </span>
          </div>
        </div>

        {/* ── Action buttons — role-based ─────────────────────────────────── */}
        <div className="mt-auto flex flex-col gap-2">
          {userRole === "Admin" ? (
            <div className="flex gap-2">
              {/* <Link
                to="/books/add"
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-amber-400 bg-amber-400/10 border border-amber-400/20 hover:bg-amber-400/20 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Copy
              </Link> */}
              <Link
                to={`/books/update?id=${book.id}`}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-black bg-[yellow] border border-red-400/20 hover:bg-[#e0e052e9] transition-all"
              >
                <Edit className="w-3.5 h-3.5" />
                Update
              </Link>
              <Link
                to={`/books/delete?id=${book.id}`}
                className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-red-400 bg-red-400/10 border border-red-400/20 hover:bg-red-400/20 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </Link>
            </div>
          ) : (
            <Link
              to={isAvailable ? `/borrow?bookId=${book.id}` : "#"}
              className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                isAvailable
                  ? "text-zinc-950 bg-amber-400 hover:bg-amber-300"
                  : "text-zinc-600 bg-zinc-800 border border-zinc-700 cursor-not-allowed pointer-events-none"
              }`}
            >
              <BookMarked className="w-3.5 h-3.5" />
              {isAvailable ? "Borrow Book" : "Not Available"}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Main BookList Component ──────────────────────────────────────────────────
const BookList = () => {
  const [books, setBooks] = useState([]); // raw data from API
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ── Search & filter state ─────────────────────────────────────────────────
  const [search, setSearch] = useState(""); // text search across title/author/category
  const [filterAvail, setFilterAvail] = useState("all"); // "all" | "available" | "unavailable"

  const user = getUser();
  const navigate = useNavigate();

  // ── Fetch all books on mount ───────────────────────────────────────────────
  // GET /books → { success, data: Book[] }
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const response = await fetch(`${BASE_URL}/books`, {
          method: "GET",
          credentials: "include", // session cookie for auth
        });

        const data = await response.json();

        if (data.success) {
          setBooks(data.data);
        } else {
          setError(data.message || "Failed to load books.");
        }
      } catch (err) {
        setError("Cannot connect to server. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  // ── Logout ─────────────────────────────────────────────────────────────────
  const handleLogout = async () => {
    try {
      await fetch(`${BASE_URL}/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (_) {
    } finally {
      sessionStorage.removeItem("lms_user_name");
      sessionStorage.removeItem("lms_user_role");
      navigate("/login");
    }
  };

  // ── Filtered + searched book list ──────────────────────────────────────────
  // useMemo so it only recomputes when books/search/filter changes
  const filteredBooks = useMemo(() => {
    return books.filter((book) => {
      // Text search — title, author, category (case-insensitive)
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        book.title?.toLowerCase().includes(q) ||
        book.author?.toLowerCase().includes(q) ||
        book.category?.toLowerCase().includes(q);

      // Availability filter
      const matchesAvail =
        filterAvail === "all" ||
        (filterAvail === "available" && book.availableCopies > 0) ||
        (filterAvail === "unavailable" && book.availableCopies === 0);

      return matchesSearch && matchesAvail;
    });
  }, [books, search, filterAvail]);

  // ── Loading screen ─────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
          <p className="text-sm text-zinc-500">Loading books...</p>
        </div>
      </div>
    );
  }

  // ── Error screen ───────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <AlertTriangle className="w-8 h-8 text-red-400" />
          <p className="text-sm text-red-400">{error}</p>
          <button
            onClick={() => navigate("/dashboard")}
            className="text-xs text-amber-400 hover:text-amber-300 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      {/* Navbar */}
      <Navbar user={user} onLogout={handleLogout} />

      {/* ── Page content ────────────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8 w-full">
        {/* ── Page header ─────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-amber-500 uppercase tracking-widest mb-1">
              Library Catalog
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">
              All Books
            </h1>
            <p className="text-sm text-zinc-500 mt-1">
              {books.length} book{books.length !== 1 ? "s" : ""} in the catalog
            </p>
          </div>

          {/* Admin — quick Add Book button in header */}
          {user.role === "Admin" && (
            <Link
              to="/books/add"
              className="flex items-center gap-2 px-4 py-2.5 bg-amber-400 text-zinc-950 text-sm font-semibold rounded-xl hover:bg-amber-300 transition-all self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              Add New Book
            </Link>
          )}
        </div>

        {/* ── Search + Filter bar ─────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search input */}
          <div className="flex-1 flex items-center gap-3 px-4 py-2.5 rounded-xl border border-zinc-800 bg-zinc-900 focus-within:border-amber-500/60 focus-within:ring-2 focus-within:ring-amber-500/10 transition-all">
            <Search className="w-4 h-4 text-zinc-600 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, author or category..."
              className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-600 outline-none"
            />
            {/* Clear button — shown only when search has text */}
            {search && (
              <button
                onClick={() => setSearch("")}
                className="text-zinc-600 hover:text-zinc-400 text-xs transition-colors"
              >
                ✕
              </button>
            )}
          </div>

          {/* Availability filter — pill toggle buttons */}
          <div className="flex items-center gap-1 p-1 bg-zinc-900 border border-zinc-800 rounded-xl">
            <Filter className="w-3.5 h-3.5 text-zinc-600 ml-2 shrink-0" />
            {[
              { value: "all", label: "All" },
              { value: "available", label: "Available" },
              { value: "unavailable", label: "Unavailable" },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setFilterAvail(opt.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  filterAvail === opt.value
                    ? "bg-amber-400 text-zinc-950"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Results summary ──────────────────────────────────────────────── */}
        {(search || filterAvail !== "all") && (
          <p className="text-xs text-zinc-600 -mt-4">
            Showing{" "}
            <span className="text-zinc-400 font-medium">
              {filteredBooks.length}
            </span>{" "}
            of <span className="text-zinc-400 font-medium">{books.length}</span>{" "}
            books
            {search && (
              <>
                {" "}
                for <span className="text-amber-400">"{search}"</span>
              </>
            )}
          </p>
        )}

        {/* ── Book Grid — 1 col mobile → 2 col sm → 3 col lg ─────────────── */}
        {filteredBooks.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBooks.map((book) => (
              <BookCard key={book.id} book={book} userRole={user.role} />
            ))}
          </div>
        ) : (
          // Empty state — shown when search/filter yields no results
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center">
              <BookOpen className="w-7 h-7 text-zinc-700" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-zinc-400">
                No books found
              </p>
              <p className="text-xs text-zinc-600 mt-1">
                {search
                  ? `No results for "${search}"`
                  : "No books match the selected filter."}
              </p>
            </div>
            <button
              onClick={() => {
                setSearch("");
                setFilterAvail("all");
              }}
              className="text-xs text-amber-400 hover:text-amber-300 transition-colors"
            >
              Clear filters
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between text-xs text-zinc-700">
          <span className="font-semibold text-zinc-500">
            my<span className="text-amber-500">LMS</span>
          </span>
          <span>© {new Date().getFullYear()} myLMS. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
};

export default BookList;
