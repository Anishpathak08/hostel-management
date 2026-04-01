import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { Link } from "react-router-dom";
import { useRef, useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

/* ─── Deterministic star-field particles ─── */
const STARS = Array.from({ length: 40 }, (_, i) => ({
  x: ((i * 37 + 13) % 97) + 1,
  y: ((i * 53 + 7) % 93) + 3,
  size: 1 + (i % 3) * 0.5,
  dur: 3 + (i % 5) * 0.8,
  delay: (i % 7) * 0.4,
}));

/* ─── Counting number component ─── */
const CountUp = ({ target, suffix = "" }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const end = parseInt(target);
    const duration = 2000;
    const step = end / (duration / 16);
    let current = 0;
    const timer = setInterval(() => {
      current += step;
      if (current >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, target]);

  return <span ref={ref}>{count}{suffix}</span>;
};

/* ─── Stagger container helpers ─── */
const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const Home = () => {
  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 0.35], [0, -160]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);

  return (
    <>
      <Navbar />

      {/* ═══════════════════ HERO ═══════════════════ */}
      <section className="relative min-h-screen overflow-hidden bg-[#070B18]">
        {/* Gradient base */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#071226] via-[#0B1E3D] to-[#0A0F1F]" />

        {/* Animated grid */}
        <motion.div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
          animate={{ backgroundPosition: ["0px 0px", "120px 120px"] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        />

        {/* Star-field particles */}
        {STARS.map((s, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-white"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.size,
              height: s.size,
            }}
            animate={{ opacity: [0.15, 0.7, 0.15], scale: [0.8, 1.3, 0.8] }}
            transition={{
              duration: s.dur,
              repeat: Infinity,
              delay: s.delay,
              ease: "easeInOut",
            }}
          />
        ))}

        {/* Glow blobs */}
        <motion.div
          className="absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full blur-[100px] opacity-35"
          style={{
            background: "radial-gradient(circle at 30% 30%, #2D6BFF 0%, transparent 60%)",
          }}
          animate={{ x: [0, 40, 0], y: [0, 20, 0], scale: [1, 1.05, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -bottom-32 -right-24 w-[620px] h-[620px] rounded-full blur-[110px] opacity-30"
          style={{
            background: "radial-gradient(circle at 60% 40%, #7C3AED 0%, transparent 62%)",
          }}
          animate={{ x: [0, -35, 0], y: [0, -25, 0], scale: [1, 1.06, 1] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute top-1/3 left-1/2 w-[350px] h-[350px] rounded-full blur-[90px] opacity-20"
          style={{
            background: "radial-gradient(circle, #06B6D4 0%, transparent 60%)",
          }}
          animate={{ y: [0, 30, 0], x: [0, -20, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Floating icons */}
        {[
          { emoji: "\uD83D\uDECF\uFE0F", left: "6%", top: "30%", dur: 4.2 },
          { emoji: "\uD83D\uDCB3", left: "88%", top: "25%", dur: 5.0 },
          { emoji: "\uD83D\uDCCA", left: "10%", top: "72%", dur: 4.6 },
          { emoji: "\uD83C\uDF93", left: "82%", top: "68%", dur: 3.8 },
          { emoji: "\uD83D\uDD10", left: "50%", top: "18%", dur: 5.4 },
          { emoji: "\uD83D\uDEA8", left: "18%", top: "52%", dur: 4.0 },
          { emoji: "\uD83E\uDD16", left: "76%", top: "48%", dur: 4.8 },
        ].map((icon, i) => (
          <motion.div
            key={i}
            className="absolute hidden lg:flex"
            style={{ left: icon.left, top: icon.top }}
            animate={{ y: [0, -14, 0], rotate: [0, 5, -5, 0] }}
            transition={{ duration: icon.dur, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="w-11 h-11 rounded-2xl bg-white/[0.07] backdrop-blur border border-white/10 flex items-center justify-center text-lg shadow-lg shadow-white/[0.03]">
              {icon.emoji}
            </div>
          </motion.div>
        ))}

        {/* Hero content */}
        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative z-10 max-w-6xl mx-auto px-6 pt-32 pb-20"
        >
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            {/* Left text */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/10 to-violet-500/10 border border-blue-400/20 text-white/80 text-sm"
              >
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                Multi-Tenant SaaS &bull; Secure &bull; Role-Based
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.12 }}
                className="mt-7 text-5xl md:text-[3.5rem] font-extrabold leading-[1.12] text-white"
              >
                Run Your Hostel
                <br />
                Like a{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400 animate-gradient-shift">
                  Modern Business
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.22 }}
                className="mt-6 text-lg text-white/60 max-w-xl leading-relaxed"
              >
                Manage rooms, students, attendance, complaints, payments,
                mess menus, maintenance, leave requests — with SOS alerts,
                PDF reports and an AI assistant — all from one dashboard.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.32 }}
                className="mt-10 flex flex-wrap gap-4"
              >
                <Link
                  to="/register"
                  className="group relative overflow-hidden px-9 py-4 rounded-2xl font-semibold text-white bg-gradient-to-r from-blue-500 to-violet-600 shadow-xl shadow-blue-500/25 hover:shadow-2xl hover:shadow-blue-500/35 hover:scale-[1.03] active:scale-[0.98] transition-all duration-300"
                >
                  <span className="relative z-10">Get Started Free</span>
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                    animate={{ x: ["-100%", "200%"] }}
                    transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 4 }}
                  />
                </Link>

                <Link
                  to="/login"
                  className="px-9 py-4 rounded-2xl font-semibold text-white/90 bg-white/[0.07] border border-white/15 backdrop-blur hover:bg-white/[0.12] hover:border-white/25 transition-all duration-300"
                >
                  Login &rarr;
                </Link>
              </motion.div>

              {/* Trust badges */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-10 flex items-center gap-6 text-white/40 text-sm"
              >
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  No credit card
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  Multi-hostel
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                  Fast setup
                </span>
              </motion.div>
            </div>

            {/* Right: Mock dashboard card */}
            <motion.div
              initial={{ opacity: 0, y: 30, rotateY: -8 }}
              animate={{ opacity: 1, y: 0, rotateY: 0 }}
              transition={{ duration: 1, delay: 0.25 }}
              className="relative hidden lg:block"
            >
              <motion.div
                whileHover={{ rotateX: 4, rotateY: -4, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 160, damping: 14 }}
                className="relative rounded-3xl border border-white/[0.08] bg-white/[0.04] backdrop-blur-xl shadow-2xl shadow-blue-500/10 overflow-hidden"
              >
                {/* Title bar */}
                <div className="p-5 border-b border-white/[0.06] flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center">
                      <span className="text-white text-[10px] font-bold">H</span>
                    </div>
                    <span className="text-white/80 font-medium text-sm">HostelMS Dashboard</span>
                  </div>
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-400/60" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400/60" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/60" />
                  </div>
                </div>

                {/* Mock stat cards */}
                <div className="p-5 grid grid-cols-2 gap-3">
                  {[
                    { label: "Rooms", val: "120", color: "from-blue-500/20 to-blue-600/10", accent: "text-blue-400" },
                    { label: "Occupied", val: "96", color: "from-emerald-500/20 to-emerald-600/10", accent: "text-emerald-400" },
                    { label: "Students", val: "310", color: "from-violet-500/20 to-violet-600/10", accent: "text-violet-400" },
                    { label: "Revenue", val: "$12.4k", color: "from-amber-500/20 to-amber-600/10", accent: "text-amber-400" },
                  ].map((card, i) => (
                    <motion.div
                      key={i}
                      className={`rounded-2xl bg-gradient-to-br ${card.color} border border-white/[0.06] p-4`}
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 3.5 + i * 0.3, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <div className="text-white/50 text-xs">{card.label}</div>
                      <div className={`text-xl font-bold mt-1.5 ${card.accent}`}>{card.val}</div>
                    </motion.div>
                  ))}
                </div>

                {/* Mock chart */}
                <div className="px-5 pb-5">
                  <div className="rounded-2xl bg-white/[0.04] border border-white/[0.06] p-4">
                    <div className="text-white/50 text-xs mb-3">Monthly Trend</div>
                    <div className="flex items-end gap-1.5 h-16">
                      {[28, 42, 24, 56, 48, 68, 55, 74, 62, 80].map((h, idx) => (
                        <motion.div
                          key={idx}
                          className="flex-1 rounded-md bg-gradient-to-t from-blue-400 to-cyan-400"
                          style={{ height: h * 0.8 }}
                          animate={{ height: [(h - 10) * 0.8, h * 0.8, (h - 6) * 0.8] }}
                          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: idx * 0.06 }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Corner glows */}
                <div className="absolute -bottom-20 -right-20 w-60 h-60 rounded-full blur-3xl bg-blue-500/20 pointer-events-none" />
                <div className="absolute -top-16 -left-16 w-40 h-40 rounded-full blur-3xl bg-violet-500/15 pointer-events-none" />
              </motion.div>
            </motion.div>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-6 h-10 rounded-full border-2 border-white/20 flex justify-center pt-2">
            <motion.div
              className="w-1.5 h-1.5 rounded-full bg-white/60"
              animate={{ y: [0, 12, 0], opacity: [1, 0.3, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>
        </motion.div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-b from-transparent to-white pointer-events-none" />
      </section>

      {/* ═══════════════════ FEATURES STRIP ═══════════════════ */}
      <section className="py-24 bg-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(59,130,246,0.05)_0%,_transparent_60%)]" />

        <div className="relative max-w-6xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-blue-50 text-blue-600 text-sm font-medium mb-4">
              Everything You Need
            </span>
            <h2 className="text-4xl font-bold text-gray-900">
              Powerful Features for{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-violet-600">
                Smart Management
              </span>
            </h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {[
              { icon: "\uD83C\uDFE0", title: "Room Management", desc: "Add, edit and track room availability with real-time occupancy data.", color: "from-blue-500 to-blue-600" },
              { icon: "\uD83C\uDF93", title: "Student Portal", desc: "Students access their profile, payments, complaints and an AI chatbot for instant help.", color: "from-violet-500 to-violet-600" },
              { icon: "\uD83D\uDCB3", title: "Payment Tracking", desc: "Record fees, track pending dues and export PDF payment reports.", color: "from-emerald-500 to-emerald-600" },
              { icon: "\uD83D\uDCCB", title: "Attendance System", desc: "Daily attendance with date-wise records, analytics and PDF export.", color: "from-cyan-500 to-cyan-600" },
              { icon: "\uD83D\uDCE2", title: "Complaint Handling", desc: "Students file issues, admins resolve them with full status tracking.", color: "from-amber-500 to-amber-600" },
              { icon: "\uD83D\uDCCA", title: "Analytics Dashboard", desc: "Charts, trends and insights with downloadable PDF reports.", color: "from-rose-500 to-rose-600" },
              { icon: "\uD83D\uDEA8", title: "Emergency SOS", desc: "Students trigger instant emergency alerts that notify all admins with room details.", color: "from-red-500 to-red-600" },
              { icon: "\uD83E\uDD16", title: "AI FAQ Chatbot", desc: "Built-in smart assistant answers student questions about hostel life 24/7.", color: "from-indigo-500 to-indigo-600" },
              { icon: "\uD83D\uDCC4", title: "PDF Reports", desc: "Export dashboard stats, payments and attendance as branded PDF documents.", color: "from-teal-500 to-teal-600" },
              { icon: "\uD83C\uDF5D", title: "Mess Menu & Feedback", desc: "Daily meal menus with student rating and feedback system.", color: "from-orange-500 to-orange-600" },
              { icon: "\uD83C\uDFAB", title: "Leave Management", desc: "Students apply for leave or outing passes, admins approve with one click.", color: "from-pink-500 to-pink-600" },
              { icon: "\uD83D\uDD04", title: "Room Swaps & More", desc: "Room swap requests, visitor logs, maintenance tracking and announcements.", color: "from-sky-500 to-sky-600" },
            ].map((f, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                whileHover={{ y: -6, scale: 1.02 }}
                className="group relative p-7 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-xl hover:shadow-blue-500/[0.06] transition-all duration-300 cursor-default"
              >
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/10 to-violet-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10" />
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center text-xl shadow-lg shadow-black/10 mb-4`}>
                  {f.icon}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════ PROBLEMS ═══════════════════ */}
      <section className="py-28 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-rose-200/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-200/20 rounded-full blur-3xl" />

        <div className="relative max-w-6xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-rose-50 text-rose-600 text-sm font-medium mb-4">
              The Problem
            </span>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Problems Hostel Owners Face
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Without a centralized system, hostel management becomes chaotic and error-prone.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-6"
          >
            {[
              { title: "Manual Record Keeping", desc: "Paper-based records cause errors, duplication and wasted time.", icon: "\uD83D\uDCC4", border: "hover:border-rose-300" },
              { title: "No Real-Time Availability", desc: "Room & bed status is unclear, leading to mismanagement.", icon: "\uD83D\uDECF\uFE0F", border: "hover:border-amber-300" },
              { title: "Payment Confusion", desc: "Tracking fees, dues and receipts becomes messy fast.", icon: "\uD83D\uDCB8", border: "hover:border-orange-300" },
              { title: "Poor Complaint Handling", desc: "Student issues are missed or resolved too late.", icon: "\u26A0\uFE0F", border: "hover:border-red-300" },
              { title: "No Central Dashboard", desc: "Data is scattered across registers and Excel files.", icon: "\uD83D\uDCCA", border: "hover:border-pink-300" },
              { title: "No Insights & Reports", desc: "Decisions are made without data or trend analysis.", icon: "\uD83D\uDCC9", border: "hover:border-rose-300" },
            ].map((item, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                whileHover={{ y: -8, rotateX: 3, rotateY: -3 }}
                className={`group bg-white rounded-2xl p-7 border-2 border-gray-100 ${item.border} shadow-sm hover:shadow-xl transition-all duration-300 cursor-default`}
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-50 to-amber-50 flex items-center justify-center text-2xl mb-5 group-hover:scale-110 transition-transform duration-300">
                  {item.icon}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══════════════════ HOW IT WORKS ═══════════════════ */}
      <section className="py-28 bg-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_rgba(139,92,246,0.04)_0%,_transparent_60%)]" />

        <div className="relative max-w-5xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-20"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-violet-50 text-violet-600 text-sm font-medium mb-4">
              How It Works
            </span>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Get Started in{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-blue-600">
                4 Simple Steps
              </span>
            </h2>
            <p className="text-gray-500 max-w-lg mx-auto">
              Simple steps to digitize and manage your hostel efficiently
            </p>
          </motion.div>

          <div className="relative">
            {/* Vertical connecting line */}
            <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-blue-200 via-violet-200 to-transparent hidden md:block" />

            <div className="space-y-16">
              {[
                { step: "01", title: "Register Your Hostel", desc: "Hostel owner creates an admin account and registers the hostel in under a minute.", color: "from-blue-500 to-blue-600" },
                { step: "02", title: "Set Up Rooms & Beds", desc: "Define rooms, beds and capacity from the intuitive dashboard interface.", color: "from-cyan-500 to-blue-500" },
                { step: "03", title: "Add Your Students", desc: "Register students and assign rooms securely with role-based access.", color: "from-violet-500 to-blue-500" },
                { step: "04", title: "Manage Everything", desc: "Attendance, complaints, payments and reports — all centralized in one place.", color: "from-violet-500 to-purple-600" },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: i % 2 === 0 ? -60 : 60 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7 }}
                  className={`flex flex-col md:flex-row items-center gap-8 ${
                    i % 2 !== 0 ? "md:flex-row-reverse" : ""
                  }`}
                >
                  {/* Step number */}
                  <div className="flex-shrink-0 relative">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center shadow-xl shadow-blue-500/20`}>
                      <span className="text-white text-xl font-bold">{item.step}</span>
                    </div>
                    <div className={`absolute -inset-2 rounded-3xl bg-gradient-to-br ${item.color} opacity-20 blur-lg`} />
                  </div>

                  {/* Content card */}
                  <motion.div
                    whileHover={{ y: -4 }}
                    className="flex-1 bg-white p-8 rounded-2xl shadow-lg shadow-black/[0.04] border border-gray-100 max-w-lg hover:shadow-xl transition-shadow duration-300"
                  >
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{item.title}</h3>
                    <p className="text-gray-500 leading-relaxed">{item.desc}</p>
                  </motion.div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════ STATS / TRUST ═══════════════════ */}
      <section className="py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#070B18] via-[#0B1E3D] to-[#0A0F1F]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(59,130,246,0.1)_0%,_transparent_60%)]" />

        {/* Floating glows */}
        <div className="absolute top-0 left-1/4 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse-glow" />
        <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-violet-500/10 rounded-full blur-3xl animate-pulse-glow" />

        <div className="relative max-w-5xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-white/10 text-cyan-300 text-sm font-medium mb-4 border border-white/10">
              Trusted Platform
            </span>
            <h2 className="text-4xl font-bold text-white">
              Trusted by Hostel Owners
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { number: 50, suffix: "+", label: "Hostels Managed", color: "from-blue-400 to-cyan-400" },
              { number: 10, suffix: "K+", label: "Students Registered", color: "from-violet-400 to-purple-400" },
              { number: 15, suffix: "+", label: "Powerful Features", color: "from-emerald-400 to-cyan-400" },
              { number: 24, suffix: "/7", label: "AI Assistant & SOS", color: "from-amber-400 to-orange-400" },
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                whileHover={{ y: -6, scale: 1.03 }}
                className="text-center p-6 rounded-2xl bg-white/[0.04] border border-white/[0.06] backdrop-blur-sm hover:bg-white/[0.08] transition-all duration-300 cursor-default"
              >
                <h3 className={`text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r ${stat.color}`}>
                  <CountUp target={stat.number} suffix={stat.suffix} />
                </h3>
                <p className="mt-3 text-white/50 text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════ CTA SECTION ═══════════════════ */}
      <section className="relative overflow-hidden py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 animate-gradientSlow" />

        {/* Floating shapes */}
        <div className="absolute -top-20 -left-20 w-80 h-80 bg-blue-400/20 rounded-full blur-3xl animate-floatSlow" />
        <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-violet-400/20 rounded-full blur-3xl animate-floatReverse" />

        {/* Geometric accents */}
        <motion.div
          className="absolute top-16 right-20 w-20 h-20 border-2 border-white/10 rounded-2xl"
          animate={{ rotate: [0, 90, 180, 270, 360] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="absolute bottom-16 left-20 w-16 h-16 border-2 border-white/10 rounded-full"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute top-1/2 left-12 w-3 h-3 bg-white/20 rounded-full"
          animate={{ y: [-20, 20, -20] }}
          transition={{ duration: 3, repeat: Infinity }}
        />
        <motion.div
          className="absolute top-1/3 right-1/4 w-2 h-2 bg-white/30 rounded-full"
          animate={{ y: [10, -10, 10], x: [-5, 5, -5] }}
          transition={{ duration: 4, repeat: Infinity }}
        />

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="relative z-10 max-w-4xl mx-auto text-center px-6"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white leading-tight">
            Ready to Digitize
            <br />
            Your Hostel?
          </h2>

          <p className="mt-6 text-blue-100/80 text-lg max-w-2xl mx-auto">
            Stop managing your hostel with registers and spreadsheets.
            Move to a smarter, centralized management system today.
          </p>

          <motion.div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <motion.div whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }}>
              <Link
                to="/register"
                className="relative overflow-hidden inline-flex items-center gap-2 bg-white text-blue-700 px-10 py-4 rounded-2xl font-semibold shadow-xl shadow-black/10 hover:shadow-2xl transition-shadow duration-300"
              >
                <span>Get Started Now</span>
                <span className="text-lg">&rarr;</span>
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-100/50 to-transparent"
                  animate={{ x: ["-100%", "200%"] }}
                  transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 3 }}
                />
              </Link>
            </motion.div>

            <motion.div whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }}>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 text-white/90 px-8 py-4 rounded-2xl font-semibold border-2 border-white/20 hover:bg-white/10 transition-all duration-300"
              >
                Sign In
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      <Footer />
    </>
  );
};

export default Home;
