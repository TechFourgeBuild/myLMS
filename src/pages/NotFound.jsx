import { Link } from "react-router-dom";
import { Home, AlertTriangle } from "lucide-react";

const NotFound = () => {
  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center px-4">
      <div className="text-center">
        {/* 404 Icon */}
        <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
          <AlertTriangle className="w-12 h-12 text-amber-400" />
        </div>

        {/* Error Code */}
        <h1 className="text-6xl sm:text-8xl font-bold text-zinc-800 tracking-tighter mb-2">
          404
        </h1>

        {/* Message */}
        <h2 className="text-xl sm:text-2xl font-semibold text-zinc-100 mb-2">
          Page Not Found
        </h2>
        <p className="text-zinc-500 mb-8 max-w-md">
          Oops! The page you're looking for doesn't exist or has been moved.
        </p>

        {/* Back to Home Button */}
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 px-6 py-3 bg-amber-400 text-zinc-950 text-sm font-semibold rounded-xl hover:bg-amber-300 transition-all"
        >
          <Home className="w-4 h-4" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default NotFound;