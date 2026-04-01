import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";

const AuthNavbar = () => {
  const { pathname } = useLocation();

  return (
    <motion.nav
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 z-50"
    >
      <div className="max-w-6xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between bg-white/[0.06] backdrop-blur-xl border border-white/[0.08] shadow-lg shadow-black/10 rounded-2xl px-6 py-3">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-md shadow-blue-500/25 group-hover:shadow-blue-500/40 transition-shadow">
              <span className="text-white font-extrabold text-sm">H</span>
            </div>
            <span className="text-xl font-extrabold bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">
              HostelMS
            </span>
          </Link>

          {/* Links */}
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="px-4 py-2 text-sm font-medium text-white/60 hover:text-white hover:bg-white/[0.08] rounded-xl transition"
            >
              Home
            </Link>
            <Link
              to="/login"
              className={`px-4 py-2 text-sm font-medium rounded-xl transition ${
                pathname === "/login"
                  ? "bg-white/10 text-white"
                  : "text-white/60 hover:text-white hover:bg-white/[0.08]"
              }`}
            >
              Login
            </Link>
            <Link
              to="/register"
              className={`px-5 py-2 text-sm font-semibold rounded-xl transition shadow-sm ${
                pathname === "/register"
                  ? "bg-gradient-to-r from-blue-500 to-violet-600 text-white shadow-blue-500/25"
                  : "bg-gradient-to-r from-blue-500 to-violet-600 text-white hover:shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40"
              }`}
            >
              Get Started
            </Link>
          </div>
        </div>
      </div>
    </motion.nav>
  );
};

export default AuthNavbar;
