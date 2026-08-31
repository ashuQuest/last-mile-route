import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../state/AuthContext.jsx";
import Logo from "../components/Logo.jsx";

const LoginPage = () => {
  const { login, loading, user, initialized } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // Redirect if already logged in
  useEffect(() => {
    if (initialized && user) {
      navigate("/app", { replace: true });
    }
  }, [user, initialized, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const res = await login(email, password);
    if (!res.success) {
      setError(res.message);
    } else {
      // Clear form after successful login
      setEmail("");
      setPassword("");
      // Navigate after a brief delay to ensure state is updated
      // The user will remain logged in due to token being stored in localStorage
      setTimeout(() => {
        navigate("/app", { replace: true });
      }, 100);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 py-12 px-4 relative overflow-hidden">
      {/* animated glow background */}
      <div className="pointer-events-none absolute inset-0 opacity-30">
        <div className="absolute -top-40 -left-40 w-72 h-72 bg-animated-glow rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-72 h-72 bg-animated-glow rounded-full blur-3xl" />
      </div>
      <motion.div
        className="bg-white/90 glass rounded-2xl shadow-2xl px-8 py-10 w-full max-w-md relative z-10"
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          <div className="flex justify-center mb-4">
            <Logo size="large" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Welcome Back</h1>
          <p className="text-slate-600">Sign in to manage your deliveries</p>
        </motion.div>
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border-2 border-red-200 px-4 py-3 text-sm text-red-700 flex items-center gap-2">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}
        <motion.form
          onSubmit={handleSubmit}
          className="space-y-5"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.35 }}
        >
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
            <input
              type="email"
              className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
            <input
              type="password"
              className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-3 text-base font-semibold"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="animate-spin">⏳</span> Signing in...
              </span>
            ) : (
              "Sign In"
            )}
          </button>
        </motion.form>
        <div className="mt-6 pt-6 border-t border-slate-200 space-y-3">
          <p className="text-center text-sm text-slate-600">
            New here?{" "}
            <button
              type="button"
              onClick={() => navigate("/register")}
              className="font-semibold text-blue-600 hover:text-blue-700 transition-colors"
            >
              Create an account →
            </button>
          </p>
          <p className="text-center text-sm text-slate-600">
            Just exploring?{" "}
            <button
              type="button"
              onClick={() => navigate("/guest")}
              className="font-semibold text-purple-600 hover:text-purple-700 transition-colors"
            >
              Continue as guest →
            </button>
          </p>
        </div>
        <div className="mt-6 p-4 bg-slate-50 rounded-xl">
          <p className="text-xs text-slate-600 text-center mb-2 font-semibold">Demo Credentials:</p>
          <div className="text-xs text-slate-500 space-y-1">
            <div>👤 Admin: admin@example.com</div>
            <div>🚚 Partner: partner@example.com</div>
            <div>📦 Customer: customer@example.com</div>
            <div className="mt-2 font-semibold">Password: password123</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;


