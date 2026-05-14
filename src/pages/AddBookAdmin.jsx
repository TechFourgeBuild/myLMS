import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  LayoutDashboard,
  BookCopy,
  LogOut,
  Plus,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Type,
  User,
  Hash,
  Tag,
  Layers,
  ImageIcon,
  X,
  Upload,
} from "lucide-react";

// ── Base URL from .env ────────────────────────────────────────────────────────
const BASE_URL = import.meta.env.VITE_API_BASE_URL;
const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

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
    { to: "/books/add", icon: Plus,            label: "Add Book",  active: true  },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-zinc-950" />
          </div>
          <span className="font-bold text-lg tracking-tight text-zinc-100">
            my<span className="text-amber-400">LMS</span>
          </span>
        </div>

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
          >
            <span className={`block w-4 h-0.5 bg-zinc-400 transition-all duration-200 ${menuOpen ? "rotate-45 translate-y-1.5" : ""}`}></span>
            <span className={`block w-4 h-0.5 bg-zinc-400 transition-all duration-200 ${menuOpen ? "opacity-0" : ""}`}></span>
            <span className={`block w-4 h-0.5 bg-zinc-400 transition-all duration-200 ${menuOpen ? "-rotate-45 -translate-y-1.5" : ""}`}></span>
          </button>
        </div>
      </div>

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

// ─── ImageUpload Component with Cloudinary Upload ─────────────────────────────
const ImageUpload = ({ value, onChange }) => {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const processFile = async (file) => {
    if (!file) return;
    
    if (!file.type.startsWith("image/")) {
      setUploadError("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image must be under 5MB");
      return;
    }

    setUploading(true);
    setUploadError("");

    // Compress image before upload
    const compressedDataUrl = await compressImage(file, 100);
    const blob = await fetch(compressedDataUrl).then(res => res.blob());
    const compressedFile = new File([blob], file.name, { type: "image/jpeg" });

    const formData = new FormData();
    formData.append("file", compressedFile);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: "POST", body: formData }
      );
      const data = await response.json();
      
      if (data.secure_url) {
        // Add optimization params to URL
        const optimizedUrl = data.secure_url.replace(
          "/upload/",
          "/upload/w_200,h_250,c_thumb,q_auto,f_auto/"
        );
        onChange(optimizedUrl);
      } else {
        setUploadError("Upload failed. Please try again.");
      }
    } catch (err) {
      setUploadError("Network error. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const compressImage = async (file, maxSizeKB = 100) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          let width = img.width;
          let height = img.height;
          
          const maxWidth = 400;
          const maxHeight = 500;
          
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
          if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
          }
          
          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          
          let quality = 0.7;
          let dataUrl = canvas.toDataURL("image/jpeg", quality);
          
          while (dataUrl.length > maxSizeKB * 1024 && quality > 0.3) {
            quality -= 0.1;
            dataUrl = canvas.toDataURL("image/jpeg", quality);
          }
          
          resolve(dataUrl);
        };
        img.onerror = reject;
      };
      reader.onerror = reject;
    });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    const file = e.dataTransfer.files?.[0];
    processFile(file);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
        Cover Image <span className="text-zinc-600 normal-case">(optional)</span>
      </label>

      {value ? (
        <div className="relative w-full h-48 rounded-xl overflow-hidden border border-zinc-700 group">
          <img src={value} alt="Cover preview" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-zinc-950/0 group-hover:bg-zinc-950/50 transition-all flex items-center justify-center">
            <button
              type="button"
              onClick={() => onChange("")}
              className="opacity-0 group-hover:opacity-100 flex items-center gap-1.5 px-3 py-1.5 bg-red-500 text-white text-xs font-medium rounded-lg transition-all"
            >
              <X className="w-3.5 h-3.5" /> Remove
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center gap-3 h-48 rounded-xl border-2 border-dashed cursor-pointer transition-all ${
            drag ? "border-amber-500/60 bg-amber-500/5" : "border-zinc-700 bg-zinc-950 hover:border-zinc-600 hover:bg-zinc-900"
          }`}
        >
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${drag ? "bg-amber-500/20" : "bg-zinc-800"}`}>
            {uploading ? (
              <Loader2 className="w-5 h-5 text-amber-400 animate-spin" />
            ) : (
              <Upload className={`w-5 h-5 transition-colors ${drag ? "text-amber-400" : "text-zinc-500"}`} />
            )}
          </div>
          <div className="text-center px-4">
            <p className="text-sm font-medium text-zinc-400">
              {uploading ? "Uploading..." : (drag ? "Drop image here" : "Click or drag to upload")}
            </p>
            <p className="text-xs text-zinc-600 mt-0.5">PNG, JPG, WEBP — max 5MB</p>
          </div>
        </div>
      )}

      {uploadError && <p className="text-xs text-red-400">{uploadError}</p>}
      
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg, image/png, image/webp"
        className="hidden"
        onChange={(e) => processFile(e.target.files?.[0])}
      />
    </div>
  );
};

// ─── Input Field Component ────────────────────────────────────────────────────
const InputField = ({ id, label, type = "text", placeholder, icon: Icon, value, onChange, required = true, min, disabled }) => {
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
          id={id}
          name={id}
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          required={required}
          disabled={disabled}
          min={min}
          className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-600 outline-none disabled:opacity-50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />
      </div>
    </div>
  );
};

// ─── Main AddBookAdmin Component ──────────────────────────────────────────────
const AddBookAdmin = () => {

  const [formData, setFormData] = useState({
    title:          "",
    author:         "",
    isbn:           "",
    category:       "",
    coverImagePath: "",
    totalCopies:    1,
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error,   setError]   = useState("");

  const user     = getUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (!success && !error) return;
    const t = setTimeout(() => { setSuccess(""); setError(""); }, 5000);
    return () => clearTimeout(t);
  }, [success, error]);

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

  const handleChange = (field) => (e) => {
    const val = field === "totalCopies" ? Number(e.target.value) : e.target.value;
    setFormData((prev) => ({ ...prev, [field]: val }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess("");
    setError("");

    try {
      console.log("Submitting book data:", formData); // Debug log
      
      const response = await fetch(`${BASE_URL}/books`, {
        method:      "POST",
        headers:     { "Content-Type": "application/json" },
        credentials: "include",
        body:        JSON.stringify(formData),
      });

      const data = await response.json();
      console.log("Response:", data); // Debug log

      if (data.success) {
        setSuccess(data.message || "Book added successfully!");
        setFormData({
          title:          "",
          author:         "",
          isbn:           "",
          category:       "",
          coverImagePath: "",
          totalCopies:    1,
        });
      } else {
        setError(data.message || "Failed to add book. Please try again.");
      }
    } catch (err) {
      console.error("Error:", err);
      setError("Cannot connect to server. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const textFields = [
    { id: "title",    label: "Book Title",  placeholder: "e.g. Atomic Habits",    icon: Type   },
    { id: "author",   label: "Author",      placeholder: "e.g. James Clear",       icon: User   },
    { id: "isbn",     label: "ISBN",        placeholder: "e.g. 978-0735211292",    icon: Hash   },
    { id: "category", label: "Category",    placeholder: "e.g. Self-Help",         icon: Tag    },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="flex-1 flex items-start justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-xl">
          <div className="mb-8">
            <p className="text-xs font-semibold text-amber-500 uppercase tracking-widest mb-1">
              Admin — Book Management
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">
              Add New Book
            </h1>
            <p className="text-sm text-zinc-500 mt-1">
              Fill in the book details below to add it to the library catalog.
            </p>
          </div>

          {success && (
            <div className="flex items-start gap-3 px-4 py-3 mb-6 rounded-xl bg-green-500/10 border border-green-500/20">
              <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
              <div className="flex flex-col gap-2">
                <p className="text-sm text-green-400 font-medium">{success}</p>
                <div className="flex flex-wrap gap-3">
                  <button onClick={() => navigate("/books")} className="text-xs text-green-400/70 hover:text-green-400 underline">
                    View All Books
                  </button>
                  <button onClick={() => navigate("/dashboard")} className="text-xs text-green-400/70 hover:text-green-400 underline">
                    Go to Dashboard
                  </button>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-3 px-4 py-3 mb-6 rounded-xl bg-red-500/10 border border-red-500/20">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/40">
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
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

              <InputField
                id="totalCopies"
                label="Total Copies"
                type="number"
                placeholder="e.g. 3"
                icon={Layers}
                value={formData.totalCopies}
                onChange={handleChange("totalCopies")}
                min="1"
                disabled={loading}
              />

              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-zinc-800"></div>
                <span className="text-xs text-zinc-600 flex items-center gap-1">
                  <ImageIcon className="w-3 h-3" /> Cover Image
                </span>
                <div className="flex-1 h-px bg-zinc-800"></div>
              </div>

              <ImageUpload
                value={formData.coverImagePath}
                onChange={(url) => setFormData((prev) => ({ ...prev, coverImagePath: url }))}
              />

              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-400/5 border border-amber-400/10">
                <div className="w-8 h-8 rounded-lg bg-amber-400/10 flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4 text-amber-400" />
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <p className="text-xs font-medium text-amber-400 truncate">
                    {formData.title || "Book title will appear here"}
                  </p>
                  <p className="text-xs text-zinc-600 truncate">
                    {formData.author ? `by ${formData.author}` : "Author name"} ·{" "}
                    {formData.category || "Category"} ·{" "}
                    {formData.totalCopies} cop{formData.totalCopies === 1 ? "y" : "ies"}
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-amber-400 text-zinc-950 text-sm font-semibold rounded-xl hover:bg-amber-300 active:scale-95 transition-all disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed disabled:active:scale-100"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Adding Book...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Add Book to Library
                  </>
                )}
              </button>

              <div className="flex items-center gap-3 my-1">
                <div className="flex-1 h-px bg-zinc-800"></div>
                <span className="text-xs text-zinc-700">or</span>
                <div className="flex-1 h-px bg-zinc-800"></div>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs">
                <Link to="/books" className="flex items-center gap-1 text-zinc-500 hover:text-amber-400 transition-colors">
                  <BookCopy className="w-3.5 h-3.5" /> All Books
                </Link>
                <span className="text-zinc-800 hidden sm:inline">·</span>
                <Link to="/dashboard" className="flex items-center gap-1 text-zinc-500 hover:text-amber-400 transition-colors">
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

export default AddBookAdmin;