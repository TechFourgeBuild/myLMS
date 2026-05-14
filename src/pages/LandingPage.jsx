import { BookOpen, Users, BarChart3, Shield, ArrowRight, CheckCircle, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

// ─── Feature Card Component ───────────────────────────────────────────────────
// Each card highlights one core capability of myLMS
const FeatureCard = ({ icon: Icon, title, description }) => {
  return (
    <div className="group flex flex-col gap-4 p-6 rounded-2xl border border-zinc-800 bg-zinc-900 hover:border-amber-500/50 hover:bg-zinc-800 transition-all duration-300">

      {/* Icon box — amber tint on hover */}
      <div className="w-11 h-11 flex items-center justify-center rounded-xl bg-zinc-800 group-hover:bg-amber-500/10 border border-zinc-700 group-hover:border-amber-500/30 transition-all duration-300">
        <Icon className="w-5 h-5 text-zinc-400 group-hover:text-amber-400 transition-colors duration-300" />
      </div>

      {/* Title */}
      <h3 className="text-zinc-100 font-semibold text-base tracking-tight">
        {title}
      </h3>

      {/* Description */}
      <p className="text-zinc-500 text-sm leading-relaxed">{description}</p>
    </div>
  );
};

// ─── Stat Card Component ───────────────────────────────────────────────────────
// Displays a highlighted stat figure with a label
const StatCard = ({ value, label }) => {
  return (
    <div className="flex flex-col items-center gap-1">
      {/* Value in amber for visual pop against dark bg */}
      <span className="text-3xl sm:text-4xl font-bold text-amber-400 tracking-tight">
        {value}
      </span>
      <span className="text-sm text-zinc-500 text-center">{label}</span>
    </div>
  );
};

// ─── Main LandingPage Component ────────────────────────────────────────────────
const LandingPage = () => {

  // Core features — mirrors backend capabilities
  const features = [
    {
      icon: BookOpen,
      title: "Book Management",
      description:
        "Add, update, search, and manage your entire book catalog. Filter by title, author, or category instantly.",
    },
    {
      icon: Users,
      title: "Member & Admin Roles",
      description:
        "Separate dashboards per role. Admins manage everything; members track their own borrowings.",
    },
    {
      icon: BarChart3,
      title: "Dashboard & Analytics",
      description:
        "Monitor active borrowings, overdue books, fines collected, and member stats — at a glance.",
    },
    {
      icon: Shield,
      title: "Secure & Reliable",
      description:
        "BCrypt hashing, session auth, SQL injection prevention, and CORS protection — built in from day one.",
    },
  ];

  // Checklist highlights for the about section
  const highlights = [
    "Borrow & return books in seconds",
    "Auto fine calculation at ₹5/day",
    "7-day default loan period",
    "Real-time availability tracking",
  ];

  return (
    // ── Page root — deep zinc dark background ─────────────────────────────
    <div className="min-h-screen bg-zinc-950 text-zinc-100">

      {/* ── Navbar ────────────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">

          {/* Brand — amber accent on "LMS" */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-zinc-950" />
            </div>
            <span className="font-bold text-lg tracking-tight text-zinc-100">
              my<span className="text-amber-400">LMS</span>
            </span>
          </div>

          {/* Center nav links — hidden on mobile */}
          <div className="hidden sm:flex items-center gap-6 text-sm text-zinc-400">
            <a href="#features" className="hover:text-zinc-100 transition-colors">
              Features
            </a>
            <a href="#about" className="hover:text-zinc-100 transition-colors">
              About
            </a>
          </div>

          {/* Auth CTA buttons */}
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="text-sm text-zinc-400 hover:text-zinc-100 px-3 py-1.5 rounded-lg hover:bg-zinc-800 transition-all"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="text-sm text-zinc-950 bg-amber-400 font-medium px-4 py-1.5 rounded-lg hover:bg-amber-300 transition-all"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero Section ──────────────────────────────────────────────────── */}
      <section className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-16 sm:pt-28 sm:pb-24 text-center overflow-hidden">

        {/* Soft radial amber glow behind headline — decorative only */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-96 h-96 bg-amber-500/5 rounded-full blur-3xl"></div>
        </div>

        {/* Status badge */}
        <div className="relative inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 text-xs font-medium mb-6">
          <Sparkles className="w-3 h-3 text-amber-400" />
          Library Management, Simplified
        </div>

        {/* Main headline */}
        <h1 className="relative text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight max-w-3xl mx-auto">
          <span className="text-zinc-100">Manage your library</span>
          <br />
          <span className="text-zinc-600">without the chaos.</span>
        </h1>

        {/* Subheading */}
        <p className="relative mt-6 text-base sm:text-lg text-zinc-500 max-w-xl mx-auto leading-relaxed">
          myLMS is a clean, role-based library system for admins and members.
          Issue books, track returns, calculate fines — all in one place.
        </p>

        {/* CTA buttons */}
        <div className="relative mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-amber-400 text-zinc-950 text-sm font-semibold rounded-xl hover:bg-amber-300 transition-all"
          >
            Start for free
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-transparent text-zinc-300 text-sm font-medium rounded-xl border border-zinc-800 hover:border-zinc-600 hover:bg-zinc-900 transition-all"
          >
            Login to account
          </Link>
        </div>
      </section>

      {/* ── Stats Row ─────────────────────────────────────────────────────── */}
      <section className="border-y border-zinc-800 bg-zinc-900/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-2 sm:grid-cols-4 gap-8">
          <StatCard value="50+" label="Features built-in" />
          <StatCard value="3"   label="User roles" />
          <StatCard value="₹5"  label="Per day fine rate" />
          <StatCard value="7"   label="Day loan period" />
        </div>
      </section>

      {/* ── Features Section ──────────────────────────────────────────────── */}
      <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 py-20">

        {/* Section eyebrow */}
        <p className="text-xs font-semibold text-amber-500 uppercase tracking-widest mb-3">
          What you get
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight mb-10">
          Everything a library needs.
        </h2>

        {/* 1-col mobile → 2-col sm → 4-col lg */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>
      </section>

      {/* ── About / Highlights Section ────────────────────────────────────── */}
      <section id="about" className="bg-zinc-900 border-y border-zinc-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">

          {/* Left — copy and checklist */}
          <div>
            <p className="text-xs font-semibold text-amber-500 uppercase tracking-widest mb-3">
              Built right
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight leading-snug mb-6 text-zinc-100">
              Borrowing made simple,
              <br />
              <span className="text-zinc-500">fines handled automatically.</span>
            </h2>
            <p className="text-zinc-500 text-sm leading-relaxed mb-8">
              myLMS handles the boring parts — due dates, fine calculations,
              availability tracking — so admins can focus on running the library,
              and members can focus on reading.
            </p>

            {/* Checklist */}
            <ul className="flex flex-col gap-3">
              {highlights.map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-zinc-300">
                  <CheckCircle className="w-4 h-4 text-amber-400 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Right — mock borrowing dashboard card */}
          <div className="bg-zinc-950 rounded-2xl p-6 border border-zinc-800 shadow-2xl shadow-black/40">

            {/* Card header */}
            <div className="flex items-center justify-between mb-5">
              <span className="text-sm font-semibold text-zinc-200">Active Borrowings</span>
              {/* Pulsing live badge */}
              <span className="flex items-center gap-1.5 text-xs text-amber-400 bg-amber-400/10 border border-amber-400/20 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse"></span>
                Live
              </span>
            </div>

            {/* Mock borrowing rows */}
            {[
              { title: "Clean Code",               user: "Rahul M.", due: "2 days left" },
              { title: "The Pragmatic Programmer",  user: "Priya S.", due: "Overdue"    },
              { title: "Design Patterns",           user: "Aman K.",  due: "5 days left"},
            ].map((entry) => (
              <div
                key={entry.title}
                className="flex items-center justify-between py-3 border-b border-zinc-800 last:border-0"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm text-zinc-200 font-medium">{entry.title}</span>
                  <span className="text-xs text-zinc-600">{entry.user}</span>
                </div>

                {/* Status badge — red for overdue, muted for on-time */}
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
                    entry.due === "Overdue"
                      ? "text-red-400 bg-red-400/10 border-red-400/20"
                      : "text-zinc-400 bg-zinc-800 border-zinc-700"
                  }`}
                >
                  {entry.due}
                </span>
              </div>
            ))}

            {/* Fine total row — amber tinted to complement the theme */}
            <div className="mt-5 flex items-center justify-between bg-amber-400/5 border border-amber-400/10 rounded-xl px-4 py-3">
              <span className="text-xs text-zinc-500">Total Fine Collected</span>
              <span className="text-sm font-bold text-amber-400">₹ 145.00</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Bottom CTA ────────────────────────────────────────────────────── */}
      <section className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20 text-center overflow-hidden">

        {/* Subtle amber glow behind CTA */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-64 h-32 bg-amber-500/5 rounded-full blur-2xl"></div>
        </div>

        <h2 className="relative text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight mb-4">
          Ready to get started?
        </h2>
        <p className="relative text-zinc-500 text-sm mb-8 max-w-sm mx-auto">
          Create your account and start managing your library in minutes.
        </p>
        <Link
          to="/register"
          className="relative inline-flex items-center gap-2 px-6 py-3 bg-amber-400 text-zinc-950 text-sm font-semibold rounded-xl hover:bg-amber-300 transition-all"
        >
          Create an account
          <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <footer className="border-t border-zinc-800 bg-zinc-900/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-zinc-600">

          {/* Brand mark */}
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-amber-500 rounded-md flex items-center justify-center">
              <BookOpen className="w-3 h-3 text-zinc-950" />
            </div>
            <span className="font-semibold text-zinc-300">
              my<span className="text-amber-400">LMS</span>
            </span>
          </div>

          {/* Copyright */}
          <p>© {new Date().getFullYear()} myLMS. All rights reserved.</p>

          {/* Footer nav links */}
          <div className="flex gap-4">
            <a href="#features" className="hover:text-zinc-300 transition-colors">Features</a>
            <a href="#about"    className="hover:text-zinc-300 transition-colors">About</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;