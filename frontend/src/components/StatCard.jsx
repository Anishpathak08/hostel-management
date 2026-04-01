import { motion } from "framer-motion";

/**
 * Small reusable stat card.
 * Keeps the Dashboard clean because we don't repeat same markup 10 times.
 */
export default function StatCard({
  title,
  value,
  sub,
  icon,
  accent = "from-blue-500 to-indigo-500",
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      whileHover={{ y: -4 }}
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/70 backdrop-blur-xl shadow-[0_12px_30px_rgba(0,0,0,0.08)]"
    >
      {/* soft accent glow */}
      <div
        className={`pointer-events-none absolute -top-10 -right-12 h-28 w-28 rounded-full bg-gradient-to-br ${accent} opacity-25 blur-2xl`}
      />
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-gray-500">{title}</p>
            <p className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900">
              {value}
            </p>
            {sub ? (
              <p className="mt-1 text-xs text-gray-500">{sub}</p>
            ) : null}
          </div>

          <div className="rounded-xl border border-white/40 bg-white/60 p-2 shadow-sm">
            {icon}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
