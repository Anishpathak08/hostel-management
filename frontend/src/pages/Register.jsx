import { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/api";
import AuthNavbar from "../components/AuthNavbar";

const Register = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const res = await registerUser({ name, email, password, role: "admin" });
      if (res.data.requiresVerification) {
        setSuccess("Registration successful! Redirecting to email verification...");
        setTimeout(() => navigate(`/verify-email?email=${encodeURIComponent(email)}&type=registration`), 1500);
      } else {
        setSuccess("Registration successful! Redirecting to login...");
        setTimeout(() => navigate("/login"), 2000);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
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
        className="absolute -top-32 -right-32 w-[450px] h-[450px] rounded-full blur-[100px] opacity-25"
        style={{ background: "radial-gradient(circle, #7C3AED 0%, transparent 60%)" }}
        animate={{ x: [0, -20, 0], y: [0, 25, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-32 -left-32 w-[500px] h-[500px] rounded-full blur-[110px] opacity-30"
        style={{ background: "radial-gradient(circle, #2D6BFF 0%, transparent 60%)" }}
        animate={{ x: [0, 30, 0], y: [0, -15, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-1/3 right-1/4 w-[250px] h-[250px] rounded-full blur-[80px] opacity-15"
        style={{ background: "radial-gradient(circle, #06B6D4 0%, transparent 60%)" }}
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      />

      <AuthNavbar />

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative z-10 grid md:grid-cols-2 gap-0 rounded-3xl max-w-4xl w-full overflow-hidden border border-white/[0.08] shadow-2xl shadow-black/30"
      >
        {/* LEFT INFO PANEL */}
        <div className="relative bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-700 text-white p-10 flex flex-col justify-center overflow-hidden">
          {/* Decorative shapes */}
          <div className="absolute -top-16 -left-16 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute -bottom-12 -right-12 w-36 h-36 bg-white/10 rounded-full blur-2xl" />
          <motion.div
            className="absolute bottom-8 left-8 w-10 h-10 border-2 border-white/15 rounded-full"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          />

          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
                <span className="text-white font-bold text-lg">H</span>
              </div>
            </div>

            <h2 className="text-3xl font-bold leading-tight">
              Start Managing Your Hostel
              <span className="block mt-1 text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-white">
                Digitally
              </span>
            </h2>

            <p className="mt-6 text-blue-100/80 leading-relaxed">
              Join hostel owners who are reducing paperwork, improving transparency,
              and managing operations from a single dashboard.
            </p>

            <ul className="mt-8 space-y-3 text-sm text-blue-100/90">
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center text-[10px]">&#10003;</span>
                Room & Bed Management
              </li>
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center text-[10px]">&#10003;</span>
                Student & Attendance Tracking
              </li>
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center text-[10px]">&#10003;</span>
                Automated Payments & Reports
              </li>
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center text-[10px]">&#10003;</span>
                Secure Multi-Tenant System
              </li>
            </ul>

            <p className="mt-10 text-xs text-blue-200/60">
              No credit card required &bull; Secure &bull; Cloud-based
            </p>
          </div>
        </div>

        {/* RIGHT FORM */}
        <div className="bg-[#0F1729] p-10">
          <h3 className="text-2xl font-bold text-white mb-1">
            Create Account
          </h3>
          <p className="text-white/40 mb-8 text-sm">
            Register your hostel to get started
          </p>

          <form onSubmit={handleRegister}>
            {error && (
              <div className="mb-4 p-3 bg-red-500/15 border border-red-500/20 text-red-300 rounded-xl text-sm">
                {error}
              </div>
            )}
            {success && (
              <div className="mb-4 p-3 bg-emerald-500/15 border border-emerald-500/20 text-emerald-300 rounded-xl text-sm">
                {success}
              </div>
            )}

            {/* Full Name */}
            <div className="mb-4">
              <label className="text-sm text-white/50 block mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                placeholder="Hostel Owner Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-4 py-3 bg-white/[0.06] border border-white/[0.08] text-white placeholder-white/25 rounded-xl focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/30 outline-none transition"
              />
            </div>

            {/* Email */}
            <div className="mb-4">
              <label className="text-sm text-white/50 block mb-1.5">
                Email
              </label>
              <input
                type="email"
                placeholder="admin@hostel.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 bg-white/[0.06] border border-white/[0.08] text-white placeholder-white/25 rounded-xl focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/30 outline-none transition"
              />
            </div>

            {/* Password */}
            <div className="mb-4">
              <label className="text-sm text-white/50 block mb-1.5">
                Password
              </label>
              <input
                type="password"
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 bg-white/[0.06] border border-white/[0.08] text-white placeholder-white/25 rounded-xl focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/30 outline-none transition"
              />
            </div>

            <p className="text-sm text-white/30 mb-6">
              This account is for <strong className="text-white/50">Hostel Owners / Admins</strong>.
            </p>

            {/* Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              type="submit"
              className="w-full py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-violet-500 to-blue-600 shadow-lg shadow-violet-500/25 hover:shadow-xl hover:shadow-violet-500/35 transition-all duration-300"
            >
              Register Hostel
            </motion.button>
          </form>

          {/* Login link */}
          <p className="text-sm text-center text-white/40 mt-6">
            Already registered?{" "}
            <Link to="/login" className="text-violet-400 font-medium hover:text-violet-300 transition-colors">
              Login here
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
