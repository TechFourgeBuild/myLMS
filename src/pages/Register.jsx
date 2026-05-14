import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, User, Mail, Lock, ChevronDown, Eye, EyeOff, ArrowRight, AlertCircle, KeyRound } from "lucide-react";

// ─── Admin Secret Code (Change this to your own 4-digit code)
// const ADMIN_SECRET_CODE = import.meta.env.VITE_ADMIN_SECRET_CODE;

// ─── Register Component ────────────────────────────────────────────────────────
const Register = () => {

  // ── Form State ──────────────────────────────────────────────────────────────
  const [formData, setFormData] = useState({
    name:         "",
    email:        "",
    passwordHash: "",
    role:         "Member",
    adminSecret:  "",  // ← New field for admin secret code
  });

  // ── UI State ─────────────────────────────────────────────────────────────────
  const [showPassword, setShowPassword] = useState(false);
  const [focused,      setFocused]      = useState("");
  const [loading,      setLoading]      = useState(false);
  const [error,        setError]        = useState("");
  const [secretError,  setSecretError]  = useState("");  // ← Specific error for secret code

  const navigate = useNavigate();

  // ── Generic Change Handler ────────────────────────────────────────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Clear errors when user types
    if (error) setError("");
    if (secretError) setSecretError("");
  };

  // ── Form Submit — With Admin Secret Validation ─────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // 🔥 ADMIN SECRET VALIDATION (Client-side) --> Backend will handle it
    // if (formData.role === "Admin") {
    //   if (!formData.adminSecret) {
    //     setSecretError("Admin secret code is required!");
    //     return;
    //   }
    //   if (formData.adminSecret !== ADMIN_SECRET_CODE) {
    //     setSecretError("Invalid admin secret code!");
    //     return;
    //   }
    // }
    
    setLoading(true);
    setError("");
    setSecretError("");

    const BASE_URL = import.meta.env.VITE_API_BASE_URL;

    // Prepare payload for backend (don't send adminSecret to server)
    const payload = {
      name: formData.name,
      email: formData.email,
      passwordHash: formData.passwordHash,
      role: formData.role,
      adminSecret:formData.adminSecret, // ← SENDING this code to backend 
    };

    try {
      const response = await fetch(`${BASE_URL}/register`, {
        method:      "POST",
        headers:     { "Content-Type": "application/json" },
        credentials: "include",
        body:        JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.success) {
        navigate("/login");
      } else {
        // 🔥 Check if error is about admin secret
            if (data.message?.toLowerCase().includes("admin secret")) {
                setSecretError(data.message);
            } else {
                setError(data.message || "Registration failed. Please try again.");
            }
      }
    } catch (err) {
      setError("Cannot connect to server. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  // ── Input Field Config ─────────────────────────────────────────────────────
  const fields = [
    {
      id:           "name",
      label:        "Full Name",
      type:         "text",
      placeholder:  "e.g. Aman Kumar",
      icon:         User,
      autoComplete: "name",
    },
    {
      id:           "email",
      label:        "Email Address",
      type:         "email",
      placeholder:  "kumar@example.com",
      icon:         Mail,
      autoComplete: "email",
    },
    {
      id:           "passwordHash",
      label:        "Password",
      type:         showPassword ? "text" : "password",
      placeholder:  "Min. 8 characters",
      icon:         Lock,
      autoComplete: "new-password",
      isPassword:   true,
    },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">

      {/* Navbar */}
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
            Already registered?{" "}
            <Link to="/login" className="text-amber-400 hover:text-amber-300 transition-colors font-medium">
              Login
            </Link>
          </p>
        </div>
      </nav>

      {/* Main */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl shadow-black/40">

            <div className="mb-8">
              <h1 className="text-2xl font-bold text-zinc-100 tracking-tight mb-1">
                Create an account
              </h1>
              <p className="text-sm text-zinc-500">
                Join myLMS — fill in your details below.
              </p>
            </div>

            {/* General Error Banner */}
            {error && (
              <div className="flex items-center gap-3 px-4 py-3 mb-5 rounded-xl bg-red-500/10 border border-red-500/20">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">

              {/* Regular fields */}
              {fields.map(({ id, label, type, placeholder, icon: Icon, autoComplete, isPassword }) => (
                <div key={id} className="flex flex-col gap-1.5">
                  <label htmlFor={id} className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                    {label}
                  </label>
                  <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border bg-zinc-950 transition-all duration-200 ${
                    focused === id
                      ? "border-amber-500/60 ring-2 ring-amber-500/10"
                      : "border-zinc-800 hover:border-zinc-700"
                  }`}>
                    <Icon className={`w-4 h-4 shrink-0 transition-colors duration-200 ${
                      focused === id ? "text-amber-400" : "text-zinc-600"
                    }`} />
                    <input
                      id={id}
                      name={id}
                      type={type}
                      value={formData[id]}
                      placeholder={placeholder}
                      autoComplete={autoComplete}
                      onChange={handleChange}
                      onFocus={() => setFocused(id)}
                      onBlur={() => setFocused("")}
                      required
                      disabled={loading}
                      className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-600 outline-none disabled:opacity-50"
                    />
                    {isPassword && (
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="text-zinc-600 hover:text-amber-400 transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {/* Role Selector */}
              <div className="flex flex-col gap-1.5">
                <label htmlFor="role" className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                  Role
                </label>
                <div className={`relative flex items-center gap-3 px-4 py-3 rounded-xl border bg-zinc-950 transition-all duration-200 ${
                  focused === "role"
                    ? "border-amber-500/60 ring-2 ring-amber-500/10"
                    : "border-zinc-800 hover:border-zinc-700"
                }`}>
                  <User className={`w-4 h-4 shrink-0 transition-colors duration-200 ${
                    focused === "role" ? "text-amber-400" : "text-zinc-600"
                  }`} />
                  <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    onFocus={() => setFocused("role")}
                    onBlur={() => setFocused("")}
                    disabled={loading}
                    className="flex-1 bg-transparent text-sm text-zinc-100 outline-none appearance-none cursor-pointer disabled:opacity-50"
                  >
                    <option value="Member" className="bg-zinc-900 text-zinc-100">Member</option>
                    <option value="Admin"  className="bg-zinc-900 text-zinc-100">Admin</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-zinc-600 shrink-0 pointer-events-none" />
                </div>
                <p className="text-xs text-zinc-600 mt-0.5 pl-1">
                  {formData.role === "Admin"
                    ? "Admins can add, edit, delete books and view all borrowings."
                    : "Members can browse books, borrow, and track their returns."}
                </p>
              </div>

              {/* 🔥 Admin Secret Code Field — Only shows when Role is Admin */}
              {formData.role === "Admin" && (
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="adminSecret" className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
                    Admin Secret Code <span className="text-red-400">*</span>
                  </label>
                  <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border bg-zinc-950 transition-all duration-200 ${
                    focused === "adminSecret"
                      ? "border-amber-500/60 ring-2 ring-amber-500/10"
                      : "border-zinc-800 hover:border-zinc-700"
                  }`}>
                    <KeyRound className={`w-4 h-4 shrink-0 transition-colors duration-200 ${
                      focused === "adminSecret" ? "text-amber-400" : "text-zinc-600"
                    }`} />
                    <input
                      id="adminSecret"
                      name="adminSecret"
                      type="password"
                      value={formData.adminSecret}
                      placeholder="Enter 4-digit admin code"
                      autoComplete="off"
                      onChange={handleChange}
                      onFocus={() => setFocused("adminSecret")}
                      onBlur={() => setFocused("")}
                      required={formData.role === "Admin"}
                      disabled={loading}
                      maxLength={4}
                      pattern="[0-9]{4}"
                      className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-600 outline-none disabled:opacity-50"
                    />
                  </div>
                  
                  {/* 🔥 Secret Code Error Message */}
                  {secretError && (
                    <div className="flex items-center gap-2 mt-1">
                      <AlertCircle className="w-3.5 h-3.5 text-red-400" />
                      <p className="text-xs text-red-400">{secretError}</p>
                    </div>
                  )}
                  
                  <p className="text-xs text-zinc-600 mt-0.5 pl-1">
                    Contact system administrator if you don't have the admin code.
                  </p>
                </div>
              )}

              {/* Live Role Badge Preview */}
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-400/5 border border-amber-400/10">
                <div className="w-8 h-8 rounded-lg bg-amber-400/10 flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4 text-amber-400" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-medium text-amber-400">
                    Registering as {formData.role}
                  </span>
                  <span className="text-xs text-zinc-600">
                    {formData.name ? `Welcome, ${formData.name}!` : "Your name will appear here."}
                  </span>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="mt-1 w-full flex items-center justify-center gap-2 px-6 py-3 bg-amber-400 text-zinc-950 text-sm font-semibold rounded-xl hover:bg-amber-300 active:scale-95 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 cursor-pointer border-zinc-950/30 border-t-zinc-950 rounded-full animate-spin"></span>
                    Creating account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex items-center gap-3 my-1">
                <div className="flex-1 h-px bg-zinc-800"></div>
                <span className="text-xs text-zinc-700">or</span>
                <div className="flex-1 h-px bg-zinc-800"></div>
              </div>

              <p className="text-center text-sm text-zinc-500">
                Already have an account?{" "}
                <Link to="/login" className="text-amber-400 hover:text-amber-300 font-medium transition-colors">
                  Login here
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

export default Register;