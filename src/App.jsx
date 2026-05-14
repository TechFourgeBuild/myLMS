import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// ─── Page Imports ─────────────────────────────────────────────────────────────

// Public pages
import LandingPage from "./pages/LandingPage";
import Login       from "./pages/Login";
import Register    from "./pages/Register";

// Protected pages — require login
import Dashboard from "./pages/Dashboard";
import BookList  from "./pages/BookList";
import BorrowBook from "./pages/BorrowBook";
import ReturnBook from "./pages/ReturnBook";

// Admin-only pages
import AddBookAdmin from "./pages/AddBookAdmin";
import DeleteBook   from "./pages/DeleteBook";
import UpdateBook from "./pages/UpdateBook";
import NotFound from "./pages/NotFound";

// ─── Auth Helper ──────────────────────────────────────────────────────────────
// Returns true if the user has an active session (name stored on login)
// This is a lightweight client-side check — the actual session is validated
// server-side on every API call (credentials: "include")
const isAuthenticated = () => !!sessionStorage.getItem("lms_user_name");

// Returns the stored role — used for admin-only route guard
const getUserRole = () => sessionStorage.getItem("lms_user_role");

// ─── ProtectedRoute ───────────────────────────────────────────────────────────
// Wraps pages that require a logged-in user
// If not authenticated → redirect to /login
const ProtectedRoute = ({ children }) => {
  if (!isAuthenticated()) {
    // User not logged in — send to login page
    return <Navigate to="/login" replace />;
  }
  return children;
};

// ─── AdminRoute ───────────────────────────────────────────────────────────────
// Wraps pages that require Admin role specifically
// If not authenticated → /login
// If authenticated but not Admin → /dashboard (member fallback)
const AdminRoute = ({ children }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  if (getUserRole() !== "Admin") {
    // Logged in but not admin — redirect to their dashboard
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

// ─── PublicRoute ──────────────────────────────────────────────────────────────
// Wraps public-only pages (/login, /register)
// If already authenticated → redirect to /dashboard
// Prevents logged-in users from going back to login/register via browser back button
const PublicRoute = ({ children }) => {
  if (isAuthenticated()) {
    // Already logged in — push them to dashboard
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

// ─── App Component ────────────────────────────────────────────────────────────
function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ── Landing page — accessible to everyone ──────────────────────── */}
        {/* Not wrapped in PublicRoute so logged-in users can still visit it */}
        <Route path="/" element={<LandingPage />} />

        {/* ── Public-only Routes ─────────────────────────────────────────── */}
        {/* PublicRoute redirects authenticated users away to /dashboard      */}

        <Route path="/login" element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        } />

        <Route path="/register" element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        } />

        {/* ── Protected Routes — any logged-in user ──────────────────────── */}

        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />

        <Route path="/books" element={
          <ProtectedRoute>
            <BookList />
          </ProtectedRoute>
        } />

        <Route path="/borrow" element={
          <ProtectedRoute>
            <BorrowBook />
          </ProtectedRoute>
        } />

        <Route path="/return" element={
          <ProtectedRoute>
            <ReturnBook />
          </ProtectedRoute>
        } />
        <Route path="*" element={
          <ProtectedRoute>
            <NotFound />
          </ProtectedRoute>
        } />

        {/* ── Admin-Only Routes ──────────────────────────────────────────── */}
        {/* AdminRoute checks both authentication AND role === "Admin"        */}

        <Route path="/books/add" element={
          <AdminRoute>
            <AddBookAdmin />
          </AdminRoute>
        } />

        <Route path="/books/delete" element={
          <AdminRoute>
            <DeleteBook />
          </AdminRoute>
        } />
        <Route path="/books/update" element={
          <AdminRoute>
            <UpdateBook />
          </AdminRoute>
        } />

        {/* ── Catch-all — any unknown route → landing page ───────────────── */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;