import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Users,
  BookMarked,
  AlertTriangle,
  IndianRupee,
  Clock,
  CheckCircle2,
  XCircle,
  LogOut,
  LayoutDashboard,
  BookCopy,
  ArrowRightLeft,
  Plus,
  Loader2,
} from "lucide-react";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const getStoredUser = () => ({
  name: sessionStorage.getItem("lms_user_name") ?? "User",
  role: sessionStorage.getItem("lms_user_role") ?? "Member",
});

// Responsive Stat Card
const StatCard = ({ icon: Icon, label, value }) => (
  <div className="flex items-center gap-3 p-4 rounded-xl bg-zinc-900 border border-zinc-800">
    <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
      <Icon className="w-5 h-5 text-amber-400" />
    </div>
    <div className="flex flex-col">
      <span className="text-xs text-zinc-500 font-medium">{label}</span>
      <span className="text-lg font-bold text-zinc-100 tracking-tight">
        {value ?? "—"}
      </span>
    </div>
  </div>
);

// Navbar component
const Navbar = ({ user, onLogout }) => {
  const isAdmin = user?.role === "Admin";
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = isAdmin
    ? [
        { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
        { to: "/books", icon: BookCopy, label: "All Books" },
        { to: "/books/add", icon: Plus, label: "Add Book" },
      ]
    : [
        { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
        { to: "/books", icon: BookCopy, label: "Books" },
        { to: "/borrow", icon: ArrowRightLeft, label: "Borrow" },
      ];

  return (
    <nav className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 sm:w-8 sm:h-8 bg-amber-500 rounded-lg flex items-center justify-center">
            <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-zinc-950" />
          </div>
          <span className="font-bold text-base sm:text-lg tracking-tight text-zinc-100">
            my<span className="text-amber-400">LMS</span>
          </span>
        </div>

        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(({ to, icon: Icon, label }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
            >
              <Icon className="w-3.5 h-3.5" /> {label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          {user && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800">
              <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center">
                <span className="text-xs font-bold text-amber-400">
                  {user.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="text-xs text-zinc-300 font-medium">
                {user.name}
              </span>
              <span
                className={`text-xs px-1.5 py-0.5 rounded-md font-medium ${isAdmin ? "text-violet-400 bg-violet-400/10" : "text-sky-400 bg-sky-400/10"}`}
              >
                {user.role}
              </span>
            </div>
          )}
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-red-400 hover:bg-red-400/10 border border-zinc-800"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>

        <div className="flex md:hidden items-center gap-2">
          {user && (
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-zinc-900 border border-zinc-800">
              <div className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center">
                <span className="text-xs font-bold text-amber-400">
                  {user.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="text-[11px] font-medium text-zinc-400">
                {user.role}
              </span>
            </div>
          )}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex flex-col gap-1 p-2 rounded-lg border border-zinc-800"
          >
            <span
              className={`block w-4 h-0.5 bg-zinc-400 transition-transform ${menuOpen ? "rotate-45 translate-y-1.5" : ""}`}
            />
            <span
              className={`block w-4 h-0.5 bg-zinc-400 transition-opacity ${menuOpen ? "opacity-0" : ""}`}
            />
            <span
              className={`block w-4 h-0.5 bg-zinc-400 transition-transform ${menuOpen ? "-rotate-45 -translate-y-1.5" : ""}`}
            />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-zinc-800 bg-zinc-950 px-4 py-3 flex flex-col gap-1">
          {navLinks.map(({ to, icon: Icon, label }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
            >
              <Icon className="w-4 h-4" /> {label}
            </Link>
          ))}
          <div className="h-px bg-zinc-800 my-1" />
          <button
            onClick={() => {
              setMenuOpen(false);
              onLogout();
            }}
            className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-zinc-400 hover:text-red-400 hover:bg-red-400/10"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      )}
    </nav>
  );
};

// Admin Dashboard
const AdminDashboard = ({ data, user }) => {
  const stats = [
    { icon: BookOpen, label: "Total Books", value: data.totalBooks },
    {
      icon: BookMarked,
      label: "Available Copies",
      value: data.availableCopies,
    },
    { icon: Users, label: "Total Members", value: data.totalMembers },
    {
      icon: ArrowRightLeft,
      label: "Active Borrowings",
      value: data.activeBorrowings,
    },
    { icon: AlertTriangle, label: "Overdue Books", value: data.overdueBooks },
    {
      icon: IndianRupee,
      label: "Fine Collected",
      value: `₹${(data.totalFineCollected ?? 0).toFixed(2)}`,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
      <div className="mb-6">
        <p className="text-xs font-semibold text-amber-500 uppercase tracking-wider">
          Admin Dashboard
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-zinc-100">
          Good to see you, {user?.name} 👋
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Here&apos;s what&apos;s happening in your library today.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {/* Recent Activities Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden mb-6">
        <div className="px-5 py-4 border-b border-zinc-800">
          <h2 className="text-sm font-semibold text-zinc-100">
            Recent Activities
          </h2>
        </div>
        <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
          <div style={{ minWidth: "800px" }}>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900/50">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-zinc-500 uppercase">
                    Member
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-zinc-500 uppercase">
                    Book
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-zinc-500 uppercase">
                    Borrowed
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-zinc-500 uppercase">
                    Due
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-zinc-500 uppercase">
                    Returned
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-zinc-500 uppercase">
                    Fine
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.recentActivities?.map((a, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-zinc-800/60 hover:bg-zinc-800/30"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-violet-500/20 flex items-center justify-center">
                          <span className="text-xs font-bold text-violet-400">
                            {a.userName?.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <span className="text-zinc-200 font-medium">
                          {a.userName}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-zinc-300">{a.bookTitle}</td>
                    <td className="px-5 py-3 text-zinc-500">{a.borrowDate}</td>
                    <td className="px-5 py-3 text-zinc-500">{a.dueDate}</td>
                    <td className="px-5 py-3">
                      {a.returnDate ? (
                        <span className="flex items-center gap-1 text-green-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {a.returnDate}
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-amber-400">
                          <Clock className="w-3.5 h-3.5" />
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`font-semibold ${a.fineAmount > 0 ? "text-red-400" : "text-zinc-500"}`}
                      >
                        ₹{a.fineAmount?.toFixed(2)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link
          to="/books/add"
          className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium text-zinc-950 bg-amber-400 hover:bg-amber-300"
        >
          <Plus className="w-4 h-4" /> Add New Book
        </Link>
        <Link
          to="/books"
          className="flex items-center justify-center px-4 py-3 rounded-xl border border-zinc-700 text-sm font-medium text-zinc-300 hover:border-zinc-600"
        >
          View All Books
        </Link>
      </div>
    </div>
  );
};

// Member Dashboard
const MemberDashboard = ({ data, user }) => {
  const stats = [
    {
      icon: BookMarked,
      label: "Currently Borrowed",
      value: data.currentlyBorrowed,
    },
    { icon: AlertTriangle, label: "Overdue Books", value: data.overdueCount },
    {
      icon: IndianRupee,
      label: "Total Fine Due",
      value: `₹${(data.totalFine ?? 0).toFixed(2)}`,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
      <div className="mb-6">
        <p className="text-xs font-semibold text-amber-500 uppercase tracking-wider">
          Member Dashboard
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-zinc-100">
          Good to see you, {user?.name} 👋
        </h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {/* Current Borrowings Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden mb-6">
        <div className="px-5 py-4 border-b border-zinc-800">
          <h2 className="text-sm font-semibold text-zinc-100">
            Current Borrowings
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Use the{" "}
            <span className="font-mono text-amber-400">Borrowing ID</span> to
            return a book
          </p>
        </div>
        <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
          <div style={{ minWidth: "700px" }}>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-zinc-500 uppercase">
                    Borrowing ID
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-zinc-500 uppercase">
                    Book
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-zinc-500 uppercase">
                    Author
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-zinc-500 uppercase">
                    Borrowed
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-zinc-500 uppercase">
                    Due Date
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-zinc-500 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.currentBorrowings?.map((b, idx) => {
                  const isOverdue =
                    b.dueDate && new Date(b.dueDate) < new Date();
                  return (
                    <tr key={idx} className="border-b border-zinc-800/60">
                      <td className="px-5 py-3">
                        <span className="font-mono text-xs font-bold text-amber-400">
                          {b.borrowingId}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-zinc-200 font-medium">
                        {b.bookTitle}
                      </td>
                      <td className="px-5 py-3 text-zinc-500">{b.author}</td>
                      <td className="px-5 py-3 text-zinc-500">
                        {b.borrowDate}
                      </td>
                      <td className="px-5 py-3 text-zinc-500">{b.dueDate}</td>
                      <td className="px-5 py-3">
                        {isOverdue ? (
                          <span className="flex items-center gap-1 text-red-400">
                            <XCircle className="w-3.5 h-3.5" /> Overdue
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-amber-400">
                            <Clock className="w-3.5 h-3.5" /> Active
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Borrowing History Table */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden mb-6">
        <div className="px-5 py-4 border-b border-zinc-800">
          <h2 className="text-sm font-semibold text-zinc-100">
            Borrowing History
          </h2>
        </div>
        <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
          <div style={{ minWidth: "600px" }}>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-zinc-500 uppercase">
                    Book
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-zinc-500 uppercase">
                    Borrowed On
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-zinc-500 uppercase">
                    Returned On
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-zinc-500 uppercase">
                    Fine
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.borrowingHistory?.map((h, idx) => (
                  <tr key={idx} className="border-b border-zinc-800/60">
                    <td className="px-5 py-3 text-zinc-200 font-medium">
                      {h.bookTitle}
                    </td>
                    <td className="px-5 py-3 text-zinc-500">{h.borrowDate}</td>
                    <td className="px-5 py-3">
                      {h.returnDate ? (
                        <span className="flex items-center gap-1 text-green-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {h.returnDate}
                        </span>
                      ) : (
                        <span className="text-zinc-600">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`font-semibold ${h.fineAmount > 0 ? "text-red-400" : "text-zinc-500"}`}
                      >
                        ₹{h.fineAmount?.toFixed(2)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link
          to="/borrow"
          className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium text-zinc-950 bg-amber-400 hover:bg-amber-300"
        >
          <BookMarked className="w-4 h-4" /> Borrow a Book
        </Link>
        <Link
          to="/return"
          className="flex items-center justify-center px-4 py-3 rounded-xl border border-zinc-700 text-sm font-medium text-zinc-300 hover:border-zinc-600"
        >
          Return a Book
        </Link>
      </div>
    </div>
  );
};

// Main Dashboard
const Dashboard = () => {
  const [dashData, setDashData] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await fetch(`${BASE_URL}/dashboard`, {
          method: "GET",
          credentials: "include",
        });
        const data = await response.json();
        if (data.success) {
          setDashData(data.data);
          setUser(getStoredUser());
        } else {
          navigate("/login");
        }
      } catch (err) {
        setError("Cannot connect to server.");
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await fetch(`${BASE_URL}/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (_) {
      // ignore
    } finally {
      sessionStorage.removeItem("lms_user_name");
      sessionStorage.removeItem("lms_user_role");
      navigate("/login");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-red-400">
        {error}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <Navbar user={user} onLogout={handleLogout} />
      {user?.role === "Admin" ? (
        <AdminDashboard data={dashData} user={user} />
      ) : (
        <MemberDashboard data={dashData} user={user} />
      )}
      <footer className="border-t border-zinc-800 py-5 text-center text-xs text-zinc-700">
        © {new Date().getFullYear()} myLMS. All rights reserved.
      </footer>
    </div>
  );
};

export default Dashboard;
