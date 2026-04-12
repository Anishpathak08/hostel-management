import { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { loginUser } from "../services/api";
import AuthNavbar from "../components/AuthNavbar";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await loginUser({ email, password });
      login(res.data.token, res.data.user);
    } catch (err) {
      const data = err.response?.data;
      if (data?.requiresVerification) {
        // Redirect to verification page
        navigate(`/verify-email?email=${encodeURIComponent(data.email)}&type=${data.verificationType}`);
      } else {
        setError(data?.message || "Login failed");
      }
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-6 pt-24 pb-12 overflow-hidden">
      {/* Dark background matching Home page */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#071226] via-[#0B1E3D] to-[#0A0F1F]" />

      {/* Animated grid */}
      <motion.div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
        animate={{ backgroundPosition: ["0px 0px", "120px 120px"] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      />

      {/* Glow blobs */}
      <motion.div
        className="absolute -top-32 -left-32 w-[450px] h-[450px] rounded-full blur-[100px] opacity-30"
        style={{ background: "radial-gradient(circle, #2D6BFF 0%, transparent 60%)" }}
        animate={{ x: [0, 30, 0], y: [0, 20, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-32 -right-32 w-[500px] h-[500px] rounded-full blur-[110px] opacity-25"
        style={{ background: "radial-gradient(circle, #7C3AED 0%, transparent 60%)" }}
        animate={{ x: [0, -25, 0], y: [0, -20, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full blur-[80px] opacity-15"
        style={{ background: "radial-gradient(circle, #06B6D4 0%, transparent 60%)" }}
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />

      <AuthNavbar />

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative z-10 grid md:grid-cols-2 gap-0 rounded-3xl max-w-4xl w-full overflow-hidden border border-white/[0.08] shadow-2xl shadow-black/30"
      >
        {/* LEFT BRAND PANEL */}
        <div className="relative bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 text-white p-10 flex flex-col justify-center overflow-hidden">
          {/* Decorative shapes */}
          <div className="absolute -top-16 -right-16 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute -bottom-12 -left-12 w-36 h-36 bg-white/10 rounded-full blur-2xl" />
          <motion.div
            className="absolute top-8 right-8 w-12 h-12 border-2 border-white/15 rounded-xl"
            animate={{ rotate: [0, 90, 180, 270, 360] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          />

          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
                <span className="text-white font-bold text-lg">H</span>
              </div>
            </div>

            <h2 className="text-3xl font-bold leading-tight">
              Welcome Back to
              <span className="block mt-1 text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-white">
                HostelMS
              </span>
            </h2>

            <p className="mt-6 text-blue-100/80 leading-relaxed">
              Manage your hostel operations, students, rooms, payments and reports
              — all from one secure dashboard.
            </p>

            <ul className="mt-8 space-y-3 text-sm text-blue-100/90">
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center text-[10px]">&#10003;</span>
                Centralized Dashboard
              </li>
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center text-[10px]">&#10003;</span>
                Secure Role-Based Access
              </li>
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center text-[10px]">&#10003;</span>
                Real-time Hostel Insights
              </li>
            </ul>

            <p className="mt-10 text-xs text-blue-200/60">
              Secure &bull; Cloud-based &bull; Trusted by hostel owners
            </p>
          </div>
        </div>

        {/* RIGHT LOGIN FORM */}
        <div className="bg-[#0F1729] p-10">
          <h3 className="text-2xl font-bold text-white mb-1">
            Login
          </h3>
          <p className="text-white/40 mb-8 text-sm">
            Access your hostel dashboard
          </p>

          <form onSubmit={handleLogin}>
            {error && (
              <div className="mb-4 p-3 bg-red-500/15 border border-red-500/20 text-red-300 rounded-xl text-sm">
                {error}
              </div>
            )}

            {/* Email */}
            <div className="mb-5">
              <label className="text-sm text-white/50 block mb-1.5">
                Email
              </label>
              <motion.input
                whileFocus={{ scale: 1.01 }}
                type="email"
                placeholder="admin@hostel.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 bg-white/[0.06] border border-white/[0.08] text-white placeholder-white/25 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/30 outline-none transition"
              />
            </div>

            {/* Password */}
            <div className="mb-2">
              <label className="text-sm text-white/50 block mb-1.5">
                Password
              </label>
              <motion.input
                whileFocus={{ scale: 1.01 }}
                type="password"
                placeholder="&#9679;&#9679;&#9679;&#9679;&#9679;&#9679;&#9679;&#9679;"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 bg-white/[0.06] border border-white/[0.08] text-white placeholder-white/25 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/30 outline-none transition"
              />
            </div>

            <div className="mb-6 text-right">
              <Link
                to="/forgot-password"
                className="text-sm text-blue-400/70 hover:text-blue-300 transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            {/* SUBMIT */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              type="submit"
              className="w-full py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-500 to-violet-600 shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/35 transition-all duration-300"
            >
              Login to Dashboard
            </motion.button>
          </form>

          {/* Register link */}
          <p className="text-sm text-center text-white/40 mt-6">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="text-blue-400 font-medium hover:text-blue-300 transition-colors"
            >
              Register your hostel
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
