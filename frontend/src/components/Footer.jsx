import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="relative bg-[#070B18] text-white overflow-hidden">
      {/* Top gradient border */}
      <div className="h-px bg-gradient-to-r from-transparent via-blue-500/40 to-transparent" />

      {/* Background glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-blue-500/[0.06] rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-6xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center">
                <span className="text-white font-bold text-xs">H</span>
              </div>
              <span className="text-lg font-bold">
                Hostel<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-violet-400">MS</span>
              </span>
            </div>
            <p className="text-white/40 text-sm leading-relaxed">
              Modern SaaS-based hostel management platform for owners who want control and growth.
            </p>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-white/80 font-semibold text-sm mb-4">Product</h4>
            <ul className="space-y-2.5 text-sm">
              {["Room Management", "Student Portal", "Payments", "Attendance", "Analytics"].map((item) => (
                <li key={item}>
                  <span className="text-white/40 hover:text-white/70 transition-colors cursor-default">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-white/80 font-semibold text-sm mb-4">Company</h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: "Home", to: "/" },
                { label: "Login", to: "/login" },
                { label: "Register", to: "/register" },
              ].map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-white/40 hover:text-white/70 transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick CTA */}
          <div>
            <h4 className="text-white/80 font-semibold text-sm mb-4">Get Started</h4>
            <p className="text-white/40 text-sm mb-4 leading-relaxed">
              Start managing your hostel digitally in under a minute.
            </p>
            <Link
              to="/register"
              className="inline-flex px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-500 to-violet-600 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 hover:scale-105 transition-all duration-300"
            >
              Create Account
            </Link>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 pt-6 border-t border-white/[0.06] flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-white/30 text-xs">
            &copy; 2025 HostelMS. All rights reserved.
          </p>
          <p className="text-white/20 text-xs">
            SaaS Based Platform &bull; Final Year Project
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
