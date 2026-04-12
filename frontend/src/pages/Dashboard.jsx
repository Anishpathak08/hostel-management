import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminLayout from "../components/AdminLayout";
import { useTheme } from "../context/ThemeContext";
import { getDashboardStats, getDashboardCharts, getSOSAlerts, getActiveSOSCount } from "../services/api";
import {
  AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { exportDashboardPDF } from "../services/pdfExport";

const COLORS = ["#6366f1", "#f59e0b", "#ef4444", "#10b981", "#3b82f6", "#ec4899"];

const AnimatedNumber = ({ value, prefix = "" }) => {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const num = typeof value === "number" ? value : parseInt(value) || 0;
    let start = 0;
    const duration = 800;
    const step = Math.ceil(num / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= num) { setDisplay(num); clearInterval(timer); }
      else setDisplay(start);
    }, 16);
    return () => clearInterval(timer);
  }, [value]);
  return <>{prefix}{display.toLocaleString()}</>;
};

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isLive, setIsLive] = useState(true);
  const [sosAlerts, setSosAlerts] = useState([]);
  const [sosCount, setSosCount] = useState(0);
  const { isDark } = useTheme();

  const tooltipStyle = {
    borderRadius: "12px",
    border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #e5e7eb",
    fontSize: 13,
    backgroundColor: isDark ? "#1a2235" : "#fff",
    color: isDark ? "#e2e8f0" : "#1f2937",
  };

  const fetchAll = useCallback(() => {
    Promise.all([getDashboardStats(), getDashboardCharts(), getSOSAlerts().catch(() => ({ data: [] })), getActiveSOSCount().catch(() => ({ data: { count: 0 } }))])
      .then(([statsRes, chartsRes, sosRes, sosCountRes]) => {
        setStats(statsRes.data);
        setCharts(chartsRes.data);
        setSosAlerts((sosRes.data || []).filter(a => a.status === 'active'));
        setSosCount(sosCountRes.data?.count || 0);
        setLastUpdated(new Date());
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Polling — refresh every 30s when live
  useEffect(() => {
    if (!isLive) return;
    const interval = setInterval(fetchAll, 30000);
    return () => clearInterval(interval);
  }, [isLive, fetchAll]);

  const cards = stats
    ? [
        { label: "Total Rooms", value: stats.rooms?.total || 0, icon: "🛏️", gradient: "from-blue-500 to-indigo-600" },
        { label: "Occupied", value: stats.rooms?.occupied || 0, icon: "🔑", gradient: "from-orange-400 to-red-500" },
        { label: "Available", value: stats.rooms?.available || 0, icon: "✅", gradient: "from-emerald-400 to-green-600" },
        { label: "Students", value: stats.students?.total || 0, icon: "🎓", gradient: "from-violet-500 to-purple-600" },
        { label: "Collected", value: stats.payments?.totalPaid || 0, icon: "💰", gradient: "from-teal-400 to-emerald-600", prefix: "₹" },
        { label: "Pending", value: stats.payments?.totalPending || 0, icon: "⏳", gradient: "from-amber-400 to-orange-500", prefix: "₹" },
        { label: "Complaints", value: stats.complaints?.total || 0, icon: "📝", gradient: "from-pink-500 to-rose-600" },
        { label: "Unresolved", value: stats.complaints?.pending || 0, icon: "⚠️", gradient: "from-red-500 to-pink-600" },
      ]
    : [];

  // Format chart data
  const paymentTrends = charts?.paymentTrends?.map((t) => ({
    month: t.month,
    Paid: Number(t.paid),
    Pending: Number(t.pending),
  })) || [];

  const roomDist = charts?.roomDistribution?.map((r) => ({
    name: r.status.charAt(0).toUpperCase() + r.status.slice(1),
    value: r.count,
  })) || [];

  return (
    <AdminLayout>
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Dashboard Overview</h2>
          {lastUpdated && (
            <p className="text-xs text-gray-400 mt-1">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => stats && exportDashboardPDF(stats, charts)}
            disabled={!stats}
            className="p-2.5 rounded-xl bg-white border shadow-sm hover:bg-gray-50 transition text-sm disabled:opacity-40"
            title="Export PDF"
          >
            📄
          </button>
          <button
            onClick={fetchAll}
            className="p-2.5 rounded-xl bg-white border shadow-sm hover:bg-gray-50 transition text-sm"
            title="Refresh"
          >
            🔄
          </button>
          <button
            onClick={() => setIsLive(!isLive)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
              isLive
                ? "bg-green-100 text-green-700 border border-green-200"
                : "bg-gray-100 text-gray-500 border"
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isLive ? "bg-green-500 animate-pulse" : "bg-gray-400"}`} />
            {isLive ? "Live" : "Paused"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
            {cards.map((card, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                whileHover={{ y: -3, scale: 1.02 }}
                className="relative overflow-hidden rounded-2xl bg-white border border-gray-100 shadow-md p-5 group cursor-default"
              >
                {/* Gradient orb */}
                <div className={`absolute -top-6 -right-6 w-20 h-20 rounded-full bg-gradient-to-br ${card.gradient} opacity-20 blur-2xl group-hover:opacity-30 transition-opacity`} />
                <div className="relative">
                  <div className="text-2xl mb-2">{card.icon}</div>
                  <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{card.label}</p>
                  <p className="text-2xl font-extrabold text-gray-900 mt-1">
                    <AnimatedNumber value={card.value} prefix={card.prefix || ""} />
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* SOS Emergency Alerts */}
          {sosAlerts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-8 bg-red-50 border-2 border-red-200 rounded-2xl shadow-md p-6"
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                <h3 className="text-lg font-bold text-red-700">
                  🚨 Active SOS Alerts ({sosCount})
                </h3>
              </div>
              <div className="space-y-3">
                {sosAlerts.slice(0, 5).map((alert, i) => (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-start gap-4 p-4 rounded-xl bg-white border border-red-100 shadow-sm"
                  >
                    <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-lg font-bold shrink-0">
                      {alert.student_name?.charAt(0)?.toUpperCase() || '!'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 text-sm">
                        {alert.student_name || 'Unknown Student'}
                        {alert.room_number && (
                          <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                            Room {alert.room_number}
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-gray-600 mt-0.5">{alert.message}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {alert.student_email} · {new Date(alert.created_at).toLocaleString()}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Payment Trends - Area Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="lg:col-span-2 bg-white rounded-2xl shadow-md border border-gray-100 p-6"
            >
              <h3 className="text-lg font-bold text-gray-800 mb-1">Payment Trends</h3>
              <p className="text-xs text-gray-400 mb-4">Last 6 months revenue overview</p>
              {paymentTrends.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={paymentTrends}>
                    <defs>
                      <linearGradient id="gradPaid" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gradPending" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: isDark ? '#94a3b8' : '#6b7280' }} />
                    <YAxis tick={{ fontSize: 12, fill: isDark ? '#94a3b8' : '#6b7280' }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                    <Area type="monotone" dataKey="Paid" stroke="#10b981" fill="url(#gradPaid)" strokeWidth={2} />
                    <Area type="monotone" dataKey="Pending" stroke="#f59e0b" fill="url(#gradPending)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[260px] flex items-center justify-center text-gray-400 text-sm">
                  No payment data yet
                </div>
              )}
            </motion.div>

            {/* Room Distribution - Donut */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-2xl shadow-md border border-gray-100 p-6"
            >
              <h3 className="text-lg font-bold text-gray-800 mb-1">Room Status</h3>
              <p className="text-xs text-gray-400 mb-4">Current distribution</p>
              {roomDist.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={roomDist}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {roomDist.map((entry, index) => (
                        <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[260px] flex items-center justify-center text-gray-400 text-sm">
                  No room data yet
                </div>
              )}
            </motion.div>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Students */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-2xl shadow-md border border-gray-100 p-6"
            >
              <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Students</h3>
              <AnimatePresence>
                {charts?.recentStudents?.length > 0 ? (
                  <div className="space-y-3">
                    {charts.recentStudents.map((s, i) => (
                      <motion.div
                        key={s.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-indigo-50 transition"
                      >
                        {s.profilePic ? (
                          <img src={`${process.env.REACT_APP_API_URL ? process.env.REACT_APP_API_URL.replace('/api', '') : 'http://localhost:5000'}/uploads/avatars/${s.profilePic}`} alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center text-sm font-bold shrink-0">
                            {s.name?.charAt(0)?.toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-800 text-sm truncate">{s.name}</p>
                          <p className="text-xs text-gray-400 truncate">{s.email}</p>
                        </div>
                        {s.room_number && (
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 shrink-0">
                            Room {s.room_number}
                          </span>
                        )}
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm">No students yet</p>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Recent Complaints */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-white rounded-2xl shadow-md border border-gray-100 p-6"
            >
              <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Complaints</h3>
              <AnimatePresence>
                {charts?.recentComplaints?.length > 0 ? (
                  <div className="space-y-3">
                    {charts.recentComplaints.map((c, i) => (
                      <motion.div
                        key={c.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 hover:bg-rose-50 transition"
                      >
                        <span className={`mt-0.5 w-2.5 h-2.5 rounded-full shrink-0 ${
                          c.status === "pending" ? "bg-yellow-400" : "bg-green-400"
                        }`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-800 line-clamp-1">{c.complaint_text}</p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            by {c.user_name} &middot; {new Date(c.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 ${
                          c.status === "pending"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-green-100 text-green-700"
                        }`}>
                          {c.status}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm">No complaints yet</p>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </>
      )}
    </AdminLayout>
  );
};

export default Dashboard;
