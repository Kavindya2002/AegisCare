import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock, User, Eye, EyeOff, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import Logo from "../components/Logo.jsx";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    const result = login(username.trim(), password);
    if (result.success) {
      navigate("/dashboard");
    } else {
      setError(result.error);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-mist bg-grid-glow px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="flex justify-center mb-8">
          <Link to="/">
            <Logo size={40} />
          </Link>
        </div>

        <div className="card-surface p-8 md:p-10">
          <h1 className="font-display text-2xl font-semibold text-ink text-center">
            Staff Login
          </h1>
          <p className="text-sm text-slate text-center mt-2">
            Access the AegisCare monitoring dashboard
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="text-xs font-semibold text-slate uppercase tracking-wide">
                Username
              </label>
              <div className="mt-1.5 flex items-center gap-2 border border-slate-light/40 rounded-xl px-4 py-3 focus-within:border-azure transition-colors">
                <User size={16} className="text-slate-light" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="w-full bg-transparent outline-none text-sm text-ink placeholder:text-slate-light"
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate uppercase tracking-wide">
                Password
              </label>
              <div className="mt-1.5 flex items-center gap-2 border border-slate-light/40 rounded-xl px-4 py-3 focus-within:border-azure transition-colors">
                <Lock size={16} className="text-slate-light" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  className="w-full bg-transparent outline-none text-sm text-ink placeholder:text-slate-light"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-slate-light hover:text-ink"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-coral bg-coral/10 rounded-lg px-4 py-2.5">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-ink text-white font-semibold text-sm py-3.5 rounded-xl hover:bg-azure transition-colors"
            >
              Log in <ArrowRight size={16} />
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-slate-light mt-6">
          <Link to="/" className="hover:text-azure">
            ← Back to home
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
