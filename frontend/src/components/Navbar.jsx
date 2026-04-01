import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { Link } from "react-router-dom";
import { useState } from "react";

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 50));

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-white/80 backdrop-blur-xl shadow-lg shadow-black/[0.04] border-b border-gray-200/60"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-8 py-4 flex justify-between items-center">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-blue-500/25 group-hover:shadow-blue-500/40 transition-shadow duration-300">
            <span className="text-white font-bold text-sm">H</span>
          </div>
          <span
            className={`text-xl font-bold tracking-tight transition-colors duration-500 ${
              scrolled ? "text-gray-900" : "text-white"
            }`}
          >
            Hostel<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-violet-400">MS</span>
          </span>
        </Link>

        {/* Links */}
        <div className="flex items-center gap-8">
          <Link
            to="/"
            className={`relative text-sm font-medium transition-colors duration-400 group ${
              scrolled ? "text-gray-600 hover:text-blue-600" : "text-white/80 hover:text-white"
            }`}
          >
            Home
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-500 to-violet-500 group-hover:w-full transition-all duration-300 rounded-full" />
          </Link>
          <Link
            to="/login"
            className={`relative text-sm font-medium transition-colors duration-400 group ${
              scrolled ? "text-gray-600 hover:text-blue-600" : "text-white/80 hover:text-white"
            }`}
          >
            Login
            <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-500 to-violet-500 group-hover:w-full transition-all duration-300 rounded-full" />
          </Link>
          <Link
            to="/register"
            className="relative overflow-hidden px-6 py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-blue-500 to-violet-600 shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/35 hover:scale-105 active:scale-95 transition-all duration-300"
          >
            Get Started
          </Link>
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
