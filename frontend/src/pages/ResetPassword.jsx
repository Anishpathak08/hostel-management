import { useState } from "react";
import { motion } from "framer-motion";
import { Link, useParams, useNavigate } from "react-router-dom";
import { resetPassword } from "../services/api";
import AuthNavbar from "../components/AuthNavbar";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword.length < 6) {
      return setError("Password must be at least 6 characters");
    }
    if (newPassword !== confirmPassword) {
      return setError("Passwords do not match");
    }

    setLoading(true);
    try {
      const res = await resetPassword({ token, newPassword });
      setSuccess(res.data.message);
      setTimeout(() => navigate("/login"), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-6 pt-24 pb-12 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#071226] via-[#0B1E3D] to-[#0A0F1F]" />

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

      <motion.div
        className="absolute -top-32 -right-32 w-[450px] h-[450px] rounded-full blur-[100px] opacity-25"
        style={{ background: "radial-gradient(circle, #7C3AED 0%, transparent 60%)" }}
        animate={{ x: [0, -20, 0], y: [0, 25, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -bottom-32 -left-32 w-[500px] h-[500px] rounded-full blur-[110px] opacity-30"
        style={{ background: "radial-gradient(circle, #10B981 0%, transparent 60%)" }}
        animate={{ x: [0, 30, 0], y: [0, -15, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />

      <AuthNavbar />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative z-10 grid md:grid-cols-2 gap-0 rounded-3xl max-w-4xl w-full overflow-hidden border border-white/[0.08] shadow-2xl shadow-black/30"
      >
        {/* LEFT PANEL */}
        <div className="relative bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700 text-white p-10 flex flex-col justify-center overflow-hidden">
          <div className="absolute -top-16 -left-16 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute -bottom-12 -right-12 w-36 h-36 bg-white/10 rounded-full blur-2xl" />
          <motion.div
            className="absolute top-8 left-8 w-12 h-12 border-2 border-white/15 rounded-xl"
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          />

          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
                <span className="text-white font-bold text-lg">H</span>
              </div>
            </div>

            <h2 className="text-3xl font-bold leading-tight">
              Set Your New
              <span className="block mt-1 text-transparent bg-clip-text bg-gradient-to-r from-green-200 to-white">
                Password
              </span>
            </h2>

            <p className="mt-6 text-emerald-100/80 leading-relaxed">
              Choose a strong password with at least 6 characters. You'll be 
              redirected to login after resetting.
            </p>

            <ul className="mt-8 space-y-3 text-sm text-emerald-100/90">
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center text-[10px]">&#10003;</span>
                At least 6 characters
              </li>
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center text-[10px]">&#10003;</span>
                Use a mix of letters & numbers
              </li>
              <li className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center text-[10px]">&#10003;</span>
                Don't reuse old passwords
              </li>
            </ul>
          </div>
        </div>

        {/* RIGHT FORM */}
        <div className="bg-[#0F1729] p-10 flex flex-col justify-center">
          <h3 className="text-2xl font-bold text-white mb-1">
            New Password
          </h3>
          <p className="text-white/40 mb-8 text-sm">
            Enter your new password below
          </p>

          <form onSubmit={handleSubmit}>
            {error && (
              <div className="mb-4 p-3 bg-red-500/15 border border-red-500/20 text-red-300 rounded-xl text-sm">
                {error}
              </div>
            )}
            {success && (
              <div className="mb-4 p-3 bg-green-500/15 border border-green-500/20 text-green-300 rounded-xl text-sm">
                {success}
                <p className="mt-1 text-green-400/70 text-xs">Redirecting to login...</p>
              </div>
            )}

            <div className="mb-5">
              <label className="text-sm text-white/50 block mb-1.5">
                New Password
              </label>
              <motion.input
                whileFocus={{ scale: 1.01 }}
                type="password"
                placeholder="&#9679;&#9679;&#9679;&#9679;&#9679;&#9679;&#9679;&#9679;"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                className="w-full px-4 py-3 bg-white/[0.06] border border-white/[0.08] text-white placeholder-white/25 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/30 outline-none transition"
              />
            </div>

            <div className="mb-8">
              <label className="text-sm text-white/50 block mb-1.5">
                Confirm Password
              </label>
              <motion.input
                whileFocus={{ scale: 1.01 }}
                type="password"
                placeholder="&#9679;&#9679;&#9679;&#9679;&#9679;&#9679;&#9679;&#9679;"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full px-4 py-3 bg-white/[0.06] border border-white/[0.08] text-white placeholder-white/25 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/30 outline-none transition"
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/25 hover:shadow-xl hover:shadow-emerald-500/35 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Resetting...
                </span>
              ) : (
                "Reset Password"
              )}
            </motion.button>
          </form>

          <p className="text-sm text-center text-white/40 mt-6">
            <Link
              to="/login"
              className="text-blue-400 font-medium hover:text-blue-300 transition-colors"
            >
              Back to Login
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default ResetPassword;
